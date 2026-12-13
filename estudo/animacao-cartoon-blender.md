---
title: Animação cartoon com cenário do Blender (NICO EP01)
date: 2026-12-13
tags: [animacao, 3d, blender, video, pratica]
---

# Animação cartoon com cenário do Blender

Aprendizados do [NICO EP01](../nico-ep01/SPEC.md): vídeo vertical em estilo de cartoon 2D chapado (referência de TikTok do usuário), com cenários 3D do Blender e personagens SVG animados na HyperFrames.

## Cenário 3D que parece desenho
- Emissão chapada + 2 faixas de luz calculadas pela normal (sem lâmpadas): render limpo, sem ruído, ~6 s por quadro em CPU.
- Contorno com Freestyle. **A espessura ABSOLUTE já acompanha `resolution_percentage`**: render em 2x não precisa dobrar a linha (dobrar deixa o traço 4x e vira borrão).
- Exportar pontos de encaixe (`world_to_camera_view`) dá a escala certa dos personagens 2D em cada profundidade do chão.
- Render em 2x + WebP qualidade 92: 60 MB viram 2 MB e o zoom de câmera continua nítido.
- Objetos da frente (balcão, mesinha) em camada separada com fundo transparente, para o personagem ficar "atrás" deles.

## Personagens e câmera
- Topo da cabeça na tela abaixo de ~600 px: a faixa de legenda (300–560 px) nunca cobre um rosto.
- Interface de celular, REC e cartões ficam fora da câmera (camada fixa); dentro dela o zoom empurra tudo para fora do quadro.
- Sequência 3D curta (queda do PS5) como quadros de imagem trocados no tempo, em vez de `<video>`: recebe câmera e tremor do shot e é determinística.
- `fromTo` com início depois do zero precisa de `immediateRender:false`, senão o "from" aparece antes da hora (ex.: flash branco no frame 0).

Related: [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) · [Movimento](regras/movimento.md) · [Checklist de entrega](checklist-de-entrega.md)
