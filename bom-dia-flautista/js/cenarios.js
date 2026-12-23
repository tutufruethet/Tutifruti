/* Lugares e objetos. Medidas do mundo em metros; 1 unidade do elenco = 0,00176 m. */
const UM = .00176;
function noMundo(g, cam, x, y, z, fn, k = 1) { const p = cam.p(x, y, z); g.save(); g.translate(p[0], p[1]); g.rotate(cam.roll); g.scale(p[2] * UM * k, p[2] * UM * k); fn(g); g.restore(); }
const fundo = (g, a, b) => { const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, a); d.addColorStop(1, b); g.fillStyle = d; g.fillRect(-300, -300, W + 600, H + 600); };

/* ---------- PALCO ---------- q: quanto de âmbar tomou a madeira (0..1); porta: abertura; luzPorta */
function palco(g, cam, t, o = {}) {
  const q = o.q || 0, lp = o.luzPorta == null ? 1 : o.luzPorta, ab = o.porta == null ? .16 : o.porta, L = o.luz == null ? 1 : o.luz;
  const mad = (h, k) => mix(mix(mix('#0c1c1e', '#1e3536', h), mix('#4a2710', '#b06a2a', h), q), C.tinta, k);
  fundo(g, mix('#060f11', '#2a1608', q), mix('#0a1719', '#3c2009', q));
  cam.poli(g, [[-6, 0, 9], [6, 0, 9], [6, 9.5, 9], [-6, 9.5, 9]], mad(.35, .2));
  for (let i = 0; i < 15; i++) { const x = -6 + i * .8, h = hash(i * 3.7), c = 1 - Math.abs(x + .4) / 7.5; cam.poli(g, [[x + .03, 0, 9], [x + .77, 0, 9], [x + .77, 9.5, 9], [x + .03, 9.5, 9]], mad(.15 + .5 * h * c + .35 * c * L, .42 - .3 * c * L), C.tinta, 2); for (let j = 1; j < 5; j++) cam.linha(g, [x + .03, j * 2 - h, 9], [x + .77, j * 2 - h, 9], cor(C.tinta, .7), 2); }
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) { const z0 = -.5 + i * 1.58, z1 = z0 + 1.5, x0 = s * (7.2 - i * .2), x1 = s * (7 - i * .2); cam.poli(g, [[x0, 0, z0], [x1, 0, z1], [x1, 10, z1], [x0, 10, z0]], mad(.12 + hash(i + s * 9) * .28 + i * .05, .5 - i * .04), C.tinta, 3); for (let j = 1; j < 4; j++) cam.linha(g, [x0, j * 2.4, z0], [x1, j * 2.4, z1], cor(C.tinta, .6), 2); } });
  // refletores acústicos no teto
  [[8.1, 7.6], [5.4, 8.3], [2.6, 8.9]].forEach(([z, y], i) => { cam.poli(g, [[-3.6, y, z], [3.6, y, z], [3.2, y + .35, z - 1.3], [-3.2, y + .35, z - 1.3]], mad(.3 + i * .1, .35), C.tinta, 3); [-2.4, 2.4].forEach(x => cam.linha(g, [x, y + .2, z - .6], [x, y + 3, z - .6], cor(C.tinta, .9), 3)); });
  // porta lateral (de onde ela entrava)
  const X0 = 2.75, X1 = 4.25, Y1 = 2.75; cam.poli(g, [[X0 - .14, 0, 8.98], [X1 + .14, 0, 8.98], [X1 + .14, Y1 + .14, 8.98], [X0 - .14, Y1 + .14, 8.98]], mad(.55, .25), C.tinta, 4);
  cam.poli(g, [[X0, 0, 8.97], [X1, 0, 8.97], [X1, Y1, 8.97], [X0, Y1, 8.97]], mix('#140b05', mix('#e39a3c', '#ffe0a0', q), lp * .9));
  if (o.naPorta) o.naPorta(g, cam);
  const a = lerp(.02, 1.35, ab), dx = Math.cos(a) * (X1 - X0), dz = Math.sin(a) * (X1 - X0); // folha abre para o palco
  cam.poli(g, [[X1, 0, 8.95], [X1 - dx, 0, 8.95 - dz], [X1 - dx, Y1, 8.95 - dz], [X1, Y1, 8.95]], mad(.42, .3), C.tinta, 4); const m = (u, y) => [X1 - dx * u, y, 8.94 - dz * u];
  cam.poli(g, [m(.16, .3), m(.84, .3), m(.84, 1.2), m(.16, 1.2)], mad(.3, .36), cor(C.tinta, .8), 2); cam.poli(g, [m(.16, 1.4), m(.84, 1.4), m(.84, 2.5), m(.16, 2.5)], mad(.5, .3), cor(C.tinta, .8), 2); const mc = cam.p(...m(.9, 1.28)); g.fillStyle = C.a5; g.beginPath(); g.arc(mc[0], mc[1], Math.max(2, mc[2] * .045), 0, TAU); g.fill();
  // piso
  cam.poli(g, [[-7.4, 0, -.6], [7.4, 0, -.6], [6, 0, 9], [-6, 0, 9]], mad(.4, .22));
  for (let i = 0; i < 27; i++) { const x = -7 + i * .54, h = hash(i * 9.1), c = 1 - Math.abs(x) / 8; cam.poli(g, [[x, 0, -.6], [x + .54, 0, -.6], [(x + .54) * .84, 0, 9], [x * .84, 0, 9]], mad(.2 + .45 * h * c + .3 * c * L, .4 - .28 * c * L), cor(C.tinta, .75), 1.6); }
  // luz que escapa pela porta deita no chão
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = lp * (.25 + .5 * ab); const w = .25 + ab * 1.2; cam.poli(g, [[X0, 0.01, 8.9], [X0 + w, 0.01, 8.9], [X0 - 1.2 + w * 1.8, 0.01, 4.6], [X0 - 3.1, 0.01, 4.6]], C.a3); g.restore();
  // poça de luz do refletor
  if (o.poca !== false) { const p = cam.p(0, 0, 4.6), r = p[2] * 1.75; g.save(); g.globalAlpha = .85 * L; luz(g, p[0], p[1], r * 1.5, mix('#cfe0c8', '#ffd48a', .35 + .5 * q), .5, 'screen', .3); luz(g, p[0], p[1], r * .85, C.a6, .38, 'screen', .28); g.restore(); }
  if (o.estante !== false) estante(g, cam, 1.25, 4.2, q);
}
function estante(g, cam, x, z, q) { const p = (a, b, c = z) => [x + a, b, c]; [[p(0, 0.05), p(0, 1.05)], [p(0, .1), p(-.24, 0, z - .1)], [p(0, .1), p(.26, 0, z + .1)]].forEach(([a, b]) => { cam.linha(g, a, b, C.tinta, 8); cam.linha(g, a, b, mix('#28474b', '#8a5a2a', q), 3); }); cam.poli(g, [p(-.3, 1, z - .05), p(.3, 1, z - .05), p(.34, 1.42, z + .12), p(-.34, 1.42, z + .12)], mix('#1a3337', '#5a3513', q), C.tinta, 4); cam.poli(g, [p(-.2, 1.05, z - .06), p(.19, 1.05, z - .06), p(.22, 1.38, z + .06), p(-.21, 1.38, z + .06)], mix('#b9cfc7', '#ffe9c4', q)); }
const coneLuz = (g, cam, a, c = '#ffe3b0') => { const p = cam.p(0, 0, 4.6), q = cam.p(-.6, 10.5, 4.6); feixe(g, q[0], q[1], q[2] * .16, p[0], p[1], p[2] * 1.7, c, a); };
function poltrona(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -47, 0, 94, 150, 30); tinta(g, c, 5); g.globalAlpha = .5; rr(g, -35, 12, 70, 90, 22); g.strokeStyle = C.tinta; g.lineWidth = 3; g.stroke(); g.restore(); }
/* alguém sentado: só silhueta, sem cor (só os dois têm cor neste filme) */
function espectador(g, x, y, s, c, k, frente) {
  const h = hash(k), h2 = hash(k * 2.7 + 5), w = 38 + h * 10, e = mix(c, C.tinta, .5), l = mix(c, '#6f9a9c', .07); g.save(); g.translate(x + (h2 - .5) * 16 * s, y + (hash(k * 5) - .5) * 18 * s); g.rotate((h - .5) * .09); g.scale(s, s); g.lineJoin = 'round';
  const corpoS = () => { g.beginPath(); g.moveTo(-w - 4, 330); g.lineTo(-w, 58); g.bezierCurveTo(-w, 18, -26, 8, -11, -2); g.lineTo(-11, -22); g.lineTo(11, -22); g.lineTo(11, -2); g.bezierCurveTo(26, 8, w, 18, w, 58); g.lineTo(w + 4, 330); g.closePath(); }; corpoS(); tinta(g, c, 2.4); g.save(); g.clip(); g.fillStyle = e; g.globalAlpha = .6; g.fillRect(6, -30, 90, 380); g.restore();
  const cab = () => { g.beginPath(); g.moveTo(-22, -52); g.bezierCurveTo(-24, -92, 24, -92, 22, -52); g.bezierCurveTo(22, -30, 11, -14, 0, -14); g.bezierCurveTo(-11, -14, -22, -30, -22, -52); g.closePath(); };
  if (h2 > .55) { g.beginPath(); g.moveTo(-25, -56); g.bezierCurveTo(-30, -20, -31, 4, -27, 16); g.lineTo(27, 16); g.bezierCurveTo(31, 4, 30, -20, 25, -56); g.closePath(); tinta(g, e, 2.4); }
  cab(); tinta(g, frente ? l : e, 2.4); g.beginPath(); if (frente) { g.moveTo(-24, -46); g.bezierCurveTo(-28, -96, 28, -96, 24, -46); g.quadraticCurveTo(20, -66, h > .5 ? 6 : -8, -68); g.quadraticCurveTo(-18, -66, -24, -46); } else { g.moveTo(-24, -44); g.bezierCurveTo(-28, -96, 28, -96, 24, -44); g.quadraticCurveTo(18, -20, 0, -20); g.quadraticCurveTo(-18, -20, -24, -44); } g.closePath(); g.fillStyle = e; g.fill(); if (h2 < .16) { g.beginPath(); g.arc(0, -92, 12, 0, TAU); g.fill(); }
  g.globalAlpha = .5; linhaV(g, [[-22, -62], [-6, -90], [16, -78]], 3, '#8fb5b4'); linhaV(g, [[-w, 52], [-w + 4, 22], [-14, 4]], 3, '#8fb5b4'); g.restore();
}
function fileiras(g, cam, zs, cc = '#0d2226') { zs.forEach((z, i) => { const p = cam.p(0, .12 - Math.max(0, -z - 3) * -.02, z); if (cam.v(0, 0, z)[2] < .8) return; const s = p[2] * .0068; for (let k = -9; k <= 9; k++) { const x = p[0] + (k + (i % 2) * .5) * 112 * s; if (hash(k * 3.1 + i * 7.7) > .1) espectador(g, x, p[1] - 8 * s, s, mix(cc, '#1d3a40', .4), k * 1.7 + i * 11); poltrona(g, x, p[1], s, mix(cc, C.tinta, i * .1)); } }); }

