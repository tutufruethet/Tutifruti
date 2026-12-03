import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CARD, LAYOUT } from '../theme';
import { WORDMARK } from '../brand/wordmark';
import { EMBLEM } from '../brand/emblem';

export function roundedRect(w, h, r, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

// Corpo: extrusão com bevel. Grupo 0 = tampas (preto), grupo 1 = laterais (prata).
export function cardBody() {
  const { W, H, T, R, BEVEL: b } = CARD;
  const shape = roundedRect(W - 2 * b, H - 2 * b, R - b);
  const depth = T - 2 * b;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 48,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

const FACE = () => {
  const b = CARD.BEVEL;
  return { w: CARD.W - 2 * b, h: CARD.H - 2 * b, r: CARD.R - b };
};

// Linhas de faceta (geometria própria, inspirada nos cortes angulares da referência).
export const FACET = {
  leftX: -2.3,
  diagL: [-2.3, -3.55],
  diagR: null, // calculado: borda direita
  diagRY: -1.55,
  chamferTop: -1.25,
  chamferLeftY: 3.05,
  kinkTop: 0.95,
  kinkBottom: 0.45,
};

// Região brilhante inferior-direita (abaixo da diagonal).
export function glossWedge() {
  const { w, h, r } = FACE();
  const hw = w / 2, hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(FACET.leftX, FACET.diagL[1]);
  s.lineTo(hw, FACET.diagRY);
  s.lineTo(hw, -hh + r);
  s.absarc(hw - r, -hh + r, r, 0, -Math.PI / 2, true);
  s.lineTo(FACET.leftX, -hh);
  s.lineTo(FACET.leftX, FACET.diagL[1]);
  return new THREE.ShapeGeometry(s, 32);
}

// Chanfro superior-esquerdo.
export function glossChamfer() {
  const { w, h, r } = FACE();
  const hw = w / 2, hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(FACET.chamferTop, hh);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, FACET.chamferLeftY);
  s.lineTo(FACET.chamferTop, hh);
  return new THREE.ShapeGeometry(s, 32);
}

function quad(a, b, width) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * width / 2, ny = (dx / len) * width / 2;
  const g = new THREE.BufferGeometry();
  const p = [a[0] + nx, a[1] + ny, 0, a[0] - nx, a[1] - ny, 0, b[0] + nx, b[1] + ny, 0, b[0] - nx, b[1] - ny, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 0, 1, 1], 2));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  return g;
}

export function hairlines(width = 0.011) {
  const { w, h } = FACE();
  const hw = w / 2, hh = h / 2;
  const segs = [
    [[FACET.diagL[0], FACET.diagL[1]], [hw, FACET.diagRY]],
    [[FACET.chamferTop, hh], [-hw, FACET.chamferLeftY]],
    [[-hw, FACET.kinkTop], [FACET.leftX, FACET.kinkBottom]],
    [[FACET.leftX, FACET.kinkBottom], [FACET.leftX, -hh]],
  ];
  return mergeGeometries(segs.map(([a, b]) => quad(a, b, width)));
}

// ---------- Chip ----------
export function chipParts() {
  const { w, h } = LAYOUT.chip;
  const m = 0.045; // margem externa
  const g = 0.013; // largura do sulco
  const colW = (w - 2 * m - 2 * g) / 3;
  const pads = [];
  const xs = [-w / 2 + m + colW / 2, 0, w / 2 - m - colW / 2];
  // colunas laterais: 3 pads
  for (const xi of [0, 2]) {
    const ph = (h - 2 * m - 2 * g) / 3;
    for (let k = 0; k < 3; k++) {
      const y = -h / 2 + m + ph / 2 + k * (ph + g);
      pads.push(roundedRect(colW, ph, 0.018, xs[xi], y));
    }
  }
  // coluna central: pad alto no meio + dois curtos
  const shortH = 0.2;
  const midH = h - 2 * m - 2 * g - 2 * shortH;
  pads.push(roundedRect(colW, shortH, 0.018, 0, h / 2 - m - shortH / 2));
  pads.push(roundedRect(colW, midH, 0.05, 0, 0));
  pads.push(roundedRect(colW, shortH, 0.018, 0, -h / 2 + m + shortH / 2));

  const base = new THREE.ExtrudeGeometry(roundedRect(w, h, 0.1), {
    depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 3, curveSegments: 24,
  });
  const padGeo = new THREE.ExtrudeGeometry(pads, {
    depth: 0.004, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.003, bevelSegments: 3, curveSegments: 16,
  });
  const recess = new THREE.ShapeGeometry(roundedRect(w + 0.028, h + 0.028, 0.11), 24);
  return { base, pads: padGeo, recess };
}

// ---------- Contactless ----------
export function contactless() {
  const shapes = [];
  const th = 0.034;
  const ang = 0.62;
  [0.11, 0.19, 0.27, 0.35].forEach((r) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, r + th / 2, -ang, ang, false);
    s.absarc(0, 0, r - th / 2, ang, -ang, true);
    s.closePath();
    shapes.push(s);
  });
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.003, bevelEnabled: false, curveSegments: 48 });
  geo.translate(-0.2, 0, 0);
  return geo;
}

// ---------- Lockup: emblema + wordmark vetorial ----------
function flipShapes(shapes, s, ox, oy, div = 24) {
  const conv = (pts) => pts.map((p) => new THREE.Vector2(p.x * s + ox, -p.y * s + oy));
  return shapes.map((sh) => {
    const ns = new THREE.Shape(conv(sh.getPoints(div)));
    ns.holes = sh.holes.map((hole) => new THREE.Path(conv(hole.getPoints(div))));
    return ns;
  });
}

export function lockupGeometry() {
  const L = LAYOUT.lockup;
  const capH = WORDMARK.y2 - WORDMARK.y1;
  const s = L.cap / capH;
  const wordW = (WORDMARK.x2 - WORDMARK.x1) * s;
  const es = L.emblem / 100;
  const embW = (EMBLEM.x2 - EMBLEM.x1) * es;
  const total = embW + L.gap + wordW;
  const x0 = L.cx - total / 2;

  // Emblema
  const toShape = (pts) =>
    new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x0 + (x - EMBLEM.x1) * es, L.cy + (50 - y) * es)));
  const ex = { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 };
  const embUpper = new THREE.ExtrudeGeometry(toShape(EMBLEM.upper), ex);
  const embLower = new THREE.ExtrudeGeometry(toShape(EMBLEM.lower), ex);

  // Wordmark
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${WORDMARK.d}"/></svg>`);
  let shapes = [];
  data.paths.forEach((p) => { shapes = shapes.concat(SVGLoader.createShapes(p)); });
  const ox = x0 + embW + L.gap - WORDMARK.x1 * s;
  const oy = L.cy - (WORDMARK.y1 + capH / 2) * -s; // centraliza a altura das maiúsculas em cy
  const flipped = flipShapes(shapes, s, ox, L.cy - (-(WORDMARK.y1 + WORDMARK.y2) / 2) * s);
  void oy;
  const word = new THREE.ExtrudeGeometry(flipped, {
    depth: 0.005, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 24,
  });
  return { embUpper, embLower, word };
}
