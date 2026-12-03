// Trilha sonora sintetizada (grátis, determinística): drone, impactos metálicos, whooshes, reverb.
// Saída: public/audio/power.wav (44.1 kHz, estéreo, 16 bit). Sincronizada com src/timeline.json.
const fs = require('fs');
const path = require('path');
const TL = require('../src/timeline.json');

const SR = 44100;
const DUR = TL.total / TL.fps;
const N = Math.ceil(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);       // seco
const SL = new Float32Array(N), SRv = new Float32Array(N);    // envio de reverb
const sec = (frame) => frame / TL.fps;
const SC = TL.scenes;

let seed = 1234567;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const noise = () => rnd() * 2 - 1;

function add(i, l, r, send = 0) {
  if (i < 0 || i >= N) return;
  L[i] += l; R[i] += r; SL[i] += l * send; SRv[i] += r * send;
}

// Filtro state-variable (bandpass/lowpass) com cutoff variável.
function svf() {
  let lp = 0, bp = 0;
  return (x, fc, q = 0.7) => {
    const f = 2 * Math.sin(Math.PI * Math.min(fc, SR / 6) / SR);
    const hp = x - lp - q * bp;
    bp += f * hp; lp += f * bp;
    return { lp, bp, hp };
  };
}

// Drone grave contínuo, com respiração lenta.
function drone() {
  const fl = svf(), fr = svf();
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 3.2) * Math.min(1, (DUR - t) / 2.2);
    const swell = 0.75 + 0.25 * Math.sin(t * 0.45) + (t > sec(SC.hero[0]) && t < sec(SC.brand[1]) ? 0.25 : 0);
    const tone = Math.sin(2 * Math.PI * 41.2 * t) * 0.5 + Math.sin(2 * Math.PI * 55 * t + 0.4) * 0.28
      + Math.sin(2 * Math.PI * 82.4 * t) * 0.1 * (0.5 + 0.5 * Math.sin(t * 0.3));
    const nl = fl(noise(), 180 + 60 * Math.sin(t * 0.2), 1.2).lp;
    const nr = fr(noise(), 180 + 60 * Math.cos(t * 0.23), 1.2).lp;
    const g = 0.16 * env * swell;
    add(i, (tone + nl * 0.9) * g, (tone + nr * 0.9) * g, 0.15);
  }
}

// Impacto sub: seno descendo de tom com decaimento.
function sub(t0, amp = 0.5, f0 = 72, f1 = 36, dec = 1.3) {
  let ph = 0;
  const n = Math.floor(SR * dec * 4);
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    const fr = f1 + (f0 - f1) * Math.exp(-t * 5);
    ph += 2 * Math.PI * fr / SR;
    const env = Math.min(1, t / 0.006) * Math.exp(-t / dec);
    const v = Math.sin(ph) * env * amp;
    add(Math.floor((t0 + t) * SR), v, v, 0.1);
  }
}

// Impacto metálico: síntese modal (parciais inarmônicos) + transiente de ruído.
function metal(t0, base = 620, amp = 0.22, dec = 2.2, pan = 0) {
  const ratios = [1, 2.756, 5.404, 8.933, 13.34, 2.03];
  const decs = [1, 0.7, 0.5, 0.32, 0.22, 0.85];
  const amps = [1, 0.55, 0.35, 0.22, 0.12, 0.3];
  const n = Math.floor(SR * dec * 4);
  const hp = svf();
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    let v = 0;
    for (let m = 0; m < ratios.length; m++) {
      v += Math.sin(2 * Math.PI * base * ratios[m] * t * (1 + 0.0008 * m)) * amps[m] * Math.exp(-t / (dec * decs[m] * 0.45));
    }
    const click = t < 0.03 ? hp(noise(), 4000, 0.5).hp * (1 - t / 0.03) * 0.5 : 0;
    const env = Math.min(1, t / 0.002);
    const s = (v * 0.35 + click) * env * amp;
    add(Math.floor((t0 + t) * SR), s * (1 - pan) , s * (1 + pan), 0.55);
  }
}

// Whoosh: ruído em bandpass com cutoff varrendo e pan atravessando.
function whoosh(t0, dur = 1.0, amp = 0.28, fA = 250, fB = 2600, panDir = 1) {
  const fl = svf(), fr = svf();
  const n = Math.floor(SR * dur);
  for (let k = 0; k < n; k++) {
    const x = k / n;
    const env = Math.pow(Math.sin(Math.PI * Math.pow(x, 0.8)), 2);
    const fc = fA + (fB - fA) * Math.sin(Math.PI * x);
    const a = noise(), b = noise();
    const vl = fl(a, fc, 0.9).bp, vr = fr(b, fc * 1.04, 0.9).bp;
    const p = (x * 2 - 1) * panDir * 0.7;
    add(Math.floor((t0 + k / SR) * SR), vl * env * amp * (1 - p), vr * env * amp * (1 + p), 0.4);
  }
}