/* plateia vista do palco: fileiras vazias; lugar (fila, coluna) recebe alguém */
function plateia(g, t, o = {}) {
  fundo(g, '#061113', '#0b1c20'); const cam = Cam(Object.assign({ x: 0, y: 2.1, z: 0, f: 1500, rx: -.02 }, o.cam)), pos = {};
  for (let i = 0; i < 5; i++) { const y = 5.6 + (i % 2) * .5; const p = cam.p(-6 + i * 3, y, 15); luz(g, p[0], p[1], 90, '#8fb0a4', .25); }
  cam.poli(g, [[-9, 4.3, 14], [9, 4.3, 14], [9, 5, 14], [-9, 5, 14]], '#0c2024', C.tinta, 3);
  const g0 = g; let perto = null; for (let f = 8; f >= 0; f--) { if (f === 1) { perto = camada(); g = perto; } const z = 4.2 + f * 1.05, y = .15 + f * .3; for (let k = -7; k <= 7; k++) { const x = (k + (f % 2) * .5) * .8, p = cam.p(x, y + .98, z), s = p[2] * .0072; if (p[0] < -120 || p[0] > W + 120) continue; if (o.lugar && o.lugar[0] === f && o.lugar[1] === k) pos.p = p, pos.s = p[2] * UM; poltrona(g, p[0], p[1], s, mix(mix('#12292d', '#0a181b', f / 9), '#7a4418', (o.quente || 0) * clamp(1 - Math.hypot(k - (o.lugar ? o.lugar[1] : 0), (f - (o.lugar ? o.lugar[0] : 0)) * 1.2) / 4.2))); const dela = o.lugar && o.lugar[0] === f && o.lugar[1] === k; if (dela && o.quem) o.quem(g, p, p[2] * UM); if (!dela && hash(k * 2.3 + f * 5.9) > .08) espectador(g, p[0], p[1] + 40 * s, s * 1.02, mix('#1a353b', '#0a181c', clamp(f / 6)), k * 1.9 + f * 13, true); }
  }
  g = g0; borra(g, perto.canvas, 7);
  return pos;
}

