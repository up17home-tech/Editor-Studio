read B < in/part.txt; W=/tmp/w; mkdir -p $W/out; R=$PWD
{ set -x; curl -sfL --retry 5 -m 200 $B/b.tgz | tar xz -C $W; cd $W/in; bash audio.sh; ls -la ../out; } > $W/log.txt 2>&1
cd $W; cp log.txt out/; tar c out | openssl cms -encrypt -binary -stream -aes256 -outform DER -out $R/out/a.enc in/cert.pem
