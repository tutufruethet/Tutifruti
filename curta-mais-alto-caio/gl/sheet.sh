#!/bin/bash
# sheet.sh saida prefixo n
cd "$(dirname "$0")/out"; ffmpeg -v error -y -start_number 0 -i "$2%04d.jpg" -vf "scale=300:-1,tile=$3x1" -frames:v 1 "$1"
