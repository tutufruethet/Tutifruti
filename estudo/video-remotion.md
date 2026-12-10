---
title: Vídeo com Remotion (VR Arena Janga)
date: 2026-12-10
tags: [pratica, motion, video]
---

# Vídeo com Remotion

Projeto: `vr-arena-remotion/` (Reels 1080×1920, 24,5s, 7 cenas).

- **Fontes locais:** o Chrome do render não passa pelo proxy, então `@remotion/google-fonts` trava. Baixar o `.woff2` e carregar com `@remotion/fonts` + `staticFile`.
- **Logo em JPG com fundo preto:** `mix-blend-mode: screen` falha dentro de cena com `filter`/`opacity` (isola o blend). Gerar PNG com alpha a partir do brilho (script Python) e usar a logo como máscara do brilho.
- As regras do site valem no vídeo: 1 easing expo-out, reveal por linha com máscara, 2 famílias (Anton + Instrument Serif itálico), 3 neutros + o dourado da marca como acento, metadados nos cantos.
- Checar stills de cada cena (`remotion still --frame`) antes do render completo.

Related: [Movimento](regras/movimento.md) · [Tipografia](regras/tipografia.md) · [Cor e paleta](regras/cor-e-paleta.md)
