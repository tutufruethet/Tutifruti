---
title: VR Arena em 3D (fotogrametria)
date: 2026-12-10
tags: [pratica, 3d, fotogrametria]
---

# VR Arena em 3D (fotogrametria)

Explorar em primeira pessoa um lugar real reconstruído a partir de fotos, em [vr-arena/index.html](../vr-arena/index.html).

## Lições do projeto
- **Poucas fotos geram buracos:** com 21 fotos, o 3D sai em pedaços. A captura decide o resultado mais do que o código: um vídeo andando ou umas 100 fotos com sobreposição.
- **A foto ancorada no ponto da câmera esconde os buracos** e parece real. O usuário preferiu 3D puro, andando como num jogo, mesmo com as falhas à mostra.
- **Névoa precisa casar com a escala do modelo:** com névoa curta demais, o campo e a vista aérea somem no preto.
- **Chão de apoio** sob o modelo transforma os buracos em piso, desde que seja desenhado primeiro e sem gravar profundidade (`depthWrite: false`, `renderOrder = -1`). Sem isso, ele cobre o gramado de longe.
- **Limpeza automática do GLB:** remover triângulos com aresta acima de 6× a mediana, com textura esticada e pedaços soltos. Se o corte passar de 50% da malha, o limite está errado.

Related: [Mundos e navegação](regras/mundos-e-navegacao.md) · [Performance](regras/performance.md) · [Ilha 3D](mundo-3d.md)
