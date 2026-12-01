---
title: BRASA (hamburgueria)
date: 2026-12-01
tags: [pratica, landing, motion, react]
---

# BRASA

Landing page de uma hamburgueria smash fictícia, aberta de madrugada, em [brasa/](../brasa/). Feita em React + Vite + Tailwind v4, com **Motion** (Framer Motion) como motor principal de animação. Para rodar: `cd brasa && npm install && npm run dev`.

## Versão 3 (atual): palco minimalista

Correção do usuário: a v2 ficou com informação demais. Os sites que ele usa de referência (COFFEE, NOISE, CLOUD, do Pinterest) têm **uma palavra gigante atrás do produto, o produto no centro, cor de fundo própria por item e quase nenhum texto**. O item troca quando clica ou rola.

| Parte | Como foi feito |
|---|---|
| Palco fixo: 6 itens, um por trecho de scroll | Seção alta + `sticky`, `useScroll` → índice; setas e pontos rolam até o trecho (Lenis) |
| Troca de item | Palavra sai e entra letra por letra; produto sai girando e o novo entra com mola e desfoque; fundo muda de cor (`animate backgroundColor`) |
| Pouco texto | Nome, preço, "Pedir" e 2 especificações pequenas nas laterais |
| Resto da página | Só a chapa, o queijo, uma faixa e o pedido final |

Depois, ele pediu **muita animação mesmo com pouca informação**. Animação que não acrescenta texto:
- a cor nova invade em círculo a partir do produto (`clipPath` circle), em vez de só esmaecer;
- onda de choque e explosão de partículas (gergelim e brasa) a cada troca;
- faixas com a palavra em contorno correndo atrás, em sentidos opostos;
- palavra gigante que entorta com a velocidade do scroll (`useVelocity` → `skewX`);
- arrastar o produto pro lado troca o item; sombra que respira; luz que segue o cursor.

Regra que fica: **imagem e animação em primeiro plano; cada texto precisa justificar o lugar. Movimento pode ser muito, informação não.**

Bug que o usuário achou: rolar pra cima pulava 2 itens. Mapear o item pela distância rolada deixa um giro forte (ou a barra do navegador mudando a altura no celular) atravessar dois trechos. Correção: enquanto o palco está fixo, **um gesto = um item**. Roda e dedo são interceptados (`preventDefault` em `wheel`/`touchmove`), cada gesto chama `goTo(i±1)` e a trava só solta quando a animação acabou **e** a roda parou (a inércia do trackpad conta como o mesmo gesto). Nas pontas (primeiro item pra cima, último pra baixo) a página volta a rolar normal. Testar com eventos realistas: trackpad = dezenas de eventos a cada 16 ms.

Segunda rodada no celular (usuário: "delay ao trocar" e "precisa puxar 2 vezes pra sair"): misturar gesto com rolagem nativa + Lenis + barra do navegador não fica confiável. Solução final: **o palco ocupa uma tela só** e o índice é estado, trocado no instante do gesto. Enquanto o palco está no topo, `touch-action: none` nele (o toque não rola a página) e o gesto decide; no último item, um gesto a mais rola até a próxima seção com `window.scrollTo` nativo (o Lenis ignora rolagem por código durante o toque). Testar toque com `Input.dispatchTouchEvent` do CDP: o `synthesizeScrollGesture` não dispara eventos de toque no headless.

Recorte de foto com fumaça e fagulhas: máscara no formato do produto (elipses e retângulos arredondados) × recorte por brilho nas bordas, e miolo 100% sólido, senão o texto atrás aparece pelas partes escuras.

Armadilha: `text-transparent` + `-webkit-text-stroke: currentColor` deixa o contorno invisível (a cor atual vira transparente). Use `-webkit-text-fill-color: transparent`. Ver [Erros que eu cometia](regras/erros-que-eu-cometia.md).

## Versão 2

