#!/usr/bin/env bash
# Farm prep: voice every line of in/ep.json with edge-tts (free), loudness-match, write out/lNNN.mp3 + out/ep.json (dur/audio filled).
set -euo pipefail; mkdir -p out
pip install -q edge-tts >/dev/null 2>&1
python3 - <<'PY'
import asyncio, json, os, subprocess, edge_tts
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
                await asyncio.wait_for(edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(f"out/{name}.part"), 75)   # a hung connection must not stop the whole episode
                if os.path.getsize(f"out/{name}.part") < 1000: raise RuntimeError("empty audio")
                os.replace(f"out/{name}.part", f"out/{name}.raw.mp3"); break
            except Exception as e:
                if attempt == 7: raise
                print(f"retry {name} #{attempt + 1}: {type(e).__name__}", flush=True); await asyncio.sleep(min(60, 4 * 2 ** attempt))
    return name
async def main(): return await asyncio.gather(*[one(j) for j in jobs])
names = asyncio.run(main())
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
