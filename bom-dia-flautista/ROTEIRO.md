# Bom dia, flautista

Curta vertical (1080×1920, 30 fps, 2:02) em 2D desenhado por código.

**Regra do filme:** o mundo é teal apagado; só o que foi verdade brilha em âmbar.

## Decisões
- 2D chapado, contorno grosso e olhos grandes, com luz de cinema: foco raso, contraluz, flare anamórfico, grão.
- Tudo é função do tempo (`desenha(t)`): o render é sempre idêntico. Nada de imagem parada com zoom.
- Pele humana nos dois; o código de cor fica na roupa e na luz: Caio veste teal, Lia veste âmbar. Quando a aposta aparece, o âmbar some; no ato 5 ele volta, só no que foi real.
- A pose de tocar foi medida em fotos de flautistas reais (ombro, cotovelo, pulso, palma e dedos).
- Dedos, corpo e respiração seguem as notas da trilha (`js/musica.js`).
- **Ordem cronológica:** a história deles, a aposta, o palco, a música. A trilha só existe quando ele toca: baixinho no ensaio e inteira na apresentação.
- Depois da aposta as lembranças voltam **sem cor**, porque ele acha que foi tudo mentira. A música devolve a cor ao que foi real.
- A plateia está cheia e sem cor; só a cadeira dela está vazia.
- A trilha original não tem erro: em 1:29 entra uma nota quebrada, 1s de silêncio e o recomeço. A trilha foi encurtada em trechos inteiros e a vinheta final, cortada.
- Caio e Lia narram em primeira pessoa até a música começar. Dali em diante, ninguém fala.

## Planos
| Tempo | Plano | Narração |
|---|---|---|
| 0:00 | 6:00, o celular acende. | Lia: "Bom dia, flautista." |
| 0:03 | O sorriso no travesseiro. | "Todo dia, seis da manhã." |
| 0:05 | Um café para dois; a espuma no lábio. | "A gente dividia o mesmo café." |
| 0:11 | Lia corre com a partitura; as mãos se encostam. | Lia: "Eu atravessava a faculdade só pra levar a partitura dele." |
| 0:16 | Os bons-dias se empilham; riem; correm juntos. | |
| 0:21 | Ensaio de madrugada. O olhar dela. | "De madrugada, eu ensaiava. E ela ficava." |
| 0:28 | Ela dorme no ombro dele. | "Uma noite, ela dormiu no meu ombro. Eu nem me mexi." |
| 0:33 | Bastidores: de terno, ansioso, feliz. | |
| 0:38 | A mensagem da aposta. A cor morre. | |
| 0:42 | A câmera segura o rosto. | "Eu era uma aposta." |
| 0:51 | Ele pega a flauta. | |
| 0:53 | Entra no palco com a plateia cheia. Entre os passos, as lembranças sem cor. | eco de "bom dia, flautista" |
| 1:02 | A porta lateral, vazia. | "Ela sempre entrava por ali." |
| 1:08 | Leva a flauta à boca, respira. **A música começa em 1:10.** | |
| 1:18 | Na cadeira vazia, ela nasce da poeira. | |
| 1:29 | A nota errada. Silêncio. Ele recomeça. | |
| 1:33 | A porta se abre; o palco vira âmbar; ela volta a ser poeira. | |
| 1:42 | As lembranças reais, do ângulo que ele não viu, recuperam a cor. | |
| 1:55 | "bom dia, flautista". Sem resposta. | |
| 2:00 | Preto. Silêncio desde 1:59. | |

## Arquivos
- `index.html`: timeline HyperFrames (áudio, legendas e filme).
- `js/base.js`: matemática, cor, câmera 3D, luz, grão. `js/elenco.js`: Caio, Lia, mãos, flauta. `js/cenarios.js`: os lugares. `js/planos.js`: atuação e efeitos comuns. `js/ato1.js` a `js/ato5.js`: os planos. `js/montagem.js`: a ordem do filme (mexa aqui para trocar a sequência).
- `assets/audio/` e `renders/`: fora do repositório (trilha, vozes e MP4). Sem eles o filme abre mudo.
- Renderizar: `npm run render`.
