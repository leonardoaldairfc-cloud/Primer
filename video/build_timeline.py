"""Builds timeline.json (scene times, word-by-word captions) and the final audio mix.

Usage: python build_timeline.py
Inputs: narracion.json, tts/seg_XX.wav (one narration clip per scene)
Outputs: timeline.json, audio/mix.wav
"""
import json, os, re, subprocess, wave
import numpy as np

SR = 44100
GAP = 0.25        # silence after each narration segment
LEAD = 0.15       # silence before the voice starts in each scene
TAIL = 1.2        # extra hold at the end of the video

segs = json.load(open('narracion.json'))


def wav_dur(p):
    w = wave.open(p)
    return w.getnframes() / w.getframerate()


def speech_bounds(p, thr=0.02):
    """Start/end (s) of audible speech inside a clip."""
    w = wave.open(p)
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    sr = w.getframerate()
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return 0, len(a) / sr
    return idx[0] / sr, idx[-1] / sr


def parse_show(show):
    """'*word*' = keyword. 'shown|spoken' = text on screen differs from what is said."""
    toks = []
    for raw in re.findall(r'\*[^*]+\*|\S+', show):
        bold = raw.startswith('*') and raw.endswith('*')
        raw = raw.strip('*')
        if '|' in raw:
            disp, spoken = raw.split('|', 1)
        else:
            disp, spoken = raw, raw
        weight = len(re.sub(r'[^\wáéíóúñü]', '', spoken.lower())) + 2
        pause = 0.0
        if disp[-1] in '.:?':
            pause = 0.30
        elif disp[-1] == ',':
            pause = 0.18
        toks.append({'text': disp, 'bold': bold, 'w': weight, 'pause': pause, 'n': len(spoken.split())})
    return toks


scenes, words, t = [], [], 0.0
for s in segs:
    p = f"tts/seg_{s['id']:02d}.wav"
    d = wav_dur(p)
    a, b = speech_bounds(p)
    start = t
    v0 = start + LEAD + a
    v1 = start + LEAD + b
    toks = parse_show(s['show'])
    wf = f"tts/words_{s['id']:02d}.json"
    if os.path.exists(wf):  # exact word timings from the TTS engine
        bnd = json.load(open(wf))
        if sum(k['n'] for k in toks) != len(bnd):
            print('WARN word count mismatch scene', s['id'], sum(k['n'] for k in toks), len(bnd))
        j = 0
        for k in toks:
            a_, b_ = bnd[min(j, len(bnd) - 1)], bnd[min(j + k['n'] - 1, len(bnd) - 1)]
            words.append({'scene': s['id'], 'text': k['text'], 'bold': k['bold'],
                          't0': round(start + LEAD + a_['s'], 3), 't1': round(start + LEAD + b_['e'], 3)})
            j += k['n']
    else:  # fallback: spread words over the audible span
        total = sum(k['w'] for k in toks) + sum(k['pause'] for k in toks[:-1]) * 8
        unit = (v1 - v0) / total
        cur = v0
        for i, k in enumerate(toks):
            dur = k['w'] * unit
            words.append({'scene': s['id'], 'text': k['text'], 'bold': k['bold'],
                          't0': round(cur, 3), 't1': round(cur + dur, 3)})
            cur += dur + (k['pause'] * 8 * unit if i < len(toks) - 1 else 0)
    wf = f"tts/words_{s['id']:02d}.json"
    spoken_end = json.load(open(wf))[-1]['e'] if os.path.exists(wf) else d
    end = start + LEAD + spoken_end + GAP
    scenes.append({'id': s['id'], 'start': round(start, 3), 'end': round(end, 3),
                   'voice': round(start + LEAD, 3)})
    t = end
scenes[-1]['end'] = round(scenes[-1]['end'] + TAIL, 3)
TOTAL = scenes[-1]['end']

# Caption chunks: up to 4 words / ~24 chars, broken after punctuation, never across scenes.
chunks, cur = [], []
for i, w in enumerate(words):
    cur.append(i)
    nxt = words[i + 1] if i + 1 < len(words) else None
    chars = sum(len(words[j]['text']) + 1 for j in cur)
    brk = (nxt is None or nxt['scene'] != w['scene'] or w['text'][-1] in '.?:,' and len(cur) >= 2
           or len(cur) >= 4 or chars >= 22)
    if brk:
        chunks.append({'words': cur, 't0': words[cur[0]]['t0'],
                       't1': (words[i + 1]['t0'] if nxt and nxt['scene'] == w['scene'] else w['t1'] + 0.25)})
        cur = []

json.dump({'total': TOTAL, 'fps': 30, 'scenes': scenes, 'words': words, 'chunks': chunks},
          open('timeline.json', 'w'), ensure_ascii=False, indent=1)
print('total', round(TOTAL, 2), 's |', len(words), 'words |', len(chunks), 'chunks')
for s in scenes:
    print(s)

# ---------------------------------------------------------------- audio
os.makedirs('audio', exist_ok=True)
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)


def load(p):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += sig[:n] * gain


