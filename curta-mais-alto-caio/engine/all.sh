#!/bin/bash
# renderiza tudo em blocos de 150 quadros com 4 processos
cd "$(dirname "$0")/.."; mkdir -p seg; rm -f seg/*.mp4 seg/log; seq 0 150 3450 | xargs -P 4 -I{} sh -c 'n=$(printf "%04d" {}); node engine/render.js {} $(( {} + 150 )) seg/$n.mp4 > /dev/null 2>>seg/err || echo "FALHA $n" >> seg/log'; ls seg/*.mp4 | sed "s#seg/#file #" > seg/list.txt; echo PRONTO >> seg/log
