import { Easing } from 'remotion';
import * as THREE from 'three';

// Assinatura de entrada (regra do estudo): expo-out.
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
// Movimento contínuo de câmera: in-out suave, sem tranco no começo.
export const GLIDE = Easing.bezier(0.42, 0, 0.18, 1);
export const LINEAR = (t) => t;

export const clamp01 = (t) => Math.min(1, Math.max(0, t));
export const mix = (a, b, t) =>
  Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;

// keys: [[frame, valor, easing?], ...]. O easing vale para o trecho que começa naquela chave.
export function track(f, keys, easing = GLIDE) {
  if (f <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (f >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0, e] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (f >= f0 && f <= f1) return mix(v0, v1, (e || easing)((f - f0) / (f1 - f0)));
  }
  return last[1];
}

// Janela 0→1→0 com bordas suaves (fade in/out).
export function windowed(f, a, b, edge = 12) {
  return clamp01((f - a) / edge) * clamp01((b - f) / edge);
}

// Converte um ponto no espaço local do cartão para o mundo, dado o pose do cartão.
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
export function cardToWorld(pose, p) {
  _e.set(pose.rot[0], pose.rot[1], pose.rot[2], 'XYZ');
  _q.setFromEuler(_e);
  _m.compose(new THREE.Vector3(...pose.pos), _q, new THREE.Vector3(1, 1, 1));
  _v.set(p[0], p[1], p[2]).applyMatrix4(_m);
  return [_v.x, _v.y, _v.z];
}

// Ruído determinístico (sem Math.random: cada frame precisa ser repetível).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
