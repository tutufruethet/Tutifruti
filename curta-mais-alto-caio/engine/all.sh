#!/bin/bash
# renderiza tudo em blocos de 150 quadros com 4 processos
cd "$(dirname "$0")/.."; mkdir -p seg; rm -f seg/*.mp4 seg/log; seq 0 150 5700 | xargs -P 4 -I{} bash -c 'n=$(printf "%04d" {}); node engine/render.js {} $(( {} + 150 > 5805 ? 5805 : {} + 150 )) seg/$n.mp4 > /dev/null 2>>seg/err || echo "FALHA $n" >> seg/log'; ls seg/*.mp4 | sed "s#seg/#file #" > seg/list.txt; echo PRONTO >> seg/log
