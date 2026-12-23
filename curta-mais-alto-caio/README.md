# Mais Alto, Caio!

Curta de 2 minutos (1080×1920, 30 fps) desenhado inteiro em código: cada quadro é uma função do tempo.

- `engine/heads.js`, `bodies.js`: personagens articulados. `room3d.js`: garagem, palco e quartos em blocos 3D que a cor invade.
- `engine/part1.js` (00:00–01:00) e `part2.js` (01:00–02:00): os planos, na ordem do roteiro.
- `engine/captions.js`: legendas palavra a palavra, a partir de `audio/voice.json`.
- `audio/music.py`: trilha da Fita Zero em partitura. O sol acima do dó central (MIDI 67) é só da Lia; Caio toca essa nota uma vez, em 01:58.
- `audio/place.py`: sincroniza as falas e gera a boca. `sfx.py`: efeitos. `mix.py`: mixagem final.

Ficam **fora** do repositório: o vídeo pronto, a faixa "in the pool", as amostras de voz e os modelos de fala.

## Rodar
1. `npm install` nesta pasta; `python -m venv venv` com `torch torchaudio qwen-tts chatterbox-tts librosa pyloudnorm soundfile scipy`.
2. Coloque as vozes em `audio/user/` e o trecho em `audio/pool_clip.wav`.
3. `python audio/music.py && python audio/mk_lines.py && python audio/place.py && python audio/sfx.py && python audio/mix.py`
4. Prévia: `node engine/preview.js out/teste.png 4 25.6 57.8 112.7 118.2`. Render: `engine/all.sh`, depois `engine/final.sh`.
