---
title: Erros que eu cometia
date: 2026-10-10
tags: [regra, design, antipadrao]
---

# Erros que eu cometia

| Erro | Em vez disso |
|---|---|
| Gradiente genérico roxo→azul | Paleta de 3 neutros + 1 acento |
| Cards com sombra e `border-radius` em tudo | Linhas finas, superfícies planas |
| Tudo centralizado | Grid assimétrico, alinhado à esquerda |
| Títulos tímidos (2–3rem) | Display de 8–12vw com convicção |
| Muitas cores e muitos estilos de texto | 2 famílias, 4 estilos |
| Emojis como ícones, glassmorphism sem motivo | Setas tipográficas (↗ ↓), nada decorativo |
| `fade-in` genérico de 0,3s com `ease` | Expo-out de 1s, reveal por linha com máscara |
| Classe CSS própria solta no Tailwind v4 anulando `hidden`/`sm:` | Classes de componente dentro de `@layer components` |
| Máscara de reveal (`overflow:hidden`) cortando o acento de "ANIVERSÁRIO" | `padding-top: .32em; margin-top: -.32em` na máscara |
| Fontes do Google no render do Remotion (o navegador do render não confia no proxy) | Baixar o `.woff2` com curl e carregar com `FontFace` + `delayRender` |
| Verde/vermelho para vitória/derrota | Forma: bloco cheio, bloco cinza, só contorno |

Related: [Football Legacy](../football-legacy.md) · [Cor e paleta](cor-e-paleta.md) · [Tipografia](tipografia.md) · [Checklist de entrega](../checklist-de-entrega.md)
