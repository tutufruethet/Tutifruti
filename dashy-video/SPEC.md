# SPEC · Trinta

```text
GOAL:    a pessoa abre uma aba nova e sente falta da Dashy
OUTPUT:  Remotion (UI, tipografia, montagem, som) + HyperFrames (mundos vivos), 1920x1080, 60 fps
TIME:    50 s x 60 = 3000 frames; 120 BPM, 30 frames por tempo, 120 por compasso
VOICE:   feminina, português do Brasil; a voz é o relógio (src/tempo.ts): imagem corta na palavra que ela diz

LOOK:    chão: foto em tela cheia, nunca vazio escuro. Ato 1: #202124 (a página cinza real do navegador)
         tinta #f4f5fa, apagado #b4bac8, fraco #9099ac; acento #8b9cff em UM ponto por plano
         display: Bricolage Grotesque 500 (opsz 96, wdth 100), tracking -0.045em, 8-15% da altura
         voz: a mesma família em wdth 78, peso 300, para a segunda linha (é a assinatura da marca)
         UI: Instrument Sans 400/500. Ato 1 usa Roboto de propósito: fonte padrão = não é sua
         vidro: rgba(16,18,28,.5), blur 22px, borda branca 12%, raio 22px (tokens lidos do site)
         profundidade: foto + mapa de profundidade, câmera anda 6-16%; grão 2%, vinheta 12%

OBJECTS: aba cinza do Chrome; barra de abas; barra de busca; cards reais da V2 (comando, clima, links,
         tarefas, abas, agenda, som, notas, relógio, timer, citação, contagem, palavras), dock, assistente,
         cursor grande (54 px); o símbolo da marca: um ponto (você) com o D em volta

MOTION:  chegada expo-out (.16,1,.3,1), 0,9-1,2 s; câmera in-out (.76,0,.24,1), 0,6-0,8 s;
         cards na mola do produto (stiffness 280, damping 30, massa .8); escalonado 60-90 ms;
         saídas 45% mais curtas; título pousado não se mexe
```

## Planos

| # | t (s) | movimento herói | na tela | na voz | passa a vez por |
|---|---|---|---|---|---|
| 1 | 0,0-3,1 | cada palavra falada é um Ctrl+T: 1→30 abas | Você · abre · esta · página · trinta · vezes · por · dia. | a mesma frase, no corte | recuo da câmera |
| 2 | 3,1-5,3 | recuo até a parede de 30 páginas iguais; as duas frases são duas fileiras exatas | Ela nunca foi sua. | idem | entrar na aba "sua." |
| 3 | 5,3-7,5 | a barra ganha foco e responde | Até agora. / "minha." | Até agora | Enter: a barra abre |
| 4 | 7,5-14 | a barra vira o mundo; o nome entra onde ficaria o logo; os cards pousam EM VOLTA do título | A nova Dashy. / Um dashboard lindo. Feito em volta de você. | Essa é a nova Dashy: um dashboard lindo, feito em volta de você | troca na batida |
| 5 | 14-18 | 8 céus, um por tempo; cards travados | Qualquer wallpaper. | idem | o substantivo rola |
| 6 | 18-20,5 | 5 visuais reais: Glass, Frost, Ink, Tint, Paper | Qualquer visual. | idem | o substantivo rola |
| 7 | 20,5-24 | o cursor arrasta um card; 3 layouts | Qualquer layout. | Qualquer layout. Do seu jeito | clique numa aba do topo |
| 8 | 24-30 | íris a partir do clique: Focus → Work → Weekend; a noite cai e o relógio corre | Um clique e o dia muda de forma. | + No fim de semana, nada te cobra | noite |
| 9 | 30-36 | a frase é digitada; cada passo marcado pousa um card | Fale com a sua IA. | + Monta a minha viagem pro Japão | o "ok" do passo Wallpaper |
| 10 | 36-42 | Tóquio nasce do "ok"; a câmera entra na rua, cards em profundidades diferentes | Veja aparecer. / ありがとう → おはよう | E veja tudo aparecer. Até como agradecer em japonês | Ctrl+T |
| 11 | 42-45,2 | a aba nova se desenrola no amanhecer | Abra uma nova aba. Volte pra casa. | idem | o ponto final fica |
| 12 | 45,2-50 | o ponto vira a esfera e o D nasce em volta | Dashy · A nova versão chega em janeiro de 2027 · dashyapp.com | Dashy. Chega em janeiro | segura 2 s |

## Fatos usados (todos lidos em dashyapp.com, 23/12/2026)
- "You open this page thirty times a day. It has never been yours. Until now." / "Make it yours."
- "A beautiful dashboard. Built around you." / "Any wallpaper. Any look. Any layout." (8, 5 e 3)
- "One click and the whole day changes shape." com as páginas Focus, Work e Weekend
- "Say it to your AI. Watch it appear." com o pedido "Set up my Japan trip. I fly to Tokyo on the 25th."
- "Open a new tab. Come home." / a nova Dashy chega em janeiro de 2027
- **Fora do filme:** nota de avaliação (o site e a loja mostravam valores diferentes no dia) e preço (ainda não publicado).
- **Ajuste consciente:** o site mostra "Sep 25" num lugar e "Jan 15" em outro; aqui tudo é 25 de janeiro
  (o filme se passa em 1º de janeiro de 2027: 24 dias). Clima de Tóquio em valor de inverno, ilustrativo.

## BANNED
vazio escuro com coisinha flutuando · glow, neon, partículas · gradiente roxo→azul · tudo centralizado ·
tudo em fade-up · título que continua deslizando · três cards em fila · UI inclinada em 3D · logo no canto ·
título sobre print escurecido · emoji como ícone · "revolucione", "sem esforço", "em segundos"

## QA (segundos que provam)
0 (miniatura densa) · 3,0 (30 abas) · 5,0 (parede legível) · 6,9 ("agora" com o g inteiro) · 9,0 ("A nova Dashy." sobre a barra de vidro, no mesmo quadro do "Até agora.") · 12,7 (cards em volta) ·
14-17 (um céu por batida) · 19,2 (Ink) · 21,6 (arraste sem cruzar o título) · 29,4 (noite) · 35,7 (passos) ·
36,3 (íris) · 40,2 (Tóquio com cards, 44 px de margem) · 44,8 (casa) · 46,5 (D abraça o ponto) · 49 (assinatura)
