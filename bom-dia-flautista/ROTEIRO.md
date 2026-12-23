# Bom dia, flautista

Curta vertical (1080×1920, 30 fps, 2:02) em 2D desenhado por código.

**Regra do filme:** o mundo é teal apagado; só o que foi verdade brilha em âmbar.

## Decisões
- 2D chapado, contorno grosso e olhos grandes, com luz de cinema: foco raso, contraluz, flare anamórfico, grão.
- Tudo é função do tempo (`desenha(t)`): o render é sempre idêntico. Nada de imagem parada com zoom.
- Pele humana nos dois; o código de cor fica na roupa e na luz: Caio veste teal, Lia veste âmbar. Quando a aposta aparece, o âmbar some; no ato 5 ele volta, só no que foi real.
- A pose de tocar foi medida em fotos de flautistas reais (ombro, cotovelo, pulso, palma e dedos).
- Dedos, corpo e respiração seguem as notas da trilha (`js/musica.js`).
- A trilha original não tem erro: em 0:58 entra uma nota quebrada, 1s de silêncio e o recomeço. A vinheta final foi cortada.
- Três falas apenas. O ato 3 é só flauta e o final é silêncio.

## Planos
| Tempo | Plano |
|---|---|
| 0:00 | Geral do palco. Caio entra andando, câmera avança devagar. |
| 0:08 | Médio: ele para, respira, olha para a porta lateral. |
| 0:10 | Subjetivo: a porta vazia. "Ela sempre entrava por ali." (pausa da trilha) |
| 0:12 | Close: a esperança cai do olhar. |
| 0:14 | 6:00, o celular acende: "bom dia, flautista". Caio sorri no travesseiro. |
| 0:18 | Cantina: um café para dois. |
| 0:22 | Corredor: Lia corre com a partitura; as mãos se encostam. |
| 0:27 | Ensaio de madrugada: ela escuta sentada no chão. |
| 0:35 | Só as mãos nas chaves. Depois o rosto, olhos fechados. |
| 0:45 | Lia nasce da poeira, em âmbar, na plateia vazia. |
| 0:50 | A música cresce: mensagens empilhadas, riso, corrida, silhueta. |
| 0:58 | A nota errada. Silêncio. Ele respira e recomeça. |
| 1:06 | Ela dorme no ombro dele. A porta se abre, o palco inteiro vira âmbar, e ela volta a ser poeira. |
| 1:19 | Ele sai do palco e senta na escada dos fundos. |
| 1:28 | O celular acende com a mensagem da aposta (segunda pausa). Ele não abre. |
| 1:31 | A câmera segura o rosto. "Eu era uma aposta." |
| 1:40 | As lembranças reais, em ordem, do ângulo que ele não viu: o olhar dela. |
| 1:52 | "bom dia, flautista". Sem resposta. |
| 2:00 | Preto. Silêncio desde 1:59. |

## Arquivos
- `index.html`: timeline HyperFrames (áudio, legendas e filme).
- `js/base.js`: matemática, cor, câmera 3D, luz, grão. `js/elenco.js`: Caio, Lia, mãos, flauta. `js/cenarios.js`: os lugares. `js/planos.js`: atuação e efeitos comuns. `js/ato1.js` a `js/ato5.js`: a decupagem.
- `assets/audio/` e `renders/`: fora do repositório (trilha, vozes e MP4). Sem eles o filme abre mudo.
- Renderizar: `npm run render`.
