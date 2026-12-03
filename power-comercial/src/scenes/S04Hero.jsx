import { track, EXPO, LINEAR } from '../lib/anim';

// 15–19 s · Hero: cartão flutua no centro, anéis giram, varredura de luz, câmera aproxima.
export function shot(f, s) {
  s.card.rot = track(f, [[0, [-0.02, -0.3, -0.16]], [120, [-0.06, 0.38, -0.21]]]);
  s.card.pos = [0, 0.35 + Math.sin(f * 0.045) * 0.12, 0];
  s.cam = {
    pos: track(f, [[0, [0.6, 0.0, 29]], [120, [0, 0.5, 22.5]]]),
    target: [0, 0.2, 0],
    fov: 30,
  };
  s.L.key = 1;
  s.L.rim = 0.8;
  s.L.rimPos = [7, 3, -6];
  s.L.sweep = track(f, [[34, 0], [50, 55], [96, 55], [112, 0]], LINEAR);
  s.L.sweepPos = [track(f, [[34, -16], [112, 16]]), 1, 9];
  s.L.sweepW = 2.2;
  s.env = 1;
  s.rings = track(f, [[0, 0], [45, 1]], EXPO);
  s.ribbons = 0.85;
  s.floor = 1;
  s.particles = 0.55;
  return s;
}
