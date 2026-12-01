---
title: BRASA (hamburgueria)
date: 2026-12-01
tags: [pratica, landing, gsap]
---

# BRASA

Landing page de uma hamburgueria smash fictícia, aberta de madrugada, em [brasa/index.html](../brasa/index.html). Usa GSAP + ScrollTrigger, Lenis, Motion e transition.style por CDN, além de efeitos adaptados de React Bits, Aceternity, Uiverse, 21st.dev e NãoCodei. Precisa ser servida por HTTP.

| Parte da página | Regra aplicada |
|---|---|
| Loader laranja de 0 a 100 que sobe como cortina (`out:wipe:up` do transition.style) | [Detalhes de acabamento](regras/detalhes-de-acabamento.md) |
| Hero: wordmark gigante atrás do burger e brasas em canvas que fogem do mouse | [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) |
| Anatomia: a foto cortada em 4 fatias (`clip-path`) que se separam com o scroll fixado | [Movimento](regras/movimento.md) |
| Manifesto que acende por palavra; chapa revelada por máscara circular | [Movimento](regras/movimento.md) |
| Cardápio em linhas com preview que segue o cursor e inclina com a velocidade | [Grid e espaço](regras/grid-e-espaco.md) |
| Paleta tinta / papel / cinza / brasa `#ff4d1f`; Archivo (largura 125) + Instrument Serif | [Cor e paleta](regras/cor-e-paleta.md) · [Tipografia](regras/tipografia.md) |

## O que aprendi

- **Foto de comida em fundo preto:** gere todas com o mesmo prompt de luz (fundo preto, contraluz laranja). Assim o site parece uma sessão de fotos só.
- **Transição CSS e GSAP na mesma propriedade se anulam.** Uma `transition: opacity` na linha fez o `gsap.from` gravar opacidade 0 como valor final. Ponha a transição de hover nos filhos, não no elemento animado.
- **GSAP lê o `translate(-50%,-50%)` do CSS** e soma com `xPercent`. Para centralizar algo que o GSAP vai mover, use `left: calc(50% - largura/2)`.
- **`mix-blend-mode` dentro de seção fixada (pin) não enxerga o fundo do body.** Dê fundo à própria seção, ou recorte a imagem com alfa (preto → transparente) antes.
- **Wordmark de tela cheia:** Archivo com largura 125 ocupa cerca de 4,1× o tamanho da fonte em "BRASA". Calcule o tamanho (~21,5vw), não chute.
- **Dribbble bloqueia fetch automático** (responde 202 com corpo vazio). As referências vieram das notas e do NãoCodei.

Related: [Demo Tutifruti](demo-tutifruti.md) · [Movimento](regras/movimento.md) · [Erros que eu cometia](regras/erros-que-eu-cometia.md) · [Checklist de entrega](checklist-de-entrega.md)
