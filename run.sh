R=$PWD; mkdir -p /tmp/w/out; cd /tmp/w; read U < $R/in/part.txt; curl -sfL --retry 5 -m 300 -o in.tar $U && tar xf in.tar
G="scale=in_color_matrix=bt709:in_range=tv,format=gbrp"; T="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; C="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af apad -frames:v 867 -t 28.9 -c:a aac -b:a 256k -ar 48000 -movflags +faststart"
{ for i in 0 1 2 3 4 5 6 7; do echo "file s$i.mp4"; done > l.txt
if [ 4k = hd ]; then ffmpeg -nostdin -v error -y -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -vf "$G,$T" -c:v libx264 -preset slow -crf 15 -maxrate 7.6M -bufsize 15M $C out/g2hd.mp4
else ffmpeg -nostdin -v error -y -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -vf "$G,scale=2160:3840:flags=lanczos,cas=0.3,$T" -c:v libx264 -preset medium -crf 19 -maxrate 45M -bufsize 90M $C out/g24k.mp4; fi
ffmpeg -nostdin -hide_banner -i out/g24k.mp4 -vf "blackdetect=d=0.03,freezedetect=n=0.0005:d=0.1" -af ebur128=peak=true -f null - 2>&1 | grep -vE "TARGET" | grep -E "black_|freeze_|I:  |Peak: "
ffprobe -v error -count_packets -show_entries stream=codec_type,width,height,nb_read_packets:format=duration,size -of compact out/g24k.mp4; } > out/g24k.txt 2>&1
tar c out | openssl cms -encrypt -binary -stream -aes256 -outform DER $R/in/lock.crt | split -b 45M -d - $R/out/g24k.enc.; true
