const L = require('./lib'); const { C, G, W, H: HH, clamp, lerp, seg, E, ez, noise, hash, rp, sp, tube, limb, circ, rr, shape, line, fill, at, mix, rgba, glow, lgrad, vgrad, Path2D, cam, withLight, createCanvas, getLayer, freeLayer } = L;
const S = require('./sets'), B = require('./bodies'); const { wkOf } = S;
const KU = 120, E4 = wkOf(64).i; // tecla branca = 120
const kx = m => { const k = wkOf(m); return (k.i - E4 + (k.white ? 0 : .5)) * KU; };
// chão em blocos visto de cima, que a cor invade
function tiles2D(x, fl, kind = 'floor') { const R3 = require('./room3d'), q = fl ? { R: 1500, ...fl } : null; for (let i = -9; i < 9; i++) for (let j = 0; j < 9; j++) { const X = i * 290, Y = 70 + j * 290; x.fillStyle = R3.tint(kind, i * 31 + j * 7 + 400, X + 145, 300, Y * .6, q); x.fillRect(X, Y, 290, 290); x.strokeStyle = 'rgba(43,43,52,.42)'; x.lineWidth = 3; x.strokeRect(X, Y, 290, 290); } }
// ===== CLOSE DAS TECLAS. y: topo -560, borda 0
function keysCU(ctx, cm, o = {}) {
  const pr = o.keys || {}, amb = o.amb ?? .0;
  cam(ctx, cm, x => {
    tiles2D(x, o.fl, o.fk || 'floor');
    if (o.under) o.under(x);
    x.fillStyle = o.back || '#2C2C2E'; x.fillRect(-2600, -3000, 5200, 2100);
    // corpo superior
    shape(x, rr(-2600, -1010, 5200, 1100, 24), { f: '#262628', sh: false }); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(-2600, -1000, 5200, 16);
    for (let i = -8; i < 9; i++) { const X = i * 180 + 40; if (i >= 2 && i <= 4) continue; shape(x, circ(X, -880, 34), { f: '#3C3C3F', w: 6 }); const n = new Path2D(); n.moveTo(X, -880); n.lineTo(X + Math.cos(i * 1.3 - 1.5) * 24, -880 + Math.sin(i * 1.3 - 1.5) * 24); line(x, n, 7, i === -2 ? C.OR : '#C4C4CD'); }
    shape(x, rr(330, -930, 440, 96, 12), { f: '#66666B', w: 7, sh: false }); if (G.mode !== 'sil') { x.fillStyle = '#F2F2FD'; x.font = '700 46px Baloo'; x.fillText('PIANO 01', 360, -866); }
    // faixa brilhante
    const st = rr(-2600, -770, 5200, 190, 10); x.save(); x.fillStyle = vgrad(x, -770, -580, [[0, '#101011'], [.5, '#1E1E1F'], [1, '#0D0D0E']]); x.fill(st); x.clip(st); if (o.strip) o.strip(x); x.globalCompositeOperation = 'screen'; x.fillStyle = lgrad(x, -500, -770, 300, -500, [[0, 'rgba(255,255,255,0)'], [.45, 'rgba(255,255,255,.10)'], [.5, 'rgba(255,255,255,.02)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(-2600, -770, 5200, 190); x.restore(); line(x, st, 6);
    x.fillStyle = '#0F0F10'; x.fillRect(-2600, -574, 5200, 640);
    for (let i = E4 - 17; i < E4 + 18; i++) { const X = (i - E4) * KU; let a = 0, c = C.OR, v = 1; for (const m in pr) { const q = wkOf(+m); if (q.white && q.i === i) { a = pr[m].a; c = pr[m].c; v = pr[m].v ?? 1; } } const d = a * 15;
      const base = '#F6F6FF'; x.fillStyle = a > .02 ? mix(base, c, clamp(a * v) * .8) : base; const k = new Path2D(); k.roundRect(X - KU / 2 + 3, -572 + d * .3, KU - 6, 572 + d, [0, 0, 10, 10]); x.fill(k);
      x.save(); x.clip(k); x.fillStyle = 'rgba(22,22,30,.17)'; x.fillRect(X + KU / 2 - 14, -572, 12, 620); x.fillStyle = 'rgba(22,22,30,.22)'; x.fillRect(X - KU / 2, -572, KU, 26 + d); if (d > 1) { x.fillStyle = `rgba(22,22,30,${.24 * a})`; x.fillRect(X - KU / 2, -572, 14, 620); } x.restore();
      x.fillStyle = a > .02 ? mix('#DBDBE5', c, a * .7) : '#DBDBE5'; x.fillRect(X - KU / 2 + 3, d, KU - 6, 38 - d); x.strokeStyle = C.PL; x.lineWidth = 6; x.stroke(k); x.strokeRect(X - KU / 2 + 3, d, KU - 6, 38 - d); }
    for (let i = E4 - 17; i < E4 + 18; i++) { const n = ((i % 7) + 7) % 7; const lt = [0, 2, 3, 5, 6]; if (!lt.includes(n)) continue; // i%7: A=0,B=1,C=2,D=3,E=4,F=5,G=6 -> pretas após A,C,D,F,G
      const X = (i - E4 + .5) * KU; let a = 0, c = C.OR; for (const m in pr) { const q = wkOf(+m); if (!q.white && Math.abs(kx(+m) - X) < 2) { a = pr[m].a; c = pr[m].c; } } const d = a * 12;
      shape(x, rr(X - 35, -576, 70, 352 + d, 10), { f: a > .02 ? mix('#1E1E1F', c, a * .5) : '#1E1E1F', sh: false }); x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.roundRect(X - 22, -570, 20, 290 + d, 8); x.fill(); x.fillStyle = '#3B3B3D'; x.fillRect(X - 28, -262 + d, 56, 28); }
    shape(x, rr(-2600, 36, 5200, 58, 10), { f: '#2C2C2E', sh: false });
    for (const m in pr) if (pr[m].a > .03) { const X = kx(+m), v = (pr[m].v ?? 1) * pr[m].a; glow(x, X, -190, 130 + 420 * v, pr[m].c, .2 + .55 * v); x.save(); x.beginPath(); x.rect(-2600, -770, 5200, 190); x.clip(); glow(x, X, -585, 150 + 260 * v, pr[m].c, .25 + .6 * v, 'screen', 150); x.restore(); }
    if (o.wave) o.wave(x);
    if (o.hands) o.hands(x);
  });
}
// mão grande dorsal. tips: 5 pontos [polegar..mínimo]; side 1 = direita. press[5]
function bigHand(ctx, k, side, wx, wy, tips, press = [], o = {}) { const isG = Math.abs((tips[1][0] - tips[0][0]) - 96) < 2 && Math.abs(tips[2][0] - tips[1][0] - 62) < 2; return require('./hand').big(ctx, k, side, tips, press, { point: isG, s: k === 'L' ? .64 : .70, ...o }); }
function _bigHand(ctx, k, side, wx, wy, tips, press, o) {
  const { K } = require('./heads'), q = K[k], skin = q.skin, f = { ...B.FIT[k], ...(o.fit || {}) }, s = side, dr = G.mode !== 'sil', ol = G.ol, PO = L.PathOp;
  const kn = [[-104, 96], [-76, 6], [-26, -14], [26, -8], [74, 18]].map(([a, b]) => [wx + s * a, wy - 210 + b]);
  const pth = (i, r0, r1) => { const p = press[i] || 0, a = kn[i], t = [tips[i][0], tips[i][1] + p * 15], md = i ? [lerp(a[0], t[0], .48) + s * (i - 2) * 5, lerp(a[1], t[1], .5) - 24 + p * 12] : [lerp(a[0], t[0], .5) - s * 16, lerp(a[1], t[1], .42)]; return { p, a, t, md, path: limb([a, md, t], [r0, r1 + 3, r1]) }; };
  // manga
  const wr = [wx + s * 8, wy + 60], el = [wx + s * (o.ax ?? 70) * 2.4, wy + 1500]; shape(ctx, limb([el, wr], [205, 124]), { f: f.top, sk: 2.2, in: x => { if (k === 'L') { x.fillStyle = f.trim; x.fillRect(wx - 400, wy + 250, 900, 26); x.fillRect(wx - 400, wy + 296, 900, 26); } if (f.pat === 'stripe') { x.fillStyle = f.trim; x.fillRect(wx - 400, wy + 400, 900, 40); } } });
  if (dr) { fill(ctx, L.brush([[wx - 128, wy + 150], [wx - 80, wy + 176], [wx - 30, wy + 170]], 15, .8, .1), ol); fill(ctx, L.brush([[wx + 140, wy + 190], [wx + 96, wy + 214], [wx + 60, wy + 212]], 14, .8, .1), ol); }
  const F = [pth(4, 38, 30), pth(3, 42, 32), pth(2, 43, 33), pth(1, 42, 32), pth(0, 46, 35)];
  for (const g of F) { shape(ctx, g.path, { f: skin, shc: q.sk2, w: 10, sk: 1.3 }); if (!dr) continue; const an = Math.atan2(g.t[1] - g.md[1], g.t[0] - g.md[0]); if (o.refl && g.p > .02) { ctx.save(); ctx.clip(g.path); glow(ctx, g.t[0], g.t[1] + 6, 130, o.refl, g.p); ctx.restore(); line(ctx, g.path, 10); }
    at(ctx, g.t[0], g.t[1], 1, an + Math.PI / 2, c => { const n = rr(-17, -27, 34, 36, 16); fill(c, n, mix(skin, '#FFFFFF', .55)); fill(c, rr(-17, -27, 34, 11, 9), mix(skin, '#FFFFFF', .85)); line(c, n, 5); }); fill(ctx, L.brush([[g.md[0] - 15, g.md[1] + 4], [g.md[0], g.md[1] - 3], [g.md[0] + 15, g.md[1] + 4]], 7, .15, .15), mix(q.sk2, ol, .25)); }
  // dorso
  const back = rp([[wx - s * 120, wy - 194, 56], [wx - s * 34, wy - 252, 70], [wx + s * 50, wy - 244, 70], [wx + s * 120, wy - 194, 56], [wx + s * 112, wy - 60, 70], [wx + s * 82, wy + 40, 40], [wx - s * 82, wy + 40, 40], [wx - s * 130, wy - 80, 70]]);
  shape(ctx, back, { f: skin, shc: q.sk2, w: 10, sk: 2, in: x => { if (o.refl) { const m = Math.max(0, ...press); if (m > .02) glow(x, wx, wy - 240, 230, o.refl, m * .7); } } });
  if (dr) for (const [a, b] of [[-72, -186], [-23, -210], [31, -204], [79, -176]]) { fill(ctx, L.brush([[wx + s * a - 15, wy + b + 4], [wx + s * a, wy + b - 7], [wx + s * a + 15, wy + b + 4]], 8, .15, .15), mix(q.sk2, ol, .3)); fill(ctx, L.brush([[wx + s * a, wy + b + 22], [wx + s * a * .8, wy + b + 66]], 6, .3, .05), q.sk2); }
  // punho canelado
  shape(ctx, rr(wx - 120, wy + 10, 240, 82, 34), { f: f.top2, w: 10, sk: 1.2, in: x => { x.fillStyle = mix(f.top2, G.dk, .45); for (let i = -6; i < 7; i++) { x.beginPath(); x.roundRect(wx + i * 18 - 3, wy + 26, 6, 50, 3); x.fill(); } } });
}
// posição de repouso das pontas: lista de midi por dedo
const tipAt = (m, y = -150) => [kx(m), y];
const restR = (dx = 0, dy = 0) => [[kx(59) + 26 + dx, -52 + dy], [kx(60) + 8 + dx, -168 + dy], [kx(62) + dx, -196 + dy], [kx(64) - 6 + dx, -178 + dy], [kx(65) - 24 + dx, -136 + dy]]; const RX = -62; // pulso p/ dó-ré-mi-fá
const restL = (dx = 0, dy = 0) => [[kx(57) - 40 + dx, -52 + dy], [kx(55) - 8 + dx, -168 + dy], [kx(53) + dx, -196 + dy], [kx(52) + 6 + dx, -178 + dy], [kx(50) + 24 + dx, -136 + dy]]; const LX = kx(53) + 62 + 0; // mão esquerda
const pointG = (dx = 0, dy = 0) => [[kx(67) - 96 + dx, 0 + dy], [kx(67) + dx, -160 + dy], [kx(67) + 62 + dx, -92 + dy], [kx(67) + 112 + dx, -70 + dy], [kx(67) + 156 + dx, -40 + dy]]; const GX = kx(67) + 74;
// ===== FAIXA DE REFLEXO
function reflection(ctx, o = {}) {
  const t = o.t || 0, y0 = o.y0 ?? 330, y1 = o.y1 ?? 1290, dy = o.dy || 0;
  const Lr = getLayer(); o.faces(Lr); const lay = Lr.canvas;
  ctx.save(); ctx.translate(0, dy); ctx.beginPath(); ctx.rect(0, y0, W, y1 - y0); ctx.clip();
  ctx.fillStyle = vgrad(ctx, y0, y1, [[0, '#0F0F10'], [.5, '#1C1C1E'], [1, '#0E0E0F']]); ctx.fillRect(0, y0, W, y1 - y0);
  if (o.bg) o.bg(ctx);
  ctx.globalAlpha = .2; ctx.drawImage(lay, 12, 5); ctx.globalAlpha = o.a ?? lerp(.90, 1, o.lit || 0); ctx.drawImage(lay, 0, 0); ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'multiply'; { const lt = o.lit || 0, m = (a, b) => mix(a, b, lt); ctx.fillStyle = vgrad(ctx, y0, y1, [[0, m('#8A8A96', '#C4C4CC')], [.35, m('#D8D8E0', '#FFFFFF')], [.75, m('#CFCFD8', '#FFFFFF')], [1, m('#74747F', '#C4C4CC')]]); } ctx.fillRect(0, y0, W, y1 - y0);
  ctx.globalCompositeOperation = 'screen'; ctx.save(); ctx.transform(1, 0, -.35, 1, 0, 0); const sh = (o.shine ?? 0) * 60; for (const [x, w, a] of [[330, 130, .10], [490, 36, .13], [1120, 210, .08], [1370, 40, .11]]) { ctx.fillStyle = `rgba(255,240,255,${a})`; ctx.fillRect(x + sh, y0, w, y1 - y0); } ctx.restore();
  ctx.fillStyle = vgrad(ctx, y0, y0 + 60, [[0, 'rgba(210,190,255,.34)'], [1, 'rgba(210,190,255,0)']]); ctx.fillRect(0, y0, W, 60);
  ctx.globalCompositeOperation = 'source-over'; if (o.over) o.over(ctx); ctx.restore(); freeLayer(Lr);
  // borda superior/painel e teclas embaixo
  ctx.save(); ctx.translate(0, dy); ctx.fillStyle = '#17171E'; ctx.fillRect(-400, y0 - 1100, W + 800, 960); ctx.fillStyle = '#242426'; ctx.fillRect(0, y0 - 150, W, 150); ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.fillRect(0, y0 - 150, W, 10); const ln = new Path2D(); ln.moveTo(0, y0); ln.lineTo(W, y0); ln.moveTo(0, y0 - 150); ln.lineTo(W, y0 - 150); line(ctx, ln, 9);
  for (let i = 0; i < 5; i++) { shape(ctx, circ(120 + i * 130, y0 - 74, 26), { f: '#3C3C3F', w: 6 }); } shape(ctx, rr(760, y0 - 112, 240, 72, 10), { f: '#66666B', w: 6, sh: false });
  ctx.fillStyle = '#0F0F10'; ctx.fillRect(0, y1, W, HH); const kw = 180, off = o.kx ?? 0; for (let i = -2; i < 9; i++) { const X = 540 + (i - 3) * kw + off, m = i === 2 ? 60 : i === 3 ? 62 : i === 4 ? 64 : i === 5 ? 65 : i === 6 ? 67 : 0; const p = (o.keys || {})[m], a = p ? p.a : 0; ctx.fillStyle = a > .02 ? mix('#F0F0FB', p.c, a * .8) : '#F0F0FB'; ctx.beginPath(); ctx.roundRect(X - kw / 2 + 4, y1 + 14 + a * 8, kw - 8, 900, 8); ctx.fill(); ctx.strokeStyle = C.PL; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = 'rgba(22,22,30,.28)'; ctx.fillRect(X - kw / 2 + 4, y1 + 14, kw - 8, 36 + a * 8); if (a > .02) glow(ctx, X, y1 + 300, 380, p.c, a * .8); }
  for (const i of [2, 3, 5, 6, 0, -1, 7]) { const X = 540 + (i - 2.5) * kw + off; shape(ctx, rr(X - 52, y1 + 6, 104, 470, 12), { f: '#1E1E1F', w: 7, sh: false }); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(X - 34, y1 + 14, 26, 390); }
  if (o.front) o.front(ctx); ctx.restore();
}
// ===== QUARTOS
function box(ctx, x, y, w, h, o = {}) { const f = o.f || '#ADADB5'; shape(ctx, rr(x, y - h, w, h, 6), { f }); if (o.open) { shape(ctx, rp([[x + 4, y - h, 4], [x - 40, y - h - 40, 6], [x + w * .36, y - h - 34, 6], [x + w * .48, y - h, 4]]), { f: mix(f, '#ffffff', .16) }); shape(ctx, rp([[x + w * .52, y - h, 4], [x + w * .66, y - h - 34, 6], [x + w + 38, y - h - 42, 6], [x + w - 4, y - h, 4]]), { f: mix(f, '#ffffff', .1) }); } else fill(ctx, rr(x + w * .42, y - h, w * .16, h * .4, 2), '#E4E4EE', .85); if (o.label && G.mode !== 'sil') { ctx.save(); ctx.fillStyle = C.PL; ctx.globalAlpha *= .75; ctx.font = `700 ${Math.min(44, w * .2)}px Baloo`; ctx.textAlign = 'center'; ctx.fillText(o.label, x + w / 2, y - h * .28); ctx.restore(); } }
function room201(ctx, cm, o = {}) { const mid = o.mid; L.env(.6, () => _room201(ctx, cm, { ...o, mid: null })); if (o.dark) require('./room3d').dim(ctx, o.dark.amb, o.dark.lights); if (mid) cam(ctx, cm, mid); }
function _room201(ctx, cm, o = {}) { // origem: chão onde Lia senta
  const t = o.t || 0, tr = o.tremble || 0; const w1 = '#565659', w2 = '#464649';
  cam(ctx, cm, x => {
    x.fillStyle = w1; x.fillRect(-1500, -1800, 3000, 1700); x.fillStyle = 'rgba(255,255,255,.035)'; for (let i = -10; i < 11; i++) x.fillRect(i * 140, -1800, 60, 1700); x.fillStyle = w2; x.fillRect(-1500, -150, 3000, 40); const b = new Path2D(); b.moveTo(-1500, -110); b.lineTo(1500, -110); line(x, b, 7); x.fillStyle = '#38383A'; x.fillRect(-1500, -108, 3000, 1800);
    const pl = new Path2D(); for (let i = -8; i < 9; i++) { pl.moveTo(i * 150, -108); pl.lineTo(i * 260, 1200); } line(x, pl, 4, C.PL, .3);
    if (!o.moving) { // pôster e luzinhas
      shape(x, rp([[-420, -760, 5], [-200, -770, 5], [-196, -480, 5], [-416, -470, 5]]), { f: '#86868C' }); shape(x, circ(-308, -630, 62), { f: '#C5A1FF', w: 6 }); const s = new Path2D(); s.moveTo(-370, -540); s.lineTo(-245, -548); line(x, s, 9, '#F6F6FF'); shape(x, rr(-140, -700, 96, 120, 5), { f: '#A3A3AB', w: 6 }); shape(x, rr(-24, -640, 80, 96, 5), { f: '#6F6F74', w: 6 });
    } else { for (const [a, b_, c, d] of [[-420, -765, 222, 294], [-140, -700, 96, 120], [-24, -640, 80, 96]]) { x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(a, b_, c, d); } for (const [a, b_] of [[-414, -758], [-206, -758], [-134, -692], [-20, -634]]) fill(x, rr(a, b_, 26, 13, 2), '#F1F1FC', .8); }
    // cama
    shape(x, rr(-900, -330, 560, 90, 26), { f: '#C5A1FF' }); shape(x, rr(-920, -260, 600, 170, 20), { f: '#737379' }); shape(x, rr(-900, -100, 40, 60, 6), { f: '#47474A' }); shape(x, rr(-380, -100, 40, 60, 6), { f: '#47474A' });
    // porta (com luz do corredor)
    const jx = tr * noise(t * 17, 1) * 5; shape(x, rr(196, -778, 318, 676, 8), { f: '#3C3C3F' }); shape(x, rr(216 + jx, -758, 278, 654, 6), { f: '#78787E', in: q => { q.fillStyle = 'rgba(22,22,30,.18)'; q.fillRect(250 + jx, -720, 210, 250); q.fillRect(250 + jx, -420, 210, 270); } }); shape(x, circ(464 + jx, -430, 13), { f: '#E4E4EE', w: 5 });
    x.save(); x.fillStyle = '#F1F1FC'; x.fillRect(214, -112, 282, 10); // sombras dos adultos na fresta
    x.fillStyle = '#38383A'; const sA = 270 + Math.sin(t * 2.3) * 30, sB = 400 + Math.sin(t * 1.7 + 2) * 34; if (o.adults !== 0) { x.fillRect(sA, -113, 34, 12); x.fillRect(sB, -113, 38, 12); } x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(0, -104, 0, 160); g.addColorStop(0, 'rgba(255,214,150,.42)'); g.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(214, -104); x.lineTo(496, -104); x.lineTo(620, 160); x.lineTo(120, 160); x.fill(); x.restore();
    if (o.adults !== 0) { x.save(); x.globalAlpha = .34; x.fillStyle = '#38383A'; for (const s_ of [sA, sB]) { x.beginPath(); x.moveTo(s_, -104); x.lineTo(s_ + 34, -104); x.lineTo(s_ + 34 + (s_ - 355) * .5 + 14, 150); x.lineTo(s_ + (s_ - 355) * .5 - 14, 150); x.fill(); } x.restore(); }
    // tremor violeta perto da porta
    if (tr > 0) { x.save(); x.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { x.globalAlpha = tr * (.75 - i * .16) * (.6 + .4 * noise(t * 9, i)); x.strokeStyle = i % 2 ? C.VIL : C.VI; x.lineWidth = 9 - i * 1.5; const e = 18 + i * 26; x.beginPath(); const P = [[196 - e, -100], [196 - e, -790 - e], [514 + e, -790 - e], [514 + e, -100]]; for (let s_ = 0; s_ < 3; s_++) for (let u = 0; u <= 1; u += .04) { const px = lerp(P[s_][0], P[s_ + 1][0], u) + noise(t * 22 + u * 19 + s_ * 7, i) * 15 * tr, py = lerp(P[s_][1], P[s_ + 1][1], u) + noise(t * 22 + u * 23 + s_ * 5, i + 9) * 15 * tr; s_ + u ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } x.restore(); }
    if (o.moving) { box(x, 560, 40, 250, 210, { label: 'LIVROS' }); box(x, -330 - 230, 60, 230, 190, { open: true }); box(x, 590, -160, 200, 150, {}); }
    if (o.mid) o.mid(x);
  });
}
function roomNew(ctx, cm, o = {}) { const mid = o.mid; L.env(.6, () => _roomNew(ctx, cm, { ...o, mid: null })); if (o.dark) require('./room3d').dim(ctx, o.dark.amb, o.dark.lights); if (mid) cam(ctx, cm, mid); }
function _roomNew(ctx, cm, o = {}) { // quarto novo, noite, cama à esquerda
  const t = o.t || 0; cam(ctx, cm, x => {
    x.fillStyle = '#454549'; x.fillRect(-1500, -1900, 3000, 1800); x.fillStyle = '#3B3B3D'; x.fillRect(-1500, -150, 3000, 40); const b = new Path2D(); b.moveTo(-1500, -110); b.lineTo(1500, -110); line(x, b, 7); x.fillStyle = '#313133'; x.fillRect(-1500, -108, 3000, 1900);
    // janela com outra cidade
    windowCity(x, -300, -760, 380, 420, t);
    // porta aberta com corredor
    x.fillStyle = '#C9C9D3'; x.fillRect(250, -770, 270, 664); x.fillStyle = '#B3B3BB'; x.fillRect(250, -240, 270, 134); if (o.mother) o.mother(x); const dr = new Path2D(); dr.moveTo(250, -106); dr.lineTo(250, -770); dr.lineTo(520, -770); dr.lineTo(520, -106); line(x, dr, 34); line(x, dr, 20, '#707075'); 
    x.fillStyle = '#454549'; x.save(); x.restore(); x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(0, -106, 0, 260); g.addColorStop(0, 'rgba(255,214,150,.34)'); g.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(250, -106); x.lineTo(520, -106); x.lineTo(700, 260); x.lineTo(130, 260); x.fill(); x.restore();
    box(x, 560, -30, 230, 190, { label: 'COZINHA' }); box(x, 580, -220, 180, 140, { open: true }); if (o.mid) o.mid(x); });
}
function windowCity(x, cx, cy, w, h, t) { shape(x, rr(cx - w / 2 - 14, cy - h / 2 - 14, w + 28, h + 28, 10), { f: '#96969D' }); const p = rr(cx - w / 2, cy - h / 2, w, h, 4); x.save(); x.clip(p); x.fillStyle = vgrad(x, cy - h / 2, cy + h / 2, [[0, '#1B1B1C'], [1, '#424245']]); x.fillRect(cx - w / 2, cy - h / 2, w, h); for (let i = 0; i < 7; i++) { const bw = 50 + hash(i) * 40, bh = 90 + hash(i + 5) * 190, bx = cx - w / 2 + i * 58 - 10; x.fillStyle = i % 2 ? '#28282A' : '#303033'; x.fillRect(bx, cy + h / 2 - bh, bw, bh); for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + r * 7 + c) > .62) { x.fillStyle = hash(i + r + c) > .5 ? '#DBDBE5' : '#D1D1DA'; x.globalAlpha = .7; x.fillRect(bx + 9 + c * 17, cy + h / 2 - bh + 12 + r * 24, 9, 12); x.globalAlpha = 1; } } x.restore(); line(x, p, 6); const q = new Path2D(); q.moveTo(cx, cy - h / 2); q.lineTo(cx, cy + h / 2); line(x, q, 16); line(x, q, 7, '#96969D'); }
// ===== CELULAR (vertical; origem centro). w=420
function phone(ctx, x, y, s, rot, screen, o = {}) { at(ctx, x, y, s, rot, c => { shape(c, rr(-216, -440, 432, 880, 56), { f: o.f || '#2D2D2F', w: 9 }); const sc = rr(-194, -418, 388, 836, 38); if (G.mode !== 'sil') { c.save(); c.clip(sc); screen(c); c.restore(); } line(c, sc, 5); fill(c, rr(-46, -404, 92, 22, 11), '#131314'); shape(c, rr(213, -190, 11, 100, 5), { f: '#4C4C4F', w: 5, sh: false }); if (o.btn != null) shape(c, rr(213 - o.btn * 6, -190, 12, 60, 5), { f: C.VIL, w: 5, sh: false }); }); }
function car(ctx, x, y, s, o = {}) { L.env(.8, () => _car(ctx, x, y, s, o)); }
function _car(ctx, x, y, s, o = {}) { // traseira. origem chão
  at(ctx, x, y, s, 0, c => { const f = '#9D9DA4', open = o.open || 0; fill(c, circ(0, 6, 300, 26), C.PL, .4); for (const q of [-190, 190]) shape(c, rr(q - 40, -90, 80, 100, 18), { f: '#323234' });
    shape(c, rp([[-190, -400, 60], [190, -400, 60], [236, -230, 30], [-236, -230, 30]]), { f }); shape(c, rp([[-160, -376, 34], [160, -376, 34], [196, -244, 16], [-196, -244, 16]]), { f: '#4D4D51', sk: .6 });
    if (o.inCar) o.inCar(c);
    if (open > .02) { shape(c, rr(-214, -236, 428, 130, 16), { f: '#3C3C3F' }); box(c, -180, -112, 150, 110, { label: 'LIA' }); box(c, -20, -112, 170, 90, {}); }
    shape(c, rp([[-250, lerp(-236, -124, clamp(open * 1.6)), 30], [250, lerp(-236, -124, clamp(open * 1.6)), 30], [262, -60, 24], [-262, -60, 24]]), { f }); if (open <= .5) { const q = new Path2D(); q.moveTo(-200, -150); q.lineTo(200, -150); line(c, q, 5, C.PL, .5); }
    if (open > .02) { at(c, 0, -232, 1, 0, z => { const h = 170 * open; shape(z, rp([[-214, 0, 10], [214, 0, 10], [196, -h, 26], [-196, -h, 26]]), { f: mix(f, '#ffffff', .15) }); }); }
    for (const q of [-1, 1]) shape(c, rr(q * 226 - 26, -150, 52, 44, 12), { f: o.lights ? '#A2A2A9' : '#7A7A80', w: 6 }); shape(c, rr(-62, -122, 124, 38, 6), { f: '#EFEFFA', w: 5, sh: false }); shape(c, rr(-270, -74, 540, 34, 16), { f: '#7D7D82' }); if (o.lights) for (const q of [-1, 1]) glow(c, q * 226, -128, 120, '#96969D', .6); });
}
const RB = (fresh) => (c, m, o = {}) => require('./room3d').bedroom(c, m, { ...o, fresh });
module.exports = { tiles2D, KU, kx, keysCU, bigHand, tipAt, restR, restL, pointG, RX, LX, GX, reflection, room201: RB(false), roomNew: RB(true), box, phone, car, windowCity };
