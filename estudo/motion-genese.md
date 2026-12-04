---
title: Gênese (motion em partículas)
date: 2026-12-04
tags: [pratica, motion, webgl, particulas]
---

# Gênese (motion em partículas)

Curta de ~32s em loop em [motion/index.html](../motion/index.html): 160 mil partículas (70 mil no celular) contam uma história em 5 cenas: buraco negro → big bang → nebulosa → planeta com anel → dupla hélice → "Tuti*fruti*". Precisa ser servido por HTTP (usa o Three.js vendorizado de `mundo/`).

| Parte | Técnica | Regra |
|---|---|---|
| Formas | Todas calculadas no vertex shader a partir de 4 números aleatórios por partícula; só o texto vem de um atributo (pixels amostrados de um canvas 2D) | [Performance](regras/performance.md) |
| Transição | Cada partícula tem atraso próprio (aleatório + varredura pela posição), expo-in-out, e passa por um campo de ruído com força `sin(π·progresso)` | [Movimento](regras/movimento.md) |
| Narrativa | Carga antes do clímax (o buraco negro encolhe e acelera), explosão com expo-out, flash e aberração cromática | [Mundos e navegação](regras/mundos-e-navegacao.md) |
| Interação | Cursor empurra e gira como fluido (força cresce com a velocidade), clique solta onda de choque, arrastar gira a câmera; tudo em espaço de câmera, vale para qualquer forma | [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) |
| Cor | Papel nas partículas, acento só em faíscas, no calor da transição e em "*fruti*" | [Cor e paleta](regras/cor-e-paleta.md) |
| Pós | Bloom contido, aberração radial, vinheta, grão, brilhos de canto | [Mundos e navegação](regras/mundos-e-navegacao.md) |
| Som | Drone generativo (Web Audio) + whoosh, riser, impacto e acorde por cena; desligado por padrão | — |

## Lições do projeto
- **Partícula aditiva + bloom estoura fácil:** 100 mil pontos no mesmo lugar viram uma bola branca e uma névoa cinza na tela toda. Cada forma devolve um **peso de brilho** junto com a posição, e o ganho global cai com a densidade (`(160k/N)^0.75`).
- **Escuro vale mais que luz:** a singularidade ficou boa quando deixou de ser um núcleo brilhante e virou sombra escura com anel fino e disco (estilo buraco negro).
- **`mix-blend-mode: difference` sobre fundo claro sai da paleta** (legenda ficou azul-esverdeada sobre o bloom). Com fundo vivo e brilhante, texto liso com sombra suave.
- **Máscara de linha corta acento** (Ó, É): além do padding de baixo, dar padding em cima.
- **Vídeo sem GPU:** `?capture` desliga o relógio; `window.__m.capture(segundos)` desenha um quadro exato (legendas também são calculadas pelo tempo, sem transição CSS). Um script do Playwright tira um JPEG por quadro e manda direto pro ffmpeg: o vídeo sai liso mesmo com o renderizador lento (~0,7s por quadro em 1080p). A trilha é sintetizada à parte nos mesmos tempos e juntada no MP4.
- **Teste congelado:** `?t=12.5` fixa o tempo e `?n=` muda a quantidade de partículas; dá para revisar cada momento do loop com screenshot, sem depender do FPS do renderizador por software.

Related: [Ilha 3D](mundo-3d.md) · [Movimento](regras/movimento.md) · [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) · [Checklist de entrega](checklist-de-entrega.md)
