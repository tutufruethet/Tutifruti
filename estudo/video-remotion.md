---
title: Vídeo com Remotion (VR Arena Janga)
date: 2026-12-10
tags: [pratica, motion, video]
---

# Vídeo com Remotion

Projeto: `vr-arena-remotion/` (Reels 1080×1920, 26s, 7 cenas, trilha original).

- **Fontes locais:** o Chrome do render não passa pelo proxy, então `@remotion/google-fonts` trava. Baixar o `.woff2` e carregar com `@remotion/fonts` + `staticFile`.
- **Logo em JPG com fundo preto:** `mix-blend-mode: screen` falha dentro de cena com `filter`/`opacity` (isola o blend). Gerar PNG com alpha a partir do brilho (script Python) e usar a logo como máscara do brilho.
- As regras do site valem no vídeo: 1 easing expo-out, reveal por linha com máscara, 2 famílias (Anton + Instrument Serif itálico), 3 neutros + o dourado da marca como acento, metadados nos cantos.
- **Correção do usuário:** reveal só por máscara ficou "parado, com cara de IA". O que ele quer: palavra por palavra entrando **de lado** (mola com overshoot, skew, blur de movimento, rastro nas palavras grandes), corte rápido lateral entre cenas, câmera pulsando no kick, tremida + flash nos impactos.
- **Trilha grátis sem strike:** compor por código (`scripts/trilha.py`, numpy/scipy), 120 BPM a 30 fps = 1 batida a cada 15 frames. Vídeo e trilha usam os mesmos frames (drop = logo). Cuidar do reverb: enviar a −15 dB do seco; mirar ~−10 LUFS.
- Checar stills de cada cena (`remotion still --frame`) antes do render completo.

Related: [Movimento](regras/movimento.md) · [Tipografia](regras/tipografia.md) · [Cor e paleta](regras/cor-e-paleta.md)
