---
title: Filme da Dashy (Remotion)
date: 2026-12-23
tags: [pratica, video, remotion]
---

# Filme da Dashy (Remotion)

Filme de lançamento de 50 s em [dashy-video/](../dashy-video/README.md): "você abre esta página trinta vezes por dia; ela nunca foi sua". Primeira peça em **vídeo**, com voz, trilha e efeitos.

| Parte do filme | Regra aplicada |
|---|---|
| Palavra gigante atrás da barra de busca, no lugar do logo | [Tipografia](regras/tipografia.md) |
| Ato cinza em fonte padrão; a tipografia da marca só entra quando a página vira "sua" | [Tipografia](regras/tipografia.md) |
| Neutros da interface + 1 acento; a cor vem das fotos em tela cheia | [Cor e paleta](regras/cor-e-paleta.md) |
| Chegadas em expo-out, câmera em in-out, cards na mola do próprio produto | [Movimento](regras/movimento.md) |
| Fotos que ganham profundidade, água, névoa e chuva | [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) |

## O que aprendi
- **Foto + mapa de profundidade = câmera dentro da foto.** O shader marcha do perto para o longe e respeita oclusão; dilatar o mapa alguns pixels esconde o rastro atrás das silhuetas. Um modelo pequeno (Depth Anything V2 Small) gera o mapa em 3 s por foto, sem GPU.
- **Renderizar o fundo antes, como vídeo**, deixa a montagem leve e o estúdio fluido. O vidro (`backdrop-filter`) funciona por cima do vídeo, desde que nenhum pai tenha `opacity`, `filter` ou `clip-path` sem o fundo junto.
- **Voz sintética em português escorrega para Portugal.** O texto sai certo e o sotaque não. O que resolveu: medir "dia/de/te" (o chiado do *dʒ/tʃ*) e montar a referência só com trechos que já saíram brasileiros.
- **Nome em cima de nome:** o texto que sai precisa terminar antes do que entra; 0,3 s de sobreposição já vira borrão.
- **Letra encoberta vira outra letra:** com a perna do *g* atrás da barra, "agora" lia "aqora". Palavra apoiada em objeto precisa mostrar a perna inteira.
- **Rima de quadro:** "Até agora." sobre a barra cinza e "A nova Dashy." sobre a barra de vidro ocupam o mesmo lugar. A troca se explica sozinha.
- **O logo pode contar a frase:** o símbolo é um ponto com um D em volta, então o ponto final do texto virou o logo.

Related: [Vídeo e som](regras/video-e-som.md) · [Movimento](regras/movimento.md) · [Fundo vivo e 3D](regras/fundo-vivo-e-3d.md) · [Football Legacy](football-legacy.md)
