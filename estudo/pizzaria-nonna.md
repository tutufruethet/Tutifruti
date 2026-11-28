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

Related: [Stack de animação](referencias/stack-de-animacao.md) · [Movimento](regras/movimento.md) · [Cor e paleta](regras/cor-e-paleta.md) · [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md)
