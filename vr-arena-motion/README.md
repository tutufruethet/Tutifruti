# VR Arena Janga — motion (Reel 9:16)

Vídeo de 13s em Remotion. Roteiro narrado: "Marcou o jogo? Chama a galera! Bateu a fome? Tem restaurante. Aniversário? Tem festa com piscina! VR Arena Janga. Vem conhecer!"

- `src/theme.js`: cores da marca, fontes locais e `t()` (segundo da narração → frame).
- `src/scenes.jsx`: as 7 cenas. `src/Video.jsx`: montagem, áudio e HUD.
- `public/img` e `public/audio` ficam fora do git (fotos do cliente e áudios gerados no Higgsfield).

```bash
npm install
npx remotion render VRArenaJanga out/raw.mp4
ffmpeg -i out/raw.mp4 -c:v copy -af "alimiter=limit=0.89:attack=3:release=60:level=false" -c:a aac -b:a 192k out/vr-arena-janga-reel.mp4
```
