import TL from './timeline.json';
import { defaults } from './scenes/base';
import * as S1 from './scenes/S01Darkness';
import * as S2 from './scenes/S02Reveal';
import * as S3 from './scenes/S03Details';
import * as S4 from './scenes/S04Hero';
import * as S5 from './scenes/S05Brand';
import * as S6 from './scenes/S06Final';

const SC = TL.scenes;
const ORDER = [
  ['darkness', S1.shot],
  ['reveal', S2.shot],
  ['chip', S3.chipShot],
  ['identity', S3.identityShot],
  ['material', S3.materialShot],
  ['hero', S4.shot],
  ['brand', S5.shot],
  ['final', S6.shot],
];

// Estado completo da cena 3D para um frame global.
export function direct(frame, fps) {
  for (const [name, fn] of ORDER) {
    const [a, b] = SC[name];
    if (frame >= a && frame < b) return { scene: name, ...fn(frame - a, defaults(), fps) };
  }
  const [name, fn] = ORDER[ORDER.length - 1];
  return { scene: name, ...fn(SC[name][1] - SC[name][0], defaults(), fps) };
}

// Cortes em fade pelo preto (meio-tempo de cada lado do corte).
const DIPS = [
  [SC.chip[0], 12, 10],
  [SC.identity[0], 7, 8],
  [SC.material[0], 7, 8],
  [SC.hero[0], 10, 14],
];
export function blackness(frame) {
  let v = 0;
  for (const [at, before, after] of DIPS) {
    if (frame >= at - before && frame < at) v = Math.max(v, (frame - (at - before)) / before);
    if (frame >= at && frame < at + after) v = Math.max(v, 1 - (frame - at) / after);
  }
  const end = SC.final[1];
  if (frame > end - 26) v = Math.max(v, (frame - (end - 26)) / 24);
  return Math.min(1, v);
}
