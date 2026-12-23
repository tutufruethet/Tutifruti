# Trinta · filme de lançamento da Dashy V2

Filme de 50 s (1920x1080, 60 fps, narrado em português) sobre a [Dashy](https://www.dashyapp.com/), a extensão que troca a aba nova do Chrome por um dashboard. **Peça não oficial**, feita como estudo: a marca, a interface e os textos originais são da Dashy.

```bash
npm install
npm run dev        # Remotion Studio, para ver e mexer
npm run render     # out/dashy.mp4 (uns 6 min em 4 núcleos)
```

## Como é feito
| Camada | Onde | Com o quê |
|---|---|---|
| Mundos vivos (as 9 fotos viram cena, com câmera, água, névoa, chuva) | `mundos/` → `public/mundos/` | HyperFrames + shader; profundidade por Depth Anything V2 |
| Interface, tipografia, montagem | `src/` | Remotion + React; tokens lidos do site em `src/tema.ts` |
| Voz | `tools/voz.py` → `public/audio/voz/` | Qwen3-TTS (voz sintética, não é a voz de ninguém) |
| Trilha | `tools/trilha.py` → `public/audio/` | síntese em Python, 120 BPM |

História em [STORYLINES.md](STORYLINES.md), plano com números em [SPEC.md](SPEC.md), revisão em [REVIEW.md](REVIEW.md).

## Mudar as coisas
- **Ritmo:** `src/tempo.ts` é o relógio de tudo (cenas, voz, efeitos). O que tem ♪ também está em `tools/trilha.py`.
- **Texto na tela:** nas cenas, em `src/cenas/`. **Cores e fontes:** `src/tema.ts`.
- **Voz:** edite `FALAS` em `tools/voz.py`, rode `gerar`, escolha os takes e rode `tratar`.
- **Outra trilha:** troque `public/audio/trilha.mp3`; o volume baixa sozinho quando a voz entra.
- **Mundos em qualidade máxima:** os do repositório são versões leves; `tools/mundos.sh` refaz em alta.

## Créditos e licenças
- **Fotos (Unsplash):** Taylor Keeran (serra), Dan Otis (pinheiros), Andrew Svk (dunas), Joseph Barrientos (oceano), Vincent Guth (aurora), Zac Ong (cidade), André Düsel (lago), Nathan Anderson (Via Láctea), Jezael Melgoza (Tóquio).
- **Fontes (OFL):** Bricolage Grotesque, Instrument Sans, Noto Sans JP (subconjunto). Roboto (Apache 2.0). **Ícones:** Lucide (ISC).
- **Efeitos sonoros:** Pixabay Content License, do pacote HyperFrames, recortados.
- **Remotion:** grátis para pessoas e empresas de até 3 pessoas; acima disso precisa de [licença](https://remotion.dev/license).
