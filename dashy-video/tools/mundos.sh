#!/usr/bin/env bash
# Renderiza os mundos vivos (HyperFrames) que o filme usa como fundo.
# uso: tools/mundos.sh [mundo ...]      precisa de Node 22+ e FFmpeg
set -euo pipefail
cd "$(dirname "$0")/.."
export HYPERFRAMES_NO_TELEMETRY=1
HF=${HF:-npx --yes hyperframes@0.10.63}
declare -A SEG=([tokyo]=6.8 [milkyway]=8.5 [ridge]=8.7 [aurora]=4.4 [lake]=3.4 [dusk]=4.7 [forest]=2.4 [dunes]=2.4 [city]=1.2)
mkdir -p public/mundos
for m in "${@:-tokyo milkyway ridge aurora lake dusk forest dunes city}"; do
  for nome in $m; do
    $HF render mundos -o "public/mundos/$nome.mp4" --variables "{\"mundo\":\"$nome\"}" \
      --fps 60 --start 0 --end "${SEG[$nome]}" --crf 16 --keyframe-interval 0.5 --quiet
    echo "ok $nome"
  done
done
