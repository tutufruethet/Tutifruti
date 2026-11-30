import { negocio, precosDefinidos } from '../data/config.js';

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const waLink = (texto = 'Olá, Skizzes! Quero fazer um pedido.') =>
  `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(texto)}`;
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const exemplo = !precosDefinidos;

// divide o texto em letras dentro de uma máscara (reveal letra a letra)
export function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map((w) =>
    `<span class="split-line" aria-hidden="true">${[...w].map((c) => `<span class="split-char">${c}</span>`).join('')}</span>`
  ).join(' ');
  return el.querySelectorAll('.split-char');
}

const camadaClasse = { pao: 'pao', carne: 'carne', queijo: 'queijo', bacon: 'bacon', alface: 'alface', tomate: 'tomate', cebola: 'cebola', molho: 'molho', picles: 'picles' };
// desenha a pilha de cima para baixo: primeira camada da lista = base
export function stackHTML(camadas) {
  const top = [...camadas].reverse();
  return top.map((c, i) => {
    if (c === 'pao') return `<i class="l-pao-${i === 0 ? 'top' : 'bot'}"></i>`;
    return `<i class="l-${camadaClasse[c] || c}"></i>`;
  }).join('');
}
