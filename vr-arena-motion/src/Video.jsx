import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, VO, anton, t} from './theme';
import {Grain, Vignette} from './fx';
import {S0Refletores, S1Jogo, S2Galera, S3Restaurante, S4Festa, S5Placar, S6Final} from './scenes';

// Cada cena começa 2 frames antes da anterior acabar (corte seco com clarão).
const SCENES = [
  {from: 0, dur: 38, C: S0Refletores},
  {from: 36, dur: 34, C: S1Jogo, label: 'Futebol society'},
  {from: 68, dur: 30, C: S2Galera, label: 'Futebol society'},
  {from: 96, dur: 56, C: S3Restaurante, label: 'Restaurante'},
  {from: 150, dur: 49, C: S4Festa, label: 'Espaço de festas'},
  {from: 197, dur: 55, C: S5Placar, label: 'Janga · Paulista–PE'},
  {from: 250, dur: DURATION - 250, C: S6Final},
];

// Metadados nos cantos + barra de progresso.
const Hud = () => {
  const f = useCurrentFrame();
  const idx = SCENES.findLastIndex((s) => f >= s.from);
  const scene = SCENES[idx];
  const visible = interpolate(f, [34, 40, 244, 252], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{fontFamily: anton, color: C.cream, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 70, top: 80, right: 70, display: 'flex', justifyContent: 'space-between', fontSize: 30, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: visible * 0.85}}>
        <span style={{color: C.gold}}>VR Arena Janga</span>
        <span>
          ({String(Math.max(idx, 1)).padStart(2, '0')}) — {scene?.label ?? ''}
        </span>
      </div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(f / DURATION) * 100}%`, background: C.gold}} />
    </AbsoluteFill>
  );
};

const Sfx = ({src, at, volume = 1}) => (
  <Sequence from={at} durationInFrames={30} layout="none">
    <Audio src={staticFile(`audio/${src}.wav`)} volume={volume} />
  </Sequence>
);

export const Video = () => {
  // Música alta na abertura e no final, baixa enquanto o locutor fala.
  const musicVolume = (f) =>
    interpolate(f, [0, 30, VO, 248, 258, DURATION - 12, DURATION], [0.9, 0.9, 0.3, 0.3, 0.9, 0.9, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <AbsoluteFill style={{background: C.ink, fontFamily: anton}}>
      {SCENES.map(({from, dur, C: Scene}, i) => (
        <Sequence key={i} from={from} durationInFrames={dur}>
          <Scene />
        </Sequence>
      ))}
      <Vignette strength={0.7} />
      <Grain opacity={0.14} />
      <Hud />

      <Audio src={staticFile('audio/musica-norm.wav')} volume={musicVolume} />
      <Sequence from={VO} layout="none">
        <Audio src={staticFile('audio/voz-norm.wav')} volume={1} />
      </Sequence>

      {[4, 10, 16, 22].map((at) => (
        <Sfx key={`c${at}`} src="clunk" at={at} volume={0.7} />
      ))}
      {[34, 66, 94, 148, 195, 247].map((at) => (
        <Sfx key={`w${at}`} src="whoosh" at={at} volume={0.45} />
      ))}
      {[68, 70, 72, 74].map((at) => (
        <Sfx key={`p${at}`} src="pop" at={at} volume={0.5} />
      ))}
      {[t(1.58), t(2.94), t(4.44), t(6.64), 250].map((at) => (
        <Sfx key={`i${at}`} src="impact" at={at} volume={0.75} />
      ))}
      {[199, 203, 207, 211, 215, 219].map((at) => (
        <Sfx key={`t${at}`} src="tick" at={at} volume={0.35} />
      ))}
    </AbsoluteFill>
  );
};
