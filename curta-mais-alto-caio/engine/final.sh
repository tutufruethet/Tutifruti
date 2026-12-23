#!/bin/bash
cd "$(dirname "$0")/.."; ls seg/*.mp4 | sed "s#seg/\(.*\)#file '\1'#" > seg/list.txt; O=out/entrega; mkdir -p $O; V="-c:v libx264 -preset fast -crf 20 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -profile:v high -r 30 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -c:a aac -b:a 256k -ar 48000"
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -i out/mix.wav -map 0:v -map 1:a -t 120 $V -metadata title="Mais Alto, Caio!" $O/Mais-Alto-Caio-COMPLETO.mp4 &
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -i out/mix.wav -map 0:v -map 1:a -t 60 $V -metadata title="Mais Alto, Caio! Parte 1" -af "afade=t=out:st=59.85:d=0.15" $O/Mais-Alto-Caio-Parte-1.mp4 &
ffmpeg -v error -y -ss 60 -f concat -safe 0 -i seg/list.txt -ss 60 -i out/mix.wav -map 0:v -map 1:a -t 60 $V -metadata title="Mais Alto, Caio! Parte 2" $O/Mais-Alto-Caio-Parte-2.mp4 & wait; ls -la $O
