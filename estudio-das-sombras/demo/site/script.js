(() => {
  const SABORES = [
    { id: 'calabresa', nome: 'Calabresa', preco: 44, massa: 'Molho, muçarela, calabresa e cebola roxa', base: '#f3c25b' },
    { id: 'marguerita', nome: 'Marguerita', preco: 42, massa: 'Molho, muçarela, tomate e manjericão', base: '#f5cf73' },
    { id: 'portuguesa', nome: 'Portuguesa', preco: 48, massa: 'Presunto, ovo, cebola, ervilha e azeitona', base: '#f2c766' },
    { id: 'frango', nome: 'Frango com requeijão', preco: 49, massa: 'Frango desfiado, requeijão e milho', base: '#f6d583' },
    { id: 'queijos', nome: 'Quatro queijos', preco: 52, massa: 'Muçarela, provolone, gorgonzola e parmesão', base: '#f8dc8c' },
    { id: 'banana', nome: 'Banana com canela', preco: 40, massa: 'Banana, muçarela, açúcar e canela', base: '#f4cd7c' },
  ];
  const TAMANHOS = [{ id: 'broto', nome: 'Broto', fatias: 4, k: 0.68, r: 0.78 }, { id: 'media', nome: 'Média', fatias: 6, k: 0.85, r: 0.89 }, { id: 'grande', nome: 'Grande', fatias: 8, k: 1, r: 1 }];
  const $ = (id) => document.getElementById(id), real = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), sabor = (id) => SABORES.find((s) => s.id === id);
  const estado = { tamanho: 'grande', metades: ['calabresa', 'marguerita'], lado: 0, itens: [] };
  try { Object.assign(estado, JSON.parse(sessionStorage.getItem('forno') || '{}')); } catch { /* sem memória do navegador: começa do zero */ }

  // Sorteio com semente: a mesma pizza sai sempre igual.
  const sorteio = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)), ((s ^= s >>> 16) >>> 0) / 4294967296);
  const pontos = (n, raio, semente, min) => { const r = sorteio(semente), p = []; for (let t = 0; p.length < n && t < n * 60; t++) { const a = r() * 6.283, d = Math.sqrt(r()) * raio, x = Math.cos(a) * d, y = Math.sin(a) * d; if (p.every((q) => Math.hypot(q[0] - x, q[1] - y) > min)) p.push([x, y, r() * 360, r()]); } return p; };
  const g = (ps, f) => ps.map(([x, y, a, k], i) => `<g class="ing" style="--i:${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})">${f(k)}</g>`).join('');
  const COBERTURA = {
    calabresa: () => g(pontos(17, 136, 11, 40), (k) => `<circle r="19" fill="#8f1f14"/><circle r="17" fill="#c23a22"/><circle cx="-5" cy="-4" r="3" fill="#e9897a"/><circle cx="6" cy="3" r="2.400" fill="#e9897a"/><circle cx="-1" cy="8" r="2" fill="#8f1f14"/><circle cx="${4 + k * 3}" cy="-8" r="2" fill="#8f1f14"/>`) + g(pontos(13, 140, 5, 34), () => '<path d="M-14 0a14 10 0 0 1 28 0" fill="none" stroke="#a04a86" stroke-width="4" stroke-linecap="round"/><path d="M-10 1a10 6 0 0 1 20 0" fill="none" stroke="#e6c3dc" stroke-width="2"/>'),
    marguerita: () => g(pontos(12, 130, 21, 50), () => '<circle r="20" fill="#d9422b"/><circle r="16" fill="#ef6a4c"/><g fill="#f8c6a6"><ellipse cy="-8" rx="3" ry="4.500"/><ellipse cx="8" cy="4" rx="3" ry="4.500" transform="rotate(120 8 4)"/><ellipse cx="-8" cy="4" rx="3" ry="4.500" transform="rotate(-120 -8 4)"/></g>') + g(pontos(15, 138, 8, 40), (k) => `<g transform="scale(${0.9 + k * 0.4})"><path d="M-17 0C-8-13 8-13 18 0 8 12-8 12-17 0Z" fill="#2c7a43"/><path d="M-15 0h30" stroke="#8cc68e" stroke-width="1.600"/></g>`),
    portuguesa: () => g(pontos(11, 128, 31, 48), () => '<ellipse rx="19" ry="16" fill="#fffdf4"/><circle r="8.500" fill="#f5a81f"/>') + g(pontos(14, 138, 17, 36), () => '<rect x="-12" y="-9" width="24" height="18" rx="4" fill="#e88f8b"/><rect x="-9" y="-6" width="18" height="4" rx="2" fill="#f6bcb6"/>') + g(pontos(16, 140, 44, 26), () => '<circle r="8" fill="#2a2130"/><circle r="3" fill="#8f6f8c"/>') + g(pontos(24, 144, 9, 16), () => '<circle r="4.500" fill="#6aa745"/>'),
    frango: () => g(pontos(28, 138, 51, 26), (k) => `<path d="M-13 3c4-9 ${10 + k * 6}-11 ${20 + k * 6}-5" stroke="#fff3d8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-10 4c4-6 9-8 17-5" stroke="#e8c48d" stroke-width="2" fill="none"/>`) + g(pontos(26, 142, 3, 18), () => '<rect x="-4.500" y="-3.500" width="9" height="7" rx="3" fill="#ffc400"/>') + g(pontos(9, 120, 77, 54), () => '<path d="M-22 0q11-13 22 0t22 0" stroke="#fffdf6" stroke-width="7" fill="none" stroke-linecap="round"/>'),
    queijos: () => g(pontos(16, 132, 61, 36), (k) => `<ellipse rx="${16 + k * 8}" ry="${11 + k * 5}" fill="#fff4cf"/>`) + g(pontos(18, 140, 19, 28), () => '<path d="M-9-6 8-8l3 13-15 4Z" fill="#eef0df"/><circle cx="-2" cy="-1" r="2.600" fill="#5c7f8e"/><circle cx="4" cy="2" r="1.800" fill="#5c7f8e"/>') + g(pontos(16, 140, 88, 30), () => '<ellipse rx="8" ry="5" fill="#cf8a2c" opacity=".55"/>'),
    banana: () => g(pontos(20, 134, 71, 36), () => '<ellipse rx="19" ry="14" fill="#e9b74c"/><ellipse rx="16" ry="11" fill="#fbe7a6"/><g fill="#a4702a"><circle cx="-4" r="1.500"/><circle cx="4" r="1.500"/><circle cy="4" r="1.500"/></g>') + g(pontos(70, 146, 13, 9), () => '<circle r="2" fill="#8a4b20" opacity=".8"/>'),
  };
  let conta = 0;
  function desenha(ids, fatias) {
    const n = `m${++conta}`, bolhas = g(pontos(26, 150, 99, 22), (k) => `<ellipse rx="${8 + k * 10}" ry="${6 + k * 6}" fill="#fff1bf" opacity=".5"/>`);
    const metade = (id, lado) => `<g clip-path="url(#${n}${lado})" class="metade" data-sabor="${id}"><circle r="172" fill="#b9331a"/><circle r="164" fill="${sabor(id).base}"/>${bolhas}${COBERTURA[id]()}</g>`;
    const cortes = Array.from({ length: fatias / 2 }, (_, i) => { const a = (i / (fatias / 2)) * Math.PI + Math.PI / 2, x = Math.cos(a) * 192, y = Math.sin(a) * 192; return `<path d="M${-x} ${-y}L${x} ${y}" stroke="#7a3a14" stroke-width="2.400" opacity=".55"/>`; }).join('');
    const crosta = Array.from({ length: 22 }, (_, i) => { const a = (i * 2.399), x = Math.cos(a) * 190, y = Math.sin(a) * 190; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${7 + (i % 4) * 3}" ry="5" transform="rotate(${((a * 57.300) + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#a8602a" opacity="${0.25 + (i % 3) * 0.13}"/>`; }).join('');
    return `<defs><clipPath id="${n}0"><rect x="-220" y="-220" width="220.500" height="440"/></clipPath><clipPath id="${n}1"><rect x="-.5" y="-220" width="221" height="440"/></clipPath><radialGradient id="${n}g"><stop offset=".8" stop-color="#eab566"/><stop offset=".92" stop-color="#d99445"/><stop offset="1" stop-color="#b56e2c"/></radialGradient></defs><circle r="204" fill="url(#${n}g)"/>${crosta}${metade(ids[0], 0)}${metade(ids[1], 1)}${cortes}`;
  }
  const precoDe = (ids, tam) => Math.round(Math.max(...ids.map((i) => sabor(i).preco)) * TAMANHOS.find((t) => t.id === tam).k);
  const nomeDe = (ids) => (ids[0] === ids[1] ? sabor(ids[0]).nome : `Meia ${sabor(ids[0]).nome.toLowerCase()}, meia ${sabor(ids[1]).nome.toLowerCase()}`);
  const guarda = () => { try { sessionStorage.setItem('forno', JSON.stringify(estado)); } catch { /* segue sem guardar */ } };

  function pinta(mudou) {
    const t = TAMANHOS.find((x) => x.id === estado.tamanho), svg = $('pizza');
    svg.innerHTML = `<g class="disco" style="transform:scale(${t.r})">${desenha(estado.metades, t.fatias)}</g>`;
    svg.setAttribute('aria-label', `Pizza ${t.nome.toLowerCase()}: ${nomeDe(estado.metades)}`);
    $('legenda').textContent = nomeDe(estado.metades); $('preco').textContent = real(precoDe(estado.metades, estado.tamanho));
    document.querySelectorAll('[data-lado]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.lado === estado.lado)));
    document.querySelectorAll('[data-sabor-op]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.saborOp === estado.metades[estado.lado])));
    if (mudou !== undefined) document.dispatchEvent(new CustomEvent('forno:mudou', { detail: { lado: mudou } }));
    guarda();
  }
  function pedido() {
    const n = estado.itens.length; $('conta').textContent = n; $('vazio').hidden = n > 0; $('soma').hidden = !n;
    $('itens').innerHTML = estado.itens.map((i, k) => `<li><span><strong>${i.nome}</strong><br>${i.tamanho}</span><b>${real(i.preco)}</b><button type="button" data-tira="${k}" aria-label="Tirar ${i.nome}">Tirar</button></li>`).join('');
    $('total').textContent = real(estado.itens.reduce((s, i) => s + i.preco, 0)); guarda();
  }
  function poe(metades, tamanho) { const t = TAMANHOS.find((x) => x.id === tamanho); estado.itens.push({ nome: nomeDe(metades), tamanho: `${t.nome}, ${t.fatias} fatias`, preco: precoDe(metades, tamanho) }); pedido(); document.dispatchEvent(new CustomEvent('forno:entrou')); }

  $('tamanhos').innerHTML = TAMANHOS.map((t) => `<label><input type="radio" name="tamanho" value="${t.id}" ${t.id === estado.tamanho ? 'checked' : ''}>${t.nome}<small>${t.fatias} fatias</small></label>`).join('');
  $('sabores').innerHTML = SABORES.map((s) => `<button type="button" data-sabor-op="${s.id}" aria-pressed="false"><span>${s.nome}</span><span>${real(s.preco)}</span></button>`).join('');
  $('lista').innerHTML = SABORES.map((s) => `<li><svg viewBox="-210 -210 420 420" aria-hidden="true">${desenha([s.id, s.id], 8)}</svg><div><h3>${s.nome}</h3><p>${s.massa}</p></div><button type="button" data-inteira="${s.id}" aria-label="Pôr ${s.nome} inteira no pedido">${real(s.preco)}</button></li>`).join('');
  document.addEventListener('change', (e) => { if (e.target.name === 'tamanho') { estado.tamanho = e.target.value; pinta(-1); } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.lado) { estado.lado = +d.lado; pinta(); }
    if (d.saborOp) { const l = estado.lado; estado.metades[l] = d.saborOp; pinta(l); }
    if (b.id === 'por') poe(estado.metades, estado.tamanho);
    if (d.inteira) poe([d.inteira, d.inteira], estado.tamanho);
    if (d.tira) { estado.itens.splice(+d.tira, 1); pedido(); $('conversa').hidden = true; }
    if (b.id === 'conferir') {
      const c = $('conversa'), nome = $('nome').value.trim(), modo = document.querySelector('[name=modo]:checked').value, obs = $('obs').value.trim(); c.hidden = false;
      $('texto').textContent = estado.itens.length ? [`Oi! ${nome ? `Aqui é ${nome}. ` : ''}Quero fazer este pedido:`, ...estado.itens.map((i) => `1x ${i.nome} (${i.tamanho}), ${real(i.preco)}`), `Total: ${$('total').textContent}`, `Entrega: ${modo.toLowerCase()}`, ...(obs ? [`Observação: ${obs}`] : [])].join('\n') : 'Monte uma pizza para ver o texto do pedido.';
      c.focus();
    }
  });
  pinta(); pedido();
})();
