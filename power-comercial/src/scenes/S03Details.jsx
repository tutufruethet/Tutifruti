import { track, LINEAR } from '../lib/anim';
import { localCam, CHIP, FACE_Z } from './base';
import { LAYOUT } from '../theme';

// 7,5–15 s · Detalhes em três momentos contemplativos (75 frames cada).
const pose = (f, drift) => ({ pos: [0, 0, 0], rot: [drift[0] * f, drift[1] * f, 0] });

// Momento A · Chip: close oblíquo, reflexos atravessam os contatos.
export function chipShot(f, s) {
  s.card = pose(f, [0.0006, -0.0012]);
  const c = CHIP;
  const p = track(f, [[0, [c[0] - 1.35, c[1] - 1.75, 2.15]], [75, [c[0] - 0.55, c[1] - 1.45, 1.75]]], LINEAR);
  s.cam = localCam(s.card, p, [c[0] + 0.05, c[1] + 0.05, FACE_Z], track(f, [[0, 26], [75, 24]], LINEAR), -0.08);
  s.L.key = 0.4;
  s.L.rim = 0.45;
  s.L.rimPos = [4, 6, 1.4];
  s.L.sweep = track(f, [[0, 0], [12, 15], [62, 15], [75, 0]], LINEAR);
  s.L.sweepPos = [track(f, [[0, -4.5], [75, 5.5]], LINEAR), c[1] + 1, 3.2];
  s.L.sweepTarget = [c[0], c[1], 0];
  s.L.sweepW = 0.9;
  s.env = 0.85;
  return s;
}

// Momento B · Identidade: luz rasante lateral sobre emblema e POWER.
export function identityShot(f, s) {
  s.card = pose(f, [0, 0.0008]);
  const L = LAYOUT.lockup;
  const p = track(f, [[0, [L.cx - 2.3, L.cy - 1.45, 2.4]], [75, [L.cx + 0.2, L.cy - 1.5, 2.55]]], LINEAR);
  const t = track(f, [[0, [L.cx - 1.05, L.cy, FACE_Z]], [75, [L.cx + 0.45, L.cy, FACE_Z]]], LINEAR);
  s.cam = localCam(s.card, p, t, 28, 0.04);
  s.L.key = 0.35;
  s.L.rim = track(f, [[0, 0.6], [40, 2.2]], LINEAR);
  s.L.rimPos = [-7, 0.4, 0.9];
  s.L.sweep = track(f, [[10, 0], [24, 26], [60, 26], [75, 0]], LINEAR);
  s.L.sweepPos = [track(f, [[10, -5], [75, 6]], LINEAR), L.cy + 0.5, 3];
  s.L.sweepTarget = [L.cx, L.cy, 0];
  s.L.sweepW = 0.7;
  s.env = 0.7;
  return s;
}

// Momento C · Material: câmera rente à superfície, revelando grão, faceta e borda.
export function materialShot(f, s) {
  s.card = pose(f, [-0.0008, 0.0006]);
  const p = track(f, [[0, [2.4, -0.9, 1.0]], [75, [1.5, -2.5, 0.9]]], LINEAR);
  const t = track(f, [[0, [0.2, -1.6, 0]], [75, [-1.2, -3.3, 0]]], LINEAR);
  s.cam = localCam(s.card, p, t, 32, 0.12);
  s.L.key = 0.45;
  s.L.rim = 0.6;
  s.L.rimPos = [-2, 6, 2.2];
  s.L.sweep = track(f, [[0, 0], [14, 15], [60, 15], [75, 0]], LINEAR);
  s.L.sweepPos = [track(f, [[0, 4], [75, -4]], LINEAR), 2, 2.6];
  s.L.sweepTarget = [0, -0.5, 0];
  s.L.sweepW = 1.0;
  s.env = 0.42;
  return s;
}
