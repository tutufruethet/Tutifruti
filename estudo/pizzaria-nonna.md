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

## Versão 3: hero de vídeo controlado pelo scroll (skill site-de-10k)

- Vídeo de 6 s gerado no Higgsfield (imagem inicial GPT Image 2.6 a 2 créditos, usando a foto real como referência; vídeo MAGI-2 a 15 créditos). Seedance 2.5 custava 96 e Cinema Studio 78 pelo mesmo pedido: consultar o preço antes é grátis e vale.
- Encode para scrub: `-g 8 -keyint_min 8`, largura 1600, crf 23 → 4 MB. Vídeo baixado inteiro como Blob (hospedagens sem Range travam o seek), seek com trava, tempo suavizado por rAF que descansa.
- Celular, tablet em pé e reduced-motion recebem o quadro final parado (5 portões em `matchMedia`, reavaliados ao vivo).
- Texto sobre filmagem: scrim lateral + inferior e sombra de texto em 3 camadas; frases no lado calmo do quadro (parede do forno), nunca sobre a pizza.
- No Playwright, `networkidle` nunca chega com o Blob de vídeo aberto: esperar `load`.

## Versão 4: correção do usuário ("fonte e animações ficaram feias demais")

O usuário rejeitou a Fraunces fina e as animações de giro/desfoque/expo-out. Escolheu a direção **cantina retrô encorpada** e, numa comparação de 10 fontes renderizadas lado a lado, marcou a **Bagel Fat One** (redonda e gorda) + DM Sans no texto.

- Movimento passou a ser **mola com quique** (`stiffness ~420, damping ~16`), um sistema único: letras dos títulos pulam uma a uma, selos "colam" com tapa (escala 2.2 → 1), ingredientes-adesivo caem e quicam na pizza, cartões caem tortinhos, pizza nova cai do alto e quica, etiqueta de preço balança.
- Saíram: giro de pizza ligado ao scroll, inclinação 3D, montagem em faixas, máscara circular, cartões empilhados, marquee por velocidade, desfoque nas entradas.
- Fonte sem itálico real: `font-synthesis: none` e ênfase por cor (tomate), nunca itálico falso.
- Lição: mostrar 3 direções (fonte + movimento juntos) e renderizar as fontes candidatas antes de escolher. O usuário decide olhando, não lendo nome de fonte.

## Versão 5: vídeo de scroll em todas as telas

O usuário pediu "o vídeo como hero, de scroll" porque via só a foto parada: os portões da site-de-10k (largura < 720px, retrato) cortavam o vídeo no celular e no painel estreito do Claude. Agora só `prefers-reduced-motion` recebe a foto.

- Tela em pé (`max-aspect-ratio: 1/1`) carrega um corte vertical 3:4 (720×960, `-g 4`, 2,5 MB) focado na pizza; frases no alto sobre o fogo com escurecimento de cima para baixo.
- iOS: `play().then(pause)` logo depois do `load()` para o vídeo decodificar quadros antes do primeiro seek.
- Cartão girado em largura total vaza alguns px na lateral: `overflow-x: clip` na seção.

Related: [Stack de animação](referencias/stack-de-animacao.md) · [Movimento](regras/movimento.md) · [Cor e paleta](regras/cor-e-paleta.md) · [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md)
