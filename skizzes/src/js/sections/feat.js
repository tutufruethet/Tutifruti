import { gsap } from 'gsap';
import { cardapio } from '../../data/config.js';
import { brl, stackHTML, reduced } from '../util.js';

// TODO cliente: escolher os carros-chefe (ids do cardápio) e as fotos 3:2
const destaques = [
  { id: 'duplo', foto: 'destaque-duplo.webp' },
  { id: 'bacon', foto: 'destaque-bacon.webp' },
  { id: 'classico', foto: 'destaque-classico.webp' },
  { id: 'salada', foto: 'destaque-salada.webp' },
];

export function initFeat() {
  const sec = document.querySelector('[data-feat]');
  const track = sec.querySelector('[data-feat-track]');
  track.innerHTML = destaques.map((d, i) => {
    const it = cardapio.find((c) => c.id === d.id);
    return `
    <article class="slide">
      <div class="slide__text">
        <p class="mono slide__num">(0${i + 1}/0${destaques.length}) Carro-chefe</p>
        <h3 class="slide__name">${it.nome}</h3>
        <p class="slide__desc">${it.desc}</p>
        <span class="stamp">${brl(it.preco).replace(',00', '')}</span>
      </div>
      <div class="ph ph--3x2" role="img" aria-label="Ilustração provisória do ${it.nome}. Foto final: ${d.foto}">
        <div class="stack">${stackHTML(it.camadas)}</div>
        <span class="ph__label mono">FOTO: ${d.foto} · 3:2</span>
      </div>
    </article>`;
  }).join('');

  if (reduced()) return;
  gsap.matchMedia().add('(min-width: 900px)', () => {
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: sec, pin: true, scrub: 0.6, end: () => `+=${dist()}`, invalidateOnRefresh: true },
    });
  });
}
