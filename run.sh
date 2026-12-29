#!/usr/bin/env bash
# Farm prep: voice every line of in/ep.json with edge-tts (free), loudness-match, write out/lNNN.mp3 + out/ep.json (dur/audio filled).
set -euo pipefail; mkdir -p out
pip install -q edge-tts >/dev/null 2>&1
cat > tts_run.py <<'PY'
import asyncio, json, os, re, subprocess, threading, time, edge_tts
# names the voice says wrong: written differently for the voice only, captions keep the real spelling
SAY = {"METR": "Meter", "Caixin": "Tsai-sheen", "Xinhua": "Shin-hwa"}
say = lambda t: re.sub(r"\b(" + "|".join(map(re.escape, SAY)) + r")\b", lambda m: SAY[m.group(1)], t)
last = [time.time()]; STALL = int(os.environ.get("TTS_STALL", 60))
def watchdog():   # a cancelled request can hang for good: leave, the loop below starts again and keeps the finished lines
    while True:
        time.sleep(2)
        if last[0] and time.time() - last[0] > STALL: print(f"no new line for {STALL}s, starting again", flush=True); os._exit(3)
threading.Thread(target=watchdog, daemon=True).start()
ep = json.load(open("in/ep.json"))
NARR = {"voice": "en-US-GuyNeural", "rate": "-4%", "pitch": "-2Hz"}
cast = {c["id"]: c for c in ep["cast"]}
jobs = []
for si, sc in enumerate(ep["scenes"]):
    for li, ln in enumerate(sc["lines"]):
        v = cast.get(ln["who"], NARR) if ln["who"] != "narrator" else NARR
        jobs.append((si, li, ln["text"], v.get("voice", NARR["voice"]), v.get("rate", "+0%"), v.get("pitch", "+0Hz")))
sem = asyncio.Semaphore(2)   # gentle: the free voice service drops connections when hit in parallel
async def one(j):
    si, li, text, voice, rate, pitch = j
    name = f"l{si:02d}{li:03d}"
    if os.path.exists(f"out/{name}.raw.mp3"): return name   # finished in an earlier attempt
    async with sem:
        for attempt in range(8):
            try:
                await asyncio.wait_for(edge_tts.Communicate(say(text), voice, rate=rate, pitch=pitch).save(f"out/{name}.part"), 20)   # a hung connection must not stop the whole episode
                if os.path.getsize(f"out/{name}.part") < 1000: raise RuntimeError("empty audio")
                os.replace(f"out/{name}.part", f"out/{name}.raw.mp3"); last[0] = time.time(); break
            except Exception as e:
                if attempt == 7: raise
                print(f"retry {name} #{attempt + 1}: {type(e).__name__}", flush=True); await asyncio.sleep(min(20, 2 * 2 ** attempt))
    return name
async def main(): return await asyncio.gather(*[one(j) for j in jobs])
names = asyncio.run(main()); last[0] = 0   # all lines are here, stop the watchdog
for (si, li, *_), name in zip(jobs, names):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"out/{name}.raw.mp3", "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-13.5:TP=-2:LRA=7",
                    "-ar", "44100", "-ac", "1", "-b:a", "96k", f"out/{name}.mp3"], check=True)
    subprocess.run(["rm", f"out/{name}.raw.mp3"])
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"out/{name}.mp3"]).decode())
    ln = ep["scenes"][si]["lines"][li]; ln["audio"] = f"{name}.mp3"; ln["dur"] = round(d, 3)
json.dump(ep, open("out/ep.json", "w"))
total = sum(l["dur"] for s in ep["scenes"] for l in s["lines"])
print(f"{len(jobs)} lines, {total:.1f}s of speech")
open("out/tts.txt", "w").write(f"{len(jobs)} lines, {total:.1f}s of speech\n")
PY
for round in 1 2 3 4 5 6; do python3 tts_run.py && exit 0; echo "voice round $round stopped, $(ls out/*.raw.mp3 2>/dev/null | wc -l) lines ready"; sleep "${TTS_REST:-10}"; done; exit 1
