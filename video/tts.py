import json, subprocess, wave, sys
from vosk import Model, KaldiRecognizer, SetLogLevel
SetLogLevel(-1)
segs = json.load(open('narracion.json'))
model = Model(sys.argv[1])
out = []
for s in segs:
    raw = f"tts/raw_{s['id']:02d}.wav"; w = f"tts/seg_{s['id']:02d}.wav"
    subprocess.run(['espeak-ng','-v','mb-mx2','-s','158','-p','42','-w',raw,s['say']],check=True,capture_output=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar','16000',w],check=True)
    wf = wave.open(w); dur = wf.getnframes()/wf.getframerate()
    rec = KaldiRecognizer(model, wf.getframerate()); rec.SetWords(True)
    while True:
        d = wf.readframes(4000)
        if not d: break
        rec.AcceptWaveform(d)
    r = json.loads(rec.FinalResult())
    words = r.get('result', [])
    out.append({'id':s['id'],'dur':round(dur,3),'heard':r.get('text',''),
                'start':words[0]['start'] if words else 0,'end':words[-1]['end'] if words else dur})
    print(s['id'], round(dur,2), '|', r.get('text',''))
json.dump(out, open('tts/timing.json','w'), indent=1)
