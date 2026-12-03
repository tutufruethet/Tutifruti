import * as THREE from 'three';
import { mulberry32 } from '../lib/anim';

// Textura procedural de "jateado fino" (bead-blast) para o preto do cartão.
// R = relevo, G = rugosidade. Determinística (seed fixa).
export function grainTexture(size = 512, seed = 7) {
  const rnd = mulberry32(seed);
  const raw = new Float32Array(size * size);
  for (let i = 0; i < raw.length; i++) raw[i] = rnd();
  // suaviza 1 passada (3x3) para tirar o chiado de pixel puro
  const sm = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          acc += raw[((y + dy + size) % size) * size + ((x + dx + size) % size)] * (dx === 0 && dy === 0 ? 4 : 1);
      sm[y * size + x] = acc / 12;
    }
  }
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < sm.length; i++) {
    const v = sm[i];
    const bump = Math.round(110 + (v - 0.5) * 260);
    const rough = Math.round(205 + (v - 0.5) * 120);
    data[i * 4] = Math.max(0, Math.min(255, bump));
    data[i * 4 + 1] = Math.max(0, Math.min(255, rough));
    data[i * 4 + 2] = 0;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.repeat.set(0.62, 0.62); // ~320 texels por unidade (≈0,03 mm por grão)
  tex.needsUpdate = true;
  return tex;
}

// Sprite redondo e macio para as partículas.
export function dotTexture(size = 64) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5) / size - 0.5, dy = (y + 0.5) / size - 0.5;
      const d = Math.sqrt(dx * dx + dy * dy) * 2;
      const a = Math.max(0, 1 - d);
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(Math.pow(a, 2.2) * 255);
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}
