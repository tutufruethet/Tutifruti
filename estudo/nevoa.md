---
title: NÉVOA
date: 2026-12-15
tags: [pratica, landing, 3d, motion]
---

# NÉVOA

Landing de uma perfumaria de autor (marca de demonstração) com 46 componentes do [Arsenal NÉVOA](../nevoa/ARSENAL.md). Código em `nevoa/`.

## O que funcionou
- **Página que troca de tema inteiro por item:** as 4 cores do tema registradas com `@property` e uma transição de 1,1 s no `:root` (ideia do prompt Kicklab, do Motionsites). Cada fragrância tem os seus 3 neutros + 1 acento, então a [regra da paleta](regras/cor-e-paleta.md) continua valendo.
- **Palco preso na rolagem:** 4 telas de altura, cada tela troca o lugar; o frasco gira com o progresso (NãoCodei 08).
- **Palavra gigante atrás do produto:** TextPressure com Instrument Sans variável (largura e peso), frasco 3D na frente; o vidro deixa a palavra aparecer (Aurélie, Dribbble).
- **Interação assinatura:** segurar o clique borrifa névoa saindo do bico do frasco (posição do bico projetada do 3D para a tela).
- **Frasco de vidro cristal (versão 2, a partir de foto de referência do usuário):** caixa de quinas retas, parede interna para dar espessura, fundo grosso, tubinho do borrifador, anel na cor do acento e rótulo de papel deslocado à direita. O vidro é aditivo (ver [Erros que eu cometia](regras/erros-que-eu-cometia.md)), então o vídeo e a palavra gigante aparecem através dele.
- **Níveis de qualidade:** no celular, sem névoa fluida nem grão, e 3D com DPR menor ([Performance](regras/performance.md)).

## Medido
- Lighthouse no container sem GPU: celular 40 / desktop 60 de performance; acessibilidade 97; boas práticas e SEO 100. Medir de novo em aparelho real depois do deploy.

Related: [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) · [Movimento](regras/movimento.md) · [Erros que eu cometia](regras/erros-que-eu-cometia.md) · [Demo Tutifruti](demo-tutifruti.md)
