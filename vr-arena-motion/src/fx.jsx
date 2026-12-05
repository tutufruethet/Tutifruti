import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, EXPO, ease} from './theme';

// Texto revelado por linha, com máscara.
export const Rise = ({at = 0, dur = 14, children, style}) => {
  const f = useCurrentFrame();
  const y = ease(f, [at, at + dur], [112, 0]);
  return (
    <div style={{overflow: 'hidden', paddingTop: '0.32em', marginTop: '-0.32em', paddingBottom: '0.08em', ...style}}>
      <div style={{transform: `translateY(${y}%)`}}>{children}</div>
    </div>
  );
};

// Palavra que bate na tela: entra grande e assenta com mola.
export const Slam = ({at = 0, from = 2.4, children, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return null;
  const s = spring({frame: f - at, fps, config: {damping: 13, stiffness: 240, mass: 0.6}});
  const scale = interpolate(s, [0, 1], [from, 1]);
  const opacity = interpolate(f - at, [0, 3], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{transformOrigin: 'left bottom', transform: `scale(${scale})`, opacity, ...style}}>
      {children}
    </div>
  );
};

// Clarão no corte ou no impacto.
export const Flash = ({at = 0, dur = 7, color = C.goldHi, peak = 0.85}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + dur], [0, peak, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen'}} />;
};

export const Grain = ({opacity = 0.16}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 9} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette = ({strength = 0.8}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 50%, transparent 40%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

// Foto em tela cheia com zoom lento.
export const PhotoBg = ({src, pos = '50% 50%', zoom = [1.18, 1.04], dur = 60, blur = 0, dim = 0.45, extra}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], zoom, {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: pos,
          transform: `scale(${s})`,
          filter: blur ? `blur(${blur}px) saturate(1.1)` : 'saturate(1.08) contrast(1.05)',
        }}
      />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(10,9,7,${dim}) 0%, rgba(10,9,7,${dim * 0.5}) 45%, rgba(10,9,7,${Math.min(dim + 0.35, 0.95)}) 100%)`}} />
      {extra}
    </AbsoluteFill>
  );
};

// Foto nítida em moldura dourada, entrando de lado (para fotos horizontais e de baixa resolução).
export const PhotoCard = ({src, x = 60, y = 520, w = 960, h = 630, at = 0, fromX = 900, rot = [7, -2], pos = '50% 50%'}) => {
  const f = useCurrentFrame();
  const p = ease(f, [at, at + 16], [0, 1]);
  const drift = interpolate(f, [at, at + 90], [1.08, 1.0], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translateX(${(1 - p) * fromX}px) rotate(${interpolate(p, [0, 1], rot)}deg)`,
        border: `3px solid ${C.gold}`,
        overflow: 'hidden',
        background: C.panel,
        boxShadow: '0 40px 120px rgba(0,0,0,.6)',
      }}
    >
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${drift})`}} />
    </div>
  );
};

// Rótulo pequeno em caixa alta (metadado de canto).
export const Label = ({children, style}) => (
  <div style={{fontFamily: 'inherit', fontSize: 30, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.cream, opacity: 0.8, ...style}}>
    {children}
  </div>
);

// Explosão de confete dourado.
export const Confetti = ({at = 0, x = 540, y = 900, n = 90, seed = 'c'}) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0) return null;
  const colors = [C.gold, C.goldHi, C.cream, C.goldLo];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = 18 + random(`${seed}v${i}`) * 34;
        const px = x + Math.cos(a) * v * k * 0.9;
        const py = y + Math.sin(a) * v * k * 0.9 + 1.6 * k * k;
        const r = k * (8 + random(`${seed}r${i}`) * 20);
        const o = interpolate(k, [0, 30, 45], [1, 1, 0], {extrapolateRight: 'clamp'});
        const big = random(`${seed}s${i}`) > 0.7;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: big ? 22 : 14,
              height: big ? 10 : 24,
              background: colors[i % colors.length],
              opacity: o,
              transform: `rotate(${r}deg) rotateX(${r * 1.7}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export {EXPO};
