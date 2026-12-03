# POWER — comercial 3D (Remotion + Three.js)

25 s · 1920×1080 · 30 fps · MP4 com trilha sintetizada.

## Rodar
```bash
npm install
node scripts/build-wordmark.cjs   # POWER (Unbounded 500) → path vetorial
node scripts/build-audio.cjs      # trilha → public/audio/power.wav
npx remotion studio               # preview
npx remotion render Power out/power.mp4 --gl=swangle   # sem GPU
```

## Estrutura
- `src/timeline.json`: tempos das cenas (vídeo e som leem daqui).
- `src/director.js`: escolhe a cena por frame e aplica os cortes pelo preto.
- `src/scenes/`: uma cena por arquivo (câmera, pose, luzes e overlay 2D).
- `src/three/`: cartão 3D (geometria, materiais PBR, textura procedural) e estúdio (env map, luzes, chão, fitas, anéis, partículas).
- `src/overlays/`: emblema e wordmark em SVG, vinheta e grão.
