import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from '../util.js';

function canUse3D() {
  if (reduced()) return false;
  const params = new URLSearchParams(location.search);
  if (params.has('no3d')) return false;
  const weak = (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
  if (weak) return false;
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export async function initHero() {
  const hero = document.querySelector('[data-hero]');
  const canvas = hero.querySelector('[data-burger]');
  const labels = hero.querySelectorAll('.hero__layers span');
  if (!canUse3D()) return;

  const { createBurger } = await import('../three/burger.js'); // three só carrega se for usar
  const burger = createBurger(canvas);
  document.documentElement.classList.add('has-3d');

  new IntersectionObserver(([e]) => (e.isIntersecting ? burger.start() : burger.stop()), { threshold: 0 }).observe(hero);

  ScrollTrigger.create({
    trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (self) => {
      burger.setProgress(self.progress);
      const ex = Math.sin(self.progress * Math.PI);
      labels.forEach((l, i) => { l.style.opacity = Math.max(0, Math.min(1, ex * 2 - i * 0.15)); });
    },
  });
  gsap.to(hero.querySelector('.hero__copy'), { yPercent: -18, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '45% top', scrub: true } });

  if (matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (e) => burger.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
  }
}
