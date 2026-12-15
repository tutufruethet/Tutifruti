# Referências NÉVOA

Pesquisa de 2026-12-15. Shots abertos no Chromium (Dribbble bloqueia `curl`), prints vistos antes de anotar.

## Dribbble

| # | Shot | Link | Formato | Ideia que inspira | Onde entra no site |
|---|---|---|---|---|---|
| 1 | Aurélie, Irfan Falak | [link](https://dribbble.com/shots/27980647-Aur-lie-Luxury-Fragrance-Landing-Page) | foto | Frasco furando a palavra gigante; notas em linhas finas com rótulo à esquerda | Palco: palavra atrás do frasco, tampa passando por cima; ficha de notas |
| 2 | Nemus, Mushfeeg | [link](https://dribbble.com/shots/27788754-Nemus-Perfume-Landing-Page-with-Scroll-Animation) | vídeo | Frasco flutuando na névoa da floresta, rolagem anima a cena | Conceito central: o frasco sempre envolto em névoa (LiquidEther) |
| 3 | Perfume Spray Easter Egg (Le Labo), Frederik Hansen | [link](https://dribbble.com/shots/22583669-Perfume-Spray-Easter-Egg) | vídeo | O cursor borrifa perfume na página | Interação assinatura: segurar o clique borrifa névoa |
| 4 | g.a.d. Ambre Fumé, Artur Smirnov | [link](https://dribbble.com/shots/27776022-g-a-d-Ambre-Fum-fragrance-landing-page) | vídeo | "Smoke first, amber after" em serifa itálica; Top/Heart/Base; índice "05 Oud" | Pirâmide olfativa e numeração (01)–(04) |
| 5 | Ikira Ocean Mist, Rasel Mahmud | [link](https://dribbble.com/shots/27294510-Ikira-Ocean-Mist-Fragrance-Landing-Page) | foto | Frasco sobre pedra com madeira e vidro do mar; texto vertical | Ingredientes como natureza-morta; rótulo vertical na lateral |
| 6 | Evora, Imagine Geometric | [link](https://dribbble.com/shots/26492867-Evora-Perfume-Branding-Product-Page-Animation) | vídeo | Slider de frascos com setas, bolinhas de cor por variante, logo apagado atrás | Seletor de fragrância com bolinhas de cor |
| 7 | Mons, Kristina Travina | [link](https://dribbble.com/shots/26428736-Mons-perfume-space-animation) | vídeo | Lista em serifa gigante com bolinha seguindo o cursor | Lista de fragrâncias com prévia que segue o cursor |
| 8 | Modern perfume hero, SamSY | [link](https://dribbble.com/shots/26137442-Modern-perfume-website-with-hero-animation) | vídeo | Coleção escura com fotos quentes em grade | Seção de lugares/ingredientes escura |
| 9 | Midnight Bloom, Maks Kostyniuk | [busca](https://dribbble.com/search/perfume-website) | foto | Fundo saturado escuro, serifa fina gigante | Tema escuro da fragrância FUMO |
| 10 | Lumé Perfume, Design Monks | [busca](https://dribbble.com/search/perfume-website) | foto | Frasco grande à esquerda, título serifado à direita, muito respiro | Bloco de compra |
| 11 | An Evening in October, Design Monks | [busca](https://dribbble.com/search/perfume-website) | foto | Seda e flor em luz de fim de tarde | Clima da fragrância ÂMBAR |
| 12 | Fruit Frequency, Dmytro Demianenko | [busca](https://dribbble.com/search/fragrance-landing-page) | foto | Cor de fundo própria por sabor | Página inteira muda de cor por fragrância |

**Síntese**
- Funciona no nicho: frasco centralizado com palavra gigante atrás; notas em linhas finas; serifa itálica pra dar voz.
- Ninguém faz: (1) o visitante **borrifar** a página; (2) a página inteira virar outra cor e outro clima quando troca o perfume.

## Motionsites

- **Kicklab, seletor de cores** ([link](https://motionsites.ai/design/sneaker-colourway-selector)), prompt grátis lido inteiro. Adaptado: tema de cores por item animado com `@property` (1,1 s), roda do mouse troca um item por vez, nome gigante atrás do produto, fatos no canto, seletor redondo embaixo, barra de compra no rodapé do palco.

## NãoCodei (free-code JS)

- 05 Máscara que revela: círculo `clip-path` abrindo com a rolagem → transição para a seção de compra.
- 08 Objeto que gira: rotação ligada à rolagem → frasco 3D gira enquanto a pessoa rola.
- 23 Painéis que expandem: painéis que abrem no hover → os 4 lugares por trás das fragrâncias.
- 36 Gotas que se fundem: `blur + contrast` (metaball) → gotas no loader.
