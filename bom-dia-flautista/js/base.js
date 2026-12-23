/* Motor do filme: tudo aqui é função pura do tempo. */
const W = 1080, H = 1920, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const inv = (a, b, x) => clamp((x - a) / (b - a));
const E = {
  l: k => k,
  io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  s: k => .5 - Math.cos(Math.PI * k) / 2,
  o: k => 1 - Math.pow(1 - k, 3),
  i: k => k * k * k,
  b: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
};
/* quadros-chave: K(t, [[tempo, valor, curva], ...]); valor pode ser número ou lista */
function K(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb, e] = ks[i], k = (e || E.s)((t - a) / (b - a));
    return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
  }
  return ks[ks.length - 1][1];
}
/* pulso: sobe em a, segura, desce em b */
const pulso = (t, a, b, r = .25, f = r) => E.s(inv(a, a + r, t)) * (1 - E.s(inv(b - f, b, t)));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x, k = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + k * 57), hash(i + 1 + k * 57), u) * 2 - 1; };
const onda = (x, k = 0) => ruido(x, k) * .65 + ruido(x * 2.1, k + 9) * .35;

/* cor */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const cor = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
const C = {
  tinta: '#071316', t0: '#050f12', t1: '#0a2126', t2: '#12363c', t3: '#1d5158', t4: '#3a7f83', t5: '#7fb3b0', t6: '#d3e6df',
  a0: '#1f0f07', a1: '#4a220d', a2: '#94501a', a3: '#dd8a30', a4: '#f6b352', a5: '#ffd993', a6: '#fff1d2',
};

/* camadas reaproveitadas a cada quadro */
const pool = []; let poolI = 0;
function camada(w = W, h = H) {
  let c = null;
  for (let i = poolI; i < pool.length; i++) if (pool[i].width === w && pool[i].height === h) { c = pool[i]; pool[i] = pool[poolI]; pool[poolI] = c; break; }
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; pool.splice(poolI, 0, c); }
  poolI++;
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h);
  x.lineJoin = x.lineCap = 'round'; return x;
}
/* desenha src em c com desfoque (reduz antes: mais rápido e mais macio) */
function borra(c, src, n, alpha = 1, op = 'source-over') {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alpha; c.globalCompositeOperation = op;
  if (n < 1) c.drawImage(src, 0, 0);
  else {
    const d = n > 16 ? 6 : n > 5 ? 3 : 2, m = 60, w = Math.ceil((W + 2 * m) / d), h = Math.ceil((H + 2 * m) / d);
    const a = camada(w, h); a.drawImage(src, m / d, m / d, W / d, H / d);
    const b = camada(w, h); b.filter = `blur(${n / d}px)`; b.drawImage(a.canvas, 0, 0); b.filter = 'none';
    c.imageSmoothingQuality = 'high'; c.drawImage(b.canvas, -m, -m, w * d, h * d);
  }
  c.restore();
}

