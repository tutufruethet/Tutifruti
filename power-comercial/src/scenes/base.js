import { cardToWorld } from '../lib/anim';
import { LAYOUT, CARD } from '../theme';

export const REF_POSE = { pos: [0, 0.3, 0], rot: [-0.05, 0.3, -0.2] };

export const defaults = () => ({
  cam: { pos: [0, 0.4, 22], target: [0, 0.3, 0], fov: 30, roll: 0 },
  card: { pos: [0, 0.3, 0], rot: [0, 0, 0] },
  L: {
    key: 1, rim: 0.6, rimPos: [7, 2, -6],
    sweep: 0, sweepPos: [0, 0, 7], sweepW: 1.4, sweepTarget: [0, 0, 0],
  },
  env: 1, exposure: 1, ribbons: 0, rings: 0, floor: 0, particles: 0,
});

// Câmera definida em coordenadas do cartão (para closes que "grudam" no objeto).
export function localCam(pose, pos, target, fov, roll = 0) {
  return { pos: cardToWorld(pose, pos), target: cardToWorld(pose, target), fov, roll };
}

export const FACE_Z = CARD.T / 2;
export const CHIP = [LAYOUT.chip.x, LAYOUT.chip.y, FACE_Z];
