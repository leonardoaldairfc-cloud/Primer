# Free, self-made cinematic underscore + SFX, timed to the narration.
import json, wave
import numpy as np
D = "/tmp/claude-0/s/311524596553/scratchpad/sem"
T = json.load(open(f"{D}/timing.json"))
SR = 44100
DUR = T["duration"] + 0.2
n = int(DUR * SR)
t = np.arange(n) / SR
rng = np.random.default_rng(7)
S = lambda i: T["segments"][i]["t0"]

def midi(m): return 440 * 2 ** ((m - 69) / 12)

def lp(x, a):            # one-pole low-pass
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y

def pad_chord(notes, t0, t1, amp=0.08):
    i0, i1 = int(t0 * SR), min(n, int(t1 * SR)); L = i1 - i0
    tt = np.arange(L) / SR
    env = np.minimum(1, tt / 1.2) * np.minimum(1, (L / SR - tt) / 1.5)
    sig = np.zeros(L)
    for m in notes:
        for det in (-0.12, 0, 0.11):
            f = midi(m + det)
            ph = rng.random() * 2 * np.pi
            sig += np.sin(2 * np.pi * f * tt + ph) + 0.35 * np.sin(4 * np.pi * f * tt + ph) + 0.15 * np.sin(6 * np.pi * f * tt)
    sig *= amp / (len(notes) * 3) * env * (1 + 0.15 * np.sin(2 * np.pi * 0.25 * tt))
    out = np.zeros(n); out[i0:i1] = sig; return out

mus = np.zeros(n)
# D minor progression, 4 s per chord: Dm  Bb  F  C  (Am at tension points)
prog = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64]]
step = 4.0
k = 0; x = 0.0
while x < DUR:
    mus += pad_chord(prog[k % 4], max(0, x - 0.6), min(DUR, x + step + 0.8))
    x += step; k += 1
# sub-bass heartbeat that intensifies from "Haz la cuenta" and in the chain scene
beat = np.zeros(n)
for bt in np.arange(S(6), DUR - 2, 0.75):
    i = int(bt * SR); L = int(0.35 * SR)
    if i + L > n: break
    tt = np.arange(L) / SR
    lvl = 0.10 if bt < S(14) else 0.14
    if S(11) - 0.3 < bt < S(14) - 0.3: lvl = 0.07
    beat[i:i + L] += lvl * np.sin(2 * np.pi * (55 * np.exp(-tt * 6) + 38) * tt) * np.exp(-tt * 9)
mus += beat
# shimmer (high soft bells) on the twist
for j, bt in enumerate(np.arange(S(19), S(23), 0.375)):
    i = int(bt * SR); L = int(1.2 * SR)
    if i + L > n: break
    tt = np.arange(L) / SR
    f = midi([74, 77, 81, 79][j % 4])
    mus[i:i + L] += 0.025 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3)

# SFX
sfx = np.zeros(n)
def whoosh(at, d=0.7, g=0.22):
    i = int((at - d * 0.7) * SR); L = int(d * SR)
    if i < 0: return
    noise = rng.standard_normal(L)
    tt = np.arange(L) / L
    a = 0.02 + 0.25 * np.sin(np.pi * tt) ** 2
    y = lp(noise, 0.12) * np.sin(np.pi * tt) ** 2 * g * 3
    sfx[i:i + L] += y
def impact(at, g=0.5):
    i = int(at * SR); L = int(1.4 * SR)
    if i + L > n: return
    tt = np.arange(L) / SR
    sfx[i:i + L] += g * np.sin(2 * np.pi * (90 * np.exp(-tt * 5) + 32) * tt) * np.exp(-tt * 3.5)
    sfx[i:i + int(.05 * SR)] += g * .4 * rng.standard_normal(int(.05 * SR)) * np.exp(-np.arange(int(.05 * SR)) / SR * 60)
def thunder(at, g=0.35):
    i = int(at * SR); L = int(2.2 * SR)
    if i + L > n: return
    y = lp(rng.standard_normal(L), 0.02) * np.exp(-np.arange(L) / SR * 1.6)
    sfx[i:i + L] += g * y / np.abs(y).max()
def rain(t0, t1, g=0.05):
    i0, i1 = int(t0 * SR), int(t1 * SR); L = i1 - i0
    env = np.minimum(1, np.arange(L) / SR / .8) * np.minimum(1, (L - np.arange(L)) / SR / .8)
    y = rng.standard_normal(L); y = y - lp(y, 0.3)
    sfx[i0:i1] += g * y * env

scene_starts = {}
for s in T["segments"]:
    scene_starts.setdefault(s["scene"], s["t0"] - 0.35)
for sc, st in scene_starts.items():
    if sc > 1: whoosh(st + 0.1)
rain(S(2) - 0.3, S(5) - 0.3)
lt = S(2) - .35
while lt < S(5) - 0.5:                       # thunder in sync with the lightning (period 3.1 s / 1.3)
    thunder(lt); lt += 3.1 / 1.3
impact(S(10) + 1.0, .55)                     # 2158
impact(S(13) + 3.2, .45)                     # +35
impact(S(20), .35); impact(S(21), .35); impact(S(22), .45)   # Adán… Matusalén… Sem
impact(S(0) + 0.05, .4)                      # hook

mix = mus * 1.0 + sfx
mix = np.tanh(mix * 1.2) * 0.8
fade = np.ones(n); fl = int(1.5 * SR); fade[-fl:] = np.linspace(1, 0, fl)
mix *= fade
st = np.stack([mix, mix], 1)
st = (st / np.abs(st).max() * 0.9 * 32767).astype(np.int16)
w = wave.open(f"{D}/music.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print("music ok", round(DUR, 2))
