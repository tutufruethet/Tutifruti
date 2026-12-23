#!/bin/bash
cd "$(dirname "$0")/.."; ls seg/*.mp4 | sed "s#seg/\(.*\)#file '\1'#" > seg/list.txt; O=out/entrega_v3; mkdir -p $O; V="-c:v libx264 -preset fast -crf 21 -maxrate 7M -bufsize 14M -pix_fmt yuv420p -profile:v high -r 30 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -c:a aac -b:a 256k -ar 48000"
case $1 in
c) ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -i out/mix.wav -map 0:v -map 1:a -t 204.7667 $V -metadata title="Mais Alto, Caio!" $O/Mais-Alto-Caio-v3-COMPLETO.mp4;;
1) ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -i out/mix.wav -map 0:v -map 1:a -t 90 $V -metadata title="Mais Alto, Caio! Parte 1" -af "afade=t=out:st=89.85:d=0.15" $O/Mais-Alto-Caio-v3-Parte-1.mp4;;
2) ffmpeg -v error -y -ss 90 -f concat -safe 0 -i seg/list.txt -ss 90 -i out/mix.wav -map 0:v -map 1:a -t 114.7667 $V -metadata title="Mais Alto, Caio! Parte 2" $O/Mais-Alto-Caio-v3-Parte-2.mp4;;
esac
