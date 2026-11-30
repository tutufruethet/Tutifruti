import { gsap } from 'gsap';
import { cardapio, categorias } from '../../data/config.js';
import { brl, stackHTML, exemplo, reduced } from '../util.js';

function media(item) {
  if (item.tipo === 'fritas') return '<div class="fritas"></div>';
  if (item.tipo === 'bebida') return '<div class="bebida"></div>';
  return `<div class="stack">${stackHTML(item.camadas)}</div><span class="card__shadow"></span>`;
}

export function initMenu() {
  const grid = document.querySelector('[data-menu]');
  const filters = document.querySelector('[data-filters]');
  grid.innerHTML = cardapio.map((it) => `
    <li class="card" data-cat="${it.categoria}">
      <div class="card__media" role="img" aria-label="Ilustração provisória: ${it.nome}. Foto final: ${it.foto}">
        ${media(it)}
        <span class="card__tag mono">${it.exemplo ? 'Exemplo · ' : ''}${it.foto}</span>
        <span class="stamp">${brl(it.preco).replace(',00', '')}</span>
      </div>
      <h3>${it.nome}</h3>
      <p>${it.desc}</p>
    </li>`).join('');

  const cats = ['Tudo', ...categorias];
  filters.innerHTML = cats.map((c, i) => `<button class="chip" role="tab" aria-selected="${i === 0}" data-cat="${c}">${c}</button>`).join('');
  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip'); if (!btn) return;
    filters.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-selected', b === btn));
    const cat = btn.dataset.cat;
    const cards = [...grid.children];
    cards.forEach((c) => c.classList.toggle('is-hidden', cat !== 'Tudo' && c.dataset.cat !== cat));
    if (!reduced()) gsap.fromTo(cards.filter((c) => !c.classList.contains('is-hidden')), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.07, ease: 'expo.out' });
  });
  if (!exemplo) document.querySelectorAll('[data-exemplo-note]').forEach((n) => n.remove());
}
