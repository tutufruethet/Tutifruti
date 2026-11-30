import { configurador, negocio } from '../../data/config.js';
import { brl, stackHTML, waLink } from '../util.js';

export function initBuild() {
  const form = document.querySelector('[data-build-form]');
  const groupsEl = form.querySelector('[data-build-groups]');
  const stack = document.querySelector('[data-build-stack]');
  const totalEl = form.querySelector('[data-build-total]');
  const stampEl = document.querySelector('[data-build-price]');

  groupsEl.innerHTML = configurador.grupos.map((g) => `
    <fieldset class="group">
      <legend>${g.titulo}</legend>
      <div class="opts">
        ${g.opcoes.map((o, i) => `
          <label class="opt">
            <input type="${g.tipo}" name="${g.id}" value="${o.id}" ${g.tipo === 'radio' && i === 0 ? 'checked' : ''} />
            <span>${o.nome}${o.preco ? ` <em>+${brl(o.preco)}</em>` : ''}</span>
          </label>`).join('')}
      </div>
    </fieldset>`).join('');

  const pick = () => {
    const fd = new FormData(form);
    const sel = {};
    let total = configurador.base;
    configurador.grupos.forEach((g) => {
      const ids = fd.getAll(g.id);
      sel[g.id] = g.opcoes.filter((o) => ids.includes(o.id));
      sel[g.id].forEach((o) => (total += o.preco));
    });
    return { sel, total, nome: (fd.get('nome') || '').trim(), obs: (fd.get('obs') || '').trim() };
  };

  let last = '';
  const render = () => {
    const { sel, total } = pick();
    const carnes = parseInt(sel.carne[0]?.id, 10) || 1;
    const queijo = sel.queijo[0]?.id !== 'sem';
    const ex = sel.extras.map((o) => o.id);
    const camadas = ['pao'];
    if (ex.includes('alface')) camadas.push('alface', 'tomate');
    for (let i = 0; i < carnes; i++) { camadas.push('carne'); if (queijo) camadas.push('queijo'); }
    if (ex.includes('bacon')) camadas.push('bacon');
    if (ex.includes('cebola')) camadas.push('cebola');
    if (ex.includes('picles')) camadas.push('picles');
    camadas.push('pao');
    const html = stackHTML(camadas);
    if (html !== last) { stack.innerHTML = html; last = html; }
    totalEl.textContent = brl(total);
    stampEl.textContent = brl(total).replace(',00', '');
  };

  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(waLink(montarMensagem(pick())), '_blank', 'noopener');
  });
  render();
}

export function montarMensagem({ sel, total, nome, obs }) {
  const linha = (g) => sel[g].map((o) => o.nome).join(', ') || 'nenhum';
  return [
    `Olá, ${negocio.nome.replace('Hamburgueria ', '')}! Quero montar meu burger:`,
    '',
    `• Pão: ${linha('pao')}`,
    `• Carne: ${linha('carne')}`,
    `• Queijo: ${linha('queijo')}`,
    `• Extras: ${linha('extras')}`,
    obs ? `• Obs.: ${obs}` : null,
    '',
    `Total estimado: ${brl(total)}`,
    nome ? `Nome: ${nome}` : null,
  ].filter((l) => l !== null).join('\n');
}
