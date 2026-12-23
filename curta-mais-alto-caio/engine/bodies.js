// Corpos v3
const L = require('./lib'); const { C, G, clamp, lerp, E, rp, sp, tube, limb, cap2, brush, circ, rr, shape, line, fill, at, mix, rgba, Path2D, PathOp, ik } = L;
const H = require('./heads'); const { headFront, headProfile, headBack, K, heavy, hue, OLC, DKC } = H;
const g3 = (top, top2, leg, shoe) => ({ top, top2, leg, shoe, sole: '#E6E6EA', tee: '#EDEDF1', trim: '#C4C4CC' });
const FIT = {
  C: { top: '#FF7A1C', top2: '#DE4E06', leg: '#8E2A0A', shoe: '#FFE9CF', sole: '#FF7A1C', tee: '#FFE9CF', trim: '#FFD29A', sock: '#FFD29A' }, L: { top: '#8C46F5', top2: '#6420D0', leg: '#3A1296', shoe: '#6A2BDC', sole: '#F1E8FF', tee: '#E9DBFF', trim: '#C5A1FF', sock: '#F1E8FF' },
  B: g3('#8A8A94', '#6A6A75', '#4A4A55', '#5A5A65'), G: g3('#B8B8C0', '#94949E', '#565661', '#6A6A75'), V1: g3('#E0E0E5', '#C0C0C8', '#565661', '#5A5A65'), V2: g3('#8E8E98', '#74747E', '#565661', '#5A5A65'), V3: g3('#A2A2AC', '#84848F', '#565661', '#5A5A65'), M: g3('#9A9AA4', '#7C7C87', '#565661', '#5A5A65'),
};
const fit = (k, p) => ({ ...FIT[k], ...(p && p.fit) }); const un = l => { const p = new Path2D(); for (const q of l) p.op(q, PathOp.Union); return p; };
const crease = (ctx, pts, w = 7, a = .12, b = .5) => fill(ctx, brush(pts, w, a, b), G.ol || C.PL);
const star = (x, y, R, r = .46, rot = 0) => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + rot, q = i % 2 ? R * r : R; i ? p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : p.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); try { p.round(R * .12); } catch { } return p; };
const ribs = (ctx, x0, x1, y0, y1, n, c) => { for (let i = 1; i < n; i++) { const x = lerp(x0, x1, i / n); fill(ctx, rr(x - 1.8, y0, 3.6, y1 - y0, 1.8), c); } };
// ---------- mão pequena: volume único + divisões internas
function hand(ctx, x, y, rot, mode, skin, side = 1, pr = []) {
  at(ctx, x, y, 1.06, rot, c => {
    const sep = (l) => { if (G.mode !== 'sil') for (const q of l) fill(c, brush(q, 5, .5, .15), G.ol || C.PL); }, sh = { f: skin, w: 6, sk: .55 };
    if (mode === 'keys') { // de trás: dorso + nós dos dedos curvados
      const d = i => (pr[i] || 0) * 4, F = [0, 1, 2, 3].map(i => cap2([-14.5 + i * 9.7, -6], [-16 + i * 10.6, -19 + d(i) + Math.abs(i - 1.4) * 1.8], 6.4, 5.8));
      shape(c, un([rp([[-20, -15, 9], [20, -15, 9], [17, 16, 9], [-17, 16, 9]]), cap2([side * -13, 3], [side * -25, -8 + (pr[4] || 0) * 3], 7.5, 6), ...F]), sh); sep([[[-9.5, -21], [-9, -9]], [[.6, -23], [.6, -10]], [[10.4, -21], [10, -9]]]);
    } else if (mode === 'point') { const s = side; shape(c, un([rp([[-19, -13, 9], [19, -13, 9], [16, 17, 9], [-16, 17, 9]]), cap2([s * -11, -6], [s * -13, -40 + (pr[1] || 0) * 6], 7, 5.8), cap2([s * -13, 6], [s * -26, -3], 7.5, 6), cap2([s * -1, -8], [s * -1, -16], 6.4, 6), cap2([s * 7.5, -8], [s * 7.5, -14], 6.2, 6), cap2([s * 15, -6], [s * 15, -10], 5.6, 5.4)]), sh); sep([[[s * -6, -20], [s * -5.5, -8]], [[s * 3.4, -20], [s * 3.4, -8]], [[s * 11.4, -17], [s * 11.2, -7]]]); }
    else if (mode === 'open') { const F = [[-.52, 24], [-.18, 30], [.14, 29], [.46, 23]].map(([a, l]) => cap2([Math.sin(a) * 11, -6], [Math.sin(a) * (15 + l), -7 - Math.cos(a) * l], 6.8, 5.8)); shape(c, un([circ(0, 0, 19, 18), cap2([side * -12, 5], [side * -28, -7], 7.4, 6), ...F]), sh); sep([[[-7, -14], [-6, -7]], [[0, -16], [0, -8]], [[7, -14], [6, -7]]]); fill(c, brush([[-8, 6], [0, 9], [9, 5]], 5, .2, .2), mix(skin, G.dk || C.PL, .35)); }
    else { shape(c, un([rp([[-20, -19, 13], [20, -19, 13], [18, 17, 11], [-18, 17, 11]]), cap2([side * -12, 2], [side * -21, -9], 8, 7)]), sh); sep([[[-8, -17], [-7.5, -5]], [[1.4, -18], [1.4, -6]], [[10.6, -17], [10, -5]]]); }
  });
}
// ---------- braço: manga inteira, dobra no cotovelo, listras/punho canelado
function arm(ctx, sx, sy, hx, hy, o) {
  const l = o.l || 76, th = o.th || 1, e = o.elbow || ik([sx, sy], [hx, hy], l, l * .96, o.dir ?? 1), f = o.f, dx = hx - e[0], dy = hy - e[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, cx = hx - ux * 19, cy = hy - uy * 19, ro = o.hr ?? Math.atan2(dy, dx) + Math.PI / 2, nx = -uy, ny = ux;
  const drawHand = () => { if (o.hs) at(ctx, hx, hy, o.hs, 0, z => hand(z, 0, 0, ro, o.mode || 'mitt', o.skin, o.side || 1, o.pr)); else hand(ctx, hx, hy, ro, o.mode || 'mitt', o.skin, o.side || 1, o.pr); };
  if (!o.under) drawHand();
  const S = limb([[sx, sy], e, [cx, cy]], [30 * th, 27 * th, 22 * th]); const tr = f.trim && f.top === FIT.L.top || f.stripeArm;
  shape(ctx, S, { f: f.top, sk: 1.1, in: x => { if (tr) { const m = [lerp(sx, e[0], .52), lerp(sy, e[1], .52)], a = Math.atan2(e[1] - sy, e[0] - sx); x.save(); x.translate(...m); x.rotate(a); x.fillStyle = f.trim; x.fillRect(-11, -60, 8, 120); x.fillRect(3, -60, 8, 120); x.restore(); } } });
  if (G.mode !== 'sil') { // dobra nasce na quina interna do cotovelo
    const v1 = [sx - e[0], sy - e[1]], v2 = [hx - e[0], hy - e[1]], n1 = Math.hypot(...v1) || 1, n2 = Math.hypot(...v2) || 1, bx = v1[0] / n1 + v2[0] / n2, by = v1[1] / n1 + v2[1] / n2, bl = Math.hypot(bx, by), ha = Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / n1 / n2, -1, 1)) / 2;
    if (ha < 1.25 && bl > .1) { const R = Math.min(24 * th / Math.sin(ha), 46 * th), X = bx / bl, Y = by / bl; crease(ctx, [[e[0] + X * R, e[1] + Y * R], [e[0] + X * (R - 14) + uy * 2, e[1] + Y * (R - 14)], [e[0] + X * (R - 27) + uy * 7, e[1] + Y * (R - 27) - ux * 7]], 9, 1, .1); } }
  at(ctx, cx + ux * 1, cy + uy * 1, 1, Math.atan2(uy, ux) - Math.PI / 2, c => { const w = 21 * th; shape(c, rr(-w, -10, w * 2, 21, 8), { f: f.top2, w: 7, sk: .5 }); if (G.mode !== 'sil') ribs(c, -w, w, -6, 7, 6, mix(f.top2, G.dk || C.PL, .45)); });
  if (o.under) drawHand();
}
const headBy = (ctx, k, p, x, y, s = 1) => at(ctx, x + (p.hx || 0), y + (p.hy || 0), s, p.hr || 0, c => { if (p.view === 'back') headBack(c, k, p.ex); else if (p.view === 'R') headProfile(c, k, p.ex); else if (p.view === 'L') at(c, 0, 0, 1, 0, q => headProfile(q, k, p.ex), true); else headFront(c, k, p.ex); });
const pattern = (x, f, y0, w) => { if (f.pat === 'stripe') { x.fillStyle = f.pc || f.trim; x.fillRect(-w, y0, w * 2, 18); x.fillRect(-w, y0 + 27, w * 2, 8); } if (f.pat === 'dots') { x.fillStyle = f.trim; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(-w + 16 + (i % 8) * w / 3.6 + (i / 8 | 0) % 2 * 14, y0 - 30 + (i / 8 | 0) * 30, 5, 0, 7); x.fill(); } } };
// ================= sentado de costas (origem = assento)
function backSeated(ctx, k, p = {}) { heavy(ctx, k, c => _backSeated(c, k, p)); }
function _backSeated(ctx, k, p) {
  const f = fit(k, p), sk = K[k].skin, br = p.br || 0, w = k === 'L' ? .9 : 1, sh = p.sh || 0;
  at(ctx, 0, 0, 1, p.lean || 0, c => {
    const y0 = -br * 3 - sh * 8, sy = -126 + y0, hl = p.hl || { x: -98, y: -160 }, hr = p.hrd || { x: 98, y: -160 };
    const A = (q, s) => arm(c, s * 60 * w, sy, q.x, q.y, { f, skin: sk, dir: s > 0 ? (q.dir ?? -1) * -1 : (q.dir ?? 1) * -1, mode: q.mode || 'keys', side: s, pr: q.pr, hr: q.r ?? 0, l: q.l, elbow: q.elbow });
    if (!hl.front) A(hl, -1); if (!hr.front) A(hr, 1);
    shape(c, rp([[-25, -196 + y0, 8], [25, -196 + y0, 8], [32, -140 + y0, 10], [-32, -140 + y0, 10]]), { f: p.neckC || sk, sh: false, in: x => { x.fillStyle = K[k].sk2; x.fillRect(-40, -200 + y0, 80, 40); } });
    shape(c, rp([[-68 * w, -156 + y0, 42], [68 * w, -156 + y0, 42], [80 * w, -44, 24], [77 * w, 4, 16], [-77 * w, 4, 16], [-80 * w, -44, 24]]), { f: f.top, sk: 1.5, in: x => pattern(x, f, -92, 110) });
    if (G.mode !== 'sil') { crease(c, [[-60 * w, -92], [-44 * w, -70], [-46 * w, -52]]); crease(c, [[62 * w, -88], [48 * w, -66]]); crease(c, [[40 * w, -30], [58 * w, -36], [70 * w, -48]], 6, .1, .6); }
    shape(c, rr(-78 * w, -18, 156 * w, 28, 12), { f: f.top2, sk: .6 }); if (G.mode !== 'sil') ribs(c, -76 * w, 76 * w, -11, 4, 13, mix(f.top2, G.dk, .45));
    if (k === 'C') { shape(c, sp([[-60, -158 + y0], [-30, -180 + y0], [30, -180 + y0], [60, -158 + y0], [62, -128 + y0], [34, -96 + y0], [0, -82 + y0], [-34, -96 + y0], [-62, -128 + y0]], true, .9), { f: f.top, sk: 1.3 }); if (G.mode !== 'sil') { crease(c, [[-46, -150 + y0], [-24, -126 + y0], [0, -118 + y0], [24, -126 + y0], [46, -150 + y0]], 8, .3, .3); crease(c, [[0, -114 + y0], [1, -98 + y0]], 5.5, .6, .2); } }
    else { shape(c, rp([[-48, -176 + y0, 14], [48, -176 + y0, 14], [54, -142 + y0, 12], [-54, -142 + y0, 12]]), { f: f.trim, sk: .6 }); if (G.mode !== 'sil') { ribs(c, -48, 48, -170 + y0, -149 + y0, 9, mix(f.trim, f.top, .8)); if (!f.pat) { shape(c, star(0, -84, 25), { f: f.trim, w: 0, sh: false }); } } }
    headBy(c, k, { view: 'back', ...p }, p.view === 'R' ? 6 : p.view === 'L' ? -6 : 0, -252 - br * 4 - sh * 4, 1);
    if (hl.front) A(hl, -1); if (hr.front) A(hr, 1);
  });
}
// ================= busto de frente / 3-4 (origem = base do pescoço)
function bust(ctx, k, p = {}) { if (p.behind) p.behind(ctx); heavy(ctx, k, c => _bust(c, k, p)); }
function _bust(ctx, k, p) {
  const f = fit(k, p), q = K[k], sk = q.skin, br = p.br || 0, w = k === 'C' || k === 'G' ? 1 : .9, sh = p.sh || 0, y0 = -br * 4 - sh * 10, LN = p.len || 330, yaw = (p.ex && p.ex.yaw) || 0, dr = G.mode !== 'sil';
  if (k === 'C') shape(ctx, sp([[-80, 30 + y0], [-76, -26 + y0], [-34, -54 + y0], [34, -54 + y0], [76, -26 + y0], [80, 30 + y0], [0, 60 + y0]], true, .9), { f: f.top2 });
  shape(ctx, rp([[-25, -56 + y0, 6], [25, -56 + y0, 6], [34, 34 + y0, 14], [-34, 34 + y0, 14]]), { f: sk, sh: false, in: x => { x.fillStyle = q.sk2; x.beginPath(); x.ellipse(yaw * 10, -30 + y0, 46, 34, 0, 0, 7); x.fill(); } });
  for (const s of [-1, 1]) if (!p.noarms && !(p.arms && p.arms[s < 0 ? 'l' : 'r'])) { shape(ctx, limb([[s * 80 * w, 62 + y0], [s * 112 * w, 150], [s * 106 * w, 300]], [34, 31, 26]), { f: f.top, sk: 1.3, in: x => { if (k === 'L') { x.fillStyle = f.trim; x.save(); x.translate(s * 98 * w, 112); x.rotate(-s * .34); x.fillRect(-60, -10, 120, 9); x.fillRect(-60, 6, 120, 9); x.restore(); } } }); if (dr) { crease(ctx, [[s * 92 * w, 168], [s * 108 * w, 176], [s * 128 * w, 170]], 6.5, .1, .6); crease(ctx, [[s * 96 * w, 190], [s * 110 * w, 194]], 5, .1, .4); } }
  shape(ctx, rp([[-96 * w, 26 + y0, 52], [-34, 0 + y0, 12], [34, 0 + y0, 12], [96 * w, 26 + y0, 52], [106 * w, 140, 30], [98 * w, LN, 18], [-98 * w, LN, 18], [-106 * w, 140, 30]]), { f: k === 'L' ? f.tee : f.top, sk: 1.6, in: x => { if (k !== 'L') pattern(x, f, 96, 150); } });
  if (k === 'C') {
    if (dr) { crease(ctx, [[-84, 112], [-62, 134], [-58, 160]]); crease(ctx, [[86, 108], [66, 128]]); }
    if (LN > 240) { const z = rp([[-54, 186, 16], [54, 186, 16], [76, 250, 14], [70, 288, 14], [-70, 288, 14], [-76, 250, 14]]); shape(ctx, z, { f: f.top, w: 7, sk: .9 }); if (dr) { crease(ctx, [[-68, 250], [-52, 196]], 6, .3, .3); crease(ctx, [[68, 250], [52, 196]], 6, .3, .3); } }
    shape(ctx, sp([[-62, -8 + y0], [-40, 8 + y0], [-14, 34 + y0], [2, 44 + y0], [18, 32 + y0], [42, 8 + y0], [62, -8 + y0], [72, 26 + y0], [34, 66 + y0], [2, 80 + y0], [-32, 68 + y0], [-72, 26 + y0]], true, .85), { f: f.top, sk: 1.1 }); if (dr) crease(ctx, [[2, 46 + y0], [-6, 62 + y0], [-4, 78 + y0]], 7, .5, .3);
    for (const [x0, y1, dx] of [[-24, 142, -4], [26, 128, 4]]) { const s_ = brush([[x0, 62 + y0], [x0 + dx, 100 + y0], [x0 + dx * .4, y1 + y0]], 15, .8, .9); fill(ctx, s_, G.ol); fill(ctx, brush([[x0, 62 + y0], [x0 + dx, 100 + y0], [x0 + dx * .4, y1 - 4 + y0]], 7, .9, .9), f.tee); shape(ctx, rr(x0 + dx * .4 - 5, y1 - 6 + y0, 10, 17, 4), { f: f.trim, w: 4.5, sh: false }); }
  } else if (k === 'L') {
    if (dr) { ctx.save(); ctx.beginPath(); ctx.rect(-26, 0, 52, LN); ctx.clip(); const c_ = new Path2D(); c_.arc(0, 0 + y0, 34, .1, 3.04); line(ctx, c_, 13, G.ol); line(ctx, c_, 6, f.trim); ctx.restore(); shape(ctx, star(0, 104 + y0, 20), { f: f.top, w: 0, sh: false }); }
    for (const s of [-1, 1]) { shape(ctx, rp([[s * 36, -2 + y0, 10], [s * 96 * w, 26 + y0, 52], [s * 106 * w, 140, 30], [s * 98 * w, LN, 18], [s * 30, LN, 6], [s * 25, 120, 30]]), { f: f.top, sk: 1.3, in: x => { if (f.pat === 'stripe') pattern(x, f, 130, 160); } }); if (dr) { crease(ctx, [[s * 80 * w, 112], [s * 62 * w, 130], [s * 60 * w, 152]]); const z = [[s * 27, 60 + y0], [s * 25, 130], [s * 31, LN]]; fill(ctx, brush(z, 10, .9, .9), f.trim); for (let i = 0; i < 16; i++) { const yy = 66 + i * (LN - 70) / 16; fill(ctx, rr(s * lerp(26, 30, i / 16) - 4, yy + y0 * (1 - i / 16), 8, 3.2, 1.5), G.ol, .7); } }
      shape(ctx, rp([[s * 24, -20 + y0, 8], [s * 56, -10 + y0, 14], [s * 58, 36 + y0, 12], [s * 28, 64 + y0, 8]]), { f: f.trim, sk: .7, w: 7 }); if (dr) for (let i = 0; i < 4; i++) fill(ctx, brush([[s * (33 + i * 6), -6 + i * 2 + y0], [s * (34 + i * 6), 44 - i * 7 + y0]], 4, .5, .5), mix(f.trim, f.top, .8)); }
    if (dr) shape(ctx, rr(-31, 84 + y0, 9, 20, 4), { f: '#F1E8FF', w: 4, sh: false });
  } else if (k === 'M') { const v = new Path2D(); v.moveTo(-36, 2 + y0); v.lineTo(0, 66 + y0); v.lineTo(36, 2 + y0); v.closePath(); shape(ctx, v, { f: sk, shc: q.sk2, w: 7 }); if (dr) { crease(ctx, [[-78, 112], [-60, 134]]); crease(ctx, [[78, 112], [60, 134]]); } }
  else if (dr) { const c_ = new Path2D(); c_.arc(0, -8 + y0, 40, .22, 2.92); line(ctx, c_, 17, G.ol); line(ctx, c_, 8, f.top2); crease(ctx, [[-82, 112], [-62, 134], [-58, 158]]); crease(ctx, [[84, 108], [66, 128]]); if (k === 'G') { shape(ctx, star(0, 128, 34, .5, .2), { f: f.top2, w: 0, sh: false }); } else shape(ctx, rr(-34, 108, 68, 30, 8), { f: f.top2, w: 0, sh: false }); }
  if (p.strap) shape(ctx, limb([[-62, 12 + y0], [90, 250]], [12, 12]), { f: '#4A4A55', w: 7, sk: .4 });
  headBy(ctx, k, p, yaw * 8, -112 + y0, 1);
  if (p.arms) for (const s of [-1, 1]) { const a = p.arms[s < 0 ? 'l' : 'r']; if (!a) continue; arm(ctx, s * 82 * w, 64 + y0, a.x, a.y, { f, skin: sk, mode: a.mode, side: s, dir: a.dir ?? (s > 0 ? 1 : -1), hr: a.r, l: a.l || 118, th: 1.14, elbow: a.elbow, under: a.under }); }
}
// ================= busto de perfil p/ direita
function bustProfile(ctx, k, p = {}) { heavy(ctx, k, c => _bustP(c, k, p)); }
function _bustP(ctx, k, p) {
  const f = fit(k, p), q = K[k], sk = q.skin, br = p.br || 0, y0 = -br * 4 - (p.sh || 0) * 10, dr = G.mode !== 'sil';
  if (k === 'C') shape(ctx, sp([[-86, -8 + y0], [-30, -46 + y0], [28, -26 + y0], [44, 20 + y0], [-40, 40 + y0]]), { f: f.top2 });
  shape(ctx, rp([[-22, -58 + y0, 6], [32, -58 + y0, 6], [38, 40 + y0, 14], [-34, 40 + y0, 14]]), { f: sk, sh: false, in: x => { x.fillStyle = q.sk2; x.beginPath(); x.ellipse(12, -34 + y0, 50, 30, 0, 0, 7); x.fill(); } });
  if (!p.nofar) shape(ctx, limb([[48, 74 + y0], [98, 156], [152, 196]], [28, 26, 22]), { f: f.top2 });
  shape(ctx, rp([[-60, 0 + y0, 40], [40, 2 + y0, 34], [80, 90, 50], [78, p.len || 330, 16], [-104, p.len || 330, 16], [-116, 110, 60]]), { f: f.top, sk: 1.5, in: x => pattern(x, f, 110, 150) });
  if (dr) { crease(ctx, [[76, 150], [52, 158], [38, 176]], 8, .9, .1); }
  if (k === 'C') { shape(ctx, sp([[-98, 24 + y0], [-62, -16 + y0], [-6, -10 + y0], [38, 4 + y0], [50, 30 + y0], [22, 54 + y0], [-34, 86 + y0], [-86, 78 + y0]], true, .9), { f: f.top, sk: 1.2 }); if (dr) crease(ctx, [[-76, 22 + y0], [-34, 34 + y0], [26, 28 + y0]], 8, .2, .4); }
  else { shape(ctx, rp([[-54, -20 + y0, 12], [36, -8 + y0, 10], [46, 32 + y0, 12], [-60, 26 + y0, 12]]), { f: f.trim, sk: .6 }); if (dr) for (let i = 0; i < 8; i++) fill(ctx, brush([[-44 + i * 11, -10 + i * 1.5 + y0], [-48 + i * 12, 20 + y0]], 4, .5, .5), mix(f.trim, f.top, .8)); }
  if (!p.noarm) { shape(ctx, limb([[-42, 88 + y0], [-34, 216], [100, 242]], [38, 34, 24]), { f: f.top, sk: 1.3, in: x => { if (k === 'L') { x.fillStyle = f.trim; x.fillRect(-100, 134, 130, 9); x.fillRect(-100, 150, 130, 9); } } }); if (dr) crease(ctx, [[2, 196], [-12, 208], [-20, 224]], 9, 1, .1); }
  at(ctx, 8 + (p.hx || 0), -112 + y0 + (p.hy || 0), 1, p.hr || 0, c => headProfile(c, k, p.ex));
}
// ================= pernas sentadas, de trás
function shoeBack(ctx, x, y, k, f, rot = 0) { at(ctx, x, y, 1.12, rot, c => { shape(c, rp([[-20, -42, 11], [20, -42, 11], [25, 2, 9], [-25, 2, 9]]), { f: f.shoe, sk: .8 }); shape(c, rp([[-8, -46, 5], [8, -46, 5], [10, -10, 5], [-10, -10, 5]]), { f: k === 'L' ? f.trim : f.top, w: 6, sk: .4 }); shape(c, rr(-28, -6, 56, 16, 7), { f: f.sole, w: 7, sk: .5 }); }); }
function legsBack(ctx, k, p = {}) { heavy(ctx, k, c => { const f = fit(k, p), y = p.y ?? 178; for (const s of [-1, 1]) { const q = (s < 0 ? p.fl : p.fr) || {}, x = s * 35 + (q.x || 0), yy = y - (q.y || 0) * 26, kx = s * 38 + (q.x || 0) * .4, col = k === 'L' ? K.L.skin : f.leg; shape(c, limb([[s * 38, 14], [kx, y * .46], [x, yy - 40]], [27, 23, 18]), { f: col, shc: k === 'L' ? K.L.sk2 : undefined }); if (G.mode !== 'sil' && k === 'C') { crease(c, [[kx + s * 23, y * .40], [kx + s * 8, y * .45]], 7, .9, .1); crease(c, [[kx + s * 22, y * .50], [kx + s * 11, y * .52]], 6, .9, .1); } if (k === 'L') { shape(c, rr(x - 21, yy - 88, 42, 52, 9), { f: f.sock, w: 7, sk: .6, in: z => { z.fillStyle = f.top; z.fillRect(-90, yy - 79, 180, 7); z.fillRect(-90, yy - 68, 180, 7); } }); } else shape(c, rr(x - 24, yy - 66, 48, 26, 9), { f: mix(f.leg, f.top, .35), w: 7, sk: .5 }); shoeBack(c, x, yy, k, f, q.r || 0); } }); }
// ================= tênis de cano alto, de lado
function shoeSide(ctx, k, p = {}) { heavy(ctx, k, c => _shoe(c, k, p), p.ow ?? 4.2); }
function _shoe(ctx, k, p) {
  const f = fit(k, p), up = p.lift || 0, heel = p.heel ?? true, pv = heel ? [172, -8] : [10, -6], dr = G.mode !== 'sil', ac = k === 'L' ? f.trim : f.top; ctx.save(); ctx.translate(...pv); ctx.rotate(heel ? up : -up); ctx.translate(-pv[0], -pv[1]);
  if (!p.noleg) { shape(ctx, limb([[p.lx ?? 10, p.ly ?? -420], [22, -250], [36, -120]], [60, 53, 42]), { f: k === 'L' ? K.L.skin : f.leg, shc: k === 'L' ? K.L.sk2 : undefined, sk: 2 }); if (k === 'L') { shape(ctx, rp([[-22, -226, 14], [90, -222, 14], [84, -108, 10], [-12, -108, 10]]), { f: f.sock, sk: 1.4, in: x => { x.fillStyle = f.top; x.fillRect(-40, -206, 160, 13); x.fillRect(-40, -184, 160, 13); } }); if (dr) crease(ctx, [[-14, -146], [14, -140], [40, -146]], 6, .5, .1); } else { shape(ctx, rp([[-30, -206, 14], [98, -200, 14], [94, -148, 14], [-26, -154, 14]]), { f: mix(f.leg, f.top, .35), sk: 1 }); if (dr) { crease(ctx, [[60, -262], [30, -250], [6, -256]], 7, .6, .1); crease(ctx, [[64, -236], [40, -228]], 6, .6, .1); } } }
  // língua
  shape(ctx, sp([[62, -150], [86, -156], [102, -140], [112, -100], [80, -92]], true, .8), { f: ac, sk: .6 });
  const up_ = new Path2D(); up_.moveTo(-10, -16); up_.bezierCurveTo(-18, -60, -20, -100, -8, -134); up_.quadraticCurveTo(24, -146, 66, -138); up_.bezierCurveTo(86, -122, 100, -98, 126, -84); up_.bezierCurveTo(160, -70, 206, -62, 220, -36); up_.quadraticCurveTo(228, -20, 222, -10); up_.lineTo(-8, -10); up_.closePath();
  shape(ctx, up_, { f: f.shoe, sk: 1.5 });
  // biqueira, contraforte, gola
  if (dr) { ctx.save(); ctx.clip(up_); fill(ctx, sp([[166, 6], [172, -34], [190, -58], [230, -66], [250, 6]], true, .8), f.sole); fill(ctx, brush([[166, -4], [172, -36], [192, -62]], 7, .6, .6), G.ol); fill(ctx, rp([[-30, -100, 10], [10, -96, 14], [16, -10, 6], [-30, -8, 6]]), mix(f.shoe, G.dk, k === 'L' ? .30 : .10)); fill(ctx, brush([[10, -100], [17, -56], [17, -10]], 6, .5, .5), G.ol); fill(ctx, brush([[-14, -124], [24, -132], [68, -126]], 6, .4, .4), G.ol); ctx.restore(); line(ctx, up_, G.lw);
    crease(ctx, [[66, -136], [84, -104], [112, -72], [142, -58]], 7, .6, .4); }
  // cadarço
  if (dr) { for (let i = 0; i < 4; i++) { const u = i / 3.4, x = lerp(76, 132, u), y = lerp(-122, -72, u ** .85); fill(ctx, brush([[x - 14, y + 13], [x + 6, y - 2], [x + 22, y - 10]], 15, .75, .75), G.ol); fill(ctx, brush([[x - 14, y + 13], [x + 6, y - 2], [x + 22, y - 10]], 8, .8, .8), k === 'L' ? '#FFFFFF' : f.top); fill(ctx, circ(x - 17, y + 16, 4), G.ol); } }
  // sola em camadas
  shape(ctx, rp([[-20, -24, 12], [226, -22, 14], [234, 4, 13], [214, 12, 10], [-14, 12, 12]]), { f: f.sole, sk: .9 }); if (dr) { fill(ctx, rr(-14, -9, 240, 6, 3), k === 'L' ? f.top : '#FFE9CF'); for (let i = 0; i < 5; i++) fill(ctx, rr(186 + i * 8, -20, 3.6, 9, 1.8), G.ol, .5); }
  if (k === 'L') { shape(ctx, star(48, -62, 33), { f: '#FFFFFF', w: 7, sh: false }); } else if (dr) { fill(ctx, brush([[30, -30], [60, -58], [70, -96]], 20, .5, .4), G.ol); fill(ctx, brush([[30, -30], [60, -58], [70, -96]], 11, .5, .4), f.top); }
  ctx.restore();
}
// ================= instrumentos
function guitar(ctx, bass, strum, col) { hue('G', () => heavy(ctx, 'G', g => at(g, 0, 0, 1, -.22, c => {
  const nl = bass ? 226 : 178, dr = G.mode !== 'sil'; shape(c, rr(36, -9, nl, 18, 4), { f: '#5A5A65', w: 6, sk: .5 }); const hd = new Path2D(); hd.moveTo(nl + 30, -11); hd.lineTo(nl + 48, -20); hd.lineTo(nl + 98, -24); hd.quadraticCurveTo(nl + 108, -12, nl + 98, 0); hd.lineTo(nl + 52, 11); hd.lineTo(nl + 30, 10); hd.closePath(); shape(c, hd, { f: '#74747E', w: 6, sk: .5 });
  if (dr) { for (let i = 1; i < (bass ? 11 : 9); i++) fill(c, rr(36 + nl * (1 - .94 ** (i * 2.2)) * 1.12, -7, 2.8, 14, 1), '#C9C9D1'); for (let i = 0; i < (bass ? 4 : 6); i++) { fill(c, circ(nl + 48 + i * (bass ? 13 : 8.6), -27 - i * .4, bass ? 5.6 : 4), '#D4D4DA'); line(c, circ(nl + 48 + i * (bass ? 13 : 8.6), -27 - i * .4, bass ? 5.6 : 4), 3.4); } }
  const b = new Path2D(); if (bass) { b.moveTo(-86, 2); b.bezierCurveTo(-88, -34, -58, -54, -26, -46); b.bezierCurveTo(-4, -40, 10, -42, 30, -56); b.bezierCurveTo(56, -70, 74, -52, 58, -34); b.bezierCurveTo(48, -22, 44, -10, 46, 6); b.bezierCurveTo(50, 22, 64, 34, 46, 42); b.bezierCurveTo(26, 50, 10, 30, -14, 40); b.bezierCurveTo(-46, 56, -84, 40, -86, 2); } else { b.moveTo(-80, 0); b.bezierCurveTo(-84, -34, -54, -54, -24, -46); b.bezierCurveTo(-4, -40, 4, -42, 22, -56); b.bezierCurveTo(44, -70, 58, -50, 46, -34); b.bezierCurveTo(38, -22, 34, -8, 38, 8); b.bezierCurveTo(42, 22, 54, 36, 36, 44); b.bezierCurveTo(18, 50, 4, 32, -18, 42); b.bezierCurveTo(-48, 56, -76, 36, -80, 0); } b.closePath(); shape(c, b, { f: col, sk: 1.2 });
  if (dr) { const pg = sp([[-30, -34], [8, -36], [34, -20], [32, 18], [4, 22], [-24, 30], [-44, 22], [-40, -6]], true, .9); fill(c, pg, '#EDEDF1'); line(c, pg, 4.5); for (const x of bass ? [-14] : [-30, -8, 14]) { shape(c, rr(x - 5, -15, 11, 30, 4), { f: '#33333C', w: 3, sh: false }); } fill(c, rr(-60, -15, 12, 30, 4), '#C9C9D1'); line(c, rr(-60, -15, 12, 30, 4), 4); for (const [x, y] of [[-34, 32], [-50, 28]]) { fill(c, circ(x, y, 5), '#33333C'); } const st = new Path2D(), v = strum * 2; for (let i = 0; i < (bass ? 4 : 5); i++) { const y = -6 + i * (bass ? 4 : 3); st.moveTo(-54, y); st.quadraticCurveTo(60, y + (i % 2 ? v : -v), nl + 44, y - 4); } line(c, st, 1.8, '#FFFFFF'); }
}), 3)); }
// ================= em pé, de frente
function shoeFront(c, x, y, f, k) { shape(c, rp([[x - 21, y - 36, 12], [x + 21, y - 36, 12], [x + 30, y - 6, 12], [x - 30, y - 6, 12]]), { f: f.shoe, sk: .8 }); shape(c, rp([[x - 24, y - 18, 14], [x + 24, y - 18, 14], [x + 33, y + 6, 9], [x - 33, y + 6, 9]]), { f: f.sole, w: 7, sk: .6 }); if (G.mode !== 'sil') for (const i of [0, 1]) fill(c, brush([[x - 11, y - 31 + i * 8], [x + 11, y - 28 + i * 8]], 5.5, .6, .6), k === 'L' ? '#FFFFFF' : f.sole); }
function standing(ctx, k, p = {}) { heavy(ctx, k, c => _stand(c, k, p)); }
function _stand(ctx, k, p) {
  const f = fit(k, p), q = K[k], sk = q.skin, bob = p.bob || 0, hy = -122 + bob * 10, br = p.br || 0, feet = p.feet || [[-32, 0], [32, 0]], swx = (p.sway || 0) * 14, dr = G.mode !== 'sil';
  for (const s of [0, 1]) { const x = (s ? 1 : -1) * 28 + swx, ft = feet[s], kn = ik([x, hy], [ft[0], ft[1] - 30], 52, 48, s ? -1 : 1), kx = lerp((x + ft[0]) / 2, kn[0], .12); shape(ctx, limb([[x, hy], [kx, kn[1]], [ft[0], ft[1] - 30]], [31, 26, 22]), { f: k === 'L' ? sk : f.leg, shc: k === 'L' ? q.sk2 : undefined, sk: 1 }); if (k === 'L') shape(ctx, rr(ft[0] - 20, ft[1] - 60, 40, 30, 8), { f: f.sock, w: 7, sk: .5 }); else { shape(ctx, rr(ft[0] - 25, ft[1] - 50, 50, 21, 8), { f: mix(f.leg, '#8A8A94', .3), w: 7, sk: .5 }); if (dr) crease(ctx, [[kx + (s ? 24 : -24), kn[1] - 6], [kx + (s ? 9 : -9), kn[1] + 2]], 7, .9, .1); } shoeFront(ctx, ft[0], ft[1], f, k); }
  if (k === 'L') shape(ctx, rp([[-56 + swx, hy - 26, 12], [56 + swx, hy - 26, 12], [68, hy + 38, 14], [-68, hy + 38, 14]]), { f: f.leg });
  at(ctx, swx, hy, 1, p.lean || 0, b => {
    const y0 = -br * 3, A = (s, a, under) => arm(b, s * 56, -114 + y0, a.x, a.y, { f, skin: sk, mode: a.mode, side: s, dir: a.dir ?? (s > 0 ? -1 : 1), l: a.l || 64, hr: a.r, th: .9 });
    if (!p.inst && p.arms) for (const s of [-1, 1]) { const a = p.arms[s < 0 ? 'l' : 'r']; if (a && a.behind) A(s, a); }
    shape(b, rp([[-22, -176, 6], [22, -176, 6], [30, -126, 10], [-30, -126, 10]]), { f: sk, sh: false, in: x => { x.fillStyle = q.sk2; x.fillRect(-40, -180, 80, 34); } });
    shape(b, rp([[-62, -144 + y0, 40], [62, -144 + y0, 40], [70, -46, 24], [64, 14, 16], [-64, 14, 16], [-70, -46, 24]]), { f: k === 'L' && !p.back ? f.tee : f.top, sk: 1.4 }); if (k === 'C' && !p.back) { const z = rp([[-34, -50, 11], [34, -50, 11], [46, -14, 9], [42, 2, 9], [-42, 2, 9], [-46, -14, 9]]); shape(b, z, { f: f.top, w: 6, sk: .6 }); shape(b, sp([[-46, -154 + y0], [-26, -136 + y0], [0, -118 + y0], [26, -136 + y0], [46, -154 + y0], [54, -128 + y0], [26, -98 + y0], [0, -90 + y0], [-26, -98 + y0], [-54, -128 + y0]], true, .85), { f: f.top, sk: .8 }); if (dr) for (const x0 of [-15, 15]) { fill(b, brush([[x0, -100 + y0], [x0 * 1.1, -66 + y0]], 11, .9, .9), G.ol); fill(b, brush([[x0, -100 + y0], [x0 * 1.1, -68 + y0]], 5, .9, .9), f.tee); } }
    if (k === 'C' && p.back) { shape(b, sp([[-54, -150 + y0], [-26, -168 + y0], [26, -168 + y0], [54, -150 + y0], [52, -120 + y0], [26, -92 + y0], [0, -82 + y0], [-26, -92 + y0], [-52, -120 + y0]], true, .9), { f: f.top, sk: 1 }); if (dr) crease(b, [[-38, -142 + y0], [0, -114 + y0], [38, -142 + y0]], 7, .3, .3); }
    if (dr && k !== 'L' && k !== 'C') { const c_ = new Path2D(); c_.arc(0, -148 + y0, 30, .2, 2.94); line(b, c_, 14, G.ol); line(b, c_, 6, f.top2); crease(b, [[-54, -84], [-40, -64]]); crease(b, [[56, -80], [44, -62]]); crease(b, [[34, -6], [50, -12], [60, -24]], 6, .1, .6); }
    if (k === 'L' && !p.back) { if (dr) shape(b, star(0, -78, 13), { f: f.top, w: 0, sh: false }); for (const s of [-1, 1]) { shape(b, rp([[s * 20, -146 + y0, 8], [s * 62, -144 + y0, 40], [s * 70, -46, 24], [s * 64, 14, 16], [s * 18, 14, 8]]), { f: f.top }); shape(b, rp([[s * 14, -160 + y0, 6], [s * 38, -154 + y0, 10], [s * 38, -122 + y0, 9], [s * 17, -104 + y0, 6]]), { f: f.trim, w: 6, sk: .4 }); } }
    if (p.inst) { const bass = p.inst === 'bass'; shape(b, limb([[-46, -134], [54, -8]], [8, 8]), { f: '#4A4A55', w: 6, sk: .3 }); at(b, -6, -34, .96, p.tiltG || 0, z => guitar(z, bass, p.strum || 0, bass ? '#6A6A75' : '#9A9AA4')); const nh = [98 + (p.fret || 0) * 32, -60 - (p.fret || 0) * 7]; arm(b, 55, -114, nh[0], nh[1], { f, skin: sk, dir: 1, l: 60, th: .84, side: 1, hr: .25, mode: 'mitt' }); arm(b, -56, -114, -20, -30 + (p.strum || 0) * 13, { f, skin: sk, dir: 1, l: 62, th: .84, side: -1, hr: 1.9 }); }
    headBy(b, k, p, 0, -232 - br * 4, .95);
    if (!p.inst && p.arms) for (const s of [-1, 1]) { const a = p.arms[s < 0 ? 'l' : 'r']; if (a && !a.behind) A(s, a); }
  });
}
// ================= corrida de perfil p/ direita
function runSide(ctx, k, p = {}) { const o = G.lw; G.lw = p.lw ?? G.lw; heavy(ctx, k, c => _run(c, k, p)); G.lw = o; }
const MO = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'motion.json')));
const mg = (cl, key, ph) => { const A = MO[cl][key], n = A.length, x = (((ph % 1) + 1) % 1) * n, i = Math.floor(x) % n; return lerp(A[i], A[(i + 1) % n], x - Math.floor(x)); };
function _runM(ctx, k, p) { // corrida/caminhada de lado: ângulos de quadril, joelho, pé, ombro e cotovelo vindos de captura real
  const f = fit(k, p), q = K[k], sk = q.skin, cl = p.mc, ph = p.ph, l1 = 58, l2 = 54, A = key => mg(cl, key, ph), dr = G.mode !== 'sil'; const an = s => { const a = A(s + 'th'), b = A(s + 'sh'); return [Math.sin(a) * l1, Math.cos(a) * l1, Math.sin(a) * l1 + Math.sin(b) * l2, Math.cos(a) * l1 + Math.cos(b) * l2]; };
  const hy = -A('hip') * (l1 + l2) - 34 + (p.dy || 0), ln = A('lean') * (p.lk ?? .8);
  const leg = (s, far) => { const [kx, ky, ax, ay] = an(s), hp = [far ? 8 : -5, hy], kn = [hp[0] + kx, hy + ky], ak = [hp[0] + ax, hy + ay], col = far ? mix(k === 'L' ? sk : f.leg, DKC[k], .28) : (k === 'L' ? sk : f.leg); shape(ctx, limb([hp, kn, ak], [31, 25, 20]), { f: col, shc: k === 'L' ? q.sk2 : undefined, sk: .9 }); if (k === 'L') { const so = [lerp(kn[0], ak[0], .42), lerp(kn[1], ak[1], .42)]; shape(ctx, limb([so, ak], [23, 21]), { f: far ? mix(f.sock, DKC[k], .2) : f.sock, sk: .7 }); } at(ctx, ak[0], ak[1], .37, -A(s + 'ft'), c => { c.translate(-58, 84); const w = G.lwk; G.lwk = 2.1; _shoe(c, k, { noleg: true }); G.lwk = w; }); };
  const arr = (s, far) => { const c = Math.cos(ln), d = Math.sin(ln), sx = (far ? 14 : -6) + 108 * d, sy = hy - 108 * c, o = p.hand && p.hand[far ? 'far' : 'near'], col = far ? { ...f, top: mix(f.top, DKC[k], .25), top2: mix(f.top2, DKC[k], .2) } : f; if (o) { arm(ctx, sx, sy, o[0], o[1], { f: col, skin: far ? q.sk2 : sk, dir: o[2] ?? 1, l: o[3] || 54, side: 1, mode: 'mitt' }); return; } const a = A(s + 'ua') * 1.0, b = A(s + 'fa'), e = [sx + Math.sin(a) * 50, sy + Math.cos(a) * 50], h = [e[0] + Math.sin(b) * 52, e[1] + Math.cos(b) * 52]; arm(ctx, sx, sy, h[0], h[1], { f: col, skin: far ? q.sk2 : sk, elbow: e, side: 1, mode: 'mitt' }); };
  arr('r', true); leg('r', true); leg('l', false);
  at(ctx, 0, hy, 1, ln, c => { if (k === 'L') shape(c, rp([[-46, -28, 12], [44, -28, 12], [58, 34, 14], [-56, 36, 14]]), { f: f.leg }); shape(c, rp([[-18, -178, 6], [22, -178, 6], [26, -126, 10], [-22, -126, 10]]), { f: sk, sh: false, in: x => { x.fillStyle = q.sk2; x.fillRect(-40, -180, 80, 36); } }); shape(c, rp([[-46, -146, 34], [44, -146, 34], [54, -60, 24], [48, 6, 14], [-52, 8, 14], [-58, -56, 24]]), { f: f.top, sk: 1.2 }); shape(c, rr(-55, -14, 106, 25, 11), { f: f.top2, w: 7, sk: .5 }); shape(c, rp([[-34, -164, 10], [36, -160, 10], [40, -132, 10], [-38, -132, 10]]), { f: k === 'C' ? f.top : f.trim, w: 7, sk: .4 }); if (k === 'C') shape(c, sp([[-66, -140], [-40, -166], [6, -160], [18, -136], [-16, -112], [-58, -112]], true, .9), { f: f.top, sk: .8 }); at(c, 10, -232 + (p.hy || 0), .95, (p.hr || 0) - ln * .7, z => p.view === 'front' ? headFront(z, k, p.ex) : headProfile(z, k, p.ex)); });
  arr('l', false);
}
function _run(ctx, k, p) { if (p.mc) return _runM(ctx, k, p);
  const f = fit(k, p), q = K[k], sk = q.skin, a = p.ph * Math.PI * 2, st = p.stride ?? 1, bob = Math.abs(Math.sin(a)) * 13, hy = -124 - bob, ln = .16 * st;
  const foot = z => { const u = Math.cos(z), v = Math.max(0, Math.sin(z)); return [u * 66 * st - 6, -v * 62 * st]; };
  const leg = (z, far) => { const ft = foot(z), hip = [far ? 9 : -5, hy], kn = ik(hip, [ft[0] - 6, ft[1] - 32], 60, 54, -1), col = far ? mix(k === 'L' ? sk : f.leg, DKC[k], .28) : (k === 'L' ? sk : f.leg); shape(ctx, limb([hip, kn, [ft[0] - 6, ft[1] - 32]], [31, 25, 20]), { f: col, shc: k === 'L' ? q.sk2 : undefined, sk: .9 }); const an = [ft[0] - 6, ft[1] - 32], so = [lerp(kn[0], an[0], .42), lerp(kn[1], an[1], .42)]; shape(ctx, limb([so, an], [23, 21]), { f: far ? mix(f.sock, DKC[k], .2) : f.sock, sk: .7, in: x => { x.save(); x.translate(...so); x.rotate(Math.atan2(an[1] - so[1], an[0] - so[0])); x.fillStyle = f.top; x.fillRect(-9, -40, 5, 80); x.fillRect(1, -40, 5, 80); x.restore(); } });
    at(ctx, ft[0], ft[1], .37, Math.max(0, Math.sin(z)) * .95 * st + Math.max(0, -Math.cos(z)) * .55 * st - Math.max(0, Math.cos(z)) * .25 * st, c => { c.translate(-74, 0); const w = G.lwk; G.lwk = 2.1; _shoe(c, k, { noleg: true }); G.lwk = w; }); };
  const sw = Math.cos(a) * 58 * st, arr = (s, far) => { const sx = (far ? 16 : -8), sy = hy - 108; arm(ctx, sx, sy, sx + 26 + s, hy - 56 - Math.max(0, s) * .55, { f: far ? { ...f, top: mix(f.top, DKC[k], .25), top2: mix(f.top2, DKC[k], .2) } : f, skin: far ? q.sk2 : sk, dir: 1, l: 50, side: 1, mode: 'mitt' }); };
  arr(sw, true); leg(a + Math.PI, true); leg(a, false);
  at(ctx, 0, hy, 1, ln, c => { if (k === 'L') shape(c, rp([[-46, -28, 12], [44, -28, 12], [58, 34, 14], [-56, 36, 14]]), { f: f.leg }); shape(c, rp([[-18, -178, 6], [22, -178, 6], [26, -126, 10], [-22, -126, 10]]), { f: sk, sh: false, in: x => { x.fillStyle = q.sk2; x.fillRect(-40, -180, 80, 36); } }); shape(c, rp([[-46, -146, 34], [44, -146, 34], [54, -60, 24], [48, 6, 14], [-52, 8, 14], [-58, -56, 24]]), { f: f.top, sk: 1.2 }); shape(c, rr(-55, -14, 106, 25, 11), { f: f.top2, w: 7, sk: .5 }); shape(c, rp([[-34, -164, 10], [36, -160, 10], [40, -132, 10], [-38, -132, 10]]), { f: f.trim, w: 7, sk: .4 }); at(c, 10, -232 + (p.hy || 0), .95, (p.hr || 0) - ln * .8, z => headProfile(z, k, p.ex)); });
  arr(-sw, false);
}
// ================= mochila + sentada no chão
function backpack(ctx, s = 1) { at(ctx, 0, 0, s, 0, c => { shape(c, limb([[-16, -80], [0, -100], [16, -80]], [7, 7, 7]), { f: '#4A18B0', w: 7, sh: false }); shape(c, rp([[-60, -84, 40], [60, -84, 40], [70, 58, 24], [-70, 58, 24]]), { f: '#5E22C8', sk: 1.4 }); shape(c, rp([[-46, -6, 16], [46, -6, 16], [50, 48, 16], [-50, 48, 16]]), { f: '#7434E4', w: 7, sk: .9 }); if (G.mode !== 'sil') { fill(c, brush([[-38, 10], [0, 13], [38, 10]], 6.5, .6, .6), '#C5A1FF'); shape(c, rr(26, 8, 8, 18, 4), { f: '#F1E8FF', w: 4, sh: false }); fill(c, brush([[-44, -46], [0, -58], [44, -46]], 6, .3, .3), G.ol); } shape(c, star(30, -30, 13), { f: '#F1E8FF', w: 5, sh: false }); }); }
function floorSit(ctx, k, p = {}) { heavy(ctx, k, c => _floor(c, k, p)); }
function _floor(ctx, k, p) {
  const f = fit(k, p), q = K[k], sk = q.skin, br = p.br || 0, ny = -204 + (p.drop || 0) * 8, S = .88, up = p.knee ?? 1, pk = p.pack;
  shape(ctx, rp([[-92, -56, 26], [92, -56, 26], [102, 0, 18], [-102, 0, 18]]), { f: f.leg });
  const leg = s => { const kx = s * ((pk ? 92 : 80) + (p.kx || 0)), ky = -96 * up, fx = s * (pk ? 78 : 64); shape(ctx, limb([[s * 60, -26], [kx, ky], [fx, -44]], [29, 26, 22]), { f: sk, shc: q.sk2, sk: 1.2 }); shape(ctx, rr(fx - 25, -74, 50, 44, 10), { f: f.sock, w: 7, sk: .7, in: x => { x.fillStyle = f.top; x.fillRect(fx - 40, -66, 80, 7); x.fillRect(fx - 40, -54, 80, 7); } }); if (p.socks) shape(ctx, rp([[fx - 24, -40, 14], [fx + 24, -40, 14], [fx + 32, 12, 18], [fx - 32, 12, 18]]), { f: f.sock, sk: .9 }); else shoeFront(ctx, fx, 6, f, k); };
  const A = (c, s, a) => arm(c, s * 80, 66 - br * 4 - (p.sh || 0) * 10, a.x, a.y, { f, skin: sk, mode: a.mode, side: s, dir: a.dir ?? (s > 0 ? 1 : -1), l: a.l || 80, hr: a.r, under: a.under, th: 1.05 });
  at(ctx, 0, ny, S, p.lean || 0, c => _bust(c, k, { ...p, arms: null, noarms: true, len: 208 }));
  leg(-1); leg(1);
  at(ctx, 0, ny, S, p.lean || 0, c => {
    if (pk) { at(c, 0, 118, 1.16, p.packR || 0, backpack); A(c, 1, { x: 34, y: 128, l: 62, r: -1.35, dir: 1, under: true }); A(c, -1, { x: -34, y: 146, l: 66, r: 1.35, dir: -1, under: true }); }
    else { const ar = p.arms || { l: { x: 34, y: 122 }, r: { x: -36, y: 144 } }; for (const s of [1, -1]) { const a = ar[s < 0 ? 'l' : 'r']; if (a) A(c, s, a); } }
    if (p.hold) p.hold(c); });
  if (pk) headBy(ctx, k, p, 0, ny - 112 * S - br * 3 - (p.sh || 0) * 8, S);
}
// ================= vista de cima
function topView(ctx, k, p = {}) { heavy(ctx, k, c => _top(c, k, p)); }
function _top(ctx, k, p) {
  const f = fit(k, p), q = K[k], sk = q.skin, w = k === 'L' ? .9 : 1, hl = p.hl === undefined ? [-70, -250] : p.hl, hr = p.hrd || [70, -250], dr = G.mode !== 'sil';
  const sl = (s, h) => arm(ctx, s * 78 * w, -20, h[0], h[1], { f, skin: sk, dir: s, l: 118, mode: h[2] || 'keys', side: s, pr: h[3], hr: 0, th: 1.12 });
  if (hl) sl(-1, hl); else shape(ctx, limb([[-74 * w, -16], [-62 * w, -78], [-20, -108]], [31, 29, 24]), { f: f.top }); sl(1, hr);
  shape(ctx, sp([[-112 * w, 8], [-88 * w, -46], [0, -60], [88 * w, -46], [112 * w, 8], [92 * w, 64], [0, 82], [-92 * w, 64]], true, .95), { f: f.top, sk: 1.4, in: x => { if (f.pat === 'stripe') { x.fillStyle = f.trim; x.fillRect(-150, 40, 300, 16); } if (f.pat === 'dots') pattern(x, f, 30, 120); } });
  if (k === 'C') { shape(ctx, sp([[-62, 34], [0, 16], [62, 34], [54, 88], [0, 112], [-54, 88]]), { f: f.top, sk: 1.1 }); if (dr) crease(ctx, [[-40, 84], [0, 98], [40, 84]], 7, .2, .2); }
  at(ctx, p.hx || 0, 6 + (p.hy || 0), .94, p.hr || 0, c => { heavy(c, k, z => { if (k === 'L') for (const s of [-1, 1]) H.pigtail(z, s * 80, 2, s, (p.sw || 0) * s + .55); for (const s of [-1, 1]) shape(z, rr(s * 98 - 12, -14, 24, 40, 11), { f: sk, sk: .5 });
    if (k === 'C') { shape(z, sp([[0, -96], [66, -78], [98, -14], [88, 54], [0, 92], [-88, 54], [-98, -14], [-66, -78]]), { f: q.hair, shc: q.h2 }); for (const [a, b, r, d] of [[-66, 34, 26, 1], [66, 32, 26, -1], [0, 58, 30, 1], [-74, -30, 24, 1], [74, -32, 24, -1]]) H.curl(z, a, b, r, k, d, 2); H.tuft(z, -44, -14, .86, k, -1); H.tuft(z, 46, -14, .86, k, 1); H.tuft(z, 0, -44, 1.08, k, 1); }
    else { shape(z, sp([[0, -100], [66, -80], [98, -14], [86, 56], [0, 96], [-86, 56], [-98, -14], [-66, -80]]), { f: q.hair, shc: q.h2, sk: 1.2, in: x => { x.strokeStyle = q.hh; x.lineCap = 'round'; x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 66, -2.5, -1.9); x.stroke(); x.beginPath(); x.arc(0, 0, 66, -1.2, -.8); x.stroke(); } }); if (dr) { fill(z, brush([[0, -98], [2, 0], [0, 94]], 9, .6, .5), q.skin); for (const s of [-1, 1]) for (const l of [[[s * 14, -56], [s * 52, -44], [s * 88, -8]], [[s * 14, 58], [s * 54, 44], [s * 88, 10]]]) crease(z, l, 7, .12, .5); } } }, 3); });
}
const CP = (() => { const A = MO.coupA, B = MO.coupB, n = A.head_end.length; let best = [1e9, 0, 36]; const ks = ['lfoot', 'rfoot', 'lhand', 'rhand', 'ltibia', 'rtibia']; for (let P = 28; P <= 46; P++) for (let s = 0; s + P < n; s++) { let e = 0; for (const X of [A, B]) for (const k of ks) for (const d of [0, 1, 2]) e += Math.abs(X[k][s][d] - X[k][s + P][d]); if (e < best[0]) best = [e, s, P]; } return { s: best[1], P: best[2], e: best[0] }; })();
const cj = (X, k, ph) => { const x = (((ph % 1) + 1) % 1) * CP.P, i = Math.floor(x), f = x - i, a = MO[X][k], u = CP.s; const g = q => [0, 1, 2].map(d => a[u + Math.min(q, CP.P)][d] - (a[u + CP.P][d] - a[u][d]) * Math.min(q, CP.P) / CP.P); const p = g(i), q = g(i + 1); return p.map((v, d) => lerp(v, q[d], f)); };
// ph em ciclos; retorna params p/ standing() de costas dos dois + ponto da mão dada
function couple(ph, o = {}) { const S_ = 116, gap = o.gap ?? 74, r = {}; const mk = (X, side) => { const root = [0, 1, 2].map(d => (cj(X, 'lfemur', ph)[d] + cj(X, 'rfemur', ph)[d]) / 2), ft = s => { const q = cj(X, s + 'foot', ph); return [(q[0] - root[0]) * S_ * .95 + (s === 'l' ? -5 : 5), -Math.max(0, q[1] - .09) * S_ * 1.1 - (q[2] - root[2]) * 26]; }; const nk = cj(X, 'lowerneck', ph), hd = cj(X, 'head_end', ph); return { feet: [ft('l'), ft('r')], bob: -(root[1] - 1.02) * 9, sway: (root[0] - (side < 0 ? -.46 : .42)) * 3, lean: clamp((nk[0] - root[0]) * .5, -.08, .08), hr: clamp((hd[0] - nk[0]) * .7, -.12, .12) }; }; r.a = mk('coupA', -1); r.b = mk('coupB', 1); const h = cj('coupA', 'rhand', ph), out = X => cj(X, X === 'coupA' ? 'lhand' : 'rhand', ph), oa = out('coupA'), ob = out('coupB'); r.hold = [0, -56 - (h[1] - .72) * S_ * .8 - h[2] * 24]; r.oa = [-gap - 74 + (oa[0] + .8) * 20, -58 - (oa[1] - .72) * S_ * .6 - oa[2] * 20]; r.ob = [gap + 74 + (ob[0] - .8) * 20, -58 - (ob[1] - .72) * S_ * .6 - ob[2] * 20]; r.T = CP.P / 30; return r; }
module.exports = { MO, mg, couple, CP, FIT, hand, arm, backSeated, bust, bustProfile, legsBack, shoeSide, shoeBack, standing, guitar, runSide, floorSit, backpack, topView, star };
