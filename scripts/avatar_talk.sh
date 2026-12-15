#!/usr/bin/env bash
# SadTalker (Apache-2.0) lip-sync on CPU. Job: {"image": "avatar/inputs/x.png", "audio": "avatar/inputs/y.wav", "enhancer": true}
set -euxo pipefail
which ffmpeg || (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg >/dev/null)
JOB="$1"; OUT="$(realpath -m "$2")"; mkdir -p "$OUT"
IMG="$(realpath "$(jq -r .image "$JOB")")"; AUD="$(realpath "$(jq -r .audio "$JOB")")"; ENH="$(jq -r '.enhancer // true' "$JOB")"
git clone -q --depth 1 https://github.com/OpenTalker/SadTalker sadtalker
pip install -q torch==2.1.2+cpu torchvision==0.16.2+cpu torchaudio==2.1.2+cpu --extra-index-url https://download.pytorch.org/whl/cpu
sudo rm -rf /usr/share/dotnet /usr/local/lib/android /opt/ghc /opt/hostedtoolcache/CodeQL || true
df -h / | tail -1
grep -v -E "^(gradio|numpy)" sadtalker/requirements.txt > req.txt
pip install -q numpy==1.23.4 "setuptools<70" wheel cython
pip install -q --no-build-isolation -r req.txt
if [ ! -f sadtalker-ckpt/checkpoints/SadTalker_V0.0.2_256.safetensors ]; then
  mkdir -p sadtalker-ckpt/checkpoints sadtalker-ckpt/gfpgan/weights
  R=https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc
  for f in mapping_00109-model.pth.tar mapping_00229-model.pth.tar SadTalker_V0.0.2_256.safetensors SadTalker_V0.0.2_512.safetensors; do curl -sSL -o sadtalker-ckpt/checkpoints/$f $R/$f; done
  curl -sSL -o sadtalker-ckpt/gfpgan/weights/alignment_WFLW_4HG.pth https://github.com/xinntao/facexlib/releases/download/v0.1.0/alignment_WFLW_4HG.pth
  curl -sSL -o sadtalker-ckpt/gfpgan/weights/detection_Resnet50_Final.pth https://github.com/xinntao/facexlib/releases/download/v0.1.0/detection_Resnet50_Final.pth
  curl -sSL -o sadtalker-ckpt/gfpgan/weights/GFPGANv1.4.pth https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth
  curl -sSL -o sadtalker-ckpt/gfpgan/weights/parsing_parsenet.pth https://github.com/xinntao/facexlib/releases/download/v0.2.2/parsing_parsenet.pth
fi
ln -sfn "$PWD/sadtalker-ckpt/checkpoints" sadtalker/checkpoints
ln -sfn "$PWD/sadtalker-ckpt/gfpgan" sadtalker/gfpgan
cd sadtalker
EXTRA=""; [ "$ENH" = "true" ] && EXTRA="--enhancer gfpgan"
time python inference.py --driven_audio "$AUD" --source_image "$IMG" --result_dir "$OUT/tmp" --still --preprocess full --cpu $EXTRA
mv "$(find "$OUT/tmp" -name '*.mp4' | sort | tail -1)" "$OUT/talk.mp4"; rm -rf "$OUT/tmp"
ffprobe -v error -show_entries stream=codec_type,width,height:format=duration -of compact "$OUT/talk.mp4"
