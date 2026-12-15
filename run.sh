#!/usr/bin/env bash
# Farm prep: word-level Hindi transcript of in/*.mp4 -> out/words.json (faster-whisper, CPU, free)
set -euo pipefail; mkdir -p out
pip install -q faster-whisper >/dev/null 2>&1
IN=$(ls in/*.mp4 | head -1)
ffmpeg -nostdin -v error -y -i "$IN" -ac 1 -ar 16000 out/a.wav
python3 - <<'PY'
import json
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
segs, info = m.transcribe("out/a.wav", language="hi", word_timestamps=True, vad_filter=True, beam_size=5)
out = []
for s in segs:
    out.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip(),
                "words": [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for w in (s.words or [])]})
json.dump(out, open("out/words.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "segments")
PY
rm -f out/a.wav
