---
title: Estúdio das Sombras (jogo e ferramenta)
date: 2026-12-23
tags: [pratica, app, jogo, 3d]
---

# Estúdio das Sombras (jogo e ferramenta)

Escritório de IA em [estudio-das-sombras/](../estudio-das-sombras/README.md): maquete 2D com 30 bonecos de vinil, feita no Blender e usada como sprite. Primeiro uso das regras em um **jogo que também é ferramenta de trabalho**.

| Parte | Regra aplicada |
|---|---|
| Uma família só (Schibsted Grotesk), peso 850 e tracking apertado nos títulos | [Tipografia](regras/tipografia.md) |
| Fundo `#0E130F`, papel `#F1F4D7`, lima `#D9FA38` só em ação, foco e trabalho em andamento | [Cor e paleta](regras/cor-e-paleta.md) |
| 3D como herói: a maquete é a tela, os controles ficam em volta | [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) |
| Um easing (expo-out); movimento de trabalho só acontece com evento real | [Movimento](regras/movimento.md) |
| 3D pré-renderizado em folhas de 6 quadros, sem WebGL | [Performance](regras/performance.md) |

Dois pontos fogem das regras porque o briefing pediu: cartões arredondados e cores próprias para pendência (`#FFD477`) e falha (`#FF686B`). As duas sempre vêm com ícone e texto.

## O que aprendi
- **Em plateia de personagens, quem tem cabelo alto senta atrás.** Coque e gorro da fileira da frente tapavam o nome de quem estava atrás. Dá para medir pelo canal alfa do sprite, e virou teste.
- **Balão não fica em cima de gente.** Procure o chão ou a parede livre ao lado de quem fala. Etiqueta de estado sobe acima do chapéu ou desce para a frente da mesa.
- **Rótulo repetido 30 vezes vira ruído.** De longe, só o ícone ao lado do nome. O texto aparece de perto e quando a pessoa precisa agir.
- **O enquadramento conta com o que flutua.** Ao aproximar uma sala, a câmera desconta o cartão que está por cima.
- **Lista com barra flutuante termina antes da barra**, com um esmaecido curto. Só dar espaço no fim da rolagem deixa linhas escondidas.
- **Depois de arrastar no toque, zere o contador de arrasto no próximo `pointerdown`.** Senão o primeiro toque em um botão é engolido.
- **Botão que perde o texto na tela estreita precisa de `aria-label`.**
- **Foto em 2x com página dentro de `iframe` isolado:** a emulação do Chromium corta a página pela metade. Use a escala real (`--force-device-scale-factor=2`).

Related: [Football Legacy](football-legacy.md) · [Ilha 3D](mundo-3d.md) · [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) · [Performance](regras/performance.md) · [Checklist de entrega](checklist-de-entrega.md)
