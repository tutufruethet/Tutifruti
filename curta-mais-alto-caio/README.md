# Mais Alto, Caio!

História, regras, decisões e estado do projeto: [CONTEXTO.md](CONTEXTO.md).

Curta vertical de 3min25s (1080×1920, 30 fps) desenhado inteiro em código: cada quadro é uma função do tempo.

## Como está organizado
- `engine/heads.js`, `bodies.js`: personagens articulados. `room3d.js`: garagem, palco e quartos em blocos 3D que a cor invade.
- `engine/hand.js`: mão com ossos e cinemática inversa; cada ponta de dedo cai numa tecla. `diag.js`: o piano visto por cima do ombro.
- `engine/dates.js`: rua, feira, cinema, ônibus, chuva, laje e o encaixe dos beijos.
- `engine/part1.js`, `part2.js`, `part3.js`: os planos. `edl.js`: a montagem, que liga o tempo de cada cena ao tempo do filme.
- `gl/scene.js`: o clímax e o encerramento em 3D (three.js): mar de blocos que ondula com as notas, reflexo, painéis de lembrança, personagem virando poeira, desfoque de lente e borrão de movimento. `gl/r3d.js` renderiza quadro a quadro no Chromium; `engine/assets3d.js` exporta os recortes.
- `engine/captions.js`: legendas palavra a palavra, a partir de `audio/voice.json`.
- `audio/music.py`: trilha da Fita Zero em partitura. O sol acima do dó central (MIDI 67) é só da Lia; Caio toca essa nota uma vez, no fim.
- `audio/place.py`: tira pausas, sincroniza as falas e gera a boca. `sfx.py`: efeitos. `mix.py`: mixagem. `warp.py`: casa os toques do pianista com as notas da música.
- `captura/`: scripts que transformam vídeo e captura de movimento em dados (`engine/roto.json`, `engine/motion.json`).

Ficam **fora** do repositório: o vídeo pronto, a faixa "in the pool", as amostras de voz, os vídeos de referência e os modelos de fala.

## Rodar
1. `npm install` nesta pasta; `python -m venv venv` com `torch torchaudio qwen-tts chatterbox-tts librosa pyloudnorm pyworld praat-parselmouth soundfile scipy`.
2. Coloque as vozes em `audio/user/` e a faixa em `audio/pool_full.wav`.
3. `node engine/edl.js && python audio/lines2.py && python audio/place.py && python audio/music.py && python audio/sfx.py && python audio/mix.py`
4. Prévia: `node engine/preview.js out/teste.png 4 38 66 85 154`. 3D: `node engine/assets3d.js sheets 0`, `sheets 1`, `solo`, `sprites 0 158`, `coda 0 167`, `close 0 126`, depois `gl/all3d.sh`. Render: `engine/all.sh`, depois `engine/final.sh c` (completo), `1` ou `2` (partes).
5. Conferir: `python audio/qa.py 2 0` (falas) e `python engine/qa_frames.py arquivo.mp4 0 60` (piscadas e quadros soltos).

## Créditos de movimento
- Corpo: dados de mocap.cs.cmu.edu, base criada com apoio da NSF EIA-0196217; versão GLB do conjunto `codepawl/cmu-mocap-glb`.
- Mãos: pose rastreada com MediaPipe em vídeos gratuitos do Mixkit. Só os dados numéricos de pose estão aqui.
