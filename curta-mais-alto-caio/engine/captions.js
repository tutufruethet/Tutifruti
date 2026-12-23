// legendas: blocos de 1 a 3 palavras, Lilita, destaque na cor de quem fala
const L = require('./lib'), F = require('./film'); const { clamp, seg, E, C, W } = L;
const B = []; for (const v of F.voice) { let g = []; const push = () => { if (g.length) B.push({ who: v.who, id: v.id, w: g, s: g[0].s, e: g[g.length - 1].e }); g = []; }; for (const w of v.words) { const n = g.concat(w), len = n.map(q => q.w.replace(/\*/g, '')).join(' ').length; if (g.length && (g.length >= 4 || len > 19)) push(); g.push(w); if (/[.,!?…]\*?$/.test(w.w)) push(); } push(); }
B.sort((a, b) => a.s - b.s); B.forEach((b, i) => { const n = B[i + 1]; b.a = b.s - .06; b.z = Math.min(b.e + .30, n ? n.s - .06 : 1e9); if (n && n.s - b.e < .45) b.z = n.s - .06; });
// altura por plano (não cobrir mãos, pés nem boca)
const Y = [[0, 470], [2.4, 1560], [4.5, 1700], [5.1, 1560], [6, 1800], [7.7, 1650], [9.4, 380], [11.4, 1700], [13, 1500], [17.3, 1640], [18.9, 1690], [20, 1690], [21.6, 1570], [23, 1700], [24.5, 1640], [25.4, 1700], [26.2, 1760], [27.25, 1560], [28, 1640], [35.2, 430], [37.05, 1620], [39.7, 1590], [42, 1700], [43.7, 1470], [50, 1590], [54.2, 430], [56, 1650], [60, 1700], [64, 1650], [66, 1720], [68.1, 1650], [69.9, 1700], [72.2, 1590], [73.9, 420], [75.55, 1590], [81, 1700], [83.2, 1560], [85.6, 1640], [88.6, 1720], [90, 1640], [91.7, 1745], [94.2, 1700], [96, 440], [98.7, 470], [104.1, 1815]];
const yAt = t => { let y = Y[0][1]; for (const [a, b] of Y) if (t >= a - .001) y = b; return y; };
function draw(ctx, t) {
  const b = B.find(q => t >= q.a && t < q.z); if (!b) return; const u = clamp((t - b.a) / .14), out = clamp((b.z - t) / .07), sc = (.80 + .20 * E.back(u)), big = b.id === 'l05' || b.id === 'l23';
  ctx.save(); let fs = big ? 138 : 98; ctx.font = `${fs}px Lilita`; const parts = b.w.map(q => ({ t: q.w.replace(/\*/g, ''), h: /\*/.test(q.w) })), sp = fs * .24; let tw = parts.reduce((a, p) => a + ctx.measureText(p.t).width, 0) + sp * (parts.length - 1); if (tw > 960) { fs *= 960 / tw; ctx.font = `${fs}px Lilita`; tw = parts.reduce((a, p) => a + ctx.measureText(p.t).width, 0) + fs * .24 * (parts.length - 1); }
  const y = yAt((b.a + b.z) / 2 < t ? t : t); ctx.translate(W / 2, y); ctx.scale(sc, sc); if (big) ctx.rotate(-.03 + .01 * Math.sin(t * 40)); ctx.globalAlpha = Math.min(1, u * 2.2) * out; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; let x = -tw / 2; const pos = parts.map(p => { const q = x; x += ctx.measureText(p.t).width + fs * .24; return q; });
  ctx.strokeStyle = '#1B0B24'; ctx.lineWidth = fs * .26; parts.forEach((p, i) => ctx.strokeText(p.t, pos[i], 5)); parts.forEach((p, i) => { ctx.fillStyle = p.h ? (b.who === 'C' ? '#FF8A2B' : '#C5A1FF') : '#FFF6E8'; ctx.fillText(p.t, pos[i], 0); }); ctx.restore();
}
module.exports = { draw, B };
