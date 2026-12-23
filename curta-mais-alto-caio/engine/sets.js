const L = require('./lib'); const { C, G, W, H: HH, clamp, lerp, seg, E, ez, noise, hash, rp, sp, tube, limb, circ, rr, shape, line, fill, at, mix, rgba, glow, lgrad, vgrad, Path2D, cam, withLight, createCanvas } = L;
const B = require('./bodies');
const CS = 1.3; // escala dos personagens no mundo do banco
const TOD = {
  day: { sky: ['#ECECF7', '#D5D5DF', '#BDBDC5'], fac: '#D8D9E0', fac2: '#C3C4CD', win: '#8E8F9B', wall: '#7D7D83', wall2: '#6A6A6F', floor: '#5C5C60', deck: '#C6C7CF', amb: null, lamp: .25 },
  day2: { sky: ['#E0E0EA', '#EBEBF6', '#F1F1FC'], fac: '#D5D5DF', fac2: '#BABAC2', win: '#838389', wall: '#84848A', wall2: '#707075', floor: '#636367', deck: '#96969D', amb: null, lamp: .1 },
  dusk: { sky: ['#37373A', '#6C6C71', '#B4B4BC'], fac: '#8E8F9B', fac2: '#7A7B87', win: '#4A4B57', wall: '#56565A', wall2: '#48484B', floor: '#3F3F42', deck: '#6E6E73', amb: ['#363638', .22], lamp: 1 },
  night: { sky: ['#1A1A1C', '#313134', '#515155'], fac: '#5A5B67', fac2: '#4A4B57', win: '#2E2E39', wall: '#424245', wall2: '#373739', floor: '#313133', deck: '#58585C', amb: ['#1C1C1E', .3], lamp: 1 },
};
function windowU(ctx, x, y, w, h, o = {}) { // janela com duas folhas. close 0..1, light cor interior
  shape(ctx, rr(x - w / 2 - 9, y - h / 2 - 9, w + 18, h + 18, 9), { f: o.frame || '#F0F0FB', w: 6 });
  ctx.save(); const p = rr(x - w / 2, y - h / 2, w, h, 5); ctx.clip(p); ctx.fillStyle = o.light || '#838389'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  if (o.inside) o.inside(ctx);
  if (o.curtain != null) { const c = o.curtain; for (const s of [-1, 1]) { const ww = lerp(w * .52, w * .13, s < 0 ? c : (o.curtainR ?? c)); const x0 = s < 0 ? x - w / 2 : x + w / 2 - ww; ctx.fillStyle = o.cc || '#8C46F5'; ctx.fillRect(x0, y - h / 2, ww, h); ctx.strokeStyle = o.cc2 || '#5F27B8'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + ww * i / 4, y - h / 2); ctx.quadraticCurveTo(x0 + ww * i / 4 + (o.sway || 0) * 5, y, x0 + ww * i / 4 + (o.sway || 0) * 3, y + h / 2); ctx.stroke(); } } }
  if (o.close != null) { for (const s of [-1, 1]) { const ww = w / 2 * o.close; if (ww < 2) continue; const x0 = s < 0 ? x - w / 2 : x + w / 2 - ww; ctx.fillStyle = 'rgba(188,189,198,.86)'; ctx.fillRect(x0, y - h / 2, ww, h); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x0 + ww * .2, y - h / 2); ctx.lineTo(x0 + ww * .55, y - h / 2); ctx.lineTo(x0 + ww * .3, y + h / 2); ctx.lineTo(x0 - ww * .05, y + h / 2); ctx.fill(); ctx.strokeStyle = '#F0F0FB'; ctx.lineWidth = 9; ctx.strokeRect(x0 + 3, y - h / 2 + 3, ww - 6, h - 6); ctx.strokeStyle = C.PL; ctx.lineWidth = 3; ctx.strokeRect(x0, y - h / 2, ww, h); } }
  ctx.restore(); line(ctx, p, 5); shape(ctx, rr(x - w / 2 - 16, y + h / 2 + 5, w + 32, 13, 5), { f: o.sill || '#C6C6D0', w: 5 });
}
const BW = { w201: [130, -500], cols: [-430, -150, 130] };
// prédio: origem = chão centro. andar = 330
function _building(ctx, o = {}) {
  const T0 = TOD[o.tod || 'day'], t = o.t || 0, tn = o.tint, tc = c => tn ? mix(mix(c, '#FFB470', clamp(tn.o) * .85), '#B386FF', clamp(tn.v) * (tn.o ? .5 : .85)) : c, T = { ...T0, fac: tc(T0.fac), fac2: tc(T0.fac2) };
  shape(ctx, rr(-640, -1080, 1400, 1100, 10), { f: T.fac, sh: false, in: x => { x.fillStyle = T.fac2; x.fillRect(-640, -330, 1400, 340); x.fillRect(300, -1080, 460, 1100); x.fillStyle = 'rgba(22,22,30,.10)'; for (let i = 0; i < 26; i++) x.fillRect(-620 + hash(i) * 880, -1060 + hash(i + 9) * 1000, 60 + hash(i + 3) * 60, 10); } });
  shape(ctx, rr(-670, -1108, 1460, 44, 8), { f: mix(T.fac, '#ffffff', .25) });
  for (const y of [-330, -660]) shape(ctx, rr(-650, y - 10, 950, 20, 5), { f: mix(T.fac, '#ffffff', .18), w: 5 });
  // caixa d'água
  shape(ctx, rp([[-420, -1230, 16], [-220, -1230, 16], [-240, -1108, 8], [-400, -1108, 8]]), { f: '#9C9CA3' }); shape(ctx, rr(-432, -1246, 224, 24, 8), { f: '#AFAFB7' });
  const an = new Path2D(); an.moveTo(120, -1108); an.lineTo(120, -1290); for (const [a, b] of [[0, 60], [30, 46], [60, 32]]) { an.moveTo(120 - b, -1280 + a); an.lineTo(120 + b, -1280 + a); } line(ctx, an, 7);
  // janelas
  const W1 = o.wins || {};
  for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) {
    if (f === 1 && c === 2) continue; if (f === 0 && c === 2) continue; const id = `${f + 1}0${c}`, q = W1[id] || {}; const lit = (T.lamp > .5 && hash(f * 3 + c + 4) > .45);
    windowU(ctx, BW.cols[c], -170 - f * 330, 150, 176, { light: lit ? '#DBDBE5' : T.win, close: .0, ...q });
  }
  // varal na janela 300
  // 201
  const g = o.g201 ?? .6; if (g > 0) glow(ctx, 130, -500, 260, C.VI, g * .75);
  windowU(ctx, 130, -500, 176, 206, { frame: '#C5A1FF', light: o.in201 || '#5A2BA8', curtain: o.curtain ?? 0, curtainR: o.curtainR, cc: '#8C46F5', sway: Math.sin(t * 1.3), sill: '#B4B4BD', inside: o.inside201 });
  // portão térreo
  shape(ctx, rr(60, -240, 160, 240, 8), { f: mix(T.fac2, C.PL, .3) }); const gr = new Path2D(); for (let i = 1; i < 6; i++) { gr.moveTo(60 + i * 27, -236); gr.lineTo(60 + i * 27, 0); } line(ctx, gr, 4, C.PL, .6);
  // porta 201 + patamar + escada (desce p/ esquerda)
  const door = rr(560, -560, 130, 226, 8); shape(ctx, door, { f: '#636368', in: x => { x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(578, -540, 94, 80); x.fillRect(578, -440, 94, 80); } });
  shape(ctx, rr(590, -606, 72, 34, 6), { f: '#F6F6FF', w: 5, sh: false }); ctx.save(); if (G.mode !== 'sil') { ctx.fillStyle = C.PL; ctx.font = '700 28px Baloo'; ctx.textAlign = 'center'; ctx.fillText('201', 626, -579); } ctx.restore();
  const doorO = o.door || 0; if (doorO > 0) { ctx.save(); ctx.clip(door); ctx.fillStyle = '#B07BFF'; ctx.fillRect(560, -560, 130 * doorO, 226); ctx.restore(); line(ctx, door, 6); }
  shape(ctx, rr(500, -336, 260, 26, 5), { f: mix(T.fac, '#ffffff', .1) });
  const N = 9; for (let i = 0; i < N; i++) { const x = 500 - (i + 1) * 40, y = -336 + (i + 1) * 33.6; shape(ctx, rr(x, y, 52, 26, 3), { f: mix(T.fac, '#ffffff', .1 + (i % 2) * .05), w: 5 }); }
  const st = new Path2D(); st.moveTo(500, -300); st.lineTo(140, 0); line(ctx, st, 14, C.PL); line(ctx, st, 6, mix(T.fac, C.PL, .35));
  if (o.onStairs) o.onStairs(ctx);
  const rl = new Path2D(); rl.moveTo(760, -430); rl.lineTo(500, -430); rl.lineTo(140, -98); for (let i = 0; i <= 9; i += 1.5) { const x = 500 - i * 40; rl.moveTo(x, -430 + i * 36.9); rl.lineTo(x, -336 + i * 33.6); } rl.moveTo(630, -430); rl.lineTo(630, -336); line(ctx, rl, 13); line(ctx, rl, 6, '#BABAC3');
}
function _tshirt(ctx, x, y, s, a, col) { at(ctx, x, y, s, a, c => { shape(c, rp([[-42, 0, 8], [-16, -4, 4], [16, -4, 4], [42, 0, 8], [78, 34, 10], [54, 62, 8], [42, 48, 6], [44, 138, 10], [-44, 138, 10], [-42, 48, 6], [-54, 62, 8], [-78, 34, 10]]), { f: col }); const q = new Path2D(); q.arc(0, -4, 16, .1, 3.04); line(c, q, 5); for (const dx of [-32, 32]) shape(c, rr(dx - 4, -14, 8, 24, 3), { f: '#DADAE4', w: 4, sh: false }); }); }
function _bike(ctx, x, y, s, a, col) { at(ctx, x, y, s, a, c => { for (const dx of [-78, 78]) { const w = circ(dx, 0, 52); line(c, w, 14); line(c, w, 5, '#8F8F95'); const sp_ = new Path2D(); for (let i = 0; i < 6; i++) { const q = i / 6 * Math.PI; sp_.moveTo(dx - Math.cos(q) * 46, -Math.sin(q) * 46); sp_.lineTo(dx + Math.cos(q) * 46, Math.sin(q) * 46); } line(c, sp_, 2, '#BEBEC7', .7); } const f = new Path2D(); f.moveTo(-78, 0); f.lineTo(-32, -66); f.lineTo(48, -66); f.lineTo(0, 0); f.closePath(); f.moveTo(-32, -66); f.lineTo(0, 0); f.moveTo(48, -66); f.lineTo(78, 0); f.moveTo(48, -66); f.lineTo(42, -92); f.lineTo(66, -98); f.moveTo(-32, -66); f.lineTo(-38, -86); line(c, f, 17); line(c, f, 8, col); shape(c, rr(-60, -96, 42, 13, 6), { f: '#49494C', w: 4, sh: false }); }); }
function _amp(ctx, x, y, s, o = {}) { at(ctx, x, y, s, 0, c => { shape(c, rr(-90, -170, 180, 172, 16), { f: '#5E5E62' }); shape(c, rr(-76, -126, 152, 114, 10), { f: '#89898F', w: 5, in: q => { q.strokeStyle = 'rgba(22,22,30,.35)'; q.lineWidth = 3; for (let i = -12; i < 14; i++) { q.beginPath(); q.moveTo(i * 13, -130); q.lineTo(i * 13 + 60, 0); q.stroke(); q.beginPath(); q.moveTo(i * 13 + 60, -130); q.lineTo(i * 13, 0); q.stroke(); } if (o.v) { q.globalAlpha = o.v; q.fillStyle = 'rgba(255,255,255,.18)'; q.beginPath(); q.arc(0, -70, 48 + o.v * 10, 0, 7); q.fill(); } } }); for (let i = 0; i < 4; i++) shape(c, circ(-54 + i * 28, -148, 8), { f: '#EBEBF6', w: 4, sh: false }); fill(c, circ(66, -148, 6), o.on === false ? '#4C4C50' : '#909097'); line(c, circ(66, -148, 6), 3); }); }
// --- piano digital de palco visto de trás do banco (mundo do banco)
const WK = 52, KX0 = -500, KW = 1000 / WK; // teclas brancas
const wkOf = m => { const o = Math.floor(m / 12), n = m % 12; return { white: [0, 2, 4, 5, 7, 9, 11].includes(n), i: o * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][n] - 12 }; }; // A0(21)->i=0
const keyX = m => { const k = wkOf(m); return KX0 + (k.i + (k.white ? .5 : 1)) * KW; };
function piano(ctx, o = {}) {
  const pr = o.keys || {}; // midi -> {a:0..1,c}
  // suporte X
  for (const s of [-1, 1]) { const q = new Path2D(); q.moveTo(s * 420, -175); q.lineTo(-s * 300, 236); line(ctx, q, 30); line(ctx, q, 17, '#4E4E51'); } const ft = new Path2D(); for (const s of [-1, 1]) { ft.moveTo(s * 220, 238); ft.lineTo(s * 380, 238); } line(ctx, ft, 26); line(ctx, ft, 14, '#4E4E51');
  // apoio de partitura + placa
  shape(ctx, rp([[-70, -404, 10], [346, -404, 10], [366, -285, 6], [-90, -285, 6]]), { f: '#2D2D2F' });
  if (o.sign !== false) at(ctx, 136, -350, .9, -.025 + (o.signR || 0), c => { shape(c, rp([[-190, -72, 5], [186, -78, 5], [194, 60, 5], [-196, 66, 5]]), { f: '#CACAD3', in: q => { q.fillStyle = 'rgba(22,22,30,.10)'; for (let i = 0; i < 9; i++) q.fillRect(-200, -70 + i * 16, 400, 4); } }); if (G.mode !== 'sil') { c.save(); c.font = '800 86px Baloo'; c.textAlign = 'center'; c.lineJoin = 'round'; c.fillStyle = C.PL; c.fillText('FITA ZERO', 0, 26, 356); c.restore(); } for (const [a, b, r] of [[-184, -66, -.7], [180, -70, .7], [-186, 56, .6], [186, 52, -.6]]) at(c, a, b, 1, r, q => { ctx.globalAlpha *= .92; shape(q, rr(-34, -12, 68, 24, 2), { f: '#F1F1FC', w: 3.5, sh: false }); }); });
  // corpo
  shape(ctx, rp([[-536, -290, 14], [536, -290, 14], [552, -170, 16], [-552, -170, 16]]), { f: '#242425', sk: .5 });
  // painel
  for (let i = 0; i < 7; i++) fill(ctx, circ(-470 + i * 34, -276, 6), i === 2 ? '#FF791F' : '#717176'); fill(ctx, rr(330, -283, 120, 14, 4), '#75757B');
  // faixa brilhante
  ctx.save(); const st = rr(-520, -264, 1040, 24, 5); ctx.fillStyle = lgrad(ctx, -520, 0, 520, 0, [[0, '#171719'], [.3, '#3C3C3F'], [.36, '#6F6F74'], [.4, '#2C2C2E'], [.7, '#1D1D1E'], [.78, '#4D4D51'], [1, '#171719']]); ctx.fill(st); if (o.strip) { ctx.clip(st); o.strip(ctx); } ctx.restore(); line(ctx, st, 3);
  // teclas
  ctx.save(); ctx.fillStyle = '#141415'; ctx.fillRect(-506, -240, 1012, 58);
  for (let m = 21; m <= 108; m++) { const k = wkOf(m); if (!k.white) continue; const p = pr[m], d = p ? p.a : 0, x = KX0 + k.i * KW; ctx.fillStyle = d > .02 ? mix('#FFF9F0', p.c, Math.min(1, d) * .85) : '#FFF9F0'; ctx.fillRect(x + 1, -238 + d * 4, KW - 2, 50 + (d > .1 ? 1 : 0)); ctx.fillStyle = 'rgba(22,22,30,.22)'; ctx.fillRect(x + 1, -193 + d * 5, KW - 2, 6); if (d > .1) { ctx.fillStyle = 'rgba(22,22,30,.25)'; ctx.fillRect(x + 1, -238, KW - 2, 6); } }
  for (let m = 21; m <= 108; m++) { const k = wkOf(m); if (k.white) continue; const p = pr[m], d = p ? p.a : 0, x = keyX(m); ctx.fillStyle = d > .02 ? mix('#1E1E1F', p.c, d * .7) : '#1E1E1F'; ctx.fillRect(x - 5.5, -240 + d * 3, 11, 31); } ctx.restore();
  for (const m in pr) if (pr[m].a > .05) glow(ctx, keyX(+m), -215, 60 + 90 * pr[m].a * (pr[m].v || 1), pr[m].c, pr[m].a * .75);
  // pedal
  shape(ctx, rr(-142, 214, 56, 20, 6), { f: '#2D2D2F', w: 5 }); at(ctx, -114, 226, 1, 0, c => shape(c, rp([[-13, 2, 3], [13, 2, 3], [18, 40 - (o.pedal || 0) * 6, 8], [-18, 40 - (o.pedal || 0) * 6, 8]]), { f: '#D7D7E1', w: 5 }));
}
function bench(ctx, o = {}) {
  for (const x of [-290, 262]) { shape(ctx, rr(x, 20, 28, 262, 8), { f: '#3C3C3F' }); } shape(ctx, rr(-300, 190, 600, 18, 8), { f: '#3C3C3F', w: 5 });
  shape(ctx, rr(-336, -18, 672, 66, 26), { f: o.col || '#5D5D62', in: x => { if (o.vHalf) { const g = x.createLinearGradient(-10, 0, 60, 0); g.addColorStop(0, rgba(C.VI, 0)); g.addColorStop(1, rgba(C.VI, .85 * o.vHalf)); x.fillStyle = g; x.fillRect(-10, -40, 380, 110); } if (o.oHalf) { x.fillStyle = rgba(C.OR, .5 * o.oHalf); x.fillRect(-340, -40, 340, 110); } x.fillStyle = 'rgba(255,246,232,.14)'; x.fillRect(-340, -14, 680, 9); } });
  const s = new Path2D(); s.moveTo(0, -14); s.lineTo(0, 44); line(ctx, s, 4, C.PL, .5); for (const x of [-170, 170]) fill(ctx, circ(x, 14, 5), C.PL, .6);
}
function vibes(ctx, t, cx, cy, c, a, o = {}) { // ondas no chão / instrumentos
  if (a <= .01 || G.mode === 'sil') return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const n = o.n || 5, sp_ = o.speed || .9, ry = o.ry ?? .3, R = o.R || 900;
  for (let i = 0; i < n; i++) { const u = ((t * sp_ + i / n) % 1), r = 60 + u * R; ctx.globalAlpha = a * (1 - u) * .8; ctx.strokeStyle = i % 2 ? c : mix(c, '#ffffff', .4); ctx.lineWidth = lerp(16, 4, u); ctx.beginPath(); for (let k = 0; k <= 64; k++) { const q = k / 64 * Math.PI * 2, rr_ = r * (1 + .025 * a * Math.sin(q * 11 + t * 26)); const x = cx + Math.cos(q) * rr_, y = cy + Math.sin(q) * rr_ * ry; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } ctx.restore();
}
// ===== GARAGEM (mundo do banco)
function garageBack(ctx, cm, o = {}) {
  const T = TOD[o.tod || 'day'], t = o.t || 0;
  cam(ctx, cm, x => { x.fillStyle = vgrad(x, -1500, -300, T.sky.map((c, i) => [i / 2, c])); x.fillRect(-1300, -1700, 2600, 1700); if (o.tod === 'dusk' || o.tod === 'night') for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,246,232,${.3 + .5 * hash(i) * (.7 + .3 * Math.sin(t * 2 + i))})`; x.beginPath(); x.arc(-430 + hash(i + 3) * 900, -1450 + hash(i + 7) * 330, 2.5, 0, 7); x.fill(); }
    x.save(); x.translate(20, -270); x.scale(.75, .75); const s = G.s; G.s *= .75; building(x, { ...o.b, tod: o.tod, t }); G.s = s; x.restore();
    shape(x, rr(-1300, -272, 2600, 60, 0), { f: mix(T.floor, T.sky[2], .3), w: 0, sh: false }); }, o.par ?? .92);
  cam(ctx, cm, x => {
    // parede com o vão
    const w = new Path2D(); w.rect(-1600, -2200, 3200, 1960); const hole = rr(-440, -1240, 880, 1100, 10); w.addPath(hole); x.fillStyle = T.wall; x.fill(w, 'evenodd');
    x.save(); x.beginPath(); x.rect(-1600, -2200, 3200, 1960); const h2 = new Path2D(); h2.rect(-1600, -2200, 3200, 1960); h2.addPath(hole); x.clip(h2, 'evenodd'); x.fillStyle = 'rgba(22,22,30,.12)'; for (let r = 0; r < 26; r++) for (let c = 0; c < 20; c++) if (hash(r * 31 + c) > .72) { x.beginPath(); x.roundRect(-1600 + c * 160 + (r % 2) * 80, -2200 + r * 76, 146, 64, 8); x.fill(); } x.fillStyle = T.wall2; x.fillRect(-1600, -520, 3200, 280); x.restore(); line(x, hole, 12);
    const sw = new Path2D(); sw.moveTo(-1600, -520); sw.lineTo(-440, -520); sw.moveTo(440, -520); sw.lineTo(1600, -520); line(x, sw, 5, C.PL, .5);
    // portão enrolado
    shape(x, rr(-470, -1330, 940, 110, 26), { f: '#929298' }); const rs = new Path2D(); for (let i = 1; i < 4; i++) { rs.moveTo(-460, -1330 + i * 27); rs.lineTo(460, -1330 + i * 27); } line(x, rs, 4, C.PL, .45);
    // chão
    x.fillStyle = T.floor; x.fillRect(-1600, -240, 3200, 2200); const fl = new Path2D(); fl.moveTo(-1600, -240); fl.lineTo(1600, -240); line(x, fl, 8); const cr = new Path2D(); for (const k of [-2, -1, 1, 2]) { cr.moveTo(k * 330, -240); cr.lineTo(k * 760, 1500); } cr.moveTo(-1600, 520); cr.lineTo(1600, 520); line(x, cr, 4, C.PL, .22);
    // luz de fora no chão
    x.save(); x.globalCompositeOperation = 'screen'; const lg = x.createLinearGradient(0, -240, 0, 600); lg.addColorStop(0, rgba(T.sky[2], .38)); lg.addColorStop(1, rgba(T.sky[2], 0)); x.fillStyle = lg; x.beginPath(); x.moveTo(-430, -240); x.lineTo(430, -240); x.lineTo(760, 600); x.lineTo(-760, 600); x.fill(); x.restore();
    // bikes, prateleira, pôsteres
    bike(x, -770, -930, 1.25, -.12, '#85858B'); bike(x, -760, -700, 1.1, .08, '#8B8B92');
    shape(x, rr(500, -980, 420, 22, 4), { f: '#808085' }); for (const [a, b, c, h] of [[520, 90, '#9C9CA3', 80], [620, 76, '#919197', 110], [706, 110, '#8C8C92', 64], [826, 70, '#A5A5AC', 92]]) shape(x, rr(a, -980 - h, b, h, 8), { f: c });
    shape(x, rp([[540, -900, 4], [690, -906, 4], [694, -700, 4], [544, -694, 4]]), { f: '#C5C5CE' }); if (G.mode !== 'sil') { x.fillStyle = C.PL; x.font = '800 40px Baloo'; x.textAlign = 'center'; x.fillText('SEXTA', 617, -826); x.fillText('ENSAIO', 618, -780, 120); }
    // varal
    if (o.line !== false) { const v = new Path2D(); v.moveTo(-1200, -1030); v.quadraticCurveTo(-100, -900, 1200, -1060); line(x, v, 6, '#EBEBF5'); }
    // estrado
    shape(x, rp([[-660, -128, 8], [660, -128, 8], [800, 330, 10], [-800, 330, 10]]), { f: T.deck, sh: false, in: q => { q.strokeStyle = 'rgba(22,22,30,.30)'; q.lineWidth = 5; for (let i = -6; i <= 6; i++) { q.beginPath(); q.moveTo(i * 106, -140); q.lineTo(i * 130, 340); q.stroke(); } if (o.deckO) { q.globalCompositeOperation = 'screen'; q.fillStyle = rgba(C.OR, .55 * o.deckO); q.fillRect(-900, -200, 1800, 600); } } });
    shape(x, rp([[-800, 326, 6], [800, 326, 6], [800, 386, 8], [-800, 386, 8]]), { f: mix(T.deck, C.PL, .35), sh: false });
    // luzinhas
    if (T.lamp > .2) { for (let i = 0; i < 13; i++) { const u = i / 12, lx = -1000 + u * 2000, ly = -1390 + Math.sin(u * Math.PI * 3) ** 2 * 60; if (i) { const q = new Path2D(); q.moveTo(lx - 166, -1390 + Math.sin((i - 1) / 12 * Math.PI * 3) ** 2 * 60); q.quadraticCurveTo(lx - 83, ly + 44, lx, ly); line(x, q, 4); } shape(x, circ(lx, ly + 12, 12, 15), { f: '#F2F2FD', w: 4, sh: false }); glow(x, lx, ly + 12, 110, '#DDDDE7', .55 * T.lamp); } }
  });
}
// ===== PALCO: mesma câmera/banco, plateia no lugar do pátio
function crowdRow(ctx, y, s, n, seed, col, t, o = {}) { for (let i = 0; i < n; i++) { const h = hash(i + seed), x = (i - (n - 1) / 2) * 118 * s + (h - .5) * 40, b = Math.sin(t * 5.2 + h * 9) * 7 * (o.bob ?? 1); at(ctx, x, y + b + h * 18, s, 0, c => { c.fillStyle = col; const type = Math.floor(h * 5); c.beginPath(); c.arc(0, -52, 40, 0, 7); c.fill(); if (type === 1) { c.beginPath(); c.arc(-34, -74, 20, 0, 7); c.arc(34, -74, 20, 0, 7); c.fill(); } if (type === 2) { c.beginPath(); c.arc(0, -96, 22, 0, 7); c.fill(); } if (type === 3) { c.beginPath(); c.roundRect(-46, -80, 92, 90, 30); c.fill(); } c.beginPath(); c.roundRect(-58, -16, 116, 150, 40); c.fill(); if (h > .52 && o.phones) { c.beginPath(); c.moveTo(36, 10); c.lineTo(58, 10); c.lineTo(66, -110); c.lineTo(50, -112); c.fill(); c.fillStyle = `rgba(255,246,232,${.55 + .3 * Math.sin(t * 3 + h * 20)})`; c.beginPath(); c.roundRect(40, -150, 36, 56, 6); c.fill(); } }); } }
function stageBack(ctx, cm, o = {}) {
  const t = o.t || 0, or = o.or ?? .5, vi = o.vi ?? .6, wide = o.flood || 0;
  cam(ctx, cm, x => { x.fillStyle = vgrad(x, -1900, -100, [[0, '#141415'], [.6, mix('#262628', '#4C4C50', wide * .7)], [1, mix('#333335', '#79797E', wide * .8)]]); x.fillRect(-1600, -2400, 3200, 2500);
    // quadra: arquibancada, tabela, faixa
    for (let i = 0; i < 6; i++) { x.fillStyle = mix('#303032', '#1C1C1D', i / 6); x.fillRect(-1600, -760 - i * 70, 3200, 64); }
    crowdRow(x, -700, .55, 30, 3, mix('#464649', '#727277', wide * .6), t, { bob: o.bob }); crowdRow(x, -790, .5, 32, 13, mix('#3E3E40', '#646469', wide * .6), t, { bob: o.bob }); crowdRow(x, -880, .46, 34, 23, mix('#353538', '#545458', wide * .6), t, { bob: o.bob });
    shape(x, rr(-120, -1330, 240, 160, 8), { f: '#919197', w: 6, sh: false }); line(x, rr(-46, -1256, 92, 66, 4), 5); const ri = circ(0, -1166, 44, 12); line(x, ri, 9, '#7A7A80'); const nt = new Path2D(); for (let i = -4; i <= 4; i++) { nt.moveTo(i * 10, -1160); nt.lineTo(i * 6, -1100); } line(x, nt, 2.5, '#D7D7E1', .7);
    const bn = rp([[-520, -1120, 6], [520, -1120, 6], [508, -1000, 6], [-508, -1000, 6]]); shape(x, bn, { f: '#DBDBE5', sh: false }); if (G.mode !== 'sil') { x.fillStyle = C.PL; x.font = '800 74px Baloo'; x.textAlign = 'center'; x.fillText('FESTIVAL DA ESCOLA', 0, -1034, 940); } }, .9);
  cam(ctx, cm, x => { crowdRow(x, -480, .95, 18, 31, mix('#2A2A2C', '#57575B', wide * .7), t, { phones: true, bob: o.bob }); crowdRow(x, -370, 1.15, 15, 47, mix('#212122', '#434346', wide * .7), t, { phones: true, bob: o.bob }); crowdRow(x, -260, 1.4, 13, 71, mix('#19191A', '#2C2C2E', wide * .7), t, { bob: o.bob }); }, .95);
  cam(ctx, cm, x => {
    x.fillStyle = '#28282A'; x.fillRect(-1600, -168, 3200, 2200); const fl = new Path2D(); fl.moveTo(-1600, -168); fl.lineTo(1600, -168); line(x, fl, 10); const pl = new Path2D(); for (let i = -9; i <= 9; i++) { pl.moveTo(i * 120, -168); pl.lineTo(i * 260, 1600); } line(x, pl, 4, C.PL, .6);
    // fachos
    x.save(); x.globalCompositeOperation = 'screen'; const beam = (sx, sy, tx, ty, w, c, a) => { const g = x.createLinearGradient(sx, sy, tx, ty); g.addColorStop(0, rgba(c, .55 * a)); g.addColorStop(1, rgba(c, .05 * a)); x.fillStyle = g; x.beginPath(); x.moveTo(sx - 26, sy); x.lineTo(sx + 26, sy); x.lineTo(tx + w, ty); x.lineTo(tx - w, ty); x.fill(); };
    beam(-760, -1700, -210, 240, 330, C.OR, or); beam(620, -1700, 175, 200, 190, C.VI, vi); if (wide > 0) { beam(0, -1800, 0, 300, 900, C.OR, wide * .9); beam(900, -1700, 200, 260, 460, C.OR, wide * .8); }
    x.restore(); glow(x, -190, 200, 560, C.OR, or * .8, 'screen', 190); glow(x, 175, 180, 300, C.VI, vi * .95, 'screen', 110); if (wide > 0) glow(x, 0, 120, 1500, C.OR, wide * .9, 'screen', 620);
  });
}
const wrapE = (k, f) => (...a) => L.env(k, () => f(...a)); const building = wrapE(.55, _building), amp = wrapE(.75, _amp), tshirt = wrapE(.7, _tshirt), bike = wrapE(.55, _bike);
const R3 = require('./room3d');
module.exports = { garage2D: garageBack, R3, CS, TOD, building, BW, garageBack: (c, m, o) => R3.garage(c, m, o), stageBack: (c, m, o) => R3.stage(c, m, o), piano, bench, vibes, amp, tshirt, bike, keyX, wkOf, windowU, crowdRow };
