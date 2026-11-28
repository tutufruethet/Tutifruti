---
title: Stack de animação (Lenis, GSAP, R3F, Motion)
date: 2026-11-28
tags: [referencia, motion, 3d, scroll]
---

# Stack de animação

Lido direto em lenis.dev, gsap.com, r3f.docs.pmnd.rs e motion.dev, mais o README do Lenis no npm (28/11/2026).

| Lib | Versão | Papel | Quando usar |
|---|---|---|---|
| **Lenis** | 1.3.29 | Scroll suave (<5kb), darkroom.engineering | Todo site com scroll narrativo |
| **GSAP** | 3.15.1 | Timelines, ScrollTrigger, SplitText | Sequências e scroll em JS puro |
| **React Three Fiber** | 9.8.2 (drei 10.7.9, three 0.187) | three.js declarativo em React | Cena 3D dentro de app React |
| **Motion** (ex-Framer Motion) | 14.14.0 | Springs, layout, gestos; `animate()` com 3,2kb | React; micro-interações em JS puro |

## Lenis

```html
<link rel="stylesheet" href="https://unpkg.com/lenis@1.3.29/dist/lenis.css">
<script src="https://unpkg.com/lenis@1.3.29/dist/lenis.min.js"></script>
```

Com GSAP ScrollTrigger (o setup oficial):

```js
const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000)); // segundos para ms
gsap.ticker.lagSmoothing(0);
```

Sem GSAP: `new Lenis({ autoRaf: true })`.

- **Opções:** `lerp` 0.1 (padrão; anula `duration`/`easing`), `duration` 1.2, `smoothWheel` true, `anchors` false (ligue, senão âncoras não funcionam), `allowNestedScroll`, `prevent`, `virtualScroll`.
- **`data-lenis-prevent`** em modais, menus e qualquer área com scroll próprio.
- Respeita `prefers-reduced-motion` sozinho (lerp vira 1, `scrollTo` pula). Use `lenis.prefersReducedMotion` para as suas animações.
- **Limites:** não funciona com CSS scroll-snap (use `lenis/snap`); 60fps no Safari, 30fps em modo economia; para em cima de iframe; `position: fixed` pode atrasar em Mac Safari pré-M1.
- Integração 3D: `r3f-scroll-rig` (14islands).

## GSAP

- **100% grátis** desde a compra pela Webflow, incluindo ScrollTrigger, ScrollSmoother, SplitText, ScrambleText, Flip, DrawSVG, MorphSVG, MotionPath, Draggable/Inertia, Observer, CustomBounce/Wiggle, Physics2D e GSDevTools.
- `npm install gsap`. O registro privado `npm.greensock.com` não é mais necessário (3.13+).
- Com bundler, sempre `gsap.registerPlugin(ScrollTrigger, SplitText)`, ou o tree-shaking remove o plugin.
- **SplitText** substitui o split manual do reveal por linha. **ScrambleText** substitui o embaralhado à mão.

## React Three Fiber

- `<mesh />` vira `new THREE.Mesh()`, sem overhead. `useFrame((state, delta) => …)` roda a cada frame.
- **Par de versões:** fiber@9 só com React 19, fiber@8 só com React 18.
- **Performance:**
  - `frameloop="demand"` + `invalidate()` em cena parada.
  - Reaproveite geometria e material fora do componente.
  - Cada mesh é um draw call: o ideal são algumas centenas, o teto ~1000. Para objetos repetidos, `instancedMesh`.
  - drei: `<Detailed>` (LOD) e `<PerformanceMonitor>` ajustando o `dpr`.
- Teste iOS em aparelho físico: o simulador crasha com WebGL.
- Para página estática sem React, three.js puro continua mais leve.

## Motion

- Pacote `motion`. JS puro: `import { animate, scroll, stagger } from "motion"`.
- `animate(el, {...}, { type: "spring", stiffness: 300 })` faz springs de verdade. Em React, `useSpring(0, { stiffness: 200, damping: 18 })`.
- Ponto forte é React: `layoutId` + `AnimatePresence` (card que vira detalhe), `whileHover`/`whileTap`/`drag`.
- `scroll()` usa ScrollTimeline nativo quando dá.
- No CDN, fixe a versão (`motion@14.14.0`), nunca `latest`.

## Regra de escolha

1. **Página estática (HTML puro):** Lenis + GSAP (ScrollTrigger + SplitText) + three.js puro se tiver 3D.
2. **App React:** Lenis + Motion para UI e layout + R3F para 3D. GSAP só para timeline longa.
3. **Nunca dois donos do mesmo loop:** um `requestAnimationFrame` (o `gsap.ticker` ou o `useFrame`) puxa o `lenis.raf`.

Related: [Movimento](../regras/movimento.md) · [Performance](../regras/performance.md) · [Fundo vivo e 3D](../regras/fundo-vivo-e-3d.md) · [Locomotive](locomotive.md)
