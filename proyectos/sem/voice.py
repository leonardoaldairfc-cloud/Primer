import json, subprocess, wave, os
import numpy as np
D = "/tmp/claude-0/s/311524596553/scratchpad"
SEM = f"{D}/sem"
VOICE = f"{D}/piper/es_MX-ald-medium.onnx"
os.makedirs(f"{SEM}/seg", exist_ok=True)
script = json.load(open(f"{SEM}/script.json"))
NUMS = {"1656": "mil seiscientos cincuenta y seis", "98": "noventa y ocho", "600": "seiscientos",
        "2158": "dos mil ciento cincuenta y ocho", "1948": "mil novecientos cuarenta y ocho",
        "2123": "dos mil ciento veintitrés", "35": "treinta y cinco", "930": "novecientos treinta",
        "243": "doscientos cuarenta y tres", "100": "cien", "5": "cinco", "11": "once", "25": "veinticinco"}
SR = 22050

def load(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
    return x, w.getframerate()

out, words, t = [], [], 0.4          # 0.4 s lead-in
out.append(np.zeros(int(SR * 0.4), np.float32))
for i, s in enumerate(script):
    p = f"{SEM}/seg/{i:02d}.wav"
    subprocess.run(["python3", "-m", "piper", "-m", VOICE, "-f", p, "--length-scale", "0.82",
                    "--noise-scale", "0.6", "--noise-w-scale", "0.7"], input=s["say"].encode(),
                   check=True, stderr=subprocess.DEVNULL)
    x, sr = load(p); assert sr == SR
    env = np.abs(x) > 400
    a = max(0, np.argmax(env) - int(0.02 * SR)); b = len(x) - np.argmax(env[::-1]) + int(0.04 * SR)
    x = x[a:b]; dur = len(x) / SR
    toks = s["show"].split()
    def weight(tok):
        core = "".join(c for c in tok if c.isdigit())
        base = NUMS.get(core, tok) if core else tok
        return len(base.strip("¿?¡!.,:;…")) + 1.5
    wts = np.array([weight(k) for k in toks], float)
    edges = np.concatenate([[0], np.cumsum(wts) / wts.sum()]) * dur
    for j, k in enumerate(toks):
        words.append({"seg": i, "w": k, "t0": round(t + edges[j], 3), "t1": round(t + edges[j + 1], 3),
                      "hl": k in s.get("hl", [])})
    s["t0"], s["t1"] = round(t, 3), round(t + dur, 3)
    out.append(x); out.append(np.zeros(int(SR * s["pause"] * 0.8), np.float32))
    t += dur + s["pause"] * 0.8
y = np.concatenate(out)
y = (y / max(1, np.abs(y).max()) * 0.9 * 32767).astype(np.int16)
w = wave.open(f"{SEM}/voz.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
json.dump({"segments": script, "words": words, "duration": round(len(y) / SR, 3)}, open(f"{SEM}/timing.json", "w"),
          ensure_ascii=False, indent=1)
print("duration", round(len(y) / SR, 2), "segments", len(script), "words", len(words))
for s in script: print(s["scene"], s["t0"], s["t1"], s["show"][:50])
