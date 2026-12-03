---
title: Comercial POWER (Remotion + Three.js)
date: 2026-12-03
tags: [pratica, 3d, video, remotion]
---

# Comercial POWER

Vídeo de 25 s (1920×1080, 30 fps) de um cartão premium, feito em `power-comercial/` com Remotion + `@remotion/three`.

## O que funcionou
1. **Referência é referência.** O cartão foi refeito em geometria (extrusão com bevel, chip com contatos em relevo, wordmark convertido da fonte em path vetorial). Close extremo continua nítido; zoom em foto não.
2. **Preto premium = verniz baixo + luz de faixa.** O que dá o "look Apple" é um environment map próprio com softboxes finos sobre fundo preto. Rugosidade alta deixa o preto cinza.
3. **Luz de varredura forte lava o objeto.** RectAreaLight sobre superfície acetinada vira névoa cinza; intensidade baixa + verniz liso vira faixa definida.
4. **Uma cena 3D contínua, um "diretor" por frame.** Cada cena devolve câmera, pose e luzes; closes usam câmera em coordenadas do cartão. Cortes entre closes: fade curto pelo preto.
5. **Menos detalhes, mais tempo.** 3 closes de 2,5 s (chip, identidade, material) em vez de 5 de 1 s.
6. **Som grátis e sincronizado:** síntese em Node (drone, impactos modais, whooshes em ruído filtrado, reverb) lendo a mesma timeline do vídeo. Decaimento metálico longo empilha e vira zumbido: cortar.
7. **Sem GPU:** WebGL via `--gl=swangle` e o headless shell em `/opt/pw-browsers`.

## Nota sobre o easing
No vídeo, a regra de "um easing só" vale para entradas (expo-out). Movimento contínuo de câmera usa in-out suave, senão a câmera dá tranco ao começar.

Related: [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) · [Movimento](regras/movimento.md) · [Cor e paleta](regras/cor-e-paleta.md)
