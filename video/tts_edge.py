"""Narration with Microsoft neural voices (edge-tts) + exact word timings.

Usage: python tts_edge.py <episode_dir> [voice] [rate]
  voice default es-MX-JorgeNeural, rate default +6%
Writes tts/seg_XX.wav and tts/words_XX.json (word, start, end in seconds).
Needs network access to speech.platform.bing.com (through HTTPS_PROXY if set).
"""
import asyncio, json, os, subprocess, sys
import edge_tts

os.chdir(sys.argv[1])
VOICE = sys.argv[2] if len(sys.argv) > 2 else 'es-MX-JorgeNeural'
RATE = sys.argv[3] if len(sys.argv) > 3 else '+15%'
PROXY = os.environ.get('HTTPS_PROXY')


async def one(seg):
    n = f"{seg['id']:02d}"
    com = edge_tts.Communicate(seg['say'], VOICE, rate=RATE, proxy=PROXY, boundary='WordBoundary')
    audio, words = bytearray(), []
    async for ch in com.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            words.append({'w': ch['text'], 's': ch['offset'] / 1e7, 'e': (ch['offset'] + ch['duration']) / 1e7})
    open(f'tts/seg_{n}.mp3', 'wb').write(audio)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'tts/seg_{n}.mp3', '-ac', '1', '-ar', '24000',
                    f'tts/seg_{n}.wav'], check=True)
    os.remove(f'tts/seg_{n}.mp3')
    json.dump(words, open(f'tts/words_{n}.json', 'w'), ensure_ascii=False, indent=0)
    print(n, len(words), 'words', round(words[-1]['e'], 2), 's')


async def main():
    os.makedirs('tts', exist_ok=True)
    for seg in json.load(open('narracion.json')):
        await one(seg)

asyncio.run(main())
