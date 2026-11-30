import { gsap } from 'gsap';
import { avaliacoes } from '../../data/config.js';

export function initStory() {
  const box = document.querySelector('[data-spot]');
  if (matchMedia('(hover: hover)').matches) {
    const pos = { x: 50, y: 50 }, target = { x: 50, y: 50 };
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 100; target.y = ((e.clientY - r.top) / r.height) * 100;
    });
    gsap.ticker.add(() => {
      pos.x += (target.x - pos.x) * 0.12; pos.y += (target.y - pos.y) * 0.12;
      box.style.setProperty('--x', `${pos.x}%`); box.style.setProperty('--y', `${pos.y}%`);
    });
  } else {
    // no toque, o holofote passeia sozinho pela foto
    gsap.to(box, { '--x': '70%', '--y': '40%', duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }

  const list = document.querySelector('[data-reviews]');
  const items = avaliacoes.length ? avaliacoes : Array.from({ length: 3 }, () => null);
  list.innerHTML = items.map((a) => a ? `
    <li class="review">
      <p class="stars" aria-label="Nota ${a.nota} de 5">${'★'.repeat(a.nota)}${'☆'.repeat(5 - a.nota)}</p>
      <blockquote>“${a.texto}”</blockquote>
      <p class="mono">${a.nome} · Google · ${a.data}</p>
    </li>` : `
    <li class="review review--empty">
      <p class="stars" aria-hidden="true">☆☆☆☆☆</p>
      <blockquote>Espaço reservado. Substituir por avaliação real do Google.</blockquote>
      <p class="mono">[Nome do cliente] · Google</p>
    </li>`).join('');
}
