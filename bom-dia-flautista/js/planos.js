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

/* 1:02: recomeça a tocar, a sala esquenta */
plano(62.29, 66.53, (g, t, u) => {
  const q = u * .3, z = lerp(-7.4, -6.7, E.s(u)), b = camada(), cam = Cam({ x: .15 + onda(t * .3, 3) * .03, y: 2.0, z, f: 1700, cy: 1080, rx: -.03 });
  palco(b, cam, t, { q, porta: .16, luzPorta: 1, estante: false, poca: false }); borra(g, b.canvas, 9); coneLuz(g, cam, .34); poeira(g, t, { n: 70, y: 200, h: 1500, a: .5, r: 2.6 });
  const m = musico(t, 1.15), s = lerp(1.78, 1.96, E.s(u)); luz(g, 600, 760, 760, '#e9a34a', .26 + q * .5);
  iluminado(g, c => enq(c, 668, 760, s, c => tocando(c, t, m), onda(t * .4, 7) * .004), LUZ_PALCO);
  feixe(g, 760, -60, 90, 560, 1960, 620, '#ffe3b0', .05); poeira(g, t, { n: 26, y: 100, h: 1700, a: .55, r: 4.5, k: 60, foco: 3 }); flare(g, 846, 210, 900, C.a4, .5 + .2 * somLento(t));
});
/* 1:06: o rosto dele */
plano(66.53, 70.68, (g, t, u) => {
  const b = camada(), cam = Cam({ x: -.4 + u * .12, y: 2.4, z: -4.6, f: 2100, cy: 980 }); palco(b, cam, t, { q: .35, estante: false, poca: false }); borra(g, b.canvas, 24); bokeh(g, t, { n: 9, y: 80, h: 900, a: .2, r: 74, k: 4 }); luz(g, 300, 620, 900, C.a3, .4);
  const m = musico(t, .8), s = lerp(3.7, 4.05, E.s(u)); iluminado(g, c => enq(c, 600, 800, s, c => tocando(c, t, m), onda(t * .5, 7) * .006), { sombra: [[0, 700, 0, 1900, '#ffe9bf', .06, '#04161c', .5], [150, 0, 1000, 0, '#ffdca0', .12, '#062028', .5]], rim: [[15, 16, '#ffd88f', .95, 3], [-13, 8, '#5fb2b4', .55, 4]] });
  poeira(g, t, { n: 24, a: .5, r: 5, k: 90, foco: 4 }); flare(g, 130, 330, 1000, C.a4, .42 + .25 * somLento(t));
});

function desenha(g, t) {
  poolI = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const p = PLANOS.find(p => t >= p[0] && t < p[1]); if (!p) return; g.save(); p[2](g, t, (t - p[0]) / (p[1] - p[0])); g.restore(); pelicula(g, t);
}
