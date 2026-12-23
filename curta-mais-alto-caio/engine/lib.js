const { createCanvas, Path2D, GlobalFonts, PathOp } = require('@napi-rs/canvas');
const path = require('path');
GlobalFonts.registerFromPath(path.join(__dirname, '../assets/fonts/Baloo2-800.ttf'), 'Baloo');
GlobalFonts.registerFromPath(path.join(__dirname, '../assets/fonts/Fredoka-700.ttf'), 'Fredoka');
const W = 1080, H = 1920, FPS = 30;
const C = {
  OR: '#FF791F', ORL: '#FFBC66', VI: '#8C46F5', VIL: '#C5A1FF', PL: '#210F32', PE: '#FF9E87', CR: '#FFF6E8',
  skinC: '#FFA257', skinL: '#C9A6FF', hairC: '#5A1D06', hairL: '#2C0D66', hairLh: '#5A2BB8',
  jeansC: '#3E4A6B', shortsL: '#4B4666',
};
// ---------- math
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  io: t => t * t * (3 - 2 * t), io5: t => t < .5 ? 16 * t ** 5 : 1 - ((-2 * t + 2) ** 5) / 2,
  out: t => 1 - (1 - t) ** 3, out5: t => 1 - (1 - t) ** 5, in: t => t * t * t, in2: t => t * t,
  expo: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t),
  back: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
};
const ez = (t, a, b, f = E.io) => f(seg(t, a, b));
// piecewise keyframes: kf(t,[[t0,v0],[t1,v1,ease?],...])
function kf(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], (k[i][2] || E.io)(u));
  }
  return k[k.length - 1][1];
}
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return lerp(hash(i + s * 57), hash(i + 1 + s * 57), f * f * (3 - 2 * f)) * 2 - 1; };
// spring que segue uma função alvo (determinístico: simula desde t0)
function follow(fn, t, t0 = t - 2, k = 120, d = 9) {
  const dt = 1 / 90; let x = fn(t0), v = 0; const n = Math.max(0, Math.round((t - t0) / dt));
  for (let i = 1; i <= n; i++) { const g = fn(t0 + i * dt); v += (k * (g - x) - d * v) * dt; x += v * dt; }
  return x;
}
// pulso da aura: expande em 6 quadros, volta em 12
function pulse(t, t0, amp = 1) { const f = (t - t0) * FPS; if (f < 0 || f > 18) return 0; return amp * (f < 6 ? E.out(f / 6) : 1 - E.io((f - 6) / 12)); }
const pulses = (t, list, amp = 1) => list.reduce((a, x) => Math.max(a, pulse(t, x, amp)), 0);
function mix(c1, c2, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t))).toString(16).padStart(2, '0')).join('');
}
const rgba = (c, a) => { const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgba(${p[0]},${p[1]},${p[2]},${clamp(a)})`; };
// ---------- paths
function rp(pts, r = 14) { // polígono arredondado
  const p = new Path2D(), n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = mid(pts[n - 1], pts[0]); p.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const c = pts[i], q = mid(c, pts[(i + 1) % n]); p.arcTo(c[0], c[1], q[0], q[1], c[2] ?? r); p.lineTo(q[0], q[1]); }
  p.closePath(); return p;
}
function sp(pts, closed = true, k = 1) { // curva suave
  const p = new Path2D(), n = pts.length, g = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = k / 6;
    p.bezierCurveTo(b[0] + (c[0] - a[0]) * h, b[1] + (c[1] - a[1]) * h, c[0] - (d[0] - b[0]) * h, c[1] - (d[1] - b[1]) * h, c[0], c[1]);
  }
  if (closed) p.closePath(); return p;
}
function crv(pts, n = 20) { // amostra catmull
  const out = [], g = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) {
    const t = j / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
  }
  out.push(pts[pts.length - 1].slice(0, 2)); return out;
}
function tube(pts, rad) { // membro com raio variável
  const s = crv(pts, 10), n = s.length, L = [], R = [];
  const ra = i => { const u = i / (n - 1) * (rad.length - 1), k = Math.min(Math.floor(u), rad.length - 2); return lerp(rad[k], rad[k + 1], u - k); };
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = ra(i);
    L.push([s[i][0] + nx * r, s[i][1] + ny * r]); R.push([s[i][0] - nx * r, s[i][1] - ny * r]);
  }
  const p = new Path2D(); p.moveTo(...L[0]); L.forEach(q => p.lineTo(...q));
  const e = s[n - 1], ae = Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]); p.arc(e[0], e[1], ra(n - 1), ae, ae - Math.PI, true);
  for (let i = n - 1; i >= 0; i--) p.lineTo(...R[i]);
  const b = s[0], ab = Math.atan2(R[0][1] - b[1], R[0][0] - b[0]); p.arc(b[0], b[1], ra(0), ab, ab - Math.PI, true);
  p.closePath(); return p;
}
function cap2(a, b, r0, r1) { // cápsula afunilada
  const p = new Path2D(), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d < 1) { p.arc(a[0], a[1], Math.max(r0, r1), 0, 7); return p; }
  const th = Math.atan2(dy, dx), al = Math.acos(clamp((r0 - r1) / d, -1, 1));
  p.arc(a[0], a[1], r0, th + al, th - al + Math.PI * 2); p.arc(b[0], b[1], r1, th - al, th + al); p.closePath(); return p;
}
function limb(pts, rad) { let p = null; for (let i = 0; i < pts.length - 1; i++) { const q = cap2(pts[i], pts[i + 1], rad[i], rad[i + 1]); if (p) p.op(q, PathOp.Union); else p = q; } return p; }
function brush(pts, w, a = .12, b = .12) { // linha com peso variável: fina nas pontas
  const s = crv(pts, 12), n = s.length, l = [], r = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), p = s[Math.max(0, i - 1)], q = s[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, h = w / 2 * (u < .5 ? lerp(a, 1, Math.sin(u * Math.PI)) : lerp(b, 1, Math.sin(u * Math.PI))); l.push([s[i][0] + nx * h, s[i][1] + ny * h]); r.push([s[i][0] - nx * h, s[i][1] - ny * h]); }
  const p = new Path2D(); p.moveTo(...l[0]); l.forEach(q => p.lineTo(...q)); r.reverse().forEach(q => p.lineTo(...q)); p.closePath(); return p;
}
const circ = (x, y, r, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, r, ry ?? r, rot, 0, 7); return p; };
const rr = (x, y, w, h, r = 10) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
function ik(a, b, l1, l2, dir = 1) { // cotovelo/joelho
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), (l1 + l2) * .999) || 1, A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), th = Math.atan2(dy, dx) + dir * A;
  return [a[0] + Math.cos(th) * l1, a[1] + Math.sin(th) * l1];
}
// ---------- estado de desenho
const G = { mode: 'draw', col: '#fff', grow: 0, s: 1, lw: 8.5, lwk: 1, ol: null, light: { dx: -10, dy: -10, sh: 'rgba(60,10,40,.20)', rim: null, rw: 6 } };
const BIG = new Path2D(); BIG.rect(-4000, -4000, 8000, 8000);
function inv(path, dx, dy) { const q = new Path2D(BIG); q.addPath(path, { a: 1, b: 0, c: 0, d: 1, e: dx, f: dy }); return q; }
function shape(ctx, p, o = {}) {
  const lw = (o.w ?? G.lw) * G.lwk;
  if (G.mode === 'sil') {
    if (o.nosil) return; ctx.fillStyle = ctx.strokeStyle = G.col; ctx.lineJoin = ctx.lineCap = 'round';
    ctx.lineWidth = lw + 2 * G.grow / G.s; ctx.fill(p); if (ctx.lineWidth > 0) ctx.stroke(p); return;
  }
  const base = o.f || '#fff'; ctx.fillStyle = base; ctx.fill(p);
  const L = G.light, hex = typeof base === 'string' && base[0] === '#' && base.length === 7;
  if ((o.sh !== false && L) || o.in) {
    ctx.save(); ctx.clip(p);
    if (o.sh !== false && L) {
      const k = o.sk ?? 1; ctx.fillStyle = hex ? (o.shc || mix(base, G.dk || G.ol || C.PL, o.sa ?? .26)) : L.sh; ctx.fill(inv(p, L.dx * k, L.dy * k), 'evenodd');
      if (o.hl) { ctx.fillStyle = hex ? mix(base, '#FFFFFF', o.ha ?? .34) : 'rgba(255,255,255,.3)'; const q = inv(p, -L.dx * o.hl, -L.dy * o.hl); ctx.fill(q, 'evenodd'); }
      if (L.rim && !o.norim) { ctx.fillStyle = L.rim; ctx.fill(inv(p, -L.dx / 10 * L.rw * (o.rk ?? 1), -L.dy / 10 * L.rw * (o.rk ?? 1)), 'evenodd'); }
    }
    if (o.in) o.in(ctx);
    ctx.restore();
  }
  if (lw > 0) { ctx.strokeStyle = o.o || G.ol || C.PL; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
}
function line(ctx, p, w = 6, c = C.PL, a = 1) { if (G.mode === 'sil') return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = (c === C.PL && G.ol) || c; ctx.lineWidth = w * (G.ol ? Math.max(.55, G.lwk) : 1); ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }
// cenário: linha fina e grafite
function env(k, fn) { const a = G.lwk, b = G.ol, l = G.light; G.lwk = k; G.ol = '#2B2B34'; if (l) G.light = { ...l, sh: 'rgba(22,22,30,.14)' }; const r = fn(); G.lwk = a; G.ol = b; G.light = l; return r; }
function fill(ctx, p, c, a = 1) { if (G.mode === 'sil') return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ctx.fill(p); ctx.restore(); }
function at(ctx, x, y, s, rot, fn, flip = false) {
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(flip ? -s : s, s); const os = G.s, ol = G.light; G.s *= s;
  if (flip && ol) G.light = { ...ol, dx: -ol.dx }; fn(ctx); G.s = os; G.light = ol; ctx.restore();
}
function withLight(l, fn) { const o = G.light; G.light = l ? { ...o, ...l } : null; fn(); G.light = o; }
const pool = []; function getLayer() { const c = pool.pop() || createCanvas(W, H); const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H); return x; }
const freeLayer = x => pool.push(x.canvas);
// aura = contorno duplo vibrante. a: {c, c2, base, amp, al, wob}
function aura(ctx, fn, a, t = 0) {
  if (a && a.al !== 0) {
    const L = getLayer(); L.setTransform(ctx.getTransform());
    const ex = a.amp || 0, r1 = 7 + 3 * ex, gap = 7 + 9 * ex, r2 = r1 + gap, w2 = 4 + 5 * ex;
    const wob = 1 + (a.wob || 0) * noise(t * 14, 3), sil = (c, g) => { G.mode = 'sil'; G.col = c; G.grow = g * wob; const os = G.s; fn(L); G.s = os; G.mode = 'draw'; };
    sil(a.c2, r2 + w2); L.globalCompositeOperation = 'destination-out'; sil('#000', r2); L.globalCompositeOperation = 'source-over'; sil(a.c, r1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (a.glow !== 0) { // halo
      const g = createCanvas(W >> 3, H >> 3), gx = g.getContext('2d'); gx.filter = `blur(${5 + 5 * ex}px)`; gx.drawImage(L.canvas, 0, 0, W >> 3, H >> 3);
      ctx.globalAlpha = (a.al ?? 1) * (a.glow ?? .7) * (.42 + .45 * Math.min(1, ex)); ctx.drawImage(g, 0, 0, W, H);
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a.al ?? 1; ctx.drawImage(L.canvas, 0, 0); ctx.restore(); freeLayer(L);
  }
  fn(ctx);
}
function glow(ctx, x, y, r, c, a = 1, op = 'source-over', ry) { if (op === 'screen') op = 'source-over'; a *= .72;
  if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha *= clamp(a); ctx.translate(x, y); if (ry) ctx.scale(1, ry / r);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(c, 1)); g.addColorStop(.35, rgba(c, .5)); g.addColorStop(.7, rgba(c, .13)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
}
function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
function lgrad(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
function wash(ctx, c, a, op = 'multiply') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// câmera: centro do mundo (x,y), zoom, rot
function cam(ctx, c, fn, par = 1) { ctx.save(); ctx.translate(W / 2, H / 2); if (c.r) ctx.rotate(c.r); ctx.scale(c.z, c.z); ctx.translate(-c.x * par, -c.y * par); const os = G.s; G.s = c.z; fn(ctx); G.s = os; ctx.restore(); }
function blurLayer(ctx, px, fn) { // fundo/primeiro plano desfocado, com margem p/ a borda não vazar
  if (px < .6) return fn(ctx); const k = px > 7 ? 4 : 2, m = Math.ceil(px * 3 / k) + 6, w = W / k + 2 * m, h = H / k + 2 * m; const a = createCanvas(w, h), ax = a.getContext('2d'), T = ctx.getTransform();
  ax.setTransform(T.a / k, T.b / k, T.c / k, T.d / k, T.e / k + m, T.f / k + m); fn(ax); const g = createCanvas(w, h), gx = g.getContext('2d'); gx.filter = `blur(${px / k}px)`; gx.drawImage(a, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(g, m, m, W / k, H / k, 0, 0, W, H); ctx.restore();
}
GlobalFonts.registerFromPath(path.join(__dirname, '../assets/fonts/Lilita.ttf'), 'Lilita');
const setLight = l => { G.light = l; };
module.exports = { env, setLight, brush, PathOp, createCanvas, Path2D, W, H, FPS, C, clamp, lerp, seg, E, ez, kf, hash, noise, follow, pulse, pulses, mix, rgba, rp, sp, crv, tube, limb, cap2, circ, rr, ik, G, inv, shape, line, fill, at, withLight, getLayer, freeLayer, aura, glow, vgrad, lgrad, wash, cam, blurLayer };
