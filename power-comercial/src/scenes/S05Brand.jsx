import React from 'react';
import { AbsoluteFill, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { track, EXPO, clamp01 } from '../lib/anim';
import { COLORS, FONTS } from '../theme';
import { Emblem } from '../overlays/Lockup';

// 19–22,5 s · Marca: cartão vai para a direita, POWER. e a frase entram à esquerda.
export function shot(f, s, fps) {
  const sp = spring({ frame: f, fps, config: { damping: 200, mass: 1.2, stiffness: 60 } });
  s.card.pos = [3.6 * sp + 0.6 * (f / 105), 0.35 + Math.sin((f + 120) * 0.045) * 0.12, -1.2 * sp];
  s.card.rot = [-0.06 + 0.02 * sp, 0.38 - 0.86 * sp - f * 0.0008, -0.21 + 0.08 * sp];
  s.cam = { pos: [0, 0.5 - f * 0.002, 22.5 - f * 0.006], target: [0, 0.2, 0], fov: 30 };
  s.L.key = 1;
  s.L.rim = 0.9;
  s.L.rimPos = [8, 3, -5];
  s.L.sweep = track(f, [[30, 0], [44, 30], [80, 30], [96, 0]]);
  s.L.sweepPos = [track(f, [[30, -4], [96, 14]]), 1, 9];
  s.L.sweepTarget = [4, 0, 0];
  s.L.sweepW = 1.6;
  s.env = 1;
  s.rings = track(f, [[0, 1], [30, 0]]);
  s.ribbons = track(f, [[0, 0.85], [60, 0.55]]);
  s.floor = 1;
  s.particles = 0.45;
  return s;
}

const Line = ({ children, at, f, style }) => {
  const p = EXPO(clamp01((f - at) / 32));
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.16em', ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: 0.25 + 0.75 * p }}>{children}</div>
    </div>
  );
};

export const Overlay = ({ out = 0 }) => {
  const f = useCurrentFrame();
  useVideoConfig();
  const emb = EXPO(clamp01((f - 10) / 30));
  return (
    <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 168, opacity: 1 - out }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <div style={{ opacity: emb, transform: `translateY(${(1 - emb) * 24}px)`, marginBottom: 34 }}>
          <Emblem height={86} id="brand" />
        </div>
        <Line at={16} f={f}>
          <div
            style={{
              fontFamily: FONTS.display, fontWeight: 500, fontSize: 168, lineHeight: 0.92,
              letterSpacing: '-0.035em', color: COLORS.paper,
              backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #e3e5e8 55%, #a9adb3 100%)',
              WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}
          >
            POWER.
          </div>
        </Line>
        <Line at={44} f={f} style={{ marginTop: 26 }}>
          <div
            style={{
              fontFamily: FONTS.text, fontWeight: 400, fontSize: 44, letterSpacing: '0.005em', color: COLORS.mute,
            }}
          >
            More than a card.
          </div>
        </Line>
        <div
          style={{
            marginTop: 44, height: 1, width: 360 * EXPO(clamp01((f - 56) / 40)),
            background: 'linear-gradient(90deg, rgba(201,204,209,0.7), rgba(201,204,209,0))',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