def env(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lowpass(x, k):
    # simple one-pole lowpass; k in (0,1), lower = darker
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


# Voice
voice = np.zeros(N, dtype=np.float32)
for s in scenes:
    place(voice, load(f"tts/seg_{s['id']:02d}.wav"), s['voice'])

# Music: slow pad A minor - F - C - G, 4 s per chord, plus soft sub and twinkly arpeggio
def note(f, dur, kind='pad'):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    if kind == 'pad':
        s = sum(np.sin(2 * np.pi * f * d * tt + rng.random() * 6) for d in (1, 1.003, 0.997, 2.001))
        s += 0.3 * np.sin(2 * np.pi * f * 3 * tt)
        return s * env(n, 1.2, 1.4) / 4.5
    if kind == 'pluck':
        s = np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2 * tt)
        return s * np.exp(-tt * 3.5) * env(n, 0.005, 0.05) * 0.5
    if kind == 'sub':
        return np.sin(2 * np.pi * f * tt) * env(n, 0.8, 1.0)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
music = np.zeros(N, dtype=np.float32)
bar = 4.0
k = 0
while k * bar < TOTAL:
    ch = prog[k % 4]
    for m in ch:
        place(music, note(hz(m), bar + 1.5), k * bar, 0.22)
    place(music, note(hz(ch[0] - 24), bar + 1.0, 'sub'), k * bar, 0.25)
    if k >= 1:  # arpeggio enters after the hook
        pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
        for j in range(8):
            place(music, note(hz(pat[j % 4]), 0.9, 'pluck'), k * bar + j * 0.5, 0.10)
    k += 1
music = lowpass(music, 0.35).astype(np.float32)
fade = np.ones(N)
fade[:SR] = np.linspace(0, 1, SR)
fe = int((TOTAL - 2.5) * SR)
fade[fe:] = np.linspace(1, 0, N - fe)
music *= fade.astype(np.float32)

# SFX
def whoosh(d=0.45):
    n = int(d * SR)
    x = rng.standard_normal(n)
    sweep = np.linspace(0.02, 0.25, n) * np.sin(np.linspace(0, np.pi, n))
    y = np.empty(n)
    acc = 0.0
    for i in range(n):
        acc += sweep[i] * (x[i] - acc)
        y[i] = acc
    return y * np.sin(np.linspace(0, np.pi, n)) * 2.2


def ding(f=1318.5):
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 6) * 0.35


def boom():
    n = int(1.4 * SR)
    tt = np.arange(n) / SR
    f = 55 + 60 * np.exp(-tt * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2)
    s += lowpass(rng.standard_normal(n) * np.exp(-tt * 12), 0.08) * 1.5
    return s * 0.9


def thunder():
    n = int(3.0 * SR)
    tt = np.arange(n) / SR
    x = lowpass(rng.standard_normal(n), 0.03) * 6
    return x * (np.exp(-tt * 1.3) * (0.6 + 0.4 * np.sin(tt * 23) ** 2))


def rain(d):
    n = int(d * SR)
    x = rng.standard_normal(n) * 0.05
    return (x - lowpass(x, 0.25)) * env(n, 0.6, 0.6)


sfx = np.zeros(N, dtype=np.float32)
S = {s['id']: s for s in scenes}
for s in scenes[1:]:
    place(sfx, whoosh(), s['start'] - 0.2, 0.5)
def wt(sc, txt):
    for w in words:
        if w['scene'] == sc and w['text'] == txt:
            return w['t0']
    raise KeyError((sc, txt))


cues = [  # (scene, word or None, offset_s, kind)
    (1, 'Noé', 0, 'ding'), (1, 'Abraham?', 0, 'ding'),
    (2, '500', 0, 'ding'),
    (4, None, 0.3, 'thunder'), (4, '1656', 0, 'boom'), (4, '98.', 0, 'ding'),
    (5, '2158.', 0, 'boom'),
    (6, '1948', 0, 'boom'), (6, '175.', 0, 'ding'),
    (7, 'Sem', 0, 'whoosh'), (7, '35', 0, 'ding'),
    (8, 'diluvio.', -0.3, 'whoosh'),
    (9, '98', 0, 'ding'), (9, '243', 0, 'ding'),
    (10, 'Adán.', 0, 'ding'), (10, 'Matusalén.', 0, 'ding'), (10, 'Sem.', 0, 'ding'), (10, 'Abraham.', 0, 'ding'), (10, 'tres', 0, 'boom'),
    (11, 'Edén', 0, 'ding'), (11, 'boca', 0, 'ding'), (11, 'estuvo', 0, 'ding'),
    (12, 'parte', 0, 'ding'),
]
for sc, wd, off, kind in cues:
    at = (wt(sc, wd) if wd else S[sc]['start']) + off
    if kind == 'ding':
        place(sfx, ding(), at, 0.6)
    elif kind == 'boom':
        place(sfx, boom(), at, 0.55)
    elif kind == 'thunder':
        place(sfx, thunder(), at, 0.7)
    elif kind == 'whoosh':
        place(sfx, whoosh(0.6), at - 0.3, 0.6)
for sc in (4, 5):
    place(sfx, rain(S[sc]['end'] - S[sc]['start']), S[sc]['start'], 1.0)



def norm(x, peak):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


mix = norm(voice, 0.85) + norm(music, 0.16) + norm(sfx, 0.32)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix[:int(TOTAL * SR)]
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open('audio/mix_raw.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
# light polish: warm EQ on the whole mix, loudness for social (-14 LUFS)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/mix_raw.wav', '-af',
                'highpass=f=60,equalizer=f=3000:t=q:w=1:g=2,loudnorm=I=-14:TP=-1.5:LRA=11',
                '-ar', '44100', '-ac', '2', 'audio/mix.wav'], check=True)
print('audio ok')