/* ---------- CELULAR ---------- telas desenhadas; tl: função que desenha 560x1160 */
function celular(g, x, y, s, r, tela, o = {}) {
  g.save(); g.translate(x, y); g.rotate(r); if (o.sk) g.transform(1, o.sk[1], o.sk[0], o.sy || 1, 0, 0); g.scale(s, s); rr(g, -300, -610, 600, 1220, 74); tinta(g, '#0a1a1e', 9); rr(g, -300, -610, 600, 1220, 74); g.strokeStyle = '#2d5259'; g.lineWidth = 5; g.stroke();
  g.save(); rr(g, -280, -590, 560, 1180, 56); g.clip(); g.fillStyle = '#05090a'; g.fill(); g.translate(-280, -590); g.globalAlpha *= o.brilho == null ? 1 : o.brilho; tela && tela(g); g.restore();
  rr(g, -62, -572, 124, 30, 15); g.fillStyle = '#04090a'; g.fill();
  g.save(); rr(g, -280, -590, 560, 1180, 56); g.clip(); g.globalAlpha = .06; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-280, -590); g.lineTo(60, -590); g.lineTo(-180, 590); g.lineTo(-280, 590); g.fill(); g.restore(); g.restore();
}
const letra = (g, s, x, y, tam, peso, c, al = 'left') => { g.font = `${peso} ${tam}px Figtree, sans-serif`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(s, x, y); };
function quebra(g, s, w, tam, peso) { g.font = `${peso} ${tam}px Figtree, sans-serif`; const o = []; let l = ''; s.split(' ').forEach(p => { if (g.measureText(l + ' ' + p).width > w && l) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; }); o.push(l); return o; }
function avatar(g, x, y, r, quem) { g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = quem === 'lia' ? '#ffe3b0' : '#1c474e'; g.fill(); g.clip(); if (quem === 'lia') { g.translate(x, y + r * .22); g.scale(r / 128, r / 128); cabeca(g, 'lia', { sor: .6, bc: .8, rub: .7, r: .08 }); } else [[-.3, .05], [.3, .05], [0, -.12]].forEach(([a, b], i) => { g.fillStyle = i === 2 ? '#a9c6c3' : '#5d8b8c'; g.beginPath(); g.arc(x + a * r, y + b * r, r * .24, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + a * r, y + b * r + r * .62, r * .36, r * .34, 0, 0, TAU); g.fill(); }); g.restore(); }
function bloqueio(g, o) { // tela de bloqueio com notificação; k = entrada do cartão
  const d = g.createLinearGradient(0, 0, 0, 1180); d.addColorStop(0, o.c0); d.addColorStop(1, o.c1); g.fillStyle = d; g.fillRect(0, 0, 560, 1180);
  letra(g, o.dia, 280, 190, 34, 600, cor('#ffffff', .85), 'center'); letra(g, o.hora, 280, 330, 150, 700, '#ffffff', 'center');
  const k = o.k; if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k * 1.6); g.translate(280, 560 + (1 - k) * 90); const z = lerp(.9, 1, k); g.scale(z, z); const ls = quebra(g, o.msg, 370, o.tam || 40, 600), h = 122 + ls.length * (o.tam || 40) * 1.18; rr(g, -258, -90, 516, h, 40); g.fillStyle = o.cartao; g.fill(); avatar(g, -196, -90 + 74, 44, o.quem); letra(g, o.nome, -134, -36, 32, 700, o.tinta); letra(g, 'agora', 232, -36, 26, 400, cor(o.tinta, .6), 'right'); ls.forEach((l, i) => letra(g, l, -134, 14 + i * (o.tam || 40) * 1.18, o.tam || 40, 600, o.tinta)); g.restore();
}

