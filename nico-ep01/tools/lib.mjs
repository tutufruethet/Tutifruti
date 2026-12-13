// Build helpers: timing, camera, character acting (moods, lip-sync, blinks, arms), captions.
import fs from "fs";
import path from "path";
import { placeChar, MOUTHS } from "./chars.mjs";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
export const LINES = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(ROOT, "assets/voice/lines.json"))).map((l) => [l.id, l]));
export const VIS = JSON.parse(fs.readFileSync(path.join(ROOT, "assets/voice/visemes.json")));

// floor y (px) -> pixels per metre, calibrated from the Blender anchors (horizon y, k)
export const FLOOR = {
  sala: { hy: 743, k: 0.678 },
  vest: { hy: 784, k: 0.68 },
  padaria: { hy: 834, k: 0.577 },
  rua: { hy: 1117, k: 0.659 },
};
export const HEIGHT = { nico: 1.75, nico_pm: 1.75, lia: 1.64, beto: 1.72, cida: 1.55, ze: 1.7, andre: 1.8, cli1: 1.62, cli2: 1.74, cli3: 1.68 };
export function hAt(set, key, y) {
  const f = FLOOR[set];
  return HEIGHT[key] * f.k * (y - f.hy);
}

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const r3 = (v) => Math.round(v * 1000) / 1000;

// ---------------------------------------------------------------- moods
const MOODS = {
  neutral: { b: [0, 0], by: 0, lid: 0, mouth: "closed" },
  smile: { b: [0, 0], by: -4, lid: 0, mouth: "smile" },
  happy: { b: [-6, 6], by: -8, lid: 0, mouth: "grin" },
  worried: { b: [-16, 16], by: -6, lid: 0, mouth: "o" },
  sad: { b: [-18, 18], by: 0, lid: 14, mouth: "frown" },
  angry: { b: [16, -16], by: 6, lid: 12, mouth: "frown" },
  furious: { b: [26, -26], by: 12, lid: 16, mouth: "clench" },
  smug: { b: [-4, 12], by: 0, lid: 22, mouth: "smirk" },
  laugh: { b: [-8, 8], by: -10, lid: 18, mouth: "grin" },
  shocked: { b: [-6, 6], by: -18, lid: 0, mouth: "o" },
  forced: { b: [14, -14], by: 4, lid: 6, mouth: "grin" },
  cold: { b: [6, -6], by: 4, lid: 20, mouth: "closed" },
  annoyed: { b: [10, -4], by: 2, lid: 16, mouth: "frown" },
};

/**
 * A character instance inside a shot.
 * opts: {key, x, y, h | set, pose, propL, propR, flip, z, cls}
 */