/* câmera em perspectiva: x direita, y cima, z para dentro */
function Cam(o) {
  const c = Object.assign({ x: 0, y: 1.6, z: -8, f: 1500, rx: 0, ry: 0, roll: 0, cx: W / 2, cy: H / 2 }, o);
  const sy = Math.sin(c.ry), cy = Math.cos(c.ry), sx = Math.sin(c.rx), cx = Math.cos(c.rx), sr = Math.sin(c.roll), cr = Math.cos(c.roll);
  c.v = (x, y, z) => { x -= c.x; y -= c.y; z -= c.z; const x1 = x * cy - z * sy, z1 = x * sy + z * cy; return [x1, y * cx - z1 * sx, y * sx + z1 * cx]; };
  c.pr = ([x, y, z]) => { const k = c.f / z, a = x * k, b = -y * k; return [c.cx + a * cr - b * sr, c.cy + a * sr + b * cr, k]; };
  c.p = (x, y, z) => c.pr(c.v(x, y, z));
  c.poli = (g, pts, fill, stroke, lw) => {
    const v = pts.map(p => c.v(...p)), out = [], n = .12;
    for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; if (a[2] > n) out.push(a); if ((a[2] > n) !== (b[2] > n)) { const k = (n - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), n]); } }
    if (out.length < 3) return; g.beginPath(); out.forEach((p, i) => { const q = c.pr(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
  };
  c.linha = (g, a, b, st, lw) => c.poli(g, [a, b, b], null, st, lw);
  return c;
}
/* câmera na mão */
const mao3 = (t, a = 1) => ({ x: onda(t * .7, 1) * .035 * a, y: onda(t * .8, 2) * .03 * a, roll: onda(t * .55, 3) * .008 * a });
/* movimento 2D aplicado ao quadro inteiro */
function quadro(g, o, fn) {
  g.save(); g.translate(W / 2 + (o.x || 0), H / 2 + (o.y || 0)); g.rotate(o.r || 0); g.scale(o.z || 1, o.z || 1); g.translate(-W / 2, -H / 2); fn(g); g.restore();
}
const naMao = (t, a = 1) => ({ x: onda(t * .8, 4) * 14 * a, y: onda(t * .9, 5) * 16 * a, r: onda(t * .6, 6) * .007 * a, z: 1.03 });

/* formas */
function curva(g, p, fechada) { // Catmull-Rom
  const n = p.length, q = i => fechada ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  g.moveTo(q(0)[0], q(0)[1]);
  for (let i = 0; i < (fechada ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (fechada) g.closePath();
}
function tinta(g, fill, lw, st = C.tinta) { if (lw) { g.strokeStyle = st; g.lineWidth = lw * 2; g.lineJoin = g.lineCap = 'round'; g.stroke(); } if (fill) { g.fillStyle = fill; g.fill(); } }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

/* luz */
function luz(g, x, y, r, c, a = 1, op = 'screen', sy = 1) {
  g.save(); g.globalCompositeOperation = op; g.globalAlpha *= a; g.translate(x, y); g.scale(1, sy);
  const d = g.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, cor(c, 1)); d.addColorStop(.25, cor(c, .55)); d.addColorStop(.6, cor(c, .14)); d.addColorStop(1, cor(c, 0));
  g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
}
function flare(g, x, y, l, c, a = 1) { // anamórfico
  if (a <= .01) return;
  luz(g, x, y, l, c, a * .55, 'screen', .012); luz(g, x, y, l * .55, C.a6, a * .5, 'screen', .008); luz(g, x, y, l * .22, c, a * .5);
  const dx = W / 2 - x, dy = H / 2 - y;
  [[.6, 46, .1], [1.25, 90, .07], [1.7, 30, .13], [2.1, 140, .05]].forEach(([k, r, q]) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a * q; g.fillStyle = c; g.beginPath(); g.ellipse(x + dx * k, y + dy * k, r * .72, r, 0, 0, TAU); g.fill(); g.restore(); });
}
function feixe(g0, x0, y0, w0, x1, y1, w1, c, a) { // cone de luz, de borda macia
  const g = camada(270, 480); g.setTransform(.25, 0, 0, .25, 0, 0); g.save(); g.filter = 'blur(9px)'; g.globalCompositeOperation = 'screen'; g.globalAlpha = a; const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, cor(c, .9)); d.addColorStop(.5, cor(c, .35)); d.addColorStop(1, cor(c, .06));
  g.fillStyle = d; g.beginPath(); g.moveTo(x0 - w0, y0); g.lineTo(x0 + w0, y0); g.lineTo(x1 + w1, y1); g.lineTo(x1 - w1, y1); g.closePath(); g.fill(); g.restore(); g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalCompositeOperation = 'screen'; g0.imageSmoothingQuality = 'high'; g0.drawImage(g.canvas, 0, 0, W, H); g0.restore();
}
function poeira(g, t, o) {
  const q = Object.assign({ n: 60, x: 0, y: 0, w: W, h: H, c: C.a5, a: .5, r: 3, v: 14, k: 0, foco: 0 }, o); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q.c;
  for (let i = 0; i < q.n; i++) {
    const h1 = hash(i + q.k), h2 = hash(i * 1.7 + 3 + q.k), h3 = hash(i * 2.3 + 8 + q.k), px = q.x + ((h1 * q.w + onda(t * .25 + h2 * 40, i) * 60 + t * (h3 - .5) * q.v) % q.w + q.w) % q.w, py = q.y + (((h2 * q.h - t * q.v * (.4 + h3)) % q.h) + q.h) % q.h;
    const r = q.r * (.5 + h3 * 1.6), br = .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * (.6 + h1) + h2 * 20), 2);
    g.globalAlpha = q.a * br * (h3 > .86 ? .16 : 1); g.beginPath(); g.arc(px, py, h3 > .86 ? r * (3 + q.foco) : r, 0, TAU); g.fill();
  } g.restore();
}
function bokeh(g, t, o) {
  const q = Object.assign({ n: 14, x: 0, y: 0, w: W, h: H, c: [C.a4, C.a5, C.a3], a: .35, r: 60, k: 0 }, o); g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < q.n; i++) { const r = q.r * (.45 + hash(i + q.k + 5) * .9), x = q.x + hash(i + q.k) * q.w + onda(t * .2, i) * 10, y = q.y + hash(i * 3.1 + q.k) * q.h; g.globalAlpha = q.a * (.5 + .5 * hash(i * 7 + q.k)) * (.85 + .15 * Math.sin(t * 1.3 + i)); g.fillStyle = q.c[i % q.c.length]; g.beginPath(); g.ellipse(x, y, r * .8, r, 0, 0, TAU); g.fill(); g.globalAlpha *= .6; g.lineWidth = 3; g.strokeStyle = C.a6; g.stroke(); }
  g.restore();
}
/* desenha um elenco/objeto com luz própria: sombra em degradê + contraluz recortada */
function iluminado(g, fn, o = {}) {
  const a = camada(); a.setTransform(g.getTransform()); fn(a); a.setTransform(1, 0, 0, 1, 0, 0);
  const rims = (o.rim || []).map(([dx, dy, c, al, n = 2]) => { const b = camada(); b.drawImage(a.canvas, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = c; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'destination-out'; b.drawImage(a.canvas, dx, dy); return [b, al, n]; });
  a.globalCompositeOperation = 'source-atop';
  (o.sombra || []).forEach(([x0, y0, x1, y1, c0, a0, c1, a1]) => [[c0, a0, 0], [c1, 0, a1]].forEach(([c, i0, i1]) => { const d = a.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, cor(c, i0)); d.addColorStop(1, cor(c, i1)); a.fillStyle = d; a.fillRect(0, 0, W, H); }));
  a.globalCompositeOperation = 'source-atop';
  (o.toque || []).forEach(([x, y, r, c, al]) => { const d = a.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, cor(c, al)); d.addColorStop(1, cor(c, 0)); a.fillStyle = d; a.fillRect(0, 0, W, H); });
  rims.forEach(([b, al, n]) => { a.save(); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; a.filter = n ? `blur(${n}px)` : 'none'; a.drawImage(b.canvas, 0, 0); a.restore(); });
  borra(g, a.canvas, o.foco || 0, o.alpha == null ? 1 : o.alpha); return a.canvas;
}
/* verdade: 1 = cor viva, 0 = teal apagado. Com centro/raio a cor nasce de um ponto. */
function verdade(g, v, x, y, r) {
  if (v >= 1) return; const m = camada(); m.fillStyle = '#2b5a60'; m.fillRect(0, 0, W, H);
  if (r) { m.globalCompositeOperation = 'destination-out'; const d = m.createRadialGradient(x, y, r * .55, x, y, r); d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = d; m.fillRect(0, 0, W, H); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color'; g.globalAlpha = (1 - v) * .92; g.drawImage(m.canvas, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = (1 - v) * .35; g.drawImage(m.canvas, 0, 0); g.restore();
}

/* acabamento de película */
let graos = null;
function fazGraos() { graos = []; for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = 720; c.height = 720; const x = c.getContext('2d'), d = x.createImageData(720, 720); let s = 9176 + k * 7919; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const a = s / 4294967296; s = (s * 1664525 + 1013904223) >>> 0; const b = s / 4294967296, v = 128 + (a + b - 1) * 150; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); graos.push(c); } }
function pelicula(g, t, o = {}) {
  if (!graos) fazGraos(); const n = Math.floor(t * 24); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  // brilho espalhado (bloom)
  const s = camada(270, 480); s.filter = 'brightness(.92) contrast(1.9)'; s.drawImage(g.canvas, 0, 0, 270, 480); s.filter = 'none'; const b = camada(270, 480); b.filter = 'blur(9px)'; b.drawImage(s.canvas, 0, 0); b.filter = 'none';
  g.globalCompositeOperation = 'screen'; g.globalAlpha = o.bloom == null ? .2 : o.bloom; g.drawImage(b.canvas, 0, 0, W, H);
  // sombras teal, altas quentes
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighten'; g.fillStyle = '#041014'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .26; const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#b98a52'); d.addColorStop(.5, '#75807a'); d.addColorStop(1, '#0c4a55'); g.fillStyle = d; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.vinheta == null ? .62 : o.vinheta; const v = g.createRadialGradient(W / 2, H * .47, H * .26, W / 2, H * .5, H * .66); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#0b1e23'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = o.grao == null ? .13 : o.grao; const ox = Math.floor(hash(n) * 300), oy = Math.floor(hash(n + 77) * 300), im = graos[n % 4]; for (let y = -oy; y < H; y += 1080) for (let x = -ox; x < W; x += 1080) g.drawImage(im, x, y, 1080, 1080);
  g.restore();
}
/* vazamento de luz nos cortes das lembranças */
function vaza(g, t, corte, k = 1) { const d = t - corte; if (d < -.1 || d > .34) return; const a = (d < 0 ? inv(-.1, 0, d) : 1 - E.o(inv(0, .34, d))) * k * (.8 + .2 * hash(Math.floor(t * 24))); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); luz(g, W * (.1 + hash(corte) * .8), H * (.2 + hash(corte + 3) * .5), 1500, C.a3, a * .8); g.globalCompositeOperation = 'screen'; g.globalAlpha = a * .5; g.fillStyle = C.a4; g.fillRect(0, 0, W, H); g.restore(); }