/* ---------- mãos grandes ---------- */
function dedoG(g, p, w, q, o = {}) { // p: [base, meio, ponta]
  const c = GENTE[q], lw = o.lw || 5, tr = () => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); }; g.lineCap = g.lineJoin = 'round';
  tr(); g.strokeStyle = c.linha; g.lineWidth = w + 2 * lw; g.stroke(); tr(); g.strokeStyle = c.peleS; g.lineWidth = w; g.stroke(); g.save(); g.translate(-w * .1, -w * .09); tr(); g.strokeStyle = c.pele; g.lineWidth = w * .74; g.stroke(); g.restore(); g.save(); g.translate(-w * .22, -w * .2); g.globalAlpha = .5; tr(); g.strokeStyle = c.peleL; g.lineWidth = w * .13; g.stroke(); g.restore();
  if (o.unha !== false) { const a = Math.atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]); g.save(); g.translate(p[2][0] + Math.cos(a) * w * .16, p[2][1] + Math.sin(a) * w * .16); g.rotate(a); g.beginPath(); g.ellipse(0, -w * .06, w * .27, w * .22, 0, 0, TAU); g.fillStyle = mix(c.peleL, '#ffffff', .35); g.fill(); g.strokeStyle = c.peleS; g.lineWidth = lw * .35; g.stroke(); g.restore(); }
  if (o.junta) { const k = .55, x = (1 - k) ** 2 * p[0][0] + 2 * k * (1 - k) * p[1][0] + k * k * p[2][0], y = (1 - k) ** 2 * p[0][1] + 2 * k * (1 - k) * p[1][1] + k * k * p[2][1]; g.strokeStyle = c.peleS; g.lineWidth = lw * .5;[-6, 6].forEach(d => { g.beginPath(); g.arc(x + d, y, w * .3, -.7, .7); g.stroke(); }); }
}
function manga(g, a, b, w, c, lw = 5) { g.lineCap = 'butt'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = C.tinta; g.lineWidth = w + 2 * lw; g.stroke(); g.strokeStyle = mix(c, C.tinta, .3); g.lineWidth = w; g.stroke(); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; g.save(); g.translate(n[0] * -w * .1, n[1] * -w * .1); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = c; g.lineWidth = w * .78; g.stroke(); g.restore(); g.lineCap = 'round'; g.strokeStyle = C.tinta; g.lineWidth = lw;[0, .16].forEach(k => { const x = lerp(b[0], a[0], k), y = lerp(b[1], a[1], k); g.beginPath(); g.moveTo(x + n[0] * w / 2, y + n[1] * w / 2); g.lineTo(x - n[0] * w / 2, y - n[1] * w / 2); g.stroke(); }); }
function palmaG(g, pts, q, lw = 5) { g.beginPath(); curva(g, pts, true); tinta(g, GENTE[q].pele, lw, GENTE[q].linha); g.save(); g.clip(); g.translate(26, 20); g.beginPath(); curva(g, pts, true); g.globalAlpha = .0; g.fill(); g.restore(); }

