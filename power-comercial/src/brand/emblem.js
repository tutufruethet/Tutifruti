// Emblema POWER: raio geométrico em duas facetas (caixa 100×100, y para baixo).
// Faceta superior clara, faceta inferior escura: lê como metal lapidado.
export const EMBLEM = {
  upper: [[72, 0], [14, 60], [50, 51]],
  lower: [[28, 100], [86, 40], [50, 49]],
  x1: 14, x2: 86, y1: 0, y2: 100,
};

export const emblemSvgPath = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L') + ' Z';
