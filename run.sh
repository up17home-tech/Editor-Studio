#!/usr/bin/env bash
set -u
pip install -q gdown >/dev/null 2>&1 || pip install -q --break-system-packages gdown
mkdir -p out/sheets dl
proc() {
  [ $(( $(date +%s) - START )) -gt 1800 ] && { echo -e "$2\tSKIP_TIME" >> out/info.tsv; return; }
  id="$1"; name="$2"; base="${name%.MOV}_$id"
  f="dl/$base.mov"
  for t in 1 2 3; do gdown -q "$id" -O "$f" >/dev/null 2>&1 && [ -s "$f" ] && break; sleep 3; done
  [ -s "$f" ] || { echo -e "$base\tFAIL" >> out/info.tsv; return; }
  info=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height:stream_side_data=rotation:format=duration,size -of compact=p=0:nk=1 "$f" | tr '\n' '|')
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  # 8 evenly spaced frames, with timestamp
  n=8; step=$(python3 -c "print(max(float('$d')/$n,0.2))")
  ffmpeg -v error -i "$f" -vf "fps=1/$step,scale=-2:300,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=22:fontcolor=yellow:box=1:boxcolor=black,tile=8x1" -frames:v 1 -q:v 5 "out/sheets/$base.jpg" -y
  mv=$(ffmpeg -i "$f" -af volumedetect -vn -f null - 2>&1 | grep -oE 'max_volume: [-0-9.]+' | awk '{print $2}')
  echo -e "$base\t$d\t$info\t$mv" >> out/info.tsv
  rm -f "$f"
}
export -f proc
START=$(date +%s); export START; cat in/in_list.tsv | xargs -P 8 -L1 bash -c 'proc "$0" "$1"' 
# references
pip install -q yt-dlp >/dev/null 2>&1
mkdir -p out/ref
[ -f in/refs ] || exit 0
for u in DeP7wmkSbA6 Dd6iDYzSU8F DeujU83ypye De-xQyPSbB8; do
  yt-dlp -q -f mp4 -o "dl/r_$u.mp4" "https://www.instagram.com/reel/$u/" 2>>out/ref/err.txt || continue
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "dl/r_$u.mp4"); echo "$u $d" >> out/ref/dur.txt
  ffmpeg -v error -i "dl/r_$u.mp4" -vf "fps=1,scale=-2:240,tile=10x8" -q:v 5 "out/ref/$u_%02d.jpg" -y
  ffmpeg -v error -i "dl/r_$u.mp4" -vf "fps=1,scale=-2:240,tile=10x8" -q:v 5 "out/ref/${u}_%02d.jpg" -y
  cp "dl/r_$u.mp4" out/ref/ 2>/dev/null
done
ls out/sheets | wc -l
