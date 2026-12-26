mkdir -p out/c out/s w
get(){ curl -sfL -A "Mozilla/5.0" --retry 3 --retry-delay 3 -o w/$1.mp4 "$2" || { echo "fail $1" >> out/log.txt; return; }
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 w/$1.mp4)
ffmpeg -nostdin -v error -y -i w/$1.mp4 -vf "fps=4/$D,scale=-2:200,crop='min(iw,356)':200,pad=356:200:(ow-iw)/2:0,drawtext=text='$1 %{pts\:flt}':fontsize=18:fontcolor=yellow:x=4:y=4,tile=4x1" -frames:v 1 out/s/$1.jpg
ffmpeg -nostdin -v error -y -t 10 -i w/$1.mp4 -an -vf "scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)',fps=30" -c:v libx264 -crf 22 -preset veryfast -g 5 -pix_fmt yuv420p out/c/$1.mp4; }
export -f get; xargs -P4 -L1 bash -c 'get $0 $1' < in/u.txt
ffmpeg -v error -y -pattern_type glob -i 'out/s/*.jpg' -vf "tile=2x18" -frames:v 1 out/sheet.jpg; du -sh out/c >> out/log.txt
