set -e
pip install -q openai-whisper
for f in in/*.wav; do whisper "$f" --model small --language en --word_timestamps True --output_format json --output_dir out --fp16 False; done
