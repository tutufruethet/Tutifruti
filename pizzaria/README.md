# Nonna · Pizzaria

Landing page de pizzaria com pedido pelo WhatsApp. React + Vite, animações com Motion, scroll suave com Lenis e brasa em WebGL puro.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ (base relativa, serve em qualquer pasta)
```

## Antes de publicar

Troque tudo que está marcado `CONFIRMAR` em [src/data.js](src/data.js): número do WhatsApp, Instagram, cidade, endereço, bairros, horário, preços, números do forno e respostas do FAQ. Em [index.html](index.html), troque `[Cidade]`, `[DOMINIO]` e os dados do JSON-LD; faça o mesmo em `public/robots.txt` e `public/sitemap.xml`.

## Fotos

`tools/recortar-fotos.py` tira o fundo das fotos (preenchimento a partir das bordas) e gera WebP com transparência em 1200 e 640 px. Ajuste os caminhos no topo do script.
