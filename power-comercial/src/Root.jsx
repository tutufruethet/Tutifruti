import React from 'react';
import { Composition } from 'remotion';
import TL from './timeline.json';
import { Commercial } from './Commercial';

export const RemotionRoot = () => (
  <Composition
    id="Power"
    component={Commercial}
    durationInFrames={TL.total}
    fps={TL.fps}
    width={1920}
    height={1080}
    defaultProps={{ audio: true }}
  />
);