/* copo de café para dois */
function copo(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-92, -130); g.lineTo(-70, 130); g.quadraticCurveTo(0, 152, 70, 130); g.lineTo(92, -130); g.closePath(); tinta(g, '#fff1d2', o.lw || 5); g.save(); g.clip(); g.fillStyle = cor('#c9863c', .4); g.beginPath(); g.moveTo(30, -140); g.lineTo(24, 160); g.lineTo(120, 160); g.lineTo(120, -140); g.fill(); g.fillStyle = '#c8602a'; g.beginPath(); g.moveTo(-100, -46); g.quadraticCurveTo(0, -26, 100, -46); g.lineTo(90, 58); g.quadraticCurveTo(0, 80, -90, 58); g.fill(); g.restore();
  g.save(); g.fillStyle = '#fff1d2'; g.strokeStyle = '#fff1d2'; g.lineWidth = 8; g.beginPath(); g.ellipse(-12, 34, 13, 10, -.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, 32); g.lineTo(0, -14); g.quadraticCurveTo(14, -6, 20, 8); g.stroke(); g.restore();
  g.beginPath(); g.ellipse(0, -130, 92, 24, 0, 0, TAU); tinta(g, '#ffe3b0', o.lw || 5); g.beginPath(); g.ellipse(0, -127, 74, 16, 0, 0, TAU); g.fillStyle = '#7a3d17'; g.fill(); g.beginPath(); g.ellipse(-14, -129, 34, 7, 0, 0, TAU); g.fillStyle = '#d9a562'; g.fill(); g.restore();
  if (o.vapor !== 0) { const v = camada(); v.setTransform(g.getTransform()); v.translate(x, y); v.scale(s, s); for (let i = 0; i < 3; i++) { v.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12, xx = (i - 1) * 34 + Math.sin(u * 5 + t * 1.6 + i * 2) * 20 * u, yy = -140 - u * 250; k ? v.lineTo(xx, yy) : v.moveTo(xx, yy); } v.strokeStyle = 'rgba(255,241,210,.5)'; v.lineWidth = 20; v.stroke(); } const m = camada(); m.fillStyle = m.createLinearGradient(0, 0, 0, 1); borra(g, v.canvas, 14, .55 * (o.vapor || 1), 'screen'); }
}
/* partitura maleável: dobra d(u) desloca a folha */
function partitura(g, w, h, d, o = {}) {
  const P = (u, v) => [(u - .5) * w + d(u, v)[0], (v - .5) * h + d(u, v)[1]], borda = () => { g.beginPath(); for (let i = 0; i <= 14; i++) { const p = P(i / 14, 0); i ? g.lineTo(...p) : g.moveTo(...p); } for (let i = 1; i <= 14; i++) g.lineTo(...P(1, i / 14)); for (let i = 13; i >= 0; i--) g.lineTo(...P(i / 14, 1)); for (let i = 13; i > 0; i--) g.lineTo(...P(0, i / 14)); g.closePath(); };
  borda(); tinta(g, o.c || '#fff1d2', o.lw || 5); g.save(); g.clip(); const lin = (u0, v0, u1, v1, l, c = '#5a3016') => { g.beginPath(); for (let i = 0; i <= 10; i++) { const p = P(lerp(u0, u1, i / 10), lerp(v0, v1, i / 10)); i ? g.lineTo(...p) : g.moveTo(...p); } g.strokeStyle = c; g.lineWidth = l; g.stroke(); };
  lin(.3, .07, .7, .07, h * .014); for (let s = 0; s < 5; s++) { const v0 = .16 + s * .165; for (let i = 0; i < 5; i++) lin(.08, v0 + i * .016, .92, v0 + i * .016, h * .003, cor('#5a3016', .7)); for (let k = 0; k < 9; k++) { const u = .15 + k * .085 + hash(s * 9 + k) * .02, v = v0 + hash(s * 5 + k * 3) * .07 - .004, p = P(u, v), c = P(u + .012, v - .05), r = h * .0095; g.fillStyle = '#5a3016'; g.beginPath(); g.ellipse(p[0], p[1], r * 1.3, r, -.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(p[0] + r * 1.1, p[1]); g.lineTo(c[0], c[1]); g.lineWidth = h * .004; g.strokeStyle = '#5a3016'; g.stroke(); } }
  g.fillStyle = cor('#b06a2a', .22); g.beginPath(); const a = P(.62, 0), b = P(1, 0), c2 = P(1, 1), e = P(.72, 1); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c2); g.lineTo(...e); g.fill(); g.restore();
}

