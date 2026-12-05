import {Easing, continueRender, delayRender, interpolate, random, staticFile} from 'remotion';

// Fontes servidas do próprio projeto (o navegador do render não alcança o Google Fonts aqui).
export const anton = 'Anton';
export const serif = 'Instrument Serif';

const loadLocalFont = (family, file, style) => {
  const handle = delayRender(`Carregando fonte ${family}`);
  const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {style, weight: '400'});
  face
    .load()
    .then(() => {
      document.fonts.add(face);
      continueRender(handle);
    })
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};

loadLocalFont(anton, 'anton.woff2', 'normal');
loadLocalFont(serif, 'instrument-serif-italic.woff2', 'italic');

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 390;

// A narração começa depois da abertura dos refletores.
export const VO = 36;
// Converte o tempo de uma palavra na narração (segundos, medido com Whisper) em frame do vídeo.
export const t = (s) => VO + Math.round(s * FPS);

// Marca: preto + dourado (logo e flyers da VR Arena), creme para texto.
export const C = {
  ink: '#0a0907',
  panel: '#14110c',
  gold: '#e9b949',
  goldHi: '#ffe7a3',
  goldLo: '#a8741f',
  cream: '#f4ecdc',
  gray: '#8b8273',
};

export const GOLD = 'linear-gradient(180deg, #fff1bf 0%, #f3c95e 42%, #c48a2a 78%, #8f5d16 100%)';

export const goldText = {
  background: GOLD,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  filter: 'drop-shadow(0 10px 40px rgba(233,185,73,.35))',
};

// Um easing com assinatura: expo-out.
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);

export const ease = (frame, input, output, easing = EXPO) =>
  interpolate(frame, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

// Tremida que decai depois de um impacto.
export const shake = (frame, at, amp = 26, dur = 12) => {
  const k = frame - at;
  if (k < 0 || k > dur) return {x: 0, y: 0};
  const decay = 1 - k / dur;
  return {
    x: (random(`sx${frame}`) - 0.5) * 2 * amp * decay,
    y: (random(`sy${frame}`) - 0.5) * 2 * amp * decay,
  };
};
