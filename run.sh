# Runs on a GitHub farm: in/lines.json {"lang":"hi","lines":["..."]} + in/ref.wav -> out/l<i>.wav + out/words.json
mkdir -p out; exec > >(tee out/log.txt) 2>&1
curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null; export PATH=$HOME/.local/bin:$PATH; uv venv -q --python 3.11 v; . v/bin/activate
X="--extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match"
uv pip install -q torch==2.8.0+cpu torchaudio==2.8.0+cpu voxcpm soundfile librosa stable-ts "setuptools<81" $X || uv pip install -q torch==2.8.0+cpu torchaudio==2.8.0+cpu voxcpm soundfile librosa stable-ts "setuptools<81" $X || { echo PIPFAIL; exit 1; }
cp in/voice.py . && timeout 1500 python voice.py; 
grep -q '"mp3": *true' in/lines.json && for f in out/l*.wav; do ffmpeg -nostdin -v error -y -i "$f" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-13.5:TP=-2:LRA=7" -ar 44100 -ac 1 -b:a 96k "${f%.wav}.mp3" && rm "$f"; done
ls out; exit 0
