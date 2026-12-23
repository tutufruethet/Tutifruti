/* ATO 1 (0:00–0:14): o palco e a porta vazia */
plano(0, 8.01, (g, t, u) => { // geral: ele entra, a câmera avança
  const z = K(t, [[0, -12.4], [8.01, -7.2, E.s]]), cam = Cam({ x: lerp(-.35, .75, E.s(u)), y: 1.75, z, f: 2560, cy: 1235, rx: .012 }), b = camada(); palco(b, cam, t, { porta: .15 }); borra(g, b.canvas, 1.5);
  coneLuz(g, cam, .42); const T = 1.16, v = .465, fim = 6.35, x = t < fim ? -3.05 + v * t : K(t, [[fim, -3.05 + v * fim], [7.15, 0, E.o]]), k = 1 - E.s(inv(6.2, 7.0, t)), f = Math.min(t, 7.0) / T, perto = clamp(1 - Math.abs(x) / 2.1);
  const p = cam.p(x, 0, 4.6); g.save(); g.globalAlpha = .55; g.fillStyle = C.tinta; g.beginPath(); g.ellipse(p[0] + 8, p[1] + 2, p[2] * .34, p[2] * .06, 0, 0, TAU); g.fill(); g.restore();
  const P = andando(f, k, 92), pr = E.s(inv(6.4, 7.4, t)); P.bt = lerp(.34, .1, pr); P.atras = k > .02 ? [1] : []; P.f = { t: lerp(.5, .22, pr), p: lerp(.12, .3, pr), r: .02, ab: .85, ox: .3, oy: lerp(.1, .4, pr), triste: .3, sw: k * .5 * Math.sin(f * TAU * 2 - 1) }; P.tm = ['punho', 'solta']; P.resp = Math.sin(t * 2) * .3; P.antes = (g, r, lw) => flautaNaMao(g, P.m[0], -1.12, lw);
  iluminado(g, c => noMundo(c, cam, x, 0, 4.6, c => corpo(c, 'caio', P)), { sombra: [[0, p[1] - p[2] * 1.7, 0, p[1], '#ffe9bf', .1 + .12 * perto, '#04161c', .55], [0, 0, 1, 0, '#000000', 0, '#04161c', .55 * (1 - perto)]], rim: [[2.5, 3, '#ffe3a8', .35 + .6 * perto, 1]] });
  const s = camada(); fileiras(s, cam, [-2.6, -4.2, -5.8, -7.4, -9]); borra(g, s.canvas, lerp(5, 13, u)); poeira(g, t, { n: 55, x: 180, w: 720, y: 150, h: 1150, a: .45, r: 2 }); flare(g, 470, 250, 900, C.a4, .3);
});
plano(8.01, 10.15, (g, t, u) => { // médio: respira e olha para a porta
  const b = camada(), cam = Cam({ x: .5, y: 2.0, z: -7.2, f: 1750, cy: 1080, rx: -.03 }); palco(b, cam, t, { porta: .15, estante: false, poca: false }); borra(g, b.canvas, 9); coneLuz(g, cam, .3); luz(g, 420, 700, 800, '#cfb27a', .22);
  const vira = E.io(inv(9.02, 9.75, t)), olha = E.o(inv(8.86, 9.02, t)), ins = pulso(t, 8.15, 9.2, .5, .5);
  const P = { lean: -.012 + ins * -.01, hx: K(t, [[8.01, 6], [8.8, -5]]), hy: 3, bt: .06 + vira * .12, resp: ins * 1.3, pe: [[-46, 0], [50, 0]], tm: ['punho', 'solta'], m: [[-122, -411 - ins * 5], [116, -410 - ins * 4]], f: { t: lerp(-.05, .5, vira), p: lerp(.42, .02, E.s(inv(8.5, 9.4, t))), r: lerp(-.03, .05, vira), ab: K(t, [[8.01, .5], [8.8, .62], [9.1, 1]]) * pisca(t, [8.78]), ox: lerp(0, .85, olha) * (1 - vira * .35), oy: lerp(.55, 0, olha), triste: .35 + vira * .3, sob: vira * .55, bc: -.05, sw: -vira * (1 - vira) * 3 + onda(t, 2) * .12 } };
  P.antes = (g, r, lw) => flautaNaMao(g, P.m[0], -1.42, lw); quadro(g, { z: lerp(1, 1.045, E.s(u)), x: onda(t * .5, 1) * 4, y: onda(t * .5, 2) * 4 }, g => iluminado(g, c => enq(c, 520, 690, 1.86, c => corpo(c, 'caio', P)), LUZ_PALCO));
  poeira(g, t, { n: 50, a: .5, r: 3 }); flare(g, 820, 220, 850, C.a4, .4);
});
plano(10.15, 12.14, (g, t, u) => { // subjetivo: a porta vazia
  const cam = Cam({ x: lerp(2.2, 2.75, E.s(u)), y: 1.62, z: lerp(1.6, 2.7, E.s(u)), f: 1720, cy: 1010, ry: .1, roll: onda(t * .5, 3) * .004 }), b = camada(), ab = .17 + .05 * Math.sin((t - 10.15) * 2.1) * (1 - u * .4); palco(b, cam, t, { porta: ab, estante: false, poca: false, luz: .55 }); borra(g, b.canvas, lerp(7, .5, E.o(inv(0, .3, u))));
  const p = cam.p(2.95, 1.4, 8.9); luz(g, p[0], p[1], 620, C.a3, .42 + .05 * Math.sin(t * 3)); luz(g, p[0], p[1], 240, C.a5, .45, 'screen', 2.6); poeira(g, t, { n: 46, x: p[0] - 320, w: 760, y: 500, h: 900, a: .7, r: 2.6, v: 9, k: 30 }); flare(g, p[0], p[1] - 120, 900, C.a4, .45);
});
plano(12.14, 13.9, (g, t, u) => { // close: a esperança cai
  const b = camada(), cam = Cam({ x: -.6, y: 2.4, z: -4.4, f: 2100, cy: 980 }); palco(b, cam, t, { estante: false, poca: false }); borra(g, b.canvas, 26); bokeh(g, t, { n: 7, y: 100, h: 900, a: .14, r: 70, k: 11 }); luz(g, 980, 760, 800, C.a3, .34 * (1 - u * .6));
  const cai = E.io(inv(12.72, 13.35, t)), P = { lean: .01, resp: K(t, [[12.14, .9], [12.7, 1], [13.6, -.4]]), bt: .1, f: { t: lerp(.42, .16, cai), p: lerp(0, .5, cai), r: lerp(.04, -.02, cai), ab: K(t, [[12.14, 1.06], [12.66, 1.04], [13.3, .46]]) * pisca(t, [12.62]), ox: lerp(.6, .1, cai), oy: lerp(0, .75, cai), triste: lerp(.5, .9, cai), sob: lerp(.6, .05, cai), bc: lerp(.1, -.35, cai), lado: 1, sw: cai * (1 - cai) * 2 } };
  quadro(g, { z: 1 + u * .03, x: onda(t * .6, 1) * 6, y: onda(t * .6, 2) * 6 }, g => iluminado(g, c => enq(c, 500, 850, 4.3, c => corpo(c, 'caio', Object.assign({ semPernas: true }, P))), { sombra: [[1000, 0, 60, 0, '#ffdca0', .16 * (1 - cai * .6), '#04161c', .58]], rim: [[-15, 12, '#ffcf85', .95 - cai * .35, 3], [12, 8, '#5fb2b4', .5, 4]] })); poeira(g, t, { n: 20, a: .5, r: 5, k: 40, foco: 4 });
});