/* música: envelope e notas */
const M = window.MUSICA || { notas: [], rms: [] };
let DESL = 0; // tempo do filme menos tempo do plano (a montagem pode mudar a ordem e a velocidade)
const som = t => { const i = Math.max(0, t + DESL) * 30, a = Math.floor(i); return lerp(M.rms[a] || 0, M.rms[a + 1] || 0, i - a); };
const somLento = (t, n = 10) => { let s = 0; for (let i = -n; i <= n; i++) s += som(t + i / 30); return s / (2 * n + 1); };
const NT = M.notas.filter(n => n[0] < 119.2).filter((n, i, v) => !i || n[0] - v[i - 1][0] > .1);
function nota(t) { t += DESL; let a = 0, b = NT.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (NT[m][0] <= t) a = m; else b = m - 1; } return NT[a] && NT[a][0] <= t ? { i: a, d: t - NT[a][0], m: NT[a][1] } : { i: -1, d: 9, m: 72 }; }
/* dedilhado: qual dedo pressiona em cada nota, com ataque rápido */
function dedo(t, n) { const q = nota(t), ds = i => (i < 0 ? 0 : (hash((NT[i] || [0, 0])[1] * 3.3 + n * 5.1) > .45 ? 1 : 0) ^ (hash(i * 1.9 + n * 7.7) > .72 ? 1 : 0)); return lerp(ds(q.i - 1), ds(q.i), E.o(inv(0, .085, q.d))); }
