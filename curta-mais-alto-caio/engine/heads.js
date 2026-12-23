// Cabeças v3: bloco arredondado, silhueta forte, cel shading sólido, linha com peso
const L = require('./lib'); const { C, G, clamp, lerp, E, rp, sp, limb, tube, brush, circ, rr, shape, line, fill, at, mix, rgba, Path2D, PathOp, inv } = L;
const OLC = { C: '#3B0B12', L: '#1D0848', B: '#1E1E26', G: '#1E1E26', M: '#1E1E26', V1: '#1E1E26', V2: '#1E1E26', V3: '#1E1E26' };
const DKC = { C: '#A81E00', L: '#3A0FA0', B: '#33333C', G: '#33333C', M: '#33333C', V1: '#33333C', V2: '#33333C', V3: '#33333C' };
const K = {
  C: { skin: '#FFA24F', sk2: '#F4762A', hair: '#6B1C08', h2: '#46100A', hh: '#B23A0E', lip: '#C63A10', mo: '#6E1210', tg: '#FF6A3C', bl: '#FF5A14' },
  L: { skin: '#CDAEFF', sk2: '#A67BF2', hair: '#37108A', h2: '#240A5E', hh: '#6E37D6', lip: '#7A3BD6', mo: '#2E0A66', tg: '#D392FF', bl: '#9A4DF5' },
  B: { skin: '#B4B4BC', sk2: '#93939C', hair: '#3B3B45', h2: '#2A2A33', hh: '#62626D', lip: '#6A6A74', mo: '#33333C', tg: '#8C8C96', bl: '#8C8C96' },
  G: { skin: '#D2D2D8', sk2: '#AEAEB7', hair: '#74747F', h2: '#565661', hh: '#9C9CA6', lip: '#7C7C86', mo: '#3A3A44', tg: '#94949E', bl: '#A0A0AA' },
  M: { skin: '#D8D8DE', sk2: '#B4B4BD', hair: '#4A4A55', h2: '#363640', hh: '#70707C', lip: '#7C7C86', mo: '#3A3A44', tg: '#94949E', bl: '#A6A6B0' },
  V1: { skin: '#D0D0D6', sk2: '#ACACB5', hair: '#EDEDF1', h2: '#CFCFD6', hh: '#FFFFFF', lip: '#7C7C86', mo: '#3A3A44', tg: '#94949E', bl: '#A6A6B0' },
  V2: { skin: '#9E9EA8', sk2: '#7E7E89', hair: '#CFCFD6', h2: '#B0B0B9', hh: '#EDEDF1', lip: '#5C5C67', mo: '#33333C', tg: '#80808A', bl: '#80808A' },
  V3: { skin: '#DCDCE1', sk2: '#B8B8C1', hair: '#868691', h2: '#6A6A75', hh: '#A8A8B2', lip: '#7C7C86', mo: '#3A3A44', tg: '#94949E', bl: '#A6A6B0' },
};
const hue = (k, fn) => { const a = G.ol, b = G.dk; G.ol = OLC[k]; G.dk = DKC[k]; const r = fn(); G.ol = a; G.dk = b; return r; };
// contorno externo mais grosso que o interno
function heavy(ctx, k, fn, w = 4.2) { hue(k, () => { if (G.mode === 'draw') { const g = G.grow, c = G.col; G.mode = 'sil'; G.col = OLC[k]; G.grow = w * G.s; fn(ctx); G.mode = 'draw'; G.grow = g; G.col = c; } fn(ctx); }); }
const BASE = { yaw: 0, pitch: 0, eo: 1, sq: 0, gx: 0, gy: 0, br: 0, bf: 0, bA: 0, m: { o: 0, w: .5, s: .3, p: 0 }, blush: 0, blushC: null, happy: 0, sw: [0, 0, 0], tear: 0 };
const exx = o => ({ ...BASE, ...o, m: { ...BASE.m, ...(o && o.m) } });
const union = list => { const p = new Path2D(); for (const q of list) p.op(q, PathOp.Union); return p; };
function cloud(cx, cy, r, n = 7, k = .42, rot = 0, sy = 1) { const l = []; for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; l.push(circ(cx + Math.cos(a) * r * .72, cy + Math.sin(a) * r * .72 * sy, r * k)); } l.push(circ(cx, cy, r * .75, r * .75 * sy)); return union(l); }
function swirl(cx, cy, r, dir = 1, a0 = 0) { const p = new Path2D(); for (let i = 0; i <= 22; i++) { const u = i / 22, a = a0 + dir * u * 4.9, R = r * (1 - u * .82); const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; i ? p.lineTo(x, y) : p.moveTo(x, y); } return p; }
// ---------- cacho único: caracol com luz em cima
function curl(ctx, x, y, r, k, dir = 1, a0 = 0, spiral = true) {
  const q = K[k], p = circ(x, y, r, r * .96); shape(ctx, p, { f: q.hair, w: 7, sk: r / 36, sa: .0, shc: q.h2 });
  if (G.mode === 'sil') return; const hl = []; for (let i = 0; i <= 8; i++) { const a = -2.75 + i / 8 * 1.25; hl.push([x + Math.cos(a) * r * .70, y + Math.sin(a) * r * .70]); } fill(ctx, brush(hl, r * .24, .1, .1), q.hh);
  if (spiral) { const s = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = a0 + dir * u * 5.4, R = r * lerp(.99, .12, u ** .85); s.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); } fill(ctx, brush(s, 8.5, .75, .2), G.ol || C.PL); }
}
// tufo = 5 cachos montados com hierarquia de tamanho
function tuft(ctx, x, y, s, k, dir = 1) {
  const c = (dx, dy, r, d, a, sp_) => curl(ctx, x + dx * s * dir, y + dy * s, r * s, k, d * dir, dir > 0 ? a : Math.PI - a, sp_);
  c(-34, 8, 25, 1, 2.6, false); c(33, 10, 25, -1, .6, false); c(-20, -26, 25, 1, 3.6, false); c(22, -28, 23, -1, -.4, false); c(0, 0, 36, 1, 1.9, true);
}
// ---------- olho de anime
function eye(ctx, x, y, w, h, side, e, k) {
  const q = K[k], fem = k === 'L' || k === 'B' || k === 'M', ol = G.ol || C.PL, open = clamp(e.eo * (side < 0 ? (e.eoL ?? 1) : (e.eoR ?? 1)), 0, 1.2);
  if (e.happy > .5 || open < .1) { const u = e.happy > .5 ? -1 : 1, yy = y + (u > 0 ? h * .16 : h * .16), pts = [[x - w * .56, yy], [x - w * .3, yy + u * h * .19], [x, yy + u * h * .26], [x + w * .3, yy + u * h * .19], [x + w * .56, yy]]; fill(ctx, brush(pts, 13, .45, .45), ol); if (fem) for (const [a, b, c, d] of u > 0 ? [[.50, .02, .74, .16], [.34, .17, .50, .34]] : [[.54, -.02, .78, .04], [.45, -.10, .68, -.14]]) fill(ctx, brush([[x + side * w * a, yy + h * b], [x + side * w * c, yy + h * d]], 8, 1, .2), ol); return; }
  const hh = h * open, top = y - hh * .5 + (1 - open) * h * .16, bot = y + h * .5 - (1 - open) * h * .16 - e.sq * h * .26, t = w * .5, my = lerp(top, bot, .5);
  const p = new Path2D(); p.moveTo(x - t, my); p.bezierCurveTo(x - t, lerp(top, my, .15), x - t * .72, top, x, top); p.bezierCurveTo(x + t * .72, top, x + t, lerp(top, my, .15), x + t, my); p.bezierCurveTo(x + t, lerp(bot, my, .2), x + t * .62, bot, x, bot); p.bezierCurveTo(x - t * .62, bot, x - t, lerp(bot, my, .2), x - t, my); p.closePath();
  ctx.save(); ctx.fillStyle = k === 'C' ? '#FFF6EA' : k === 'L' ? '#F8F2FF' : '#F7F7F9'; ctx.fill(p); ctx.clip(p);
  const ir = e.ir ?? 1, ix = x + e.gx * w * .20 + side * -w * .02, iy = y + e.gy * h * .15 + h * .02, iw = w * .385 * ir, ih = h * .425 * ir;
  const c4 = { C: ['#5E1406', '#B93607', '#FF7A1A', '#FFD08A'], L: ['#2A0A70', '#5A22C8', '#9F63FF', '#E3CCFF'] }[k] || ['#2A2A33', '#55555F', '#8A8A95', '#C9C9D0'];
  const I = circ(ix, iy, iw, ih); ctx.fillStyle = c4[1]; ctx.fill(I); ctx.save(); ctx.clip(I); ctx.fillStyle = c4[0]; ctx.beginPath(); ctx.ellipse(ix, iy - ih * .62, iw * 1.25, ih * .86, 0, 0, 7); ctx.fill(); ctx.fillStyle = c4[2]; ctx.beginPath(); ctx.ellipse(ix, iy + ih * .78, iw * .92, ih * .56, 0, 0, 7); ctx.fill(); ctx.fillStyle = e.shine || c4[3]; ctx.beginPath(); ctx.ellipse(ix, iy + ih * .92, iw * .62, ih * .30, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = ol; ctx.lineWidth = 4; ctx.stroke(I); ctx.fillStyle = '#12041E'; ctx.beginPath(); ctx.ellipse(ix, iy - ih * .04, iw * .46, ih * .46, 0, 0, 7); ctx.fill();
  ctx.fillStyle = mix(k === 'C' ? '#E9B48A' : k === 'L' ? '#B79BE8' : '#B8B8C0', '#FFFFFF', .1); ctx.globalAlpha = .55; ctx.beginPath(); ctx.ellipse(x, top - h * .04, w * .62, h * .17, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - iw * .36, iy - ih * .42, iw * .36, ih * .27, -.25, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(ix + iw * .42, iy + ih * .34, iw * .17, ih * .13, 0, 0, 7); ctx.fill();
  if (e.wet) { ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.ellipse(x - side * w * .06, bot - 1, w * .33, 5.5 * e.wet, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + side * w * .30, bot - h * .10, w * .07 * e.wet, w * .07 * e.wet, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // pálpebra de cima: massa que engrossa para fora
  const lw = fem ? 13.5 : 12.5, ox = x + side * t, wing = fem ? 11 : 3, ly = u => lerp(top, my, u); const up = [[x - side * t * 1.02, ly(.72)], [x - side * t * .84, ly(.24)], [x - side * t * .30, top + 1], [x + side * t * .30, top], [x + side * t * .86, ly(.26)], [ox + side * wing, ly(.74) - (fem ? 3 : 0)]];
  fill(ctx, brush(up, lw, .28, fem ? .55 : .7), ol);
  if (fem) { fill(ctx, brush([[ox - side * 3, ly(.34)], [ox + side * 15, ly(.02)]], 9, 1, .15), ol); fill(ctx, brush([[ox - side * 1, ly(.62)], [ox + side * 19, ly(.40)]], 9, 1, .15), ol); }
  fill(ctx, brush([[x + side * t * .02, bot + 1.5], [x + side * t * .40, bot], [x + side * t * .76, lerp(my, bot, .72)]], 5.5, .1, .5), ol);
  if (open > .55 && open < 1.1) fill(ctx, brush([[x - t * .52, top - h * .13], [x, top - h * .19], [x + t * .52, top - h * .13]], 4.5, .1, .1), mix(q.sk2, ol, .35));
}
function brow(ctx, x, y, side, e, k, thick = 13, len = 46) {
  const up = -e.br * 14 - (side > 0 ? e.bA * 14 : -e.bA * 5), inn = e.bf * 13, xi = x - side * len * .5, xo = x + side * len * .52, th = thick;
  const p = new Path2D(), a = [xi, y + up + inn], m = [x + side * 3, y + up - 8 - Math.abs(e.br) * 2 + inn * .3], b = [xo, y + up + 5 - inn * .45];
  p.moveTo(a[0], a[1] - th * .42); p.quadraticCurveTo(m[0], m[1] - th * .52, b[0], b[1]); p.quadraticCurveTo(m[0], m[1] + th * .52, a[0], a[1] + th * .5); p.quadraticCurveTo(a[0] - side * th * .36, a[1], a[0], a[1] - th * .42); p.closePath(); shape(ctx, p, { f: K[k].hair, sh: false, w: 4.5 });
}
function mouth(ctx, x, y, m, k, s0 = 1) {
  const q = K[k], ol = G.ol || C.PL, w = (17 + 25 * m.w) * s0 * (1 - .45 * m.p), o = m.o, s = m.s, cy = s * 13, tk = (m.sk || 0) * 10;
  if (o < .07) { if (m.p > .5) { const c = circ(x, y, 9, 7); fill(ctx, c, q.lip); line(ctx, c, 5); return; }
    fill(ctx, brush([[x - w, y - cy * .75], [x - w * .5, y + cy * .15], [x, y + cy * .5], [x + w * .5, y + cy * .15 - tk * .5], [x + w, y - cy * .75 - tk]], 9, .35, .35), ol);
    if (s > .5) for (const u of [-1, 1]) fill(ctx, circ(x + u * (w + 1), y - cy * .75 - (u > 0 ? tk : 0), 4.2), ol);
    else if (s < .5) fill(ctx, brush([[x - w * .28, y + 14 + Math.abs(cy) * .2], [x, y + 16 + Math.abs(cy) * .2], [x + w * .28, y + 14 + Math.abs(cy) * .2]], 4.5, .1, .1), q.sk2); return; }
  const h = 8 + 46 * o, t = y - h * .30 - cy * .12, tl = y - cy * .55 - h * .1, p = new Path2D(); p.moveTo(x - w, tl); p.bezierCurveTo(x - w * .5, t + s * 5, x + w * .5, t + s * 5, x + w, tl); p.bezierCurveTo(x + w * 1.0, y + h * .58, x + w * .56, y + h * .84, x, y + h * .84); p.bezierCurveTo(x - w * .56, y + h * .84, x - w * 1.0, y + h * .58, x - w, tl); p.closePath();
  ctx.save(); ctx.fillStyle = q.mo; ctx.fill(p); ctx.clip(p); ctx.fillStyle = q.tg; ctx.beginPath(); ctx.ellipse(x + w * .06, y + h * .92, w * .74, h * .46, 0, 0, 7); ctx.fill(); if (m.w > .22) { ctx.fillStyle = '#FFFDF8'; ctx.beginPath(); ctx.roundRect(x - w * .84, t - 12, w * 1.68, 15 + Math.min(16, h * .34), 7); ctx.fill(); } ctx.restore(); line(ctx, p, 7.5);
}
function blush(ctx, x, y, a, k, c, sc = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fill(ctx, circ(x, y, 24 * sc, 13), c || K[k].bl, .55); for (const d of [-10, 0, 10]) fill(ctx, brush([[x + (d + 4) * sc, y - 7], [x + (d - 4) * sc, y + 7]], 5, .3, .3), mix(c || K[k].bl, OLC[k], .25), .8); ctx.restore(); }
function ear(ctx, x, y, side, k, c) { shape(ctx, rp([[x - 15, y - 25, 15], [x + 15, y - 25, 15], [x + 13, y + 25, 13], [x - 11, y + 25, 13]]), { f: c || K[k].skin, sk: .7, shc: c ? undefined : K[k].sk2 }); if (G.mode !== 'sil') fill(ctx, brush([[x + side * 5, y - 12], [x - side * 5, y - 8], [x - side * 1, y + 3], [x - side * 5, y + 11]], 6.5, .3, .2), mix(K[k].sk2, OLC[k], .35)); }
const flushIn = (e, x) => { if (e.under) { x.save(); x.globalAlpha *= e.underA ?? .5; const g = x.createLinearGradient(0, 105, 0, -40); g.addColorStop(0, e.under); g.addColorStop(1, rgba(e.under.length === 7 ? e.under : '#FF791F', 0)); x.fillStyle = g; x.fillRect(-140, -130, 280, 260); x.restore(); } if (e.flush) { const g = x.createLinearGradient(0, 110, 0, -110), a = clamp(e.flush); g.addColorStop(0, '#FF3D00'); g.addColorStop(clamp(a * .98, 0, .98), rgba('#FF4A0A', .9 * Math.min(1, a * 2))); g.addColorStop(clamp(a * .98 + .02), rgba('#FF4A0A', 0)); x.fillStyle = g; x.fillRect(-140, -140, 280, 280); } };
const faceFront = (k, y) => { const w = k === 'L' ? 97 : k === 'G' ? 94 : 100, j = y * 11, cw = k === 'L' || k === 'M' ? 40 : 56; return rp([[-w, -98, 70], [w, -98, 70], [w - 3 - Math.max(0, y) * 4, 46, 62], [cw + j, 99, 40], [-cw + j, 99, 40], [-w + 3 - Math.min(0, y) * 4, 46, 62]]); };
function headFront(ctx, k, ex0 = {}) { heavy(ctx, k, c => _front(c, k, ex0)); }
function _front(ctx, k, ex0) {
  const e = exx(ex0), q = K[k], y = e.yaw, R = 112, fx = x0 => R * Math.sin(Math.asin(clamp(x0 / R, -1, 1)) + y * .46), sc = x0 => { const t0 = Math.asin(clamp(x0 / R, -1, 1)); return Math.max(.4, Math.cos(t0 + y * .46) / Math.cos(t0)); }, py = e.pitch * 13, sw = e.sw, draw = G.mode !== 'sil';
  if (k === 'L') { for (const s of [-1, 1]) if (e.npl !== s) pigtail(ctx, s * 92 - y * 18, -50 - py * .3, s, sw[s < 0 ? 0 : 1] || 0); shape(ctx, rp([[-96, -40, 40], [96, -40, 40], [84, 60, 30], [-84, 60, 30]]), { f: q.h2, sh: false }); }
  if (k === 'M') shape(ctx, sp([[-104, -30], [-108, 60], [-92, 128], [-40, 120], [40, 120], [92, 128], [108, 60], [104, -30], [0, -110]]), { f: q.h2, sh: false });
  if (k === 'B') shape(ctx, rp([[-114, -60, 60], [114, -60, 60], [120, 78, 26], [70, 96, 26], [-70, 96, 26], [-120, 78, 26]]), { f: q.h2, sh: false });
  for (const s of [-1, 1]) if (s * y < .4 && k !== 'M' && k !== 'B') ear(ctx, s * (k === 'L' ? 98 : 101) - y * 26, 20 + py * .4, s, k, e.earC);
  const face = faceFront(k, y); shape(ctx, face, { f: q.skin, shc: q.sk2, sk: 1.25 });
  // franja/sombra do cabelo no rosto
  const hairF = FRONT[k] ? FRONT[k](y, py) : null;
  if (draw) { ctx.save(); ctx.clip(face); if (hairF) { ctx.save(); ctx.translate(-2 + y * 3, 15); ctx.fillStyle = q.sk2; ctx.fill(hairF); ctx.restore(); } flushIn(e, ctx);
    const by = 50 + py, bc = e.blushC; blush(ctx, fx(-64), by, e.blush, k, bc, sc(-60)); blush(ctx, fx(64), by, e.blush, k, bc, sc(60));
    const V = k[0] === 'V', ew = V ? 36 : k === 'M' ? 42 : k === 'L' ? 56 : k === 'C' ? 53 : 48, eh = V ? 36 : k === 'M' ? 46 : k === 'L' ? 72 : k === 'C' ? 66 : 58, ey = (k === 'C' ? 14 : 12) + py, ex_ = k === 'L' ? 45 : 44;
    eye(ctx, fx(-ex_), ey, ew * sc(-ex_), eh, -1, e, k); eye(ctx, fx(ex_), ey, ew * sc(ex_), eh, 1, e, k);
    const nx = fx(0) + y * 10; fill(ctx, brush([[nx + (y >= 0 ? -3 : 3), 43 + py], [nx + (y >= 0 ? 5 : -5), 50 + py], [nx + (y >= 0 ? -3 : 3), 53 + py]], 6.5, .2, .3), G.ol); if (k === 'C') fill(ctx, circ(nx - (y >= 0 ? 5 : -5), 42 + py, 3.4, 4), '#FFD3A0', .9); if (k === 'L') fill(ctx, circ(nx - (y >= 0 ? 5 : -5), 42 + py, 3, 3.6), '#F1E6FF', .9);
    if (k === 'G') for (const a of [-70, -60, 60, 70]) fill(ctx, circ(fx(a), 46 + py + (Math.abs(a) === 60 ? 5 : 0), 3), q.sk2);
    mouth(ctx, fx(0) * (e.m.o > .07 ? .66 : .95) + y * 4, 73 + py * .9, e.m, k, .9 - Math.abs(y) * (e.m.o > .07 ? .22 : .14));
    if (e.tear) { const tx = fx((e.tearS > 0 ? 1 : -1) * 58), ty = 46 + e.tear * 40, p = new Path2D(); p.moveTo(tx, ty - 17); p.quadraticCurveTo(tx + 12, ty + 2, tx, ty + 9); p.quadraticCurveTo(tx - 12, ty + 2, tx, ty - 17); fill(ctx, p, '#FFFFFF'); line(ctx, p, 4); }
    ctx.restore(); line(ctx, face, G.lw); }
  const bw = (len, th, by) => { brow(ctx, fx(-45) + Math.max(0, -y) * 7, by + py, -1, e, k, th, len * sc(-44) * (1 - .22 * Math.max(0, -y))); brow(ctx, fx(45) - Math.max(0, y) * 7, by + py, 1, e, k, th, len * sc(44) * (1 - .22 * Math.max(0, y))); };
  if (k === 'C') { // laterais raspadas + três tufos + cachinhos na testa
    for (const s of [-1, 1]) { const far = Math.max(0, s * y), x = s * (92 + far * 13) - y * (s * y > 0 ? 0 : 12), hw = 13 - far * 5; shape(ctx, rp([[x - hw, -70, 12], [x + hw, -70, 12], [x + hw - 2, 6 - far * 26, 8], [x - hw + 4, 12 - far * 26, 8]]), { f: q.h2, sh: false }); }
    shape(ctx, hairF, { f: q.hair, shc: q.h2, sk: .8 }); bw(50, 17, -34);
    const T = [[-66, -104, .92, -1, 0], [68, -103, .92, 1, 2], [1, -132, 1.18, 1, 1]]; for (const [tx, ty, s, d, i] of T) at(ctx, tx * .6 - y * 9, -66, 1, (sw[i] || 0) * .5, c => tuft(c, tx * .4, ty + 66, s, k, d));
    curl(ctx, -26 - y * 4, -72 + py * .4, 19, k, 1, 1.2); curl(ctx, 20 - y * 4, -76 + py * .4, 17, k, -1, 2.2);
  } else if (k === 'L') {
    for (const s of [-1, 1]) if (s * y < .55) { const x = s * 93 - y * 10; const l = new Path2D(); l.moveTo(x - s * 19, -58); l.bezierCurveTo(x - s * 21, -14, x - s * 15, 28, x - s * 2, 74); l.bezierCurveTo(x + s * 9, 46, x + s * 17, 10, x + s * 13, -58); l.closePath(); shape(ctx, l, { f: q.hair, shc: q.h2, sk: .8 }); fill(ctx, brush([[x - s * 6, -40], [x - s * 4, 4], [x + s * 0, 38]], 7, .1, .1), q.hh); }
    shape(ctx, hairF, { f: q.hair, shc: q.h2, sk: 1.1, in: x => { ring(x, q.hh, y); } });
    const strand = pts => fill(ctx, brush(pts, 6, .15, .4), G.ol); if (draw) { strand([[-34 + y * 8, -96], [-50 + y * 6, -66], [-56 + y * 4, -34 + py * .4]]); strand([[34 + y * 10, -98], [46 + y * 8, -70], [48 + y * 8, -40 + py * .4]]); strand([[4 + y * 12, -110], [2 + y * 12, -78], [8 + y * 12, -52 + py * .4]]); }
    bw(44, 11.5, -36);
  } else if (k === 'B') { shape(ctx, hairF, { f: q.hair, shc: q.h2, sk: 1.2, in: x => ring(x, q.hh, y) }); for (const a_ of [-46, 0, 46]) fill(ctx, brush([[a_ * .9, -84], [a_, -60], [a_, -40 + py * .4]], 5.5, .15, .5), G.ol);
    const gl = new Path2D(); for (const s of [-1, 1]) gl.roundRect(fx(s * 44) - 36 * sc(s * 44), -22 + py, 72 * sc(s * 44), 68, 30); if (draw) { fill(ctx, gl, 'rgba(255,255,255,.16)'); line(ctx, gl, 9); const b = new Path2D(); b.moveTo(fx(-9), 8 + py); b.quadraticCurveTo(fx(0), 2 + py, fx(9), 8 + py); line(ctx, b, 8); for (const s of [-1, 1]) fill(ctx, brush([[fx(s * 44) - 24, 2 + py], [fx(s * 44) - 12, -14 + py]], 7, .3, .3), '#FFFFFF', .8); }
  } else if (k === 'G') { at(ctx, 0, -50, 1, (sw[0] || 0) * .3, c => { c.translate(0, 50); shape(c, hairF, { f: q.hair, shc: q.h2, sk: 1.3 }); for (const p of [[[-60, -70], [-20, -128], [44, -146]], [[-20, -62], [24, -112], [80, -120]], [[30, -56], [60, -84], [96, -84]]]) fill(c, brush(p, 7, .15, .25), G.ol); fill(c, brush([[-44, -92], [-8, -132], [34, -148]], 9, .1, .1), q.hh); }); bw(46, 14, -36);
  } else if (k === 'M') { shape(ctx, hairF, { f: q.hair, shc: q.h2, in: x => ring(x, q.hh, y) }); bw(40, 9, -30);
  } else if (k === 'V1') { for (const s of [-1, 1]) shape(ctx, cloud(s * 98 - y * 10, -16, 27, 6), { f: q.hair, shc: q.h2 }); shape(ctx, sp([[fx(0), 56 + py], [fx(-24), 48 + py], [fx(-54), 68 + py], [fx(-24), 73 + py], [fx(0), 66 + py], [fx(24), 73 + py], [fx(54), 68 + py], [fx(24), 48 + py]], true, .8), { f: q.hair, shc: q.h2, w: 6, sk: .5 }); bw(48, 19, -28); fill(ctx, brush([[-40, -78], [-14, -88], [14, -86]], 9, .1, .1), '#FFFFFF', .7);
  } else if (k === 'V2') { shape(ctx, circ(0, -134, 38, 34), { f: q.hair, shc: q.h2 }); shape(ctx, hairF, { f: q.hair, shc: q.h2 }); for (const a of [-60, 0, 60]) shape(ctx, rr(a - 26, -112 + Math.abs(a) * .26, 52, 34, 15), { f: '#8E8E98', w: 6, sk: .5 }); bw(38, 8, -28);
  } else if (k === 'V3') { shape(ctx, sp([[-110, -34], [-90, -98], [0, -134], [80, -158], [142, -112], [112, -84], [110, -34]], true, .85), { f: '#8E8E98' }); shape(ctx, rr(-116, -56, 232, 38, 18), { f: '#D4D4DA' }); shape(ctx, circ(144, -94, 21), { f: '#F2F2F5', sk: .6 }); bw(40, 10, -8); }
}
const ring = (x, c, y = 0) => { x.save(); x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = 13; for (const [a, b] of [[-2.42, -1.98], [-1.88, -1.72], [-1.30, -1.16]]) { x.beginPath(); x.ellipse(y * 8, 40, 104, 118, 0, a, b); x.stroke(); } x.restore(); };
const FRONT = {
  C: (y, p) => sp([[-100, -34], [-104, -78], [-60, -118], [0, -128], [60, -118], [104, -78], [100, -34], [84, -58 + p * .4], [62, -52 + p * .5], [44, -66 + p * .5], [22, -58 + p * .5], [0, -68 + p * .5], [-22, -58 + p * .5], [-44, -66 + p * .5], [-62, -52 + p * .5], [-84, -58 + p * .4]], true, .85),
  L: (y, p) => { const q = new Path2D(), d = y * 10, b = p * .4; q.moveTo(-101, 2); q.bezierCurveTo(-112, -62, -78, -114, 0, -116); q.bezierCurveTo(78, -114, 112, -62, 101, 2); q.quadraticCurveTo(92, -28, 80 + d * .3, -44 + b); q.quadraticCurveTo(74 + d * .4, -22 + b, 60 + d * .5, -14 + b); q.quadraticCurveTo(58 + d * .6, -40 + b, 42 + d * .8, -56 + b); q.quadraticCurveTo(34 + d * .8, -30 + b, 12 + d, -20 + b); q.quadraticCurveTo(14 + d, -44 + b, 2 + d, -58 + b); q.quadraticCurveTo(-10 + d, -32 + b, -36 + d * .8, -20 + b); q.quadraticCurveTo(-32 + d * .8, -44 + b, -40 + d * .7, -56 + b); q.quadraticCurveTo(-54 + d * .6, -28 + b, -74 + d * .4, -12 + b); q.quadraticCurveTo(-74 + d * .4, -32 + b, -82 + d * .3, -42 + b); q.quadraticCurveTo(-94, -26, -101, 2); q.closePath(); return q; },
  B: (y, p) => { const l = 78 - Math.max(0, -y) * 16, r = 78 - Math.max(0, y) * 16, b = -30 + p * .4; return rp([[-118, -114, 76], [118, -114, 76], [126, 74, 22], [94, 92, 16], [r, 40, 14], [r - 4, b + 8, 12], [52, b, 10], [26, b - 6, 10], [0, b, 10], [-26, b - 6, 10], [-52, b, 10], [-l + 4, b + 8, 12], [-l, 40, 14], [-94, 92, 16], [-126, 74, 22]]); },
  G: (y, p) => sp([[-100, 4], [-106, -52], [-92, -92], [-66, -100], [-40, -140], [20, -166], [80, -158], [120, -122], [100, -118], [112, -88], [100, -78], [100, 4], [90, -44], [56, -58 + p * .4], [10, -50 + p * .4], [-40, -60 + p * .4], [-88, -44]], true, .8),
  M: (y, p) => sp([[-104, 60], [-112, -30], [-80, -106], [0, -120], [80, -106], [112, -30], [104, 60], [92, 0], [70, -40 + p * .4], [24, -72 + p * .4], [-6, -80 + p * .4], [-40, -52 + p * .4], [-84, -10]], true, .85),
  V2: (y, p) => sp([[-100, 20], [-108, -40], [-70, -104], [0, -118], [70, -104], [108, -40], [100, 20], [84, -40], [36, -62], [0, -58], [-36, -62], [-84, -40]], true, .85),
};
// maria-chiquinha: massa em gota com pontas em mechas
function pigtail(ctx, x, y, s, a, o = {}) {
  const q = K.L; at(ctx, x, y, 1, s * .06 + a, c => {
    const T = new Path2D(); T.moveTo(s * 8, -20); T.bezierCurveTo(s * 34, -56, s * 92, -48, s * 104, -4); T.bezierCurveTo(s * 116, 44, s * 100, 92, s * 66, 132); T.quadraticCurveTo(s * 72, 104, s * 66, 92); T.quadraticCurveTo(s * 56, 118, s * 32, 130); T.quadraticCurveTo(s * 42, 104, s * 38, 86); T.quadraticCurveTo(s * 24, 100, s * 10, 104); T.bezierCurveTo(s * 26, 70, s * 24, 40, s * 8, 18); T.closePath();
    shape(c, T, { f: q.hair, shc: q.h2, sk: 1.6 }); if (G.mode !== 'sil') { fill(c, brush([[s * 34, -16], [s * 56, 24], [s * 52, 74]], 7, .15, .1), G.ol); fill(c, brush([[s * 62, -30], [s * 86, 4], [s * 86, 40]], 14, .1, .1), q.hh); fill(c, brush([[s * 44, -24], [s * 56, -10]], 8, .2, .1), q.hh); }
    shape(c, rp([[s * 2 - 17, -26, 13], [s * 2 + 17, -26, 13], [s * 2 + 17, 24, 13], [s * 2 - 17, 24, 13]]), { f: '#C5A1FF', sk: .7 }); if (G.mode !== 'sil') for (const d of [-9, 2, 13]) fill(c, brush([[s * 2 - 9, d - 3], [s * 2 + 9, d]], 4.5, .2, .2), '#8C46F5');
  });
}
// ================= PERFIL (direita)
function headProfile(ctx, k, ex0 = {}) { heavy(ctx, k, c => _prof(c, k, ex0)); }
function _prof(ctx, k, ex0) {
  const e = exx(ex0), q = K[k], sw = e.sw, m = e.m, P = e.pitch * 8, pu = m.p, jaw = m.o * 11, draw = G.mode !== 'sil', fem = k === 'L';
  const f = new Path2D(); // testa reta, naricinho, boca macia, queixo redondo
  f.moveTo(-60, -96); f.lineTo(40, -96); f.bezierCurveTo(82, -96, 94, -70, 94, -40); f.lineTo(93, 14); f.bezierCurveTo(94, 22, 107, 26, 107, 34); f.bezierCurveTo(107, 41, 97, 41, 93, 44); f.bezierCurveTo(93 + pu * 2, 49, 98 + pu * 6, 50, 98 + pu * 6.5, 56); f.bezierCurveTo(98 + pu * 7, 61, 93 + pu * 10, 60 + jaw * .3, 92 + pu * 11, 62 + jaw * .4); f.bezierCurveTo(97 + pu * 6, 66 + jaw * .6, 96 + pu * 2, 73 + jaw, 90, 76 + jaw); f.bezierCurveTo(88, 92 + jaw, 72, 100 + jaw, 48, 100 + jaw); f.bezierCurveTo(4, 100 + jaw * .5, -40, 92, -62, 62); f.lineTo(-96, 20); f.lineTo(-96, -50); f.bezierCurveTo(-96, -80, -80, -96, -60, -96); f.closePath();
  if (fem) at(ctx, -10, -64, .96, -.10 + (sw[0] || 0) * .8, c => pigtail(c, -44, 4, -1, 0));
  shape(ctx, f, { f: q.skin, shc: q.sk2, sk: 1.1 });
  if (draw) { ctx.save(); ctx.clip(f); ctx.save(); ctx.translate(-2, 14); ctx.fillStyle = q.sk2; ctx.fill(fem ? PL_ : PC_); ctx.restore(); flushIn(e, ctx); blush(ctx, 44, 54, e.blush, k, e.blushC);
    eye(ctx, 59, 12 + P, fem ? 39 : 37, fem ? 70 : 64, 1, { ...e, gx: e.gx * .7 + .30 }, k);
    if (m.o > .07) { const p = new Path2D(); p.moveTo(104, 53); p.quadraticCurveTo(72 - m.w * 10, 53 - m.s * 8, 60 - m.w * 14, 57 - m.s * 12); p.quadraticCurveTo(64, 72 + jaw * 1.4, 104, 66 + jaw); p.closePath(); fill(ctx, p, q.mo); ctx.save(); ctx.clip(p); fill(ctx, circ(80, 74 + jaw, 20, 9 + jaw * .4), q.tg); ctx.restore(); line(ctx, p, 7); }
    else if (pu > .4) fill(ctx, brush([[106, 60], [92, 60.5], [80, 58 - m.s * 5]], 7, .8, .3), G.ol); else { fill(ctx, brush([[98, 60], [80, 63 + m.s * 3], [66 - m.w * 8, 61 - m.s * 11]], 8.5, .7, .35), G.ol); if (m.s > .5) fill(ctx, circ(66 - m.w * 8, 61 - m.s * 11, 4), G.ol); }
    if (k === 'C') fill(ctx, circ(98, 31, 3, 3.4), '#FFD3A0'); else fill(ctx, circ(98, 31, 2.8, 3.2), '#F1E6FF'); ctx.restore(); line(ctx, f, G.lw); }
  if (k === 'C') { if (draw) { ctx.save(); ctx.clip(f); const z = rp([[-130, -60, 10], [10, -60, 10], [6, -14, 8], [-8, 8, 10], [-42, 4, 12], [-54, 96, 10], [-130, 96, 10]]); ctx.fillStyle = q.h2; ctx.fill(z); ctx.save(); ctx.clip(z); ctx.fillStyle = mix(q.h2, q.sk2, .34); ctx.fillRect(-130, 40, 120, 90); ctx.restore(); line(ctx, z, 7); ctx.restore(); line(ctx, f, G.lw); } ear(ctx, -20, 22, 1, k, e.earC); shape(ctx, PC_, { f: q.hair, shc: q.h2, sk: 1 }); brow(ctx, 62, -34 + P, 1, e, k, 16, 40); for (const [tx, ty, s, d, i] of [[-62, -100, .94, -1, 0], [60, -106, .86, 1, 2], [-2, -132, 1.16, 1, 1]]) at(ctx, tx * .5, -72, 1, (sw[i] || 0) * .5, c => tuft(c, tx * .5, ty + 72, s, k, d)); curl(ctx, 74, -72, 17, k, -1, 2.2); }
  else { if (draw) { ctx.save(); ctx.clip(f); const z = rp([[-130, -50, 10], [0, -50, 10], [-6, 36, 18], [-50, 62, 30], [-130, 30, 10]]); ctx.fillStyle = q.h2; ctx.fill(z); line(ctx, z, 7); ctx.restore(); line(ctx, f, G.lw); } ear(ctx, -20, 24, 1, k, e.earC); shape(ctx, PL_, { f: q.hair, shc: q.h2, sk: 1.1, in: x => ring(x, q.hh, -.4) }); if (draw) { fill(ctx, brush([[40, -104], [52, -72], [50, -44]], 6, .15, .4), G.ol); fill(ctx, brush([[-6, -112], [6, -70], [4, -30]], 6, .15, .4), G.ol); } shape(ctx, sp([[-6, -44], [24, -44], [22, 12], [10, 52], [0, 56], [-4, 12]], true, .8), { f: q.hair, shc: q.h2, sk: .7 }); brow(ctx, 62, -36 + P, 1, e, k, 11, 36); at(ctx, -54, -50, 1, .04 + (sw[1] || 0) * .8, c => pigtail(c, 0, 0, -1, 0)); }
}
const PC_ = sp([[-98, -26], [-104, -78], [-60, -116], [0, -126], [64, -114], [98, -78], [96, -50], [78, -60], [58, -52], [38, -64], [14, -52], [2, -34], [-40, -28], [-70, -34]], true, .85);
const PL_ = (() => { const q = new Path2D(); q.moveTo(-100, 8); q.bezierCurveTo(-114, -58, -84, -116, -6, -118); q.bezierCurveTo(60, -118, 98, -88, 99, -34); q.quadraticCurveTo(90, -24, 78, -18); q.quadraticCurveTo(76, -42, 64, -54); q.quadraticCurveTo(56, -30, 34, -20); q.quadraticCurveTo(34, -40, 26, -50); q.quadraticCurveTo(14, -30, -10, -24); q.quadraticCurveTo(-50, -20, -66, 26); q.quadraticCurveTo(-90, 24, -100, 8); q.closePath(); return q; })();
// ================= COSTAS
function headBack(ctx, k, ex0 = {}) { heavy(ctx, k, c => _back(c, k, ex0)); }
function _back(ctx, k, ex0) {
  const e = exx(ex0), q = K[k], y = e.yaw, sw = e.sw, draw = G.mode !== 'sil';
  if (k === 'L') for (const s of [-1, 1]) pigtail(ctx, s * 90 + y * 14, -46, s, sw[s < 0 ? 0 : 1] || 0);
  for (const s of [-1, 1]) ear(ctx, s * 101 + y * 24, 18, s, k, e.earC);
  if (k === 'C') { // nuca curta em degradê, linha do cabelo reta
    const b = rp([[-100, -98, 70], [100, -98, 70], [98, 34, 60], [58, 76, 40], [-58, 76, 40], [-98, 34, 60]]); shape(ctx, b, { f: q.h2, sh: false, in: x => { x.fillStyle = mix(q.h2, q.sk2, .30); x.fillRect(-120, 34, 240, 20); x.fillStyle = mix(q.h2, q.sk2, .62); x.fillRect(-120, 54, 240, 40); } });
    shape(ctx, sp([[-101, -14], [-104, -76], [-60, -116], [0, -126], [60, -116], [104, -76], [101, -14], [84, 8], [62, -4], [40, 14], [16, 2], [-8, 16], [-34, 2], [-60, 14], [-84, 0]], true, .9), { f: q.hair, shc: q.h2 }); for (const [a, b_, r, d, z, w] of [[-90, -34, 22, 1, 3, 0], [84, -34, 22, -1, .8, 0], [-62, -18, 27, 1, 2, 1], [56, -20, 27, -1, 1, 1], [-4, -14, 31, -1, 1.4, 1]]) curl(ctx, a + y * 12, b_, r, k, d, z, !!w);
    for (const [tx, ty, s, d, i] of [[-66, -104, .92, -1, 0], [68, -103, .92, 1, 2], [1, -132, 1.18, 1, 1]]) at(ctx, tx * .6 + y * 9, -66, 1, (sw[i] || 0) * .5, c => tuft(c, tx * .4, ty + 66, s, k, d)); }
  else { // cabelo repartido e puxado para as duas presilhas
    const b = new Path2D(); b.moveTo(0, -116); b.bezierCurveTo(78, -116, 106, -66, 102, -14); b.bezierCurveTo(98, 34, 72, 66, 40, 80); b.quadraticCurveTo(20, 88, 0, 74); b.quadraticCurveTo(-20, 88, -40, 80); b.bezierCurveTo(-72, 66, -98, 34, -102, -14); b.bezierCurveTo(-106, -66, -78, -116, 0, -116); b.closePath();
    shape(ctx, b, { f: q.hair, shc: q.h2, sk: 1.3, in: x => { x.save(); x.strokeStyle = q.hh; x.lineCap = 'round'; x.lineWidth = 14; for (const [a, c] of [[-2.62, -2.1], [-1.97, -1.83], [-1.30, -1.0]]) { x.beginPath(); x.ellipse(0, 30, 84, 106, 0, a, c); x.stroke(); } x.restore(); } });
    if (draw) { const X = y * 12; fill(ctx, brush([[X, -114], [X + 2, -50], [X - 1, 20], [X, 78]], 9, .7, .4), q.skin); for (const s of [-1, 1]) for (const p of [[[s * 14 + X, 62], [s * 56, 48], [s * 92, -6]], [[s * 40, -110], [s * 76, -84], [s * 96, -44]]]) fill(ctx, brush(p, 7.5, .12, .5), G.ol); } }
}
module.exports = { OLC, DKC, hue, heavy, headFront, headProfile, headBack, exx, cloud, swirl, pigtail: (c, x, y, s, a) => pigtail(c, x, y, s, a), K, mouth, eye, curl, tuft, ear };
