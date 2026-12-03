import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { track, EXPO, LINEAR, clamp01 } from '../lib/anim';

// 0–3,5 s · Escuridão: reflexo metálico surge, linhas de prata, luz recorta a silhueta.
export function shot(f, s) {
  s.card.rot = track(f, [[0, [0.12, -1.32, 0.28]], [105, [0.05, -1.0, 0.12]]], LINEAR);
  s.card.pos = [0, 0.3, 0];
  const th = track(f, [[0, 0.06], [105, 0]], LINEAR);
  const r = track(f, [[0, 21.5], [105, 20.2]], LINEAR);
  s.cam = { pos: [Math.sin(th) * r, 0.5, Math.cos(th) * r], target: [0, 0.3, 0], fov: 30 };
  s.L.key = track(f, [[0, 0], [70, 0], [105, 0.08]]);
  s.L.rim = track(f, [[0, 0], [28, 0], [95, 1.4]]);
  s.L.rimPos = [6, 3, -5];
  s.L.sweep = track(f, [[40, 0], [62, 46], [92, 46], [105, 0]]);
  s.L.sweepPos = [track(f, [[40, -12], [105, 12]], LINEAR), 1, 7];
  s.L.sweepW = 1.2;
  s.env = track(f, [[0, 0], [20, 0], [100, 0.3]]);
  s.particles = track(f, [[30, 0], [105, 0.35]]);
  s.ribbons = track(f, [[40, 0], [105, 0.18]]);
  return s;
}

const LINES = [
  { x1: -200, y1: 760, x2: 2100, y2: 300, d: 10 },
  { x1: -200, y1: 840, x2: 2100, y2: 380, d: 18 },
  { x1: 640, y1: 1180, x2: 1180, y2: -100, d: 26 },
  { x1: -200, y1: 300, x2: 2100, y2: 620, d: 34 },
  { x1: 1460, y1: 1180, x2: 1560, y2: -100, d: 42 },
];

export const Overlay = () => {
  const f = useCurrentFrame();
  const fadeOut = 1 - clamp01((f - 70) / 35);
  const sheen = clamp01(f / 60) * 0.5 * fadeOut;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 45% at ${30 + f * 0.25}% 38%, rgba(205,210,220,${0.07 * sheen}), transparent 70%)`,
        }}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="ln" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#c9ccd1" stopOpacity="0" />
            <stop offset="0.5" stopColor="#e9ebee" stopOpacity="0.9" />
            <stop offset="1" stopColor="#c9ccd1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {LINES.map((l, i) => {
          const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
          const p = EXPO(clamp01((f - l.d) / 50));
          const drift = f * 0.35 * (i % 2 ? -1 : 1);
          return (
            <line
              key={i}
              x1={l.x1 + drift} y1={l.y1} x2={l.x2 + drift} y2={l.y2}
              stroke="url(#ln)" strokeWidth={i === 2 || i === 4 ? 0.8 : 1.1}
              strokeDasharray={len} strokeDashoffset={len * (1 - p)}
              opacity={0.55 * fadeOut}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
