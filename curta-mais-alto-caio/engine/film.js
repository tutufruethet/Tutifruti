// Dados temporais + helpers de cena
const L = require('./lib'), fs = require('fs'), path = require('path'); const { C, W, H, G, clamp, lerp, seg, E, ez, kf, noise, hash, follow, pulse, pulses, mix, rgba, at, aura, glow, cam, blurLayer, shape, line, fill, rr, circ, rp, sp, limb, Path2D, createCanvas, vgrad, lgrad, wash, withLight, getLayer, freeLayer } = L;
const B = require('./bodies'), S = require('./sets'), T = require('./sets2'), HD = require('./heads'); const CS = S.CS;
const J = f => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '../audio', f))); } catch { return null; } };
const score = J('score.json') || [], voice = J('voice.json') || [], clip = J('clip.json') || [];
const NOTES = score.concat(clip).sort((a, b) => a.t - b.t); const onC = NOTES.filter(n => n.w !== 'L');
const beat = t => (t - .4) / .6, bob = (t, a = 1) => { const p = ((beat(t) % 1) + 1) % 1; return a * (Math.cos(p * 2 * Math.PI) * .5 + .5) ** 1.4; }; // 1 no tempo
function keysAt(t, o = {}) { const r = {}; for (const n of NOTES) { if (n.t > t + .02) break; if (t > n.t + n.d + .16) continue; if (o.who && n.w !== o.who) continue; const a = Math.min(clamp((t - n.t + .015) / .045), 1 - clamp((t - n.t - n.d) / .16)); const v = n.v; const amt = a * (.42 + .58 * Math.min(1, v * 1.5)); if (!r[n.m] || r[n.m].a < amt) r[n.m] = { a: amt, c: n.w === 'L' ? C.VI : C.OR, v: (o.vmul || 1) * v * (n.hold || (.35 + .65 * Math.exp(-(t - n.t) * 1.6))), t: n.t }; } return r; }
// golpe das mãos: -1 levantada .. +1 afundada
function strike(t, list = onC, minV = 0) { let up = 0, dn = 0; for (const n of list) { if (n.v < minV) continue; const d = t - n.t; if (d < -.22) break; if (d > .5) continue; up = Math.max(up, Math.exp(-(((d + .10) / .055) ** 2)) * (.3 + n.v)); if (d >= 0) dn = Math.max(dn, Math.exp(-d / .11) * (.3 + n.v)); } return dn - up; }
const energy = (t, w) => { let e = 0; for (const n of NOTES) { if (n.t > t) break; if (w && n.w !== w) continue; const d = t - n.t; if (d < 1.5) e = Math.max(e, n.v * (d * 30 < 6 ? E.out(d * 30 / 6) : Math.exp(-(d - .2) * 1.7))); } return e; };
// boca a partir do áudio
function mouthAt(who, t, base = {}) { const r = { o: 0, w: .5, s: .3, p: 0, ...base }; for (const v of voice) if (v.who === who && v.cam !== false && t >= v.t0 - .05 && t <= v.t1 + .1) { const V = v.vis; const i = (t - v.t0) * 30; if (i < -1 || i > V.length) continue; const a = V[clamp(Math.floor(i), 0, V.length - 1)], b = V[clamp(Math.floor(i) + 1, 0, V.length - 1)], f = clamp(i - Math.floor(i)); r.o = lerp(a[0], b[0], f); r.w = lerp(a[1], b[1], f); r.p = lerp(a[2], b[2], f) * .5; r.talk = 1; } return r; }
const V = id => voice.find(v => v.id === id) || { t0: 0, t1: 0 };
const blinkAt = (t, list) => list.reduce((a, x) => { const d = t - x; if (d < 0 || d > .24) return a; return Math.min(a, d < .07 ? 1 - d / .07 : d < .11 ? 0 : (d - .11) / .13); }, 1);
const AU = (who, amp = .3, o = {}) => who === 'C' ? { c: C.OR, c2: C.ORL, amp, ...o } : { c: C.VI, c2: C.VIL, amp, ...o };
// ----- pós
const grains = []; for (let k = 0; k < 6; k++) { const g = createCanvas(270, 480), x = g.getContext('2d'), d = x.createImageData(270, 480); for (let i = 0; i < d.data.length; i += 4) { const v = hash(i * .37 + k * 991) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); grains.push(g); }
const vigC = {}; function vignette(ctx, a, c = '#1A0A2A') { const k = c; if (!vigC[k]) { const g = createCanvas(W >> 2, H >> 2), x = g.getContext('2d'); x.scale(.25, .25); const q = x.createRadialGradient(W / 2, H * .48, H * .28, W / 2, H * .48, H * .68); q.addColorStop(0, rgba(c, 0)); q.addColorStop(.6, rgba(c, .34)); q.addColorStop(1, rgba(c, .95)); x.fillStyle = q; x.fillRect(0, 0, W, H); vigC[k] = g; } ctx.save(); ctx.globalAlpha = a; ctx.drawImage(vigC[k], 0, 0, W, H); ctx.restore(); }
function post(ctx, t, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); const b = (o.bloom ?? .22) * .55; if (b > 0) { const g = createCanvas(W >> 3, H >> 3), x = g.getContext('2d'); x.filter = 'blur(7px) brightness(.9) saturate(1.3)'; x.drawImage(ctx.canvas, 0, 0, W >> 3, H >> 3); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = b; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(g, 0, 0, W, H); ctx.restore(); }
  vignette(ctx, (o.vig ?? .5) * (o.vk ?? .36), o.vigC || '#14141E'); if ((o.grain ?? .022) > 0) { const f = Math.floor(t * 24); ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = Math.min(.03, o.grain ?? .022); const g = grains[f % 6]; ctx.translate(hash(f) * -60, hash(f + 3) * -60); ctx.scale(4.4, 4.4); ctx.drawImage(g, 0, 0); ctx.restore(); }
}
// ----- banco (garagem/palco) em 3D
const SX = 172, R3 = S.R3;
function benchScene(ctx, t, cm, o = {}) {
  const st = o.set === 'stage', c = R3.cam3(cm), fl = o.fl;
  if (st) R3.stage(ctx, cm, { t, fl, bob: (o.stage || {}).bob, awe: (o.stage || {}).awe }); else R3.garage(ctx, cm, { tod: o.tod || 'day', t, b: o.b || {}, fl, line: o.line });
  if (o.mid) o.mid(ctx, c);
  const eC = o.eC ?? energy(t, 'C'), eL = o.eL ?? energy(t, 'L'), cx = o.cx ?? -SX, lx = o.lx ?? SX, put = (X, Y, fn) => { const p = R3.P3(c, X, Y, 0), k = CS * R3.F / p[2]; at(ctx, p[0], p[1], k, 0, fn); };
  R3.rings(ctx, c, t, cx, 0, C.OR, clamp(eC * 1.3 - .25) * (o.vib ?? 1), { R: 1100, speed: .8 }); if (o.l && eL > .2) R3.rings(ctx, c, t, lx, 0, C.VI, clamp(eL) * (o.vibL ?? .7), { R: 800, speed: .8 });
  R3.piano3(ctx, c, { keys: o.keys || keysAt(t), pedal: o.pedal, signR: Math.sin(t * 7) * .004 * eC, ...(o.p || {}) });
  if (o.c !== null) put(cx, 232, z => B.legsBack(z, 'C', { ...(o.cLeg || {}), fit: o.cFit })); if (o.l) put(lx, 232, z => B.legsBack(z, 'L', { ...(o.lLeg || {}), fit: o.lFit }));
  R3.bench3(ctx, c, o.bench || {});
  if (o.dark) { const P = (X, Y) => R3.P3(c, X, Y, 0); R3.dim(ctx, o.dark.amb, (o.dark.lights || []).map(l => { const p = P(l.X, l.Y); return { x: p[0], y: p[1], r: l.r * R3.F / p[2], c: l.c, a: l.a, sy: l.sy }; })); }
  const hC = strike(t) * (o.hAmp ?? 1), pr = i => clamp(hC * (.6 + .4 * hash(i + Math.floor(beat(t) * 2))));
  const drawL = () => o.l && aura(ctx, z => { const p = R3.P3(c, lx, 228 - (o.ly || 0), 0); at(z, p[0], p[1], CS * R3.F / p[2], 0, y => B.backSeated(y, 'L', { br: Math.sin(t * 2.1 + 1), fit: o.lFit, ...o.l })); }, o.aL === null ? null : AU('L', o.aLamp ?? (.25 + eL), { wob: o.lWob, ...(o.aL || {}) }), t);
  const sw_ = (() => { const M = B.MO.piano, n = M.lean.length, x = ((t * 30) % (2 * n - 2) + 2 * n - 2) % (2 * n - 2), i = Math.floor(x < n ? x : 2 * n - 2 - x), k = clamp(eC * 2.2) * (o.sway ?? 1); return [M.lean[i] * .55 * k, M.tilt[i] * .9 * k]; })(); // balanço gravado de um pianista real
  if (o.Lfirst) drawL();
  if (o.c !== null) aura(ctx, z => { const p = R3.P3(c, cx, 228, 0); at(z, p[0], p[1], CS * R3.F / p[2], 0, y => B.backSeated(y, 'C', { br: Math.sin(t * 2.3), fit: o.cFit, hl: { x: -100, y: -160 + hC * 9, pr: [pr(1), pr(2), pr(3), pr(4)] }, hrd: { x: 98, y: -160 + hC * 9, pr: [pr(5), pr(6), pr(7), pr(8)] }, ...(o.c || {}), lean: ((o.c || {}).lean || 0) + sw_[0], hr: ((o.c || {}).hr || 0) + sw_[1] })); }, o.aC === null ? null : AU('C', o.aCamp ?? (.15 + eC), o.aC || {}), t);
  if (!o.Lfirst) drawL();
  if (o.front) cam(ctx, cm, o.front);
}
const hairC = (t, k = 1) => [0, 1, 2].map(i => follow(q => .10 * k * Math.sin(beat(q) * Math.PI * 2 + i) , t, t - 1.2, 160, 8));
const tails = (t, k = 1, ph = 0) => [follow(q => .12 * k * Math.sin(beat(q) * Math.PI * 2 + ph), t, t - 1.2, 90, 6), -follow(q => .12 * k * Math.sin(beat(q) * Math.PI * 2 + ph + .5), t, t - 1.2, 90, 6)];
// fundo dos closes: o mesmo cenário 3D, nítido e fino
function bgBlur(ctx, t, cm, o = {}) { if (o.set === 'stage') R3.stage(ctx, cm, { t, fl: o.fl, ...(o.stage || {}) }); else R3.garage(ctx, cm, { tod: o.tod || 'day', t, b: o.b || {}, line: false, fl: o.fl }); if (o.dark) R3.dim(ctx, o.dark.amb, o.dark.lights); else if (o.tod === 'dusk') R3.dim(ctx, R3.amb(.34)); }
function rays(ctx, t, x, y, c, a, n = 18, r0 = 260, r1 = 1500, op = 'source-over') { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = op; ctx.translate(x, y); for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2 + hash(i) * .2, w = .03 + .05 * hash(i + 4) + .02 * Math.sin(t * 20 + i); const g = ctx.createRadialGradient(0, 0, r0, 0, 0, r1); g.addColorStop(0, rgba(c, .75 * a)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(Math.cos(q - w * .4) * r0, Math.sin(q - w * .4) * r0); ctx.lineTo(Math.cos(q - w) * r1, Math.sin(q - w) * r1); ctx.lineTo(Math.cos(q + w) * r1, Math.sin(q + w) * r1); ctx.lineTo(Math.cos(q + w * .4) * r0, Math.sin(q + w * .4) * r0); ctx.fill(); } ctx.restore(); }
function jag(ctx, t, x0, y0, x1, y1, a, o = {}) { // ondas nervosas da briga
  if (a <= .01) return; ctx.save(); const n = o.n || 4, L_ = Math.hypot(x1 - x0, y1 - y0), th = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x0, y0); ctx.rotate(th); for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.globalAlpha = a * (.75 - k * .12); ctx.strokeStyle = k % 2 ? '#3A3A46' : C.VI; ctx.lineWidth = (o.w || 9) - k; for (let i = 0; i <= 46; i++) { const u = i / 46, am = Math.sin(u * Math.PI) * (o.amp || 70); const y = (k - (n - 1) / 2) * (o.gap || 46) + am * noise(u * 22 - t * 9 + k * 5, k) * (i % 2 ? 1 : -.7); i ? ctx.lineTo(u * L_, y) : ctx.moveTo(0, y); } ctx.stroke(); } ctx.restore(); }
module.exports = { ...L, R3, B, S, T, HD, CS, SX, score, voice, clip, NOTES, onC, beat, bob, keysAt, strike, energy, mouthAt, V, blinkAt, AU, vignette, post, benchScene, hairC, tails, bgBlur, rays, jag };
