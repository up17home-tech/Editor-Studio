set -ex
python3 -m venv /tmp/v
/tmp/v/bin/pip install -q kokoro-onnx soundfile numpy
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
curl -sSL -o kokoro-v1.0.onnx $R/kokoro-v1.0.onnx
curl -sSL -o voices-v1.0.bin $R/voices-v1.0.bin
mkdir -p out
/tmp/v/bin/python in/tts.py
ls -la out
