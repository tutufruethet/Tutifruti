// Converte "POWER" (Unbounded 500) em path SVG vetorial, normalizado em unidades do cartão.
const opentype = require('opentype.js');
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../node_modules/@fontsource/unbounded/files/unbounded-latin-500-normal.woff');
const buf = fs.readFileSync(file);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const size = 100;
const p = font.getPath('POWER', 0, 0, size, { letterSpacing: 0.04 });
const bb = p.getBoundingBox();
const out = `// Gerado por scripts/build-wordmark.cjs (Unbounded 500). Não editar à mão.
export const WORDMARK = {
  d: ${JSON.stringify(p.toPathData(3))},
  x1: ${bb.x1.toFixed(3)}, y1: ${bb.y1.toFixed(3)}, x2: ${bb.x2.toFixed(3)}, y2: ${bb.y2.toFixed(3)},
};
`;
fs.writeFileSync(path.join(__dirname, '../src/brand/wordmark.js'), out);
console.log('ok', bb);
