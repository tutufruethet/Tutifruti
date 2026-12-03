import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, Html5Audio, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont } from '@remotion/fonts';
import TL from './timeline.json';
import { direct, blackness } from './director';
import { Card } from './three/Card';
import { Environment, Lights, Floor, Ribbons, Rings, Particles, CameraRig } from './three/Studio';
import * as S1 from './scenes/S01Darkness';
import * as S5 from './scenes/S05Brand';
import * as S6 from './scenes/S06Final';
import { Finish } from './overlays/Finish';
import { FONTS, COLORS } from './theme';

loadFont({ family: FONTS.display, url: staticFile('fonts/unbounded-latin-500-normal.woff2'), weight: '500' });
loadFont({ family: FONTS.text, url: staticFile('fonts/instrument-sans-latin-400-normal.woff2'), weight: '400' });

const SC = TL.scenes;
const span = (k) => ({ from: SC[k][0], durationInFrames: SC[k][1] - SC[k][0] });

const World = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = direct(frame, fps);
  return (
    <>
      <Environment intensity={s.env} exposure={s.exposure} />
      <CameraRig cam={s.cam} />
      <Lights L={s.L} />
      <Card pose={s.card} />
      <Floor visible={s.floor} />
      <Ribbons f={frame} amount={s.ribbons} />
      <Rings f={frame} amount={s.rings} />
      <Particles f={frame} amount={s.particles} />
    </>
  );
};

export const Commercial = ({ audio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const brandOut = Math.min(1, Math.max(0, (frame - SC.final[0]) / 14));
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 30, near: 0.05, far: 200, position: [0, 0, 22] }}
      >
        <World />
      </ThreeCanvas>

      <Sequence {...span('darkness')} layout="none"><S1.Overlay /></Sequence>
      <Sequence from={SC.brand[0]} durationInFrames={SC.brand[1] - SC.brand[0] + 16} layout="none">
        <S5.Overlay out={brandOut} />
      </Sequence>
      <Sequence {...span('final')} layout="none"><S6.Overlay /></Sequence>

      <Finish frame={frame} />
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: blackness(frame) }} />
      {audio ? <Html5Audio src={staticFile('audio/power.wav')} /> : null}
    </AbsoluteFill>
  );
};
