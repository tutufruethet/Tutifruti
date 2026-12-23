/* Decupagem. Cada plano: [início, fim, função(g, t, u)], com u de 0 a 1. */
const PLANOS = [];
const plano = (a, b, fn) => PLANOS.push([a, b, fn]);
/* enquadra: centro da cabeça de repouso cai em (x, y) na escala s */
function enq(g, x, y, s, fn, r = 0) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.translate(0, -NEUTRO); fn(g); g.restore(); }
/* corpo de quem toca: balanço da frase, respiração, cabelo com atraso */
function musico(t, k = 1) {
  const fr = Math.sin(t * TAU / 4.7) * .6 + Math.sin(t * TAU / 7.9 + 1) * .4, e = somLento(t, 12), at = Math.sin((t - .22) * TAU / 4.7) * .6 + Math.sin((t - .22) * TAU / 7.9 + 1) * .4, v = (fr - at) * 2.2;
  return { lean: fr * .045 * k, hx: -fr * 9 * k, hy: Math.abs(fr) * 5, resp: .4 + e * .9 + Math.sin(t * 2.1) * .15, hd: [fr * 5 * k, -e * 7 * k], fa: -.19 - fr * .035 * k - e * .03, f: { r: -.04 + fr * .055 * k, p: .12 - e * .3 * k, sw: -v * 1.6 + onda(t * .9, 21) * .18, sy: v * .3, triste: .35 + e * .45 * k, sob: .1 + e * .45 * k, ab: 0, t: -.12 + fr * .06 } };
}
const LUZ_PALCO = { sombra: [[0, 500, 0, 1900, '#fff0cf', .06, '#04161c', .6], [120, 0, 980, 0, '#ffe2ad', .07, '#062028', .5]], rim: [[9, 11, '#ffdf9e', .95, 2], [-8, 5, '#5fb2b4', .5, 3]] };

