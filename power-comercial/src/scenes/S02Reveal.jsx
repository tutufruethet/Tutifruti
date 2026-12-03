import { track, EXPO } from '../lib/anim';

// 3,5–7,5 s · Revelação: câmera orbita, cartão gira e entra na luz.
export function shot(f, s) {
  s.card.rot = track(f, [[0, [0.05, -1.0, 0.12]], [120, [-0.05, 0.46, -0.17]]]);
  s.card.pos = [0, 0.3 + Math.sin(f * 0.03) * 0.06, 0];
  const th = track(f, [[0, 0], [120, -0.32]]);
  const r = track(f, [[0, 20.2], [120, 22.5]]);
  const h = track(f, [[0, 0.5], [120, -0.6]]);
  s.cam = { pos: [Math.sin(th) * r, h, Math.cos(th) * r], target: [0, 0.3, 0], fov: track(f, [[0, 30], [120, 28.5]]) };
  s.L.key = track(f, [[0, 0.08], [70, 1]], EXPO);
  s.L.rim = track(f, [[0, 1.4], [120, 0.7]]);
  s.L.rimPos = [6, 3, -5];
  s.L.sweep = track(f, [[14, 0], [30, 40], [88, 40], [104, 0]]);
  s.L.sweepPos = [track(f, [[14, -14], [104, 14]]), 1, 8];
  s.L.sweepW = 1.6;
  s.env = track(f, [[0, 0.3], [90, 1]], EXPO);
  s.particles = 0.4;
  s.ribbons = track(f, [[0, 0.18], [100, 0.85]]);
  return s;
}
