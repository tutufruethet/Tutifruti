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
| Verde/vermelho para vitória/derrota | Forma: bloco cheio, bloco cinza, só contorno |
| Instalar várias libs de registry em `components/ui` (Magic UI, Aceternity e Origin colidem) | Uma pasta por lib e imports corrigidos ([Arsenal NÉVOA](../../nevoa/ARSENAL.md)) |
| Texto em máscara SVG por data-URI (cai na fonte do sistema) | `clip-path` com `<clipPath>` inline: usa as web fonts da página |
| Letras em `inline-block` soltas (quebram a palavra no meio) | Agrupar as letras por palavra com `white-space: nowrap` |
| `flex-basis: 0` em painéis que viram coluna no celular (somem) | `basis-0` só no `md:` |
| Desfoque gradual fixo embaixo da tela (borra preço e rodapé) | Desfoque no topo, embaixo do menu |
| Máscara de linha com `overflow: hidden` em título com acento (corta o É) | Sem máscara nesse título, ou `padding-top` na linha |
| Canvas WebGL sem barreira de erro (sem WebGL, o app inteiro cai) | Error boundary em volta do canvas; a página continua sem o 3D |
| Vidro com `transmission` do three.js num canvas transparente sobre o site (vira bloco leitoso: a transmissão não enxerga o DOM atrás) | Vidro aditivo: `CustomBlending` que soma só a cor dos reflexos e mantém o alfa. Foto desse vidro se tira no navegador com o fundo junto, não em PNG transparente |

Related: [Football Legacy](../football-legacy.md) · [Cor e paleta](cor-e-paleta.md) · [Tipografia](tipografia.md) · [Checklist de entrega](../checklist-de-entrega.md)
