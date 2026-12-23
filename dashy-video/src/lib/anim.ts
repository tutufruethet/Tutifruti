import { Easing, interpolateColors } from "remotion";
import type { Visual } from "../tema";

/** chegada: a assinatura do filme */
export const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
/** câmera e coisas que saem de um lugar e param em outro */
export const CAM = Easing.bezier(0.76, 0, 0.24, 1);
/** saída */
export const SAI = Easing.bezier(0.6, 0, 0.9, 0.4);
export const LIN = (x: number) => x;

export const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** progresso 0→1 que começa em `ini` e dura `dur` segundos */
export const prog = (t: number, ini: number, dur: number, curva: (x: number) => number = EXPO) =>
  curva(lim((t - ini) / dur));

/** mola em forma fechada: qualquer frame sai certo sozinho. Padrão = mola dos cards da Dashy */
export const mola = (t: number, ini: number, k = 280, c = 30, m = 0.8) => {
  const x = t - ini;
  if (x <= 0) return 0;
  const w = Math.sqrt(k / m);
  const z = c / (2 * Math.sqrt(k * m));
  if (z >= 0.999) return 1 - Math.exp(-w * x) * (1 + w * x);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};

/** sorteio com semente: o mesmo número sempre, em qualquer frame */
export const sorte = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const digita = (texto: string, t: number, ini: number, dur: number) =>
  texto.slice(0, Math.round(texto.length * lim((t - ini) / dur)));

export const cor = (a: string, b: string, p: number) => interpolateColors(p, [0, 1], [a, b]);

export const misturaVisual = (a: Visual, b: Visual, p: number): Visual => {
  if (p <= 0) return a;
  if (p >= 1) return b;
  return {
    vidro: cor(a.vidro, b.vidro, p), vidroClaro: cor(a.vidroClaro, b.vidroClaro, p),
    borda: cor(a.borda, b.borda, p), bordaForte: cor(a.bordaForte, b.bordaForte, p),
    desfoque: mix(a.desfoque, b.desfoque, p), raio: mix(a.raio, b.raio, p),
    brilho: cor(a.brilho, b.brilho, p), sombra: cor(a.sombra, b.sombra, p),
    tinta: cor(a.tinta, b.tinta, p), apagado: cor(a.apagado, b.apagado, p), fraco: cor(a.fraco, b.fraco, p),
    acento: cor(a.acento, b.acento, p), acentoSuave: cor(a.acentoSuave, b.acentoSuave, p),
  };
};
