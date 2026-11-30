import '@fontsource/anton/400.css';
import '@fontsource-variable/manrope';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/sections/hero.css';
import '../styles/sections/menu.css';
import '../styles/sections/build.css';
import '../styles/sections/feat.css';
import '../styles/sections/story.css';
import '../styles/sections/where.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { negocio } from '../data/config.js';
import { waLink, split, reduced } from './util.js';
import { initHero } from './sections/hero.js';
import { initMenu } from './sections/menu.js';
import { initBuild } from './sections/build.js';
import { initFeat } from './sections/feat.js';
import { initStory } from './sections/story.js';
import { initWhere } from './sections/where.js';

gsap.registerPlugin(ScrollTrigger);
const noMotion = reduced();
if (noMotion) document.documentElement.classList.add('no-motion');

// links do negócio
document.querySelectorAll('[data-wa]').forEach((a) => (a.href = waLink()));
document.querySelectorAll('[data-ifood]').forEach((a) => (a.href = negocio.ifood));
document.querySelectorAll('[data-maps]').forEach((a) => (a.href = negocio.mapsLink));
document.querySelectorAll('[data-insta]').forEach((a) => { a.href = `https://instagram.com/${negocio.instagram}`; a.textContent = `@${negocio.instagram} ↗`; });
document.querySelector('[data-phone]').textContent = negocio.telefoneExibicao;
document.querySelector('[data-year]').textContent = new Date().getFullYear();
const clock = document.querySelector('[data-clock]');
const tick = () => (clock.textContent = `Recife ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Recife', hour: '2-digit', minute: '2-digit' }).format(new Date())}`);
tick(); setInterval(tick, 30000);

initMenu();
initBuild();
initFeat();
initStory();
initWhere();

// scroll suave
if (!noMotion) {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    e.preventDefault(); lenis.scrollTo(id, { offset: -60 });
  }));
}

// nav: some ao descer, volta ao subir
const nav = document.querySelector('[data-nav]');
let lastY = 0;
window.addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('is-solid', y > 80);
  nav.classList.toggle('is-hidden', y > lastY && y > 400);
  lastY = y;
}, { passive: true });

// títulos: reveal letra a letra
document.querySelectorAll('[data-split]').forEach((el) => {
  const chars = split(el);
  if (noMotion) return;
  const isHero = el.classList.contains('hero__title');
  gsap.from(chars, {
    yPercent: 115, rotate: 6, duration: 1.1, ease: 'expo.out', stagger: isHero ? 0.06 : 0.025, delay: isHero ? 0.2 : 0,
    scrollTrigger: isHero ? undefined : { trigger: el, start: 'top 85%' },
  });
});
if (!noMotion) {
  gsap.from('.hero__lead, .hero__ctas, .hero__kicker', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.6 });
  gsap.utils.toArray('.card').forEach((c, i) => gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', delay: (i % 4) * 0.08, scrollTrigger: { trigger: c, start: 'top 90%' } }));
}

initHero().then(() => ScrollTrigger.refresh());