| Parte da página | Como foi feito |
|---|---|
| Loader laranja 000→100 que sobe como cortina | Motion `animate` + `AnimatePresence` com `clipPath` |
| Hero: BRASA gigante, burger com tilt 3D e rastro de comida no cursor | Cursor Image Trail (21st.dev) + `useSpring` + `useScroll` |
| Os burgers em órbita, trocando com o scroll | Food Menu Scroll Carousel (21st.dev, GSAP), traduzido e com o tema da marca |
| Manifesto que acende palavra por palavra | `useScroll` + `useTransform` por palavra (opacidade, y, blur) |
| Cardápio em cards que abrem em tela cheia | Expandable Card (Aceternity), `layoutId` compartilhado |
| A chapa revelada por um círculo que cresce | Seção `sticky` + `clipPath` ligado ao scroll |
| Faixa que acelera com a velocidade do scroll | ScrollVelocity (React Bits) |
| Queijo com spotlight | Spotlight (Aceternity) + luz radial seguindo o cursor |
| Contagem pra 22h com dígitos que rolam | `AnimatePresence` por dígito |
| Pedido: foto voa até o carrinho, gaveta com itens animados | keyframes em arco + `layout` |
| Navbar com lâmpada que desliza | padrão Tubelight Navbar (21st.dev), `layoutId="lamp"` |
| Faíscas no clique, botão magnético, texto que gira | ClickSpark, Magnet, RotatingText (React Bits) |
| Selo giratório e adesivo que descola no hero | CircularText, StickerPeel (React Bits) |
| Faixa de texto em arco | CurvedLoop (React Bits) |
| Como nasce: 4 passos com transição de pixels | PixelTransition + ScrollFloat (React Bits) |
| Do lado: cartas que quicam e pilha de fotos arrastável | BounceCards, Stack, BlurText, ShinyText (React Bits) |
| Rótulos que se decifram | DecryptedText (React Bits) |
| CTA: cartão 3D inclinável, botão com estrelas, reflexo | TiltedCard, StarBorder, GlareHover (React Bits) |
| Painel da órbita: preço que rola e ingredientes que entram um a um | AnimatedList (React Bits), no lugar do card de nota |
| Ingredientes que caem com física e podem ser arrastados | FallingText (React Bits, matter-js) |
| A noite da chapa em cartas que trocam sozinhas | CardSwap (React Bits) |
| Texto sendo digitado no cardápio | TextType (React Bits) |

Fontes: **Big Shoulders Display** (condensada, cara de letreiro de lanchonete) + **Instrument Serif** (corpo e itálico de destaque).

## O que aprendi

- **Correção do usuário:** a v1 (burger fatiado em camadas e Archivo esticada) não agradou. Uma foto plana cortada em fatias não parece 3D; prefira componentes feitos pra comida e fotos recortadas (alfa) inteiras.
- **Fonte de hamburgueria:** condensada e alta (Big Shoulders) combina mais com o nicho do que uma grotesca larga de agência.
- **Recorte com alfa resolve "caixa preta" de foto em fundo preto:** gere o canal alfa pelo brilho (`max(r,g,b)`) e use a imagem recortada em tudo que flutua.
- **`whileInView` não pode ficar no elemento escondido pela máscara:** o observador vê o elemento fora da área visível e nunca dispara. Ponha o gatilho no pai (com `overflow:hidden`) e anime o filho por variants.
- **Máscara de linha corta acentos de maiúsculas** (Ã, Á) com entrelinha baixa: dê `padding-top` com margem negativa na máscara.
- **CountUp no modo "roll" quebra com fontes condensadas de entrelinha baixa;** use o modo de contagem.
- **Registro do 21st.dev precisa de chave.** O `21st login` não funciona em container na nuvem (o retorno cai em `localhost`); use a chave de API pela API MCP (`POST /api/mcp` com `x-api-key`). O plano grátis libera 2 componentes por dia: escolha os que mudam a página.
- **Dribbble bloqueia fetch automático** (202 com corpo vazio).
- **ScrollFloat (GSAP) quebrou na página:** as posições são calculadas antes de outra seção fixada (pin) entrar, e o título nunca completa. Troquei por BlurText (Motion, dispara por visibilidade).
- **Correção do usuário:** o card de nota/chapeiro/curtidas do carrossel 21st.dev pareceu enfeite. Ao usar componente de terceiros, troque o conteúdo genérico pelo que importa pra marca (preço, ingredientes, pedir).
- **Artefato do claude.ai:** dá pra publicar o build do Vite. CSS inline na página, JS e imagens como arquivos de apoio, caminhos relativos (`base: './'`).

## Versão 1

HTML puro com GSAP, burger que desmontava em 4 fatias no scroll. Fica no histórico do git (commit "BRASA: landing de hamburgueria smash…").

Related: [Demo Tutifruti](demo-tutifruti.md) · [Movimento](regras/movimento.md) · [Tipografia](regras/tipografia.md) · [Erros que eu cometia](regras/erros-que-eu-cometia.md) · [Checklist de entrega](checklist-de-entrega.md)