const LUZ_LEMBRANCA = { sombra: [[0, 300, 0, 1900, '#fff0cf', .08, '#2a1208', .42], [150, 0, 1000, 0, '#ffe2ad', .10, '#4a1e0a', .3]], rim: [[9, 9, '#fff0c4', .9, 2], [-7, 6, '#e8943a', .45, 3]] };
const LUZ_NOITE = { sombra: [[0, 300, 0, 1900, '#ffe2ad', .05, '#140c0c', .5], [1000, 0, 80, 0, '#ffd08a', .16, '#0a1c26', .52]], rim: [[-10, 8, '#ffdf9e', .95, 2], [8, 6, '#4f8fa0', .5, 3]] };
const LUZ_ESCADA = { sombra: [[0, 200, 0, 1900, '#cfe6dc', .05, '#03141a', .62]], rim: [[7, 10, '#c4e4dc', .8, 2], [-7, 5, '#3f7f86', .5, 3]] };
/* passo de caminhada: fase 0..1 -> [x, y, giro do pé], virado para a direita */
function passo(f, A, h) { f = ((f % 1) + 1) % 1; if (f < .58) { const k = f / .58; return [lerp(A, -A * .92, k), 0, k > .78 ? (k - .78) / .22 * .4 : k < .12 ? -.28 * (1 - k / .12) : 0]; } const k = (f - .58) / .42; return [lerp(-A * .92, A, E.s(k)), -h * Math.sin(Math.PI * k), lerp(.4, -.28, k)]; }
/* anda de perfil 3/4 para a direita; k = quanto de passada (1 andando, 0 parado) */
function andando(f, k, A = 92) { const a = passo(f, A, 34), b = passo(f + .5, A, 34), sw = Math.sin(f * TAU), m = (p, x) => [lerp(x, p[0], k), p[1] * k, p[2] * k]; return { pe: [m(b, -34), m(a, 40)], pj: [-1, -1], pd: .8, bt: .34, lean: .035 * k, hy: (6 + 9 * Math.cos(f * TAU * 2)) * k, hx: 0, m: [[-74 - sw * 36 * k, -416 - Math.abs(sw) * 5 * k], [70 + sw * 58 * k, -418 - Math.abs(sw) * 16 * k]], mj: [1, 1], atras: [1], ordemPernas: 0 }; }
/* corre de frente ou de costas: joelhos alternam, tronco compensa */
function correndo(f, k = 1) { const s = Math.sin(f * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { pe: [[-34 + s * 8, -120 * a * k, 0], [34 + s * 8, -120 * b * k, 0]], pj: [1, -1], hy: -26 * Math.abs(Math.cos(f * TAU)) * k + 14, lean: s * .05 * k, hx: s * 10, m: [[-70 + s * 12, -636 - 40 * s * k], [70 + s * 12, -636 + 40 * s * k]], mj: [1, -1], blA: [[102, 40], [102, 40]], frente: true }; }
const flautaNaMao = (g, m, a, lw) => flauta(g, m[0] + Math.cos(a) * 92, m[1] + 24 + Math.sin(a) * 92, a, { lw, l: 300, r: 60 });
/* foco suave das lembranças: bordas derretem, centro nítido */
function sonho(g, k = 1, x = W / 2, y = H * .46) { const a = camada(); a.drawImage(g.canvas, 0, 0); const b = camada(); borra(b, a.canvas, 17); b.globalCompositeOperation = 'destination-out'; const d = b.createRadialGradient(x, y, 330, x, y, 1080); d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = d; b.fillRect(0, 0, W, H); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.drawImage(b.canvas, 0, 0); g.restore(); }
/* dissolve em poeira: mantém só os flocos já formados (k de 0 a 1) */
function dissolve(a, x, y, w, h, k, s = 0) { if (k >= 1) return; const m = camada(); m.fillStyle = '#fff'; for (let i = 0; i < 210; i++) { const d = clamp(k * 2 - hash(i + s) * 1.05); if (d <= 0) continue; m.beginPath(); m.arc(x + (hash(i * 1.37 + s) - .5) * w, y + (hash(i * 2.13 + s) - .5) * h, d * w * .17, 0, TAU); m.fill(); } const n = camada(); borra(n, m.canvas, 5); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-in'; a.drawImage(n.canvas, 0, 0); a.globalCompositeOperation = 'source-over'; }
function flocos(g, t, x, y, w, h, a, s = 0, n = 90) { if (a <= .01) return; g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const p = (t * (.16 + hash(i + s) * .22) + hash(i * 3.3 + s)) % 1, X = x + (hash(i * 1.37 + s) - .5) * w * (1 + p * .7) + onda(t * .8 + i, i) * 40, Y = y + (hash(i * 2.13 + s) - .5) * h - p * 330; g.globalAlpha = a * Math.sin(Math.PI * p) * (.5 + .5 * hash(i * 7)); g.fillStyle = i % 3 ? C.a4 : C.a6; g.beginPath(); g.arc(X, Y, 2 + hash(i * 5) * 5, 0, TAU); g.fill(); } g.restore(); }
/* leva o ponto local (lx, ly) do corpo ao ponto (x, y) da tela */
function foco(g, x, y, lx, ly, s, fn, r = 0) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.translate(-lx, -ly); fn(g); g.restore(); }
/* piscada: retorna multiplicador da abertura */
const pisca = (t, ts) => { let k = 1; ts.forEach(a => { const d = t - a; if (d > 0 && d < .26) k = Math.min(k, d < .09 ? 1 - d / .09 : (d - .09) / .17); }); return k; };

/* devolve calor a um cenário frio (antes da aposta o mundo ainda tem cor) */
function aquece(g, k) { if (k <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color'; g.globalAlpha = .42 * k; g.fillStyle = '#b06c30'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .6 * k; g.fillStyle = '#ffc061'; g.fillRect(0, 0, W, H); g.restore(); }

/* t = tempo do filme. A montagem (js/montagem.js) diz qual trecho de qual plano aparece. */
function desenha(g, t) {
  poolI = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const c = MONTAGEM.find(c => t >= c[0] && t < c[1]); if (!c) return; const ts = c[2] + (t - c[0]) * (c[3] - c[2]) / (c[1] - c[0]), p = PLANOS.find(p => ts >= p[0] - 1e-6 && ts < p[1]); if (!p) return;
  DESL = t - ts; g.save(); p[2](g, ts, clamp((ts - p[0]) / (p[1] - p[0]))); g.restore(); if (c[5]) { verdade(g, 1 - c[5]); const f = 1 - inv(0, .16, t - c[0]); if (f > 0) { g.fillStyle = cor('#d3e6df', f * .55); g.fillRect(0, 0, W, H); } sonho(g, .7); } pelicula(g, t);
}
