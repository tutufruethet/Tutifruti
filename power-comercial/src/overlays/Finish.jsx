import React from 'react';
import { AbsoluteFill } from 'remotion';

// Vinheta + grão de filme (animado pela seed do frame).
export const Finish = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill
      style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.62) 100%)' }}
    />
    <svg width="1920" height="1080" style={{ position: 'absolute', inset: 0, opacity: 0.075, mixBlendMode: 'screen' }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 97} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1920" height="1080" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);
