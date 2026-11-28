---
title: Pizzaria Nonna
date: 2026-11-28
tags: [pratica, landing, motion]
---

# Pizzaria Nonna

Landing de pizzaria ([código](../pizzaria/README.md)) que aplica a [stack de animação](referencias/stack-de-animacao.md) em React: Motion + Lenis, sem GSAP.

## O que funcionou

- **Produto recortado sobre fundo creme.** As fotos de estúdio tinham fundos de tons diferentes. Recortar (flood fill das bordas + desfoque de 1,6px no alfa) e soltar o PNG/WebP com `drop-shadow` sobre o papel `#f3ede3` deixa a página uniforme.
- **Hero que troca de produto:** "Hoje tem *Sabor*." O nome gira (Word Rotate do Magic UI) junto com a foto. A saída do texto precisa ser mais curta (0,3s) que a entrada, senão a palavra atrasa em relação à foto.
- **Cardápio em lista + prévia fixa:** linhas com borda fina, a linha no meio da tela vira ativa (IntersectionObserver com `rootMargin: -45% 0 -45% 0`), as outras ficam em 32% de opacidade. No celular, cada linha mostra a própria foto.
- **Seção escura abrindo em círculo** (máscara da Não Codei) com `clip-path: circle()` ligado ao scroll + brasa em shader fbm, renderizada em 50–75% da resolução porque é suave.
- **Acento só no que vende:** vermelho-tomate no sabor do hero e nos botões de pedido. Títulos usam itálico da serifa, não cor.
- **CTA fixo** aparece depois do hero e some perto do CTA final; no celular vira barra larga embaixo.

## Cuidados

- Wordmark do rodapé com Fraunces itálica precisa de ~41vw para ocupar a largura.
- Copy sem dados reais: tudo que é preço, horário ou número do forno fica em `data.js` marcado `CONFIRMAR`; depoimentos ficam fora até existirem.
- Dribbble e Motionsites não abrem para leitura automática; 21st.dev, Magic UI e Não Codei abrem.

## Versão 2: cada seção com um movimento de scroll

Pedido do usuário: "quando rola acontecem coisas diferentes", em Motion. Uma ideia por seção, nunca a mesma duas vezes:

| Seção | Movimento | Como |
|---|---|---|
| Hero | pizza gira e cresce, título abre para os lados, selo circular gira com o scroll | `useScroll` do hero → `useTransform` em rotate/scale/x |
| Marquee | acelera, inverte e inclina com a velocidade do scroll | `useVelocity` + `useSpring` + `useAnimationFrame`, `wrap(-25,-50)` com 4 cópias |
| Manifesto | pizza se monta em 7 faixas que chegam de cima e de baixo | mesma imagem como fundo de cada faixa, `background-size: 700%` |
| Cardápio | vitrine horizontal fixa; cada pizza gira e cresce ao passar pelo centro, nome vazado atrás | seção com altura `100svh + largura extra`, `sticky` + `x` do progresso; distância ao centro via `offsetLeft` |
| Como pedir | cartões que grudam e empilham, o de baixo encolhe e escurece | `position: sticky` em slots + `scale` pelo progresso |
| Final | pizza sobe girando e solta uma fatia que estica o queijo; dá para puxar | ver abaixo |
| Rodapé | letras do wordmark sobem uma a uma | uma faixa de progresso por letra |

**Fatia que estica** (técnica da versão GSAP do usuário, reescrita em Motion): a fatia é a mesma foto com `clip-path` em cunha; o buraco é uma cunha cor de tábua; fios de queijo são curvas SVG (`viewBox 0 0 100 100`, `preserveAspectRatio="none"`, `vector-effect: non-scaling-stroke`) com ponto de controle puxado para baixo (gravidade). Foto em perspectiva pede a **elipse medida** da pizza em vez de um círculo. A área de toque é a própria cunha (`clip-path` no elemento que recebe o arraste), senão `touch-action: none` trava o scroll do celular.

**Bug resolvido:** reveal por linha com `whileInView` em cada linha falha quando a linha está toda escondida pela máscara (o observer vê 0% visível). O bloco pai dispara, as linhas seguem por `variants`.

Related: [Stack de animação](referencias/stack-de-animacao.md) · [Movimento](regras/movimento.md) · [Cor e paleta](regras/cor-e-paleta.md) · [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md)
