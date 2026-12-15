# NÉVOA

Landing page de uma perfumaria de autor (marca de demonstração): quatro perfumes, cada um nascido de um lugar.

- **Stack:** Vite + React 19 + TypeScript + Tailwind v4, three.js (React Three Fiber), GSAP, Motion, Lenis.
- **Componentes:** 46 do [arsenal](ARSENAL.md) (Magic UI, Aceternity, React Bits, Motion Primitives, Animate UI, Kibo UI, Origin UI, shadcn/ui).
- **Referências e copy:** [referencias.md](referencias.md) · [copy.md](copy.md)

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Publicar na Vercel

1. Suba a pasta `nevoa/` num repositório (ou use este, apontando a raiz do projeto para `nevoa`).
2. Na Vercel: **Add New → Project**, escolha o repositório, **Root Directory: `nevoa`**.
3. Framework: Vite (detectado). Build `npm run build`, saída `dist`. Deploy.
4. Depois do deploy, rode o PageSpeed Insights no link público para medir a performance real.

## Pendências antes de publicar

Tudo marcado `[INSERIR]` no site. Dados em `src/nevoa/dados.ts` (`PENDENTE`) e nos textos das seções.

- Número do WhatsApp (hoje o link abre a escolha de contato) e e-mail, Instagram.
- Preço, ml dos 3 tamanhos, prazo de envio, formas de pagamento.
- Fixação testada, política de troca, se existe kit de amostras.
- 5 depoimentos reais, número de clientes, nota média, lojas e imprensa.
- Link da política de privacidade (newsletter).
- **Mídia de campanha:** foto/vídeo real do frasco. Hoje o frasco é 3D procedural e os lugares são vídeos do Mixkit (licença livre).

### Prompts para gerar a mídia em IA

- **Imagem (por fragrância):** `Frasco de perfume retangular de vidro grosso com cantos arredondados e tampa cilíndrica preta, líquido azul-gelo translúcido, rótulo creme escrito "sal", sobre pedra molhada numa praia de inverno com névoa baixa, luz fria lateral das 7h, lente 85mm, f/2.8, fundo desfocado, foto editorial de campanha, 4:5`
- **Vídeo (5–8 s, loop):** `Mesmo frasco sobre a pedra, névoa passando devagar da esquerda para a direita, câmera em dolly-in lento de 10 cm, gotas de borrifo no ar contra a luz, sem pessoas, loop contínuo`
- Troque mar/pedra/luz pelos outros lugares: figueira ao meio-dia (folhas, sombra verde), capela fechada (pedra, vela, incenso), pele às seis da tarde (luz dourada baixa, mel).