// Riser: ruído subindo + brilho tonal discreto.
function riser(t0, dur, amp = 0.16) {
  const fl = svf(), fr = svf();
  const n = Math.floor(SR * dur);
  for (let k = 0; k < n; k++) {
    const x = k / n, t = k / SR;
    const env = Math.pow(x, 2.2) * (x > 0.96 ? (1 - x) / 0.04 : 1);
    const fc = 200 + 3800 * Math.pow(x, 1.6);
    const sh = Math.sin(2 * Math.PI * (880 + 220 * x) * t) * 0.05 * x;
    add(Math.floor((t0 + t) * SR), (fl(noise(), fc, 1.1).bp + sh) * env * amp, (fr(noise(), fc, 1.1).bp + sh) * env * amp, 0.5);
  }
}

// Reverb (Freeverb simplificado: 8 combs + 4 allpasses por canal).
function reverb(input, spread) {
  const combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map((d) => d + spread);
  const aps = [556, 441, 341, 225].map((d) => d + spread);
  const out = new Float32Array(N);
  const fb = 0.86, damp = 0.35;
  for (const d of combs) {
    const buf = new Float32Array(d); let idx = 0, store = 0;
    for (let i = 0; i < N; i++) {
      const y = buf[idx];
      store = y * (1 - damp) + store * damp;
      buf[idx] = input[i] * 0.015 + store * fb;
      idx = (idx + 1) % d;
      out[i] += y;
    }
  }
  for (const d of aps) {
    const buf = new Float32Array(d); let idx = 0;
    for (let i = 0; i < N; i++) {
      const b = buf[idx];
      const y = -out[i] + b;
      buf[idx] = out[i] + b * 0.5;
      idx = (idx + 1) % d;
      out[i] = y;
    }
  }
  return out;
}

// ---------- Partitura ----------
drone();
riser(sec(40), sec(SC.reveal[0]) - sec(40), 0.13);
sub(sec(SC.reveal[0]), 0.55);
metal(sec(SC.reveal[0]) + 0.02, 520, 0.2, 2.6, -0.1);
whoosh(sec(SC.reveal[0] + 20), 2.2, 0.12, 180, 1400, 1);       // órbita
whoosh(sec(SC.chip[0]) - 0.55, 0.9, 0.26, 300, 3200, 1);
metal(sec(SC.chip[0] + 14), 1480, 0.08, 1.2, 0.3);              // tique do chip
whoosh(sec(SC.identity[0]) - 0.45, 0.8, 0.22, 260, 2800, -1);
metal(sec(SC.identity[0] + 22), 880, 0.1, 1.8, -0.25);          // luz no logo
whoosh(sec(SC.material[0]) - 0.45, 0.8, 0.2, 220, 2200, 1);
whoosh(sec(SC.material[0] + 10), 2.0, 0.07, 1200, 6000, -1);    // brilho de superfície
riser(sec(SC.material[0] + 20), sec(SC.hero[0]) - sec(SC.material[0] + 20), 0.15);
sub(sec(SC.hero[0]), 0.7, 80, 34, 1.6);
metal(sec(SC.hero[0]) + 0.01, 410, 0.24, 3.2, 0);
whoosh(sec(SC.hero[0] + 36), 2.4, 0.16, 400, 5000, 1);          // varredura de luz
whoosh(sec(SC.brand[0]) - 0.2, 1.1, 0.22, 200, 2000, 1);        // cartão vai à direita
metal(sec(SC.brand[0] + 18), 660, 0.14, 2.4, -0.4);             // POWER.
metal(sec(SC.brand[0] + 46), 1320, 0.06, 1.6, -0.3);            // frase
whoosh(sec(SC.final[0]) - 0.1, 1.2, 0.2, 200, 1800, -1);        // volta ao centro
sub(sec(SC.final[0] + 26), 0.6, 70, 32, 2.0);
metal(sec(SC.final[0] + 26), 330, 0.26, 3.6, 0);                // assinatura final

// ---------- Mix ----------
const wl = reverb(SL, 0), wr = reverb(SRv, 23);
let peak = 0;
const mixL = new Float32Array(N), mixR = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fade = Math.min(1, (DUR - t) / 1.4);
  mixL[i] = Math.tanh((L[i] + wl[i] * 0.9) * 1.1) * fade;
  mixR[i] = Math.tanh((R[i] + wr[i] * 0.9) * 1.1) * fade;
  peak = Math.max(peak, Math.abs(mixL[i]), Math.abs(mixR[i]));
}
const gain = 0.89 / peak; // -1 dBFS
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixL[i] * gain)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixR[i] * gain)) * 32767), 46 + i * 4);
}
fs.writeFileSync(path.join(__dirname, '../public/audio/power.wav'), buf);
console.log('ok', DUR + 's', 'peak', peak.toFixed(3));
