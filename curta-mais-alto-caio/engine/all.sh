#!/bin/bash
# renderiza os blocos listados em seg/todo (ou todos) com 4 processos
cd "$(dirname "$0")/.."; T=6143; mkdir -p seg; rm -f seg/log; [ -f seg/todo ] || seq 0 150 $((T-1)) > seg/todo; cat seg/todo | xargs -P 4 -I{} bash -c 'n=$(printf "%04d" {}); e=$(( {} + 150 > '$T' ? '$T' : {} + 150 )); node engine/render.js {} $e seg/$n.mp4 > /dev/null 2>>seg/err || echo "FALHA $n" >> seg/log'; echo PRONTO >> seg/log
