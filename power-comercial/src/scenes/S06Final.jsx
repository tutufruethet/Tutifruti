import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { track, EXPO, clamp01 } from '../lib/anim';
import { REF_POSE } from './base';
import { Emblem, Wordmark } from '../overlays/Lockup';
import { COLORS, FONTS } from '../theme';

// 22,5–25 s · Quadro final: composição de produto, assinatura, fade para o preto.
export function shot(f, s) {
  const from = { pos: [4.2, 0.35, -1.2], rot: [-0.04, -0.56, -0.13] };
  s.card.pos = track(f, [[0, from.pos], [44, [0, 1.05, 0]]], EXPO);
  s.card.pos[1] += Math.sin((f + 225) * 0.045) * 0.08;
  s.card.rot = track(f, [[0, from.rot], [50, REF_POSE.rot], [75, [REF_POSE.rot[0], REF_POSE.rot[1] + 0.05, REF_POSE.rot[2]]]], EXPO);
  s.cam = { pos: track(f, [[0, [0, 0.29, 21.87]], [60, [0, 0.4, 25.5]]], EXPO), target: [0, 0.35, 0], fov: 30 };
  s.L.key = 1;
  s.L.rim = 0.9;
  s.L.rimPos = [7, 3, -6];
  s.L.sweep = track(f, [[14, 0], [28, 40], [50, 40], [64, 0]]);
  s.L.sweepPos = [track(f, [[14, -12], [64, 12]]), 1, 9];
  s.L.sweepW = 1.8;
  s.env = 1;
  s.ribbons = 0.55;
  s.floor = 1;
  s.particles = 0.4;
  return s;
}

export const Overlay = () => {
  const f = useCurrentFrame();
  const p = EXPO(clamp01((f - 26) / 30));
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 70 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
        <Emblem height={34} id="end" />
        <Wordmark height={21} />
      </div>
      <div
        style={{
          marginTop: 16, fontFamily: FONTS.text, fontSize: 15, letterSpacing: '0.32em', textTransform: 'uppercase',
          color: COLORS.mute, opacity: p * 0.8,
        }}
      >
        More than a card
      </div>
    </AbsoluteFill>
  );
};