/* ---------- CANTINA ---------- */
function cantina(g, t, o = {}) {
  fundo(g, '#f0b75f', '#8a4a1c'); const cam = Cam(Object.assign({ y: 1.5, z: -3, f: 1350, cy: 900 }, o.cam));
  cam.poli(g, [[-6, 0, 6], [6, 0, 6], [6, 9, 6], [-6, 9, 6]], '#a8622a'); for (let i = 0; i < 4; i++) { const x = -4.3 + i * 2.25; cam.poli(g, [[x, 1.1, 5.98], [x + 1.95, 1.1, 5.98], [x + 1.95, 4.6, 5.98], [x, 4.6, 5.98]], '#ffe2a6', '#5a2c10', 9); cam.linha(g, [x + .97, 1.1, 5.97], [x + .97, 4.6, 5.97], '#5a2c10', 7); cam.linha(g, [x, 3.2, 5.97], [x + 1.95, 3.2, 5.97], '#5a2c10', 7); const p = cam.p(x + .97, 2.6, 5.9); luz(g, p[0], p[1], 460, C.a5, .5); }
  cam.poli(g, [[-6, 0, -1], [6, 0, -1], [6, 0, 6], [-6, 0, 6]], '#7a3f19'); [[-2.2, 4.4, 1], [1.9, 4.8, 2], [3.1, 3.6, 3], [-3.4, 3.4, 4]].forEach(([x, z, k]) => { noMundo(g, cam, x, 0, z, g => { g.fillStyle = mix('#8d6a45', '#6b4a2c', hash(k)); g.beginPath(); g.ellipse(onda(t * .4, k) * 10, -780, 96, 112, 0, 0, TAU); g.fill(); rr(g, -120, -660, 240, 420, 70); g.fill(); }); cam.poli(g, [[x - .8, .8, z - .3], [x + .8, .8, z - .3], [x + .8, .8, z + .3], [x - .8, .8, z + .3]], '#94501a', '#4a220d', 4); });
}
/* ---------- CORREDOR ---------- */
function corredor(g, cam, t) {
  fundo(g, '#c9802f', '#5a2c10'); const q = (p, c, s, l) => cam.poli(g, p, c, s, l); q([[-2, 3.4, 0], [2, 3.4, 0], [2, 3.4, 26], [-2, 3.4, 26]], '#8f5220'); q([[-2, 0, 0], [2, 0, 0], [2, 0, 26], [-2, 0, 26]], '#a5642a'); q([[-2, 0, 26], [2, 0, 26], [2, 3.4, 26], [-2, 3.4, 26]], '#ffe0a0');
  q([[-2, 0, 0], [-2, 0, 26], [-2, 3.4, 26], [-2, 3.4, 0]], '#c27a34'); q([[2, 0, 0], [2, 0, 26], [2, 3.4, 26], [2, 3.4, 0]], '#8a4a1e');
  for (let i = 8; i >= 0; i--) { const z = i * 3 + .3; q([[-1.99, 1, z], [-1.99, 1, z + 2.2], [-1.99, 3, z + 2.2], [-1.99, 3, z]], '#ffe9b8', '#5a2c10', 6); cam.linha(g, [-1.98, 1, z + 1.1], [-1.98, 3, z + 1.1], '#5a2c10', 5); q([[1.99, 0, z + .3], [1.99, 0, z + 1.6], [1.99, 2.4, z + 1.6], [1.99, 2.4, z + .3]], '#6b3515', '#3a1a08', 5); q([[1.98, 1.5, z + .65], [1.98, 1.5, z + 1.25], [1.98, 2.1, z + 1.25], [1.98, 2.1, z + .65]], '#f0b75f', '#3a1a08', 4); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .42; q([[-1.6, 0.01, z], [-1.6, 0.01, z + 2.2], [1.2, 0.01, z + 1], [1.2, 0.01, z - 1.2]], '#f6b352'); g.globalAlpha = .1; q([[-1.98, 3, z], [-1.98, 3, z + 2.2], [1.2, 0.01, z + 1], [1.2, 0.01, z - 1.2]], '#ffd993'); g.restore(); q([[-.7, 3.38, z + .2], [.7, 3.38, z + .2], [.7, 3.38, z + .6], [-.7, 3.38, z + .6]], '#fff1d2'); }
  for (let i = 0; i < 27; i++) cam.linha(g, [-2, 0.005, i], [2, 0.005, i], cor('#5a2c10', .5), 2); [-1, 0, 1].forEach(x => cam.linha(g, [x, 0.005, 0], [x, 0.005, 26], cor('#5a2c10', .5), 2)); const p = cam.p(0, 1.7, 26); luz(g, p[0], p[1], 520, C.a5, .8);
}
/* ---------- SALA DE ENSAIO (madrugada) ---------- */
function ensaio(g, cam, t) {
  fundo(g, '#1b2b30', '#3c1f0d'); const q = (p, c, s, l) => cam.poli(g, p, c, s, l); q([[-5, 0, 5], [5, 0, 5], [5, 9, 5], [-5, 9, 5]], '#54301a'); q([[-5, 0, -3], [5, 0, -3], [5, 0, 5], [-5, 0, 5]], '#7a4520');
  for (let i = 0; i < 18; i++) cam.linha(g, [-5 + i * .57, 0.005, -3], [-5 + i * .57, 0.005, 5], cor('#2a1408', .6), 2.5);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { if (i > 0 && i < 4 && j > 0 && j < 4) continue; const x = -3.9 + i * 1.12, y = .5 + j * 1.05; q([[x, y, 4.98], [x + 1.02, y, 4.98], [x + 1.02, y + .95, 4.98], [x, y + .95, 4.98]], (i + j) % 2 ? '#69401f' : '#5f3718', '#2a1408', 3); }
  q([[-2.7, 1.5, 4.97], [.5, 1.5, 4.97], [.5, 4.2, 4.97], [-2.7, 4.2, 4.97]], '#0e2b35', '#2a1408', 12); const l = cam.p(-.4, 3.55, 4.96); luz(g, l[0], l[1], 170, '#cfe6dc', .7); g.fillStyle = '#eaf4ec'; g.beginPath(); g.arc(l[0], l[1], l[2] * .17, 0, TAU); g.fill(); for (let i = 0; i < 26; i++) { const p = cam.p(-2.6 + hash(i) * 3, 1.6 + hash(i + 40) * .9, 4.96); g.globalAlpha = .5 + .5 * Math.sin(t * 1.2 + i * 2); g.fillStyle = i % 3 ? C.a4 : '#9fd0cc'; g.fillRect(p[0], p[1], 7, 9); } g.globalAlpha = 1; cam.linha(g, [-1.1, 1.5, 4.95], [-1.1, 4.2, 4.95], '#2a1408', 9); cam.linha(g, [-2.7, 2.9, 4.95], [.5, 2.9, 4.95], '#2a1408', 9);
  cam.linha(g, [2.9, 0, 4.2], [2.9, 2.3, 4.2], '#1d0e06', 11); q([[2.45, 2.2, 4.2], [3.35, 2.2, 4.2], [3.15, 2.8, 4.2], [2.65, 2.8, 4.2]], '#ffd993', '#2a1408', 7); const a = cam.p(2.9, 2.35, 4.1); luz(g, a[0], a[1], 760, C.a4, .85); luz(g, a[0], a[1], 240, C.a6, .7);
}
/* ---------- ESCADA DOS FUNDOS ---------- */
function escada(g, cam, t, o = {}) {
  const l = o.luz == null ? 1 : o.luz; fundo(g, '#0a191c', '#0b1c20'); const q = (p, c, s, w) => cam.poli(g, p, c, s, w); q([[-7, -1, 6.5], [7, -1, 6.5], [7, 11, 6.5], [-7, 11, 6.5]], mix('#0c2024', '#1b3d42', l)); for (let j = 0; j < 34; j++) for (let i = 0; i < 17; i++) { const x = -6 + i * .72 + (j % 2) * .36, y = .1 + j * .31, h = hash(i * 7 + j * 13); if (h > .62) q([[x, y, 6.49], [x + .68, y, 6.49], [x + .68, y + .27, 6.49], [x, y + .27, 6.49]], mix('#0e252a', '#265057', h * l), cor(C.tinta, .5), 1.5); }
  q([[-1.5, 4.5, 6.46], [.3, 4.5, 6.46], [.3, 6.4, 6.46], [-1.5, 6.4, 6.46]], mix('#20474e', '#b7d8d0', l), C.tinta, 9); cam.linha(g, [-.6, 4.5, 6.44], [-.6, 6.4, 6.44], C.tinta, 8); cam.linha(g, [-1.5, 5.4, 6.44], [.3, 5.4, 6.44], C.tinta, 8);
  q([[-7, 0, -3], [7, 0, -3], [7, 0, 1.6], [-7, 0, 1.6]], mix('#0a1b1f', '#1b3d42', l), C.tinta, 3);
  for (let i = 9; i >= 0; i--) { const y = i * .3, z = 1.6 + i * .48; q([[-2.6, y, z], [2.6, y, z], [2.6, y + .3, z], [-2.6, y + .3, z]], mix('#0d2328', '#1c4147', l * (.4 + i * .05)), C.tinta, 3); q([[-2.6, y + .3, z], [2.6, y + .3, z], [2.6, y + .3, z + .48], [-2.6, y + .3, z + .48]], mix('#17383e', '#3b6d71', l * (.35 + i * .06)), C.tinta, 3); }
  [-2.45, 2.45].forEach(x => { for (let i = 0; i < 5; i++) cam.linha(g, [x, .3 + i * .6, 1.8 + i * .96], [x, 1.35 + i * .6, 1.8 + i * .96], '#061113', 9); cam.linha(g, [x, 1.35, 1.8], [x, 3.75, 5.64], C.tinta, 22); cam.linha(g, [x, 1.36, 1.8], [x, 3.76, 5.64], '#4a7f82', 9); });
  const w = cam.p(-.6, 5.4, 6.4), c = cam.p(.5, .4, 2); g.save(); g.globalAlpha = l; feixe(g, w[0], w[1], w[2] * .8, c[0], c[1], c[2] * 1.5, '#a9d0c8', .3); luz(g, w[0], w[1], 420, '#cfe6dc', .4); g.restore();
}