export class Actor {
  constructor(shot, name, opts) {
    this.shot = shot;
    this.id = `${shot.id}-${name}`;
    this.name = name;
    const h = opts.h || hAt(opts.set || shot.set, opts.key, opts.y);
    const { html, meta } = placeChar(this.id, opts.key, { ...opts, h });
    this.html = html;
    this.meta = meta;
    this.h = h;
    this.opts = opts;
    this.events = []; // mouth base changes [t, mouth]
    this.talk = []; // [t0, t1, visemes]
    this.mood = "neutral";
    this.lid = 0;
    this.code = [];
    this.blink = opts.blink !== false;
  }
  // t is shot-local seconds
  at(t, { mood, look, aL, aR, d = 0.18, ease = "power2.out" } = {}) {
    const T = this.shot.t0 + t, id = this.id, c = this.code;
    if (mood) {
      const m = MOODS[mood];
      c.push(`tl.to("#${id}-bL",{rotation:${m.b[0]},y:${m.by},svgOrigin:"163 112",duration:${d},ease:"${ease}"},${r3(T)});`);
      c.push(`tl.to("#${id}-bR",{rotation:${m.b[1]},y:${m.by},svgOrigin:"237 112",duration:${d},ease:"${ease}"},${r3(T)});`);
      c.push(`tl.to("#${id}-lidL,#${id}-lidR",{attr:{height:${m.lid}},duration:${d}},${r3(T)});`);
      c.push(`tl.to("#${id}-lidlL",{attr:{y1:${121 + m.lid},y2:${121 + m.lid}},opacity:${m.lid ? 1 : 0},duration:${d}},${r3(T)});`);
      c.push(`tl.to("#${id}-lidlR",{attr:{y1:${121 + m.lid},y2:${121 + m.lid}},opacity:${m.lid ? 1 : 0},duration:${d}},${r3(T)});`);
      this.events.push([T, m.mouth]);
      this.mood = mood;
      this.lidAt = this.lidAt || [];
      this.lidAt.push([T, m.lid]);
    }
    if (look) c.push(`tl.to("#${id}-puL,#${id}-puR",{x:${look[0]},y:${look[1]},duration:${Math.min(d, 0.14)},ease:"power2.out"},${r3(T)});`);
    for (const [side, a] of [["L", aL], ["R", aR]]) {
      if (!a) continue;
      const sh = this.meta["shoulder" + side], el = this.meta["elbow" + side];
      const sgn = side === "L" ? 1 : -1; // mirror so the same numbers pose both arms alike
      c.push(`tl.to("#${id}-a${side}",{rotation:${sgn * a[0]},svgOrigin:"${sh[0]} ${sh[1]}",duration:${d},ease:"${ease}"},${r3(T)});`);
      c.push(`tl.to("#${id}-f${side}",{rotation:${sgn * a[1]},svgOrigin:"${el[0]} ${el[1]}",duration:${d},ease:"${ease}"},${r3(T)});`);
    }
    return this;
  }
  // move the whole box (shot-local time); x/y deltas in px, s scale
  move(t, to, d = 0.4, ease = "power2.inOut") {
    const T = this.shot.t0 + t;
    const props = Object.entries(to).map(([k, v]) => `${k}:${typeof v === "string" ? JSON.stringify(v) : v}`).join(",");
    this.code.push(`tl.to("#${this.id}-box",{${props},duration:${d},ease:"${ease}"},${r3(T)});`);
    return this;
  }
  set(t, to) {
    const T = this.shot.t0 + t;
    const props = Object.entries(to).map(([k, v]) => `${k}:${typeof v === "string" ? JSON.stringify(v) : v}`).join(",");
    this.code.push(`tl.set("#${this.id}-box",{${props}},${r3(T)});`);
    return this;
  }
  say(t, lineId) {
    const T = this.shot.t0 + t;
    this.talk.push([T, T + LINES[lineId].dur, VIS[lineId]]);
    this.shot.film.voice(lineId, this.shot.absT0 + t);
    return this;
  }
  // head nod while talking + idle breathing + blinks + mouths
  finish(t1) {
    const id = this.id, c = this.code, T0 = this.shot.t0, T1 = T0 + t1;
    // mouth timeline: base from moods, talk visemes on top
    const base = this.events.slice().sort((a, b) => a[0] - b[0]);
    const baseAt = (t) => { let m = "closed"; for (const [bt, bm] of base) if (bt <= t + 1e-6) m = bm; return m; };
    const evs = [];
    for (const [bt, bm] of base) evs.push([bt, null]);
    for (const [a, b, vis] of this.talk) {
      for (const [vt, vs] of vis) evs.push([a + vt, vs]);
      evs.push([b, "end"]);
    }
    evs.sort((p, q) => p[0] - q[0]);
    let cur = "closed", talking = null;
    const out = [];
    const talkClosed = (bm) => (["smile", "frown", "smirk", "clench", "closed"].includes(bm) ? bm : "closed");
    for (const [t, v] of evs) {
      const inTalk = this.talk.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
      let st;
      if (v === "end" || !inTalk) st = baseAt(t);
      else if (v === null) st = talking ? talking : baseAt(t);
      else st = v === "closed" ? talkClosed(baseAt(t)) : v;
      if (v && v !== "end" && inTalk) talking = st; else if (!inTalk) talking = null;
      if (st !== cur) { out.push([t, st]); cur = st; }
    }
    c.push(`tl.set("#${id}-mo > g",{opacity:0},${r3(T0)});tl.set("#${id}-m-${baseAt(T0)}",{opacity:1},${r3(T0)});`);
    for (const [t, st] of out) {
      if (t < T0 || t > T1) continue;
      c.push(`tl.set("#${id}-mo > g",{opacity:0},${r3(t)});tl.set("#${id}-m-${st}",{opacity:1},${r3(t)});`);
    }
    // head bob on speech: tiny tilt alternating every opening
    let flip = 1;
    for (const [a, b, vis] of this.talk) {
      let last = -1;
      for (const [vt, vs] of vis) {
        if (vs !== "closed" && a + vt - last > 0.28 && a + vt < T1 - 0.4) {
          c.push(`tl.to("#${id}-hd",{rotation:${flip * 1.8},svgOrigin:"200 280",duration:0.16,ease:"sine.inOut"},${r3(a + vt)});`);
          flip *= -1; last = a + vt;
        }
      }
      c.push(`tl.to("#${id}-hd",{rotation:0,svgOrigin:"200 280",duration:0.2,ease:"sine.inOut"},${r3(Math.min(b, T1 - 0.22))});`);
    }
    // breathing (finite repeats)
    const bd = Math.min(1.6, Math.max(0.2, t1 - 0.05));
    const n = Math.max(1, Math.floor((t1 - 0.05) / bd));
    c.push(`tl.fromTo("#${id}-up",{scaleY:1},{scaleY:1.012,svgOrigin:"200 600",duration:${r3(bd)},ease:"sine.inOut",yoyo:true,repeat:${n - 1},immediateRender:false},${r3(T0)});`);
    // blinks
    if (this.blink) {
      const R = rng([...id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));
      let t = T0 + 0.5 + R() * 1.4;
      const lidAt = (tt) => { let l = 0; for (const [a, v] of this.lidAt || []) if (a <= tt) l = v; return l; };
      while (t < T1 - 0.3) {
        const l = lidAt(t);
        c.push(`tl.to("#${id}-lidL,#${id}-lidR",{attr:{height:62},duration:0.05,ease:"none"},${r3(t)});tl.to("#${id}-lidL,#${id}-lidR",{attr:{height:${l}},duration:0.07,ease:"none"},${r3(t + 0.08)});`);
        t += 2.4 + R() * 1.7;
      }
    }
    return c.join("\n");
  }
}

