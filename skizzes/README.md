# Hamburgueria Skizzes

Site da Skizzes (Recife/PE): Vite + JS puro, GSAP/ScrollTrigger, Lenis e three.js só no hero.

```bash
npm i && npm run dev      # desenvolvimento
npm run build && npm run preview
```

- Dados do negócio, cardápio e preços: `src/data/config.js` (procure `TODO cliente`).
- JSON-LD do restaurante é gerado no build a partir do config (`vite.config.js`).
- Fallback do hero (`public/hero-fallback.webp`) e OG (`public/og.jpg`) foram renderizados do próprio burger 3D.
- `?no3d` na URL força o hero estático (teste do fallback).
- Deploy sugerido: Vercel (framework Vite, build `npm run build`, saída `dist`).