// ---------------------------------------------------------------- shots
export class Shot {
  constructor(film, id, opts) {
    Object.assign(this, { film, id, opts });
    this.set = opts.set || "sala";
    this.actors = [];
    this.layers = []; // extra html at z
    this.code = [];
    this.minDur = opts.dur || 0;
    this.camKeys = [];
  }
  actor(name, opts) { const a = new Actor(this, name, opts); this.actors.push(a); return a; }
  layer(html) { this.layers.push(html); return this; }
  over(html) { (this.overs ||= []).push(html); return this; }
  tl(fn) { this.code.push(fn); return this; }
  sfx(t, src, vol = 0.6, extra = {}) { this.film.sfx(src, this.absT0 + t, vol, extra); return this; }
  // camera: focus point (fx, fy) at scale s, clamped to the frame
  cam(t, s, fx, fy, d = 0, ease = "power2.inOut") { this.camKeys.push([t, s, fx, fy, d, ease]); return this; }
  shake(t, dur, amp) { this.shakes = this.shakes || []; this.shakes.push([t, dur, amp]); return this; }
  flash(t, col = "#ffffff") { this.flashes = this.flashes || []; this.flashes.push([t, col]); return this; }
}

export function camXY(s, fx, fy) {
  let x = 540 - fx * s, y = 960 - fy * s;
  x = Math.min(0, Math.max(1080 - 1080 * s, x));
  y = Math.min(0, Math.max(1920 - 1920 * s, y));
  return [r3(x), r3(y)];
}

// ---------------------------------------------------------------- captions
export function chunks(lineId, text, t0, dur, kind) {
  const parts = text.split("|");
  const weight = parts.map((p) => p.replace(/\*/g, "").length + 6);
  const total = weight.reduce((a, b) => a + b, 0);
  let t = t0;
  return parts.map((p, i) => {
    const d = (dur * weight[i]) / total;
    const c = { text: p, t: r3(Math.max(0, t - 0.04)), d: r3(d), kind };
    t += d;
    return c;
  });
}
export function capHTML(text) {
  return text.replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
}
