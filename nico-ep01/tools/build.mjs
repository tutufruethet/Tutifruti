// NICO EP01 — generates compositions/*.html, captions and index.html from the shot list.
// Run: node tools/build.mjs
import fs from "fs";
import path from "path";
import { ROOT, LINES, Shot, camXY, chunks, capHTML, rng } from "./lib.mjs";
import { placeChar, charSVG } from "./chars.mjs";
import { execSync } from "child_process";
const durCache = {};
const mediaDur = (p) => (durCache[p] ??= parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${path.join(ROOT, p)}"`).toString()));

const CAPS = {
  L01: "MEU CUNHADO|QUEBROU MEU *PS5*.|MINHA ESPOSA|VEIO CORRENDO,|*DESESPERADA*…",
  L02: "AMOR, TU SE|*MACHUCOU*?", L03: "TÔ *BEM*!", L04: "TÔ FALANDO COM|MEU *IRMÃO*, NICO.",
  L05: "*ESCORREGOU*,|CUNHADO. FOI MAL.", L06: "DE BOA, BETO.|AMANHÃ A GENTE|VÊ O *CONSERTO*.",
  L07: "AH, NICO,|TU VAI *COBRAR*?|MEU IRMÃO TÁ|*DESEMPREGADO*!", L08: "NICO, PEGA|A *VASSOURA*!|O BETO TÁ|*DESCALÇO*!",
  L09: "EU *TAMBÉM*|TAVA.", L10: "*VALEU*, BETO!",
  L11: "NA MINHA CIDADE,|TODO MUNDO|ME *HUMILHA*|PORQUE EU|SOU *CALMO*.|O BETO JOGOU|O VÍDEO NO|*GRUPO* DO BAIRRO.|EM DEZ MINUTOS|EU VIREI *FIGURINHA*.",
  L12: "IH, NICO!|*QUEBREI*.|VAI ME *AGRADECER*|TAMBÉM?", L13: "*VALEU, BETO*!",
  L14: "NO FIM DO PLANTÃO,|ABRI MEU *ARMÁRIO*.|TINHA UMA *VASSOURA*|LÁ DENTRO.", L15: "QUEM FOI|O *FILHO DA*…",
  L16: "NICO, TU VIU|O *COMEÇO*|DO VÍDEO?", L17: "ANDRÉ, EU JÁ VI|ESSA PORRA|*MIL VEZES*!", L18: "TU VIU A VERSÃO|*CORTADA*.|SENTA AQUI.",
  L19: "APOSTO *QUINHENTOS*|CONTO QUE EU|QUEBRO O PLAY|DESSE *OTÁRIO*|E ELE AINDA|ME *AGRADECE*.",
  L20: "AÍ EU OUVI|A VOZ DE QUEM|TAVA *FILMANDO*.", L21: "SEGURA A *PAZINHA*|PRA ELE, BETO.|ELE SEMPRE|*AGRADECE*.|VAI, ELE|TÁ VINDO!",
  L22: "CHEGOU, *PATRÃO*!|HOJE É POR|MINHA CONTA.|GANHEI *QUINHENTÃO*|NUMA APOSTA AÍ.", L23: "E AÍ, NICO?|NÃO VAI *AGRADECER*|AO TEU CUNHADO?",
  L24fx: "ELE SEMPRE|*AGRADECE*|ELE SEMPRE *AGRADECE*|*ELE SEMPRE AGRADECE*", L25: "*AGRADECER*?!", L26: "VALEU, BETO,|É O *CARALHO*!",
  L27a: "EU FIZ *QUATORZE*|PLANTÕES EXTRAS|PRA COMPRAR|ESSA *PORRA*!", L27b: "TU GANHA|*QUINHENTOS CONTO*|PRA ME FAZER|DE *OTÁRIO*|NA CIDADE INTEIRA",
  L27c: "E EU TENHO QUE|TE *AGRADECER*|POR UMA FATIA|DE *CALABRESA*?!", L28: "MAS O *MENINO*…",
  L29: "O MENINO TEM|*TRINTA E DOIS*|ANOS, DONA CIDA!|COMPRA UMA *CHINELA*|PRA ESSE|*DESGRAÇADO*!",
  L30: "REPETE A PARTE|DA *CHINELA*, AMOR.|EU NÃO *GRAVEI*.", L31: "TÁ *GRAVANDO*|AGORA?", L32: "*TÔ*.", L33: "EU QUERO|O *DIVÓRCIO*.",
  X01: "*AGRADECER*?!", X02: "AGRADECER O QUÊ,|*PORRA*?!", X03: "TÁ DE SACANAGEM|COMIGO, *CARALHO*?!",
  X04: "VALEU, BETO,|É O *CARALHO*!", X05: "VALEU É O *CACETE*,|SEU *MERDA*!",
  X06: "EU FIZ *QUATORZE*|PLANTÕES EXTRAS|PRA COMPRAR|ESSA *PORRA*, CARALHO!", X07: "*QUATORZE*, PORRA!",
  X08: "E TU, SEU|*FILHO DA PUTA*,|GANHA *QUINHENTOS*|CONTO PRA ME FAZER|DE *OTÁRIO*|NA CIDADE INTEIRA?!",
  X09: "E EU AINDA TENHO|QUE TE *AGRADECER*|POR UMA FATIA|DE *CALABRESA*?!", X10: "ENFIA ESSA|*CALABRESA* NO CU,|*DESGRAÇADO*!",
  X11: "MENINO O *CARALHO*,|DONA CIDA!", X12: "ESSE *VAGABUNDO*|TEM TRINTA|E DOIS ANOS!|*TRINTA E DOIS*,|PORRA!",
  X13: "COMPRA UMA *CHINELA*|PRA ESSE DESGRAÇADO,|*PUTA QUE PARIU*!",
};

class Film {
  constructor() { this.scenes = []; this.voices = []; this.sfxs = []; this.caps = []; this.t = 0; }
  scene(id) { this.cur = { id, shots: [], t0: this.t }; this.scenes.push(this.cur); return this; }
  shot(id, opts, fn) {
    const s = new Shot(this, id, opts);
    s.t0 = this.t - this.cur.t0; s.absT0 = this.t; s.lastEnd = 0;
    const origSay = s.actor.bind(s);
    s.actor = (name, o) => { const a = origSay(name, o); const sy = a.say.bind(a); a.say = (t, L) => { s.lastEnd = Math.max(s.lastEnd, t + LINES[L].dur); return sy(t, L); }; return a; };
    s.voiceOnly = (t, L) => { s.lastEnd = Math.max(s.lastEnd, t + LINES[L].dur); this.voice(L, s.absT0 + t); };
    fn(s);
    s.dur = Math.round(Math.max(s.minDur, s.lastEnd + (opts.tail ?? 0.3)) * 1000) / 1000;
    this.t += s.dur;
    this.cur.shots.push(s);
    return s;
  }
  voice(L, t) {
    this.voices.push({ L, t });
    const line = LINES[L];
    for (const c of chunks(L, CAPS[L], t, line.dur, line.kind)) this.caps.push(c);
  }
  sfx(src, t, vol, extra) { this.sfxs.push({ src, t, vol, ...extra }); }
}

const f = new Film();
const BG = (n) => `<img class="bg" src="assets/bg/${n}.webp" alt="">`;
const FG = (n, z = 40) => `<img class="bg" style="z-index:${z}" src="assets/bg/${n}.webp" alt="">`;

// ============================================================ A — SALA DE CASA
f.scene("sala1");
f.shot("a1", { dur: 2.25, tail: 0 }, (s) => {
  s.layer(BG("sala_day_floor_broken"));
  s.frames = { dir: "ps5_shatter", n: 48 };
  s.voiceOnly(0.25, "L01");
  s.lastEnd = 0; // L01 runs on into a2
  s.flash(0.43); s.shake(0.43, 0.45, 18);
  s.sfx(0.42, "smash", 0.9); s.sfx(0.43, "glass", 0.55); s.sfx(0.43, "thud", 0.5); s.sfx(0.5, "debris", 0.5);
  s.cam(0, 1.0, 540, 960).cam(0.4, 1.08, 560, 1000, 1.8, "power1.out");
});
f.shot("a2", { dur: 5.65 }, (s) => {
  s.layer(BG("sala_day_wide_broken"));
  const lia = s.actor("lia", { key: "lia", x: 560, y: 1500, z: 8 });
  const liak = s.actor("liak", { key: "lia", x: 560, y: 1500, pose: "kneel", z: 8 });
  liak.set(0, { opacity: 0, rotation: 0, transformOrigin: "50% 100%" });
  // starts small in the kitchen doorway (feet at 940,1110) and runs at the camera
  lia.set(0, { x: 380, y: -390, scale: 0.485, transformOrigin: "50% 100%" });
  lia.at(0, { mood: "worried", look: [-8, 4], aL: [30, -40], aR: [-20, -50] });
  lia.move(0.05, { x: 0, y: 0, scale: 1 }, 1.65, "power1.in");
  for (let i = 0; i < 7; i++) {
    lia.at(0.05 + i * 0.235, { aL: i % 2 ? [45, -70] : [-30, -35], aR: i % 2 ? [-30, -35] : [45, -70], d: 0.2, ease: "sine.inOut" });
  }
  lia.set(1.72, { opacity: 0 }); liak.set(1.72, { opacity: 1 });
  liak.at(1.72, { mood: "worried", look: [9, 6], aL: [-20, -110], aR: [-30, -100] });
  liak.set(1.7, { scaleY: 0.9 }).move(1.72, { scaleY: 1, rotation: 6 }, 0.3, "back.out(2)");
  s.sfx(1.72, "whoosh", 0.18);
  s.cam(0, 1.45, 820, 1000).cam(0.1, 1.75, 520, 1180, 1.9, "power2.inOut");
});
f.shot("a3", {}, (s) => {
  s.layer(BG("sala_day_wide_broken"));
  const liak = s.actor("liak", { key: "lia", x: 560, y: 1500, pose: "kneel", z: 8 });
  liak.set(0, { rotation: 6, transformOrigin: "50% 100%" });
  liak.at(0, { mood: "worried", look: [9, 6], aL: [-20, -110], aR: [-30, -100] }).say(0.12, "L02");
  s.cam(0, 2.3, 560, 1040).cam(0.1, 2.45, 565, 1030, 2.2, "power1.out");
});
f.shot("a4", { tail: 0.45 }, (s) => {
  s.layer(BG("sala_day_wide_broken"));
  const nico = s.actor("nico", { key: "nico", x: 260, y: 1560, z: 7 });
  nico.at(0, { mood: "smile", look: [8, 4] }).say(0.15, "L03");
  nico.at(0.3, { aR: [25, -60], d: 0.3 });
  s.cam(0, 1.9, 260, 815);
});
f.shot("a5", { tail: 0.5 }, (s) => {
  s.layer(BG("sala_day_wide_broken"));
  const nico = s.actor("nico", { key: "nico", x: 260, y: 1560, z: 7 });
  const liak = s.actor("liak", { key: "lia", x: 560, y: 1500, pose: "kneel", z: 8 });
  const beto = s.actor("beto", { key: "beto", x: 960, y: 1480, pose: "floor", z: 6 });
  liak.set(0, { rotation: 6, transformOrigin: "50% 100%" });
  nico.at(0, { mood: "smile", look: [8, 4], aR: [25, -60] });
  liak.at(0, { mood: "annoyed", look: [-10, 0], aL: [-20, -110], aR: [-30, -100] }).say(0.1, "L04");
  beto.at(0, { mood: "sad", look: [-8, -4], aL: [20, -30], aR: [-10, -120] });
  nico.at(1.4, { mood: "neutral", aR: [0, 0], d: 0.3 });
  s.cam(0, 1.0, 540, 1100).cam(0.0, 1.04, 540, 1100, 2.6, "power1.out");
});

// ============================================================ B — A PAZINHA
f.scene("sala2");
const SALA = (s) => {
  s.layer(BG("sala_day_wide_broken"));
  return {
    nico: s.actor("nico", { key: "nico", x: 260, y: 1560, z: 7 }),
    liak: s.actor("liak", { key: "lia", x: 560, y: 1500, pose: "kneel", z: 8 }).set(0, { rotation: 6, transformOrigin: "50% 100%" }),
    beto: s.actor("beto", { key: "beto", x: 960, y: 1480, pose: "floor", z: 6 }),
  };
};
f.shot("b1", { tail: 0.4 }, (s) => {
  const { nico, liak, beto } = SALA(s);
  beto.at(0, { mood: "laugh", look: [-6, 0], aL: [20, -30], aR: [-25, -150] });
  for (let i = 0; i < 4; i++) beto.move(0.05 + i * 0.14, { y: -6 }, 0.07, "sine.out").move(0.12 + i * 0.14, { y: 0 }, 0.07, "sine.in");
  beto.at(0.75, { mood: "smug", aR: [-10, -40], d: 0.2 }).say(0.85, "L05");
  liak.at(0, { mood: "worried", look: [10, 4], aL: [-20, -110], aR: [-30, -100] });
  nico.at(0, { mood: "neutral", look: [10, 2] });
  s.cam(0, 1.85, 950, 1090);
});
f.shot("b2", { tail: 0.3 }, (s) => {
  const { nico, liak, beto } = SALA(s);
  nico.at(0, { mood: "smile", look: [10, 3] }).say(0.1, "L06");
  nico.at(0.4, { aR: [30, -95], d: 0.3 }).at(2.6, { aR: [5, -10], d: 0.35 });
  s.cam(0, 1.75, 270, 830);
});
f.shot("b3", { tail: 0.3 }, (s) => {
  const { nico, liak, beto } = SALA(s);
  liak.at(0, { mood: "angry", look: [-11, 0], aL: [55, -120], aR: [-30, -100] }).say(0.1, "L07");
  liak.at(1.7, { aL: [75, -20], d: 0.25 });
  s.cam(0, 1.95, 620, 1060);
});
f.shot("b4", { tail: 0.35 }, (s) => {
  s.layer(BG("sala_day_wide_broken"));
  const cida = s.actor("cida", { key: "cida", x: 950, y: 1150, z: 5 });
  cida.at(0, { mood: "angry", look: [-10, 3], aL: [85, -5], aR: [25, -100] }).say(0.1, "L08");
  cida.move(0.0, { x: -10 }, 0.2).move(1.4, { x: 0 }, 0.3);
  s.cam(0, 2.6, 905, 850);
});
f.shot("b5", { tail: 0.6 }, (s) => {
  s.layer(BG("sala_day_floor_broken"));
  const feet = s.actor("nicoft", { key: "nico", x: 330, y: 1800, h: 3400, z: 7, blink: false });
  s.voiceOnly(0.25, "L09");
  feet.move(0.3, { y: -6 }, 0.15).move(0.45, { y: 0 }, 0.15); // toes wiggle-ish shift
  s.cam(0, 1.05, 450, 1300).cam(0, 1.12, 420, 1350, 2.0, "power1.out");
});
f.shot("b6", { tail: 0.6, dur: 3.1 }, (s) => {
  s.layer(BG("sala_day_wide_broken"));
  const lia = s.actor("liaf", { key: "lia", x: 905, y: 1180, z: 4, propR: "phone_up" });
  const nico = s.actor("nico", { key: "nico", x: 470, y: 1590, z: 8, propR: "broom" });
  const beto = s.actor("beto", { key: "beto", x: 800, y: 1520, z: 7, propL: "pa" });
  lia.at(0, { mood: "smug", look: [-8, 2], aR: [-20, -150] });
  beto.at(0, { mood: "smug", look: [-10, 4], aL: [-15, -20] });
  nico.at(0, { mood: "neutral", look: [10, 6], aL: [-30, -100] });
  for (let i = 0; i < 5; i++) nico.at(0.05 + i * 0.28, { aR: i % 2 ? [-25, -15] : [10, 5], d: 0.26, ease: "sine.inOut" });
  nico.at(1.45, { mood: "smile", aR: [0, 0], d: 0.2 }).say(1.5, "L10");
  beto.at(2.5, { mood: "laugh", look: [0, 0], d: 0.2 });
  s.sfx(0.1, "whoosh", 0.12); s.sfx(0.7, "whoosh", 0.1);
  s.cam(0, 1.22, 650, 900).cam(0, 1.3, 640, 880, 3.6, "none");
});

// ============================================================ C — A CIDADE INTEIRA
f.scene("cidade");
f.shot("c1a", { dur: 3.9 }, (s) => {
  s.layer(BG("rua_wide"));
  s.voiceOnly(0.2, "L11");
  s.lastEnd = 0;
  s.layer(`<div id="c1a-logo" class="logo"><span>NICO</span></div>`);
  s.tl(`tl.fromTo("#c1a-logo",{scale:2.4,opacity:0,rotation:-14},{scale:1,opacity:1,rotation:-6,duration:0.32,ease:"back.out(1.8)"},T+0.15);`);
  s.sfx(0.17, "thud", 0.4);
  s.cam(0, 1.0, 540, 960).cam(0, 1.06, 540, 1000, 3.9, "none");
});
const chatMsgs = [
  ["Beto", "#2e8b57", "video"], ["Beto", "#2e8b57", "KKKKKKKKKKKKKK"], ["Tia Rô", "#c96f9b", "kkkkkkk coitado"],
  ["Marcão Lava-Jato", "#c0392b", "o cara AGRADECEU kkkkk"], ["Seu Zé Padaria", "#b5752f", "VALEU BETO kkkkkk"], ["Dani", "#2f6db5", "kkkkkkkkkkkkkkkk"],
];
f.shot("c1b", { dur: 3.55 }, (s) => {
  const mini = placeChar("c1b-mini", "nico", { x: 150, y: 330, h: 300, propR: "broom" });
  let h = `<div class="phone-ui chat"><div class="ch-head"><div class="ch-av">B24</div><div><b>BAIRRO 24H</b><small>Beto, Tia Rô, Marcão, Dani +58</small></div></div><div class="ch-body">`;
  chatMsgs.forEach(([who, col, txt], i) => {
    const inner = txt === "video"
      ? `<div class="vid"><div class="vid-bg"></div>${mini.html}<div class="vid-play">▶</div><div class="vid-t">0:21</div></div>`
      : txt;
    h += `<div id="c1b-m${i}" class="msg"><span class="who" style="color:${col}">${who}</span>${inner}</div>`;
  });
  h += `</div></div>`;
  s.layer(h);
  chatMsgs.forEach((m, i) => {
    const t = 0.1 + i * 0.5;
    s.tl(`tl.fromTo("#c1b-m${i}",{opacity:0,y:40,scale:0.9},{opacity:1,y:0,scale:1,duration:0.22,ease:"back.out(1.6)"},T+${t});`);
    s.sfx(t, i === 0 ? "notif" : "pop", i === 0 ? 0.5 : 0.35);
  });
});
f.shot("c1c", { dur: 2.75 }, (s) => {
  const big = placeChar("c1c-stk", "nico", { x: 390, y: 880, h: 820, propR: "broom" });
  s.layer(`<div class="phone-ui chat dim"><div class="ch-head"><div class="ch-av">B24</div><div><b>BAIRRO 24H</b><small>Beto, Tia Rô, Marcão, Dani +58</small></div></div></div>`);
  s.layer(`<div id="c1c-sticker" class="sticker">${big.html}<div class="stk-txt">VALEU, BETO!</div></div>`);
  s.tl(`tl.fromTo("#c1c-sticker",{scale:2.2,rotation:12,opacity:0},{scale:1,rotation:-5,opacity:1,duration:0.35,ease:"back.out(2.2)"},T+0.1);`);
  s.tl(`tl.set("#c1c-stk-mo > g",{opacity:0},T);tl.set("#c1c-stk-m-grin",{opacity:1},T);`);
  for (let i = 0; i < 3; i++) {
    s.layer(`<div id="c1c-mini${i}" class="stk-mini" style="left:${120 + i * 300}px;top:${1500 + (i % 2) * 120}px">VALEU,<br>BETO!</div>`);
    s.tl(`tl.fromTo("#c1c-mini${i}",{scale:0,rotation:${-20 + i * 15}},{scale:1,rotation:${-8 + i * 8},duration:0.25,ease:"back.out(2)"},T+${1.2 + i * 0.25});`);
    s.sfx(1.2 + i * 0.25, "pop", 0.3);
  }
  s.sfx(0.12, "thud", 0.35);
});
f.shot("c2", { tail: 0.35 }, (s) => {
  s.layer(BG("padaria_wide"));
  // viral video on the bakery TV
  const tvNico = placeChar("c2-tvn", "nico", { x: 120, y: 140, h: 120, propR: "broom" });
  s.layer(`<div class="tvbox" style="left:771px;top:657px;width:244px;height:144px"><div class="tv-bg"></div>${tvNico.html}<div class="tv-rec">VALEU, BETO! kkk</div></div>`);
  const ze = s.actor("ze", { key: "ze", x: 610, y: 1423, z: 20, set: "padaria", propR: "baguette" });
  const nico = s.actor("nico", { key: "nico", x: 175, y: 2207, z: 50, set: "padaria", propL: "bread" });
  s.layer(FG("padaria_wide_fg", 30));
  ze.at(0, { mood: "laugh", look: [-12, 2], aR: [-40, -90], aL: [-35, -95] });
  nico.at(0, { mood: "neutral", look: [10, -2], aL: [-30, -95] });
  ze.at(0.55, { aR: [-55, -120], aL: [-55, -120], d: 0.15 });
  s.tl(`tl.set("#c2-ze-pR",{opacity:0},T+0.82);`);
  s.layer(`<svg id="c2-halves" class="halves" viewBox="-200 -200 400 400" style="left:470px;top:860px;width:280px;height:280px;z-index:25;opacity:0"><g transform="rotate(-30)"><rect x="-150" y="-20" width="130" height="40" rx="20" fill="#e2a14a" stroke="#2a1f1d" stroke-width="7"/></g><g transform="rotate(30)"><rect x="20" y="-20" width="130" height="40" rx="20" fill="#e2a14a" stroke="#2a1f1d" stroke-width="7"/></g><path d="M-14,-30 l10,14 l-8,8 l12,16" stroke="#2a1f1d" stroke-width="5" fill="none"/></svg>`);
  s.tl(`tl.set("#c2-halves",{opacity:1},T+0.82);`);
  s.layer(`<div id="c2-crac" class="sfxword" style="left:640px;top:760px">CRAC!</div>`);
  s.tl(`tl.fromTo("#c2-crac",{scale:0.2,opacity:0,rotation:-20},{scale:1,opacity:1,rotation:-8,duration:0.2,ease:"back.out(3)"},T+0.82);tl.to("#c2-crac",{opacity:0,duration:0.15},T+1.6);`);
  ze.at(0.82, { aR: [-10, -40], aL: [-10, -40], d: 0.12 });
  s.sfx(0.82, "crunch", 0.9);
  ze.say(1.05, "L12");
  nico.at(1.2, { mood: "sad", look: [12, -4], d: 0.25 });
  s.cam(0, 1.15, 520, 1100).cam(0.8, 1.22, 540, 1080, 0.15, "power3.out").cam(1.0, 1.28, 520, 1060, 3.5, "power1.out");
  s.shake(0.82, 0.18, 7);
});
f.shot("c3", { dur: 2.3 }, (s) => {
  s.layer(BG("padaria_wide"));
  const ze = s.actor("ze", { key: "ze", x: 610, y: 1423, z: 20, set: "padaria" });
  const c1 = s.actor("cli1", { key: "cli1", x: 850, y: 1960, z: 45, set: "padaria" });
  const c2 = s.actor("cli2", { key: "cli2", x: 1040, y: 1880, z: 44, set: "padaria" });
  const nico = s.actor("nico", { key: "nico", x: 175, y: 2207, z: 50, set: "padaria", propL: "bread" });
  s.layer(FG("padaria_wide_fg", 30));
  for (const [a, k] of [[ze, 0], [c1, 1], [c2, 2]]) {
    a.at(0, { mood: "laugh", look: [-10, 0], aL: [20, -100], aR: [10, -20] });
    for (let i = 0; i < 8; i++) a.move(0.03 * k + i * 0.26, { y: -10 }, 0.13, "sine.out").move(0.03 * k + 0.13 + i * 0.26, { y: 0 }, 0.13, "sine.in");
  }
  nico.at(0, { mood: "forced", look: [12, 0], aL: [-30, -95] });
  s.tl(`tl.set("#c3-nico-pL",{opacity:1},T);`);
  s.layer(`<svg id="c3-squish" class="halves" viewBox="-100 -100 200 200" style="left:20px;top:1300px;width:240px;height:240px;z-index:55;opacity:0"><g>${`<path d="M-60,-10 q14,-30 30,-8 q14,-28 30,-6 q16,-26 30,-2 q20,10 -4,26 q-36,12 -84,4 q-24,-6 -2,-14z" fill="#e2a14a" stroke="#2a1f1d" stroke-width="7"/>`}</g></svg>`);
  s.tl(`tl.set("#c3-nico-pL",{opacity:0},T+1.1);tl.set("#c3-squish",{opacity:1},T+1.1);`);
  nico.at(1.05, { mood: "furious", aL: [-38, -105], d: 0.1 }).at(1.6, { mood: "forced", d: 0.2 });
  s.sfx(0.0, "laugh", 0.55); s.sfx(1.1, "crunch", 0.6);
  s.cam(0, 1.2, 560, 1150).cam(0, 1.28, 420, 1180, 2.7, "power1.inOut");
});
f.shot("c4", { tail: 0.45, dur: 2.5 }, (s) => {
  s.layer(BG("rua_wide"));
  const nico = s.actor("nico", { key: "nico", x: 300, y: 1300, z: 5, set: "rua", propL: "bread" });
  nico.at(0, { mood: "sad", look: [8, 2], aL: [-20, -60] });
  const moto = (id, col, helm) => `<svg id="${id}" class="moto" viewBox="0 0 700 420" style="z-index:20"><g>
    <circle cx="140" cy="330" r="78" fill="#2b2b30" stroke="#2a1f1d" stroke-width="10"/><circle cx="140" cy="330" r="30" fill="#9aa0a6"/>
    <circle cx="560" cy="330" r="78" fill="#2b2b30" stroke="#2a1f1d" stroke-width="10"/><circle cx="560" cy="330" r="30" fill="#9aa0a6"/>
    <path d="M150,300 L300,240 L470,240 L580,300 L520,320 L180,320 Z" fill="${col}" stroke="#2a1f1d" stroke-width="10" stroke-linejoin="round"/>
    <rect x="150" y="190" width="150" height="70" rx="12" fill="#c0392b" stroke="#2a1f1d" stroke-width="9"/><text x="225" y="238" font-family="Montserrat" font-weight="900" font-size="30" text-anchor="middle" fill="#fff">BAG</text>
    <path d="M480,240 L540,150 L580,150" fill="none" stroke="#2a1f1d" stroke-width="14" stroke-linecap="round"/>
    <path d="M330,250 L360,120 L420,110 L440,240 Z" fill="#3b4a66" stroke="#2a1f1d" stroke-width="9" stroke-linejoin="round"/>
    <path d="M420,150 L520,160" stroke="#3b4a66" stroke-width="30" stroke-linecap="round"/><path d="M420,150 L520,160" stroke="#2a1f1d" stroke-width="4"/>
    <circle cx="400" cy="70" r="58" fill="${helm}" stroke="#2a1f1d" stroke-width="10"/><path d="M410,48 L458,60 L452,96 L404,90 Z" fill="#22232a"/>
    <path d="M380,250 L420,320 L460,320" fill="none" stroke="#2f3640" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  s.layer(`<div id="c4-m1" class="motobox" style="left:-760px;top:1350px;width:640px;height:384px;z-index:20">${moto("c4-mot1", "#f2b84b", "#c0392b")}</div>`);
  s.layer(`<div id="c4-m2" class="motobox" style="left:-1260px;top:1420px;width:700px;height:420px;z-index:21">${moto("c4-mot2", "#2f6db5", "#f4f4f2")}</div>`);
  s.tl(`tl.fromTo("#c4-m1",{x:0},{x:2600,duration:2.1,ease:"none"},T+0.2);tl.fromTo("#c4-m2",{x:0},{x:3000,duration:2.1,ease:"none"},T+0.25);`);
  s.tl(`tl.fromTo("#c4-mot1 > g,#c4-mot2 > g",{y:0},{y:-6,duration:0.08,yoyo:true,repeat:25,ease:"sine.inOut"},T+0.2);`);
  s.voiceOnly(0.55, "L13");
  nico.at(0.8, { mood: "sad", look: [16, 4], d: 0.15 });
  s.sfx(0.1, "moto", 0.7); s.sfx(0.6, "horn", 0.35);
  s.cam(0, 1.05, 540, 1100);
});

// ============================================================ D — NO QUARTEL
f.scene("quartel");
f.shot("d1a", { dur: 3.2 }, (s) => {
  s.layer(`<div class="phone-ui chat"><div class="ch-head"><div class="ch-av lia">L</div><div><b>Amor</b><small>online</small></div></div><div class="ch-body"><div class="msg me">Chegando 20h. Tô morto.</div><div class="msg">ok</div></div>
    <div class="ch-input"><span id="d1a-typed"></span><i id="d1a-caret">|</i></div></div>`);
  const msg = "Amor, tu não sabe o que fizeram comigo…";
  s.typed = { el: "#d1a-typed", text: msg, t0: 0.4, dt: 0.065 };
  s.voiceOnly(0.15, "L14");
  s.lastEnd = 0;
  s.sfx(0.4, "typing", 0.4); s.sfx(1.5, "typing", 0.4);
});
f.shot("d1b", { tail: 0.35 }, (s) => {
  s.layer(`<img class="bg" src="assets/bg/locker_open_last.webp" alt="">`);
  s.frames = { dir: "locker_open", n: 16 };
  s.sfx(0.0, "locker", 0.8);
  s.lastEnd = LINES.L14.dur - 3.2 + 0.15;
  s.cam(0, 1.0, 540, 960).cam(0.6, 1.32, 600, 1180, 2.2, "power2.inOut");
});
f.shot("d2", { tail: 0.05 }, (s) => {
  s.layer(BG("vest_wide"));
  const andre = s.actor("andre", { key: "andre", x: 300, y: 1477, pose: "sit", z: 6, set: "vest", propR: "phone" });
  const nico = s.actor("nico", { key: "nico_pm", x: 720, y: 1640, z: 8, set: "vest", propR: "broom", propL: "phone" });
  andre.at(0, { mood: "neutral", look: [8, 2], aR: [-20, -100] });
  nico.at(0, { mood: "angry", look: [-6, 2], aR: [-25, 25], aL: [-20, -90] });
  s.tl(`tl.set("#d2-nico-pL",{opacity:0},T+0.35);`);
  s.layer(`<svg id="d2-fall" viewBox="-40 -70 80 120" style="position:absolute;left:600px;top:1180px;width:90px;height:135px;z-index:9;opacity:0"><rect x="-26" y="-58" width="52" height="96" rx="10" fill="#22232a" stroke="#2a1f1d" stroke-width="7"/><rect x="-19" y="-49" width="38" height="76" rx="5" fill="#7cc3ff"/></svg>`);
  s.tl(`tl.set("#d2-fall",{opacity:1},T+0.35);tl.fromTo("#d2-fall",{y:0,rotation:0},{y:420,rotation:200,duration:0.42,ease:"power2.in"},T+0.35);tl.to("#d2-fall",{y:400,rotation:250,duration:0.15,ease:"power1.out"},T+0.77);`);
  s.sfx(0.75, "drop", 0.6);
  nico.at(0.4, { mood: "furious", aL: [-50, -75], aR: [-30, 30], d: 0.15 });
  nico.say(0.55, "L15");
  s.shake(0.9, 0.3, 5);
  s.cam(0, 1.7, 700, 870);
});
f.shot("d3", { tail: 0.25 }, (s) => {
  s.layer(BG("vest_wide"));
  const andre = s.actor("andre", { key: "andre", x: 300, y: 1477, pose: "sit", z: 6, set: "vest", propR: "phone" });
  const nico = s.actor("nico", { key: "nico_pm", x: 720, y: 1640, z: 8, set: "vest", propR: "broom" });
  andre.at(0, { mood: "neutral", look: [12, -2], aR: [-30, -120] }).say(0.05, "L16");
  nico.at(0, { mood: "furious", look: [-10, 2], aL: [-50, -75], aR: [-30, 30] });
  s.cam(0, 1.7, 330, 1020);
});
f.shot("d4", { tail: 0.25 }, (s) => {
  s.layer(BG("vest_wide"));
  const andre = s.actor("andre", { key: "andre", x: 300, y: 1477, pose: "sit", z: 6, set: "vest", propR: "phone" });
  const nico = s.actor("nico", { key: "nico_pm", x: 720, y: 1640, z: 8, set: "vest", propR: "broom" });
  andre.at(0, { mood: "neutral", look: [12, -2], aR: [-30, -120] });
  nico.at(0, { mood: "furious", look: [-12, 0], aL: [-50, -75], aR: [-30, 30] }).say(0.05, "L17");
  nico.at(1.6, { aL: [70, -10], d: 0.2 });
  s.shake(1.7, 0.3, 4);
  s.cam(0, 1.65, 720, 875);
});
f.shot("d5", { tail: 0.45 }, (s) => {
  s.layer(BG("vest_wide"));
  const andre = s.actor("andre", { key: "andre", x: 300, y: 1477, pose: "sit", z: 6, set: "vest", propR: "phone" });
  const nico = s.actor("nico", { key: "nico_pm", x: 720, y: 1640, z: 8, set: "vest", propR: "broom" });
  andre.at(0, { mood: "cold", look: [12, -4], aR: [-30, -120] }).say(0.05, "L18");
  nico.at(0, { mood: "angry", look: [-12, 2], aL: [-10, -30], aR: [-25, 25] });
  andre.at(2.0, { aL: [55, -30], d: 0.15 }).at(2.2, { aL: [45, -20], d: 0.12 }).at(2.35, { aL: [55, -30], d: 0.12 });
  nico.at(2.6, { mood: "neutral", d: 0.3 });
  s.cam(0, 1.15, 520, 970);
});

// ============================================================ E — O VÍDEO INTEIRO
f.scene("video");
const PHONE = (inner, id) => `<div class="hold"><div class="phone-frame"><div id="${id}-scr" class="phone-scr"><div class="fit"><div id="${id}-inner" class="inner">${inner}</div></div>
  <div class="vp-bar"><div id="${id}-prog" class="vp-prog"></div></div><div class="vp-time" id="${id}-time">0:00 / 0:21</div></div></div></div>`;
f.shot("e1", { tail: 0.4 }, (s) => {
  s.layer(BG("vest_wide"));
  s.layer(`<div class="dimmer"></div>`);
  const beto = placeChar("e1-beto", "beto", { x: 560, y: 1560, h: 980, propR: "ps5" });
  const fr1 = placeChar("e1-fr1", "cli2", { x: 250, y: 1189, h: 520, pose: "sit" });
  const fr2 = placeChar("e1-fr2", "cli3", { x: 470, y: 1189, h: 500, pose: "sit" });
  s.layer(PHONE(`<img class="bg" src="assets/bg/sala_day_wide.webp" alt="">${fr1.html}${fr2.html}${beto.html}`, "e1"));
  s.vid = "e1";
  // drive the inner rigs by hand (they are not Actors)
  s.tl(`tl.set("#e1-beto-mo > g",{opacity:0},T);tl.set("#e1-beto-m-smirk",{opacity:1},T);
    tl.to("#e1-beto-aR",{rotation:10,svgOrigin:"286 305",duration:0.01},T);tl.to("#e1-beto-fR",{rotation:-10,svgOrigin:"290 470",duration:0.01},T);
    tl.set("#e1-fr1-mo > g,#e1-fr2-mo > g",{opacity:0},T);tl.set("#e1-fr1-m-grin,#e1-fr2-m-grin",{opacity:1},T);`);
  s.voiceOnly(0.2, "L19");
  s.lipInner = [["e1-beto", "L19", 0.2]];
  s.cam(0, 1.0, 540, 960).cam(0, 1.08, 540, 960, 4.8, "none");
});
f.shot("e2", { tail: 0.1 }, (s) => {
  s.layer(BG("vest_wide"));
  s.layer(`<div class="dimmer"></div>`);
  s.layer(PHONE(`<img class="bg" src="assets/bg/sala_day_tv.webp" alt=""><div id="e2-refl" class="refl" style="left:213px;top:746px;width:656px;height:376px"></div>`, "e2"));
  s.vid = "e2";
  s.voiceOnly(0.15, "L20");
  s.tl(`tl.fromTo("#e2-inner",{scale:1,x:0,y:0},{scale:1.5,x:-280,y:-430,duration:2.9,ease:"power1.inOut",transformOrigin:"0 0"},T);`);
  s.cam(0, 1.08, 540, 960).cam(0, 1.16, 540, 940, 2.9, "none");
});
f.shot("e3", { tail: 0.5 }, (s) => {
  s.layer(BG("vest_wide"));
  s.layer(`<div class="dimmer"></div>`);
  const ref = placeChar("e3-lia", "lia", { x: 330, y: 760, h: 700, propR: "phone_up" });
  s.layer(PHONE(`<img class="bg" src="assets/bg/sala_day_tv.webp" alt=""><div class="refl-wrap" style="left:213px;top:746px;width:656px;height:376px"><div id="e3-refl" class="refl-in">${ref.html}</div><div class="refl-tint"></div></div>`, "e3"));
  s.vid = "e3";
  s.tl(`tl.set("#e3-inner",{scale:1.5,x:-280,y:-430,transformOrigin:"0 0"},T);tl.to("#e3-inner",{scale:2.05,x:-560,y:-1290,duration:5.6,ease:"power1.inOut"},T);
    tl.fromTo("#e3-refl",{opacity:0},{opacity:1,duration:0.6},T+0.05);
    tl.to("#e3-lia-aR",{rotation:20,svgOrigin:"296 305",duration:0.01},T);tl.to("#e3-lia-fR",{rotation:150,svgOrigin:"300 470",duration:0.01},T);`);
  s.voiceOnly(0.25, "L21");
  s.lipInner = [["e3-lia", "L21", 0.25]];
  s.cam(0, 1.16, 540, 940);
});
f.shot("e4", { dur: 2.9 }, (s) => {
  s.layer(BG("vest_wide"));
  const nico = s.actor("nico", { key: "nico_pm", x: 720, y: 1640, z: 8, set: "vest" });
  nico.at(0, { mood: "furious", look: [0, 4], aL: [-20, -110], aR: [-25, -120] });
  s.over(`<div id="e4-ph" class="phone-ui chat small"><div class="ch-head"><div class="ch-av lia">L</div><div><b>Amor</b><small>online</small></div></div><div class="ch-input"><span id="e4-typed">Amor, tu não sabe o que fizeram comigo…</span><i>|</i></div></div>`);
  s.tl(`tl.set("#e4-ph",{opacity:0},T);tl.set("#e4-ph",{opacity:1},T+1.1);`);
  s.untyped = { el: "#e4-typed", text: "Amor, tu não sabe o que fizeram comigo…", t0: 1.25, dt: 0.035 };
  s.sfx(1.25, "typing", 0.35);
  s.cam(0, 2.5, 720, 880).cam(0, 2.7, 720, 870, 1.5, "power2.in");
});

// ============================================================ F — DE VOLTA PRA CASA
f.scene("casa");
const NIGHT = (s, opts = {}) => {
  s.layer(BG("sala_night_wide"));
  const lia = s.actor("lia", { key: "lia", x: 715, y: 1189, pose: "sit", z: 5, propR: opts.phone ? "phone_up" : undefined });
  const cida = s.actor("cida", { key: "cida", x: 500, y: 1189, pose: "sit", z: 5 });
  const beto = s.actor("beto", { key: "beto", x: opts.bx ?? 960, y: opts.by ?? 1400, z: opts.bz ?? 35, propL: opts.pizza === false ? undefined : "pizza" });
  s.layer(FG("sala_night_wide_fg", 30));
  const nico = s.actor("nico", { key: "nico_pm", x: opts.nx ?? 260, y: 1640, z: 40 });
  return { lia, cida, beto, nico };
};
f.shot("f1", { tail: 0.35 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { nx: -260, bx: 360, by: 1470, bz: 45 });
  lia.at(0, { mood: "smile", look: [10, 0], aR: [-20, -120] });
  cida.at(0, { mood: "smile", look: [10, 0], aL: [-20, -120] });
  beto.at(0, { mood: "happy", look: [-12, 0], aL: [-20, -80] });
  nico.at(0, { mood: "cold", look: [12, 0] });
  nico.move(0.2, { x: 380 }, 1.1, "power1.out");
  for (let i = 0; i < 4; i++) nico.move(0.2 + i * 0.3, { y: -10 }, 0.15, "sine.out").move(0.35 + i * 0.3, { y: 0 }, 0.15, "sine.in");
  s.sfx(0.0, "door", 0.5);
  beto.at(1.3, { aL: [80, -10], d: 0.3, ease: "back.out(1.5)" }).say(1.4, "L22");
  lia.at(1.3, { look: [-12, 2] }); cida.at(1.3, { look: [-12, 2] });
  s.cam(0, 1.05, 520, 1080);
});
f.shot("f2", { tail: 0.3 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { nx: 120, bx: 360, by: 1470, bz: 45 });
  lia.at(0, { mood: "smile", look: [-12, 2], aR: [-20, -120] });
  beto.at(0, { mood: "happy", look: [-12, 0], aL: [80, -10] });
  nico.at(0, { mood: "cold", look: [12, -2] });
  cida.at(0, { mood: "smug", look: [-12, 2], aL: [-20, -120] }).say(0.05, "L23");
  cida.at(0.6, { aR: [60, -60], d: 0.25 });
  s.cam(0, 2.0, 500, 880);
});
// F3: four cuts, faster and faster, under the distorted echo
f.shot("f3", { tail: 0.15 }, (s) => {
  const panels = [
    ["#3b2a26", `<svg viewBox="-150 -60 300 320" class="bigprop">${`<line x1="0" y1="-10" x2="0" y2="170" stroke="#2a1f1d" stroke-width="20" stroke-linecap="round"/><line x1="0" y1="-10" x2="0" y2="170" stroke="#2f6db5" stroke-width="10" stroke-linecap="round"/><path d="M-80,170 L80,170 L70,240 L-70,240 Z" fill="#2f6db5" stroke="#2a1f1d" stroke-width="7" stroke-linejoin="round"/>`}</svg>`],
    ["#4a2622", `<svg viewBox="-110 -90 220 160" class="bigprop"><path d="M-60,-10 q14,-30 30,-8 q14,-28 30,-6 q16,-26 30,-2 q20,10 -4,26 q-36,12 -84,4 q-24,-6 -2,-14z" fill="#e2a14a" stroke="#2a1f1d" stroke-width="6"/></svg>`],
    ["#5a221d", `<svg viewBox="-160 -260 320 520" class="bigprop"><line x1="0" y1="-260" x2="0" y2="260" stroke="#2a1f1d" stroke-width="40" stroke-linecap="round"/><line x1="0" y1="-260" x2="0" y2="260" stroke="#e3b35a" stroke-width="26"/><ellipse cx="0" cy="-60" rx="70" ry="54" fill="#8d5a3b" stroke="#2a1f1d" stroke-width="10"/><ellipse cx="0" cy="70" rx="70" ry="54" fill="#8d5a3b" stroke="#2a1f1d" stroke-width="10"/><path d="M-50,-80 h100 M-50,-55 h100 M-50,50 h100 M-50,75 h100" stroke="#2a1f1d" stroke-width="6"/></svg>`],
    ["#6b1d17", ""],
  ];
  const ref = placeChar("f3-lia", "lia", { x: 560, y: 3000, h: 2800, propR: "phone_up" });
  let h = "";
  panels.forEach(([col, svg], i) => {
    h += `<div id="f3-p${i}" class="panel" style="background:${col};opacity:0">${i === 3 ? `<div class="refl-big">${ref.html}<div class="refl-tint"></div></div>` : svg}</div>`;
  });
  s.layer(h);
  s.tl(`tl.to("#f3-lia-aR",{rotation:20,svgOrigin:"296 305",duration:0.01},T);tl.to("#f3-lia-fR",{rotation:150,svgOrigin:"300 470",duration:0.01},T);tl.set("#f3-lia-mo > g",{opacity:0},T);tl.set("#f3-lia-m-smirk",{opacity:1},T);`);
  const durs = [1.25, 1.0, 0.8, 0.65, 0.5, 0.42, 0.34, 0.28, 0.24, 0.2, 0.18, 0.16, 0.15, 0.14, 0.13];
  let t = 0;
  durs.forEach((d, k) => {
    const i = k % 4;
    s.tl(`tl.set("#f3-p0,#f3-p1,#f3-p2,#f3-p3",{opacity:0},T+${t.toFixed(3)});tl.set("#f3-p${i}",{opacity:1},T+${t.toFixed(3)});tl.fromTo("#f3-p${i} > *",{scale:1.0},{scale:1.12,duration:${(d - 0.01).toFixed(3)},ease:"none",immediateRender:false},T+${t.toFixed(3)});`);
    if (k < 8) s.sfx(t, "heart", 0.35, { dur: Math.min(d, 0.9) });
    t += d;
  });
  s.voiceOnly(0.0, "L24fx");
  s.minDur = t;
});

// ============================================================ G — A EXPLOSÃO
f.scene("explosao");
const ANGER = (s, a) => ({
  flush: (t, op) => s.tl(`tl.to("#${a.id}-flush",{opacity:${op},duration:0.35},T+${t.toFixed(3)});`),
  vein: (t, dur) => { const n = Math.max(1, Math.floor(dur / 0.36)); s.tl(`tl.set("#${a.id}-vein",{opacity:1},T+${t.toFixed(3)});tl.fromTo("#${a.id}-veinS",{scale:0.75},{scale:1.3,svgOrigin:"262 70",duration:0.18,ease:"power2.out",yoyo:true,repeat:${2 * n - 1},immediateRender:false},T+${t.toFixed(3)});`); },
  steam: (t, dur) => { const n = Math.max(1, Math.floor(dur / 0.62)); for (const k of ["L", "R"]) s.tl(`tl.set("#${a.id}-steam${k}",{opacity:1},T+${t.toFixed(3)});tl.fromTo("#${a.id}-steam${k} circle",{y:0,opacity:1},{y:-50,opacity:0,duration:0.5,ease:"power1.out",stagger:0.06,repeat:${n - 1},immediateRender:false},T+${t.toFixed(3)});`); },
  stomp: (t) => { a.move(t, { y: -34 }, 0.08, "power2.out").move(t + 0.08, { y: 0 }, 0.07, "power2.in"); s.sfx(t + 0.15, "thud", 0.7); s.shake(t + 0.15, 0.22, 16); },
  fist: (t) => { a.at(t, { aR: [-35, -150], d: 0.1 }).at(t + 0.12, { aR: [-30, -70], d: 0.07, ease: "power3.in" }); s.sfx(t + 0.19, "thud", 0.5); },
  pant: (t, d) => { s.tl(`tl.set("#${a.id}-mo > g",{opacity:0},T+${t.toFixed(3)});tl.set("#${a.id}-m-open",{opacity:1},T+${t.toFixed(3)});tl.fromTo("#${a.id}-box",{scaleY:1},{scaleY:1.035,transformOrigin:"50% 100%",duration:${(d / 6).toFixed(3)},ease:"sine.inOut",yoyo:true,repeat:5,immediateRender:false},T+${t.toFixed(3)});`); },
});
f.shot("g1", { tail: 0.25 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, {});
  s.layer(`<div id="g1-red" class="red"></div>`);
  const A = ANGER(s, nico);
  for (const a of [lia, cida]) a.at(0, { mood: "shocked", look: [0, 2], aL: [-10, -30], aR: [-10, -30] });
  beto.at(0, { mood: "happy", look: [-10, 2], aL: [12, -45] });
  nico.at(0, { mood: "furious", look: [0, 2], aL: [20, -30], aR: [20, -30] });
  // [line, camera scale, pause after, extra]
  const plan = [["X01", 1.25, 0.45], ["X02", 1.38, 0.2], ["X03", 1.52, 0.25, "vein"], ["X04", 1.7, 0.1, "beto"],
    ["X05", 1.85, 0.25, "fist"], ["X06", 2.0, 0.15, "stomp+steam"], ["X07", 2.15, 0.85, "pant"],
    ["X08", 2.3, 0.2], ["X09", 2.5, 0.15], ["X10", 2.75, 0.2, "fist+stomp"]];
  let t = 0.1, k = 0;
  for (const [L, sc, gap, extra = ""] of plan) {
    const d = LINES[L].dur;
    nico.say(t, L);
    nico.at(t, { mood: "furious", aL: k % 2 ? [60, -80] : [45, -30], aR: k % 2 ? [40, -30] : [65, -90], d: 0.12 });
    s.cam(t, sc, 270, 760 - k * 8);
    if (k >= 1) s.shake(t, d, Math.min(20, 4 + k * 1.6));
    A.flush(t, Math.min(0.38, 0.06 + k * 0.035));
    if (extra.includes("vein")) A.vein(t, 40);
    if (extra.includes("steam")) A.steam(t, 30);
    if (extra.includes("stomp")) A.stomp(t + (extra.startsWith("fist") ? d - 0.3 : 0));
    if (extra.includes("fist")) A.fist(t + d * 0.45);
    t += d;
    if (extra === "beto") { // Beto drops the slice
      const tb = t + 0.05;
      beto.at(tb, { mood: "shocked", aL: [10, -10], d: 0.1 });
      s.tl(`tl.set("#g1-beto-pL",{opacity:0},T+${tb.toFixed(3)});`);
      s.sfx(tb, "pop", 0.25);
      s.cam(tb, 1.9, 900, 860);
      t = tb + 0.7;
      k++;
      continue;
    }
    if (extra === "pant") A.pant(t + 0.05, gap - 0.1);
    t += gap;
    k++;
  }
  s.tl(`tl.fromTo("#g1-red",{opacity:0},{opacity:0.45,duration:0.2},T);tl.to("#g1-red",{opacity:0.72,duration:${(t - 0.5).toFixed(2)},ease:"none"},T+0.3);`);
  s.flash(0.0, "#ff2a1a");
  s.minDur = t;
});
f.shot("g2", { tail: 0.25 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { pizza: false, phone: true });
  s.layer(`<div class="red" style="opacity:0.72"></div>`);
  cida.at(0, { mood: "worried", look: [-6, 2], aL: [-25, -120] }).say(0.1, "L28");
  cida.set(0, { scale: 1 }).move(0.1, { scale: 0.93, transformOrigin: "50% 100%" }, 0.6);
  lia.at(0, { mood: "shocked", look: [8, 2] });
  s.cam(0, 2.2, 500, 860);
});
f.shot("g3", { tail: 0.4 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { pizza: false, phone: true });
  s.layer(`<div class="red" style="opacity:0.78"></div>`);
  const A = ANGER(s, nico);
  nico.at(0, { mood: "furious", look: [0, 2], aL: [60, -80], aR: [65, -90] });
  s.tl(`tl.set("#g3-nico-flush",{opacity:0.4},T);`);
  A.vein(0, 14); A.steam(0, 14);
  const plan = [["X11", 3.0, 0.2, "stomp"], ["X12", 3.15, 0.2, ""], ["X13", 3.3, 0, "fist"]];
  let t = 0.08, k = 0;
  for (const [L, sc, gap, extra] of plan) {
    const d = LINES[L].dur;
    nico.say(t, L);
    nico.at(t, { mood: "furious", aL: k % 2 ? [60, -80] : [45, -30], aR: k % 2 ? [40, -30] : [65, -90], d: 0.12 });
    s.cam(t, sc, 270, 700);
    s.shake(t, d, 18 + k * 4);
    if (extra === "stomp") A.stomp(t);
    if (extra === "fist") A.fist(t + d * 0.55);
    t += d + gap; k++;
  }
  s.minDur = t;
});

// ============================================================ H — A CÂMERA
f.scene("camera");
f.shot("h1", { tail: 0.3 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { pizza: false, phone: true });
  lia.at(0, { mood: "cold", look: [10, -2], aR: [-15, -40] });
  lia.at(0.25, { aR: [-40, -165], d: 0.35, ease: "back.out(1.4)" });
  nico.at(0, { mood: "furious", look: [-10, 2], aL: [60, -80], aR: [65, -90] });
  nico.at(0.55, { mood: "shocked", aL: [0, 0], aR: [0, 0], d: 0.12 });
  cida.at(0, { mood: "worried", look: [-6, 2] }); beto.at(0, { mood: "sad", look: [-10, 2] });
  lia.say(0.9, "L30");
  s.cam(0, 1.1, 540, 1060);
});
f.shot("h2", { tail: 0.25 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { pizza: false, phone: true });
  lia.at(0, { mood: "cold", look: [10, -2], aR: [-40, -165] });
  nico.at(0, { mood: "cold", look: [-12, 4] }).say(0.1, "L31");
  s.cam(0, 2.1, 270, 760);
});
f.shot("h3", { tail: 0.45 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { pizza: false, phone: true });
  lia.at(0, { mood: "smug", look: [10, -4], aR: [-40, -165] }).say(0.15, "L32");
  s.cam(0, 2.6, 715, 900);
});
f.shot("h4", { tail: 1.15 }, (s) => {
  const { lia, cida, beto, nico } = NIGHT(s, { pizza: false, phone: true });
  nico.at(0, { mood: "cold", look: [0, 0] }).say(0.5, "L33");
  s.over(`<div class="rec"><div class="rec-top"><i></i>REC <span>00:00:07</span></div></div>`);
  s.sfx(0.05, "ping", 0.35);
  s.cam(0, 2.9, 270, 700).cam(0.4, 3.1, 270, 700, 2.4, "power1.inOut");
});
f.shot("end", { dur: 2.9 }, (s) => {
  s.layer(`<div class="endcard"><div id="end-logo" class="logo big"><span>NICO</span></div><div id="end-sub" class="end-sub">EP. 01 · VALEU, BETO!</div><div id="end-next" class="end-next">EP. 02 — VALEU, NICO!</div></div>`);
  s.tl(`tl.fromTo("#end-logo",{scale:2.2,opacity:0,rotation:-14},{scale:1,opacity:1,rotation:-6,duration:0.3,ease:"back.out(1.8)"},T+0.05);
    tl.fromTo("#end-sub",{opacity:0,y:24},{opacity:1,y:0,duration:0.3,ease:"power3.out"},T+0.35);
    tl.fromTo("#end-next",{opacity:0},{opacity:1,duration:0.25},T+0.55);`);
  s.sfx(0.07, "thud", 0.45);
});

// ============================================================ WRITE FILES
const CSS = fs.readFileSync(path.join(ROOT, "tools/scene.css"), "utf8");
const FPS = 30;
function typeCode(spec, T0, backwards) {
  const { el, text, t0, dt } = spec;
  let c = "";
  const n = [...text].length;
  for (let i = 0; i <= n; i++) {
    const shown = backwards ? [...text].slice(0, n - i).join("") : [...text].slice(0, i).join("");
    c += `tl.set("${el}",{textContent:${JSON.stringify(shown)}},${(T0 + t0 + i * dt).toFixed(3)});`;
  }
  return c;
}
function lipCode(cid, L, T) {
  const vis = JSON.parse(fs.readFileSync(path.join(ROOT, "assets/voice/visemes.json")))[L];
  return vis.map(([t, st]) => `tl.set("#${cid}-mo > g",{opacity:0},${(T + t).toFixed(3)});tl.set("#${cid}-m-${st === "closed" ? "smirk" : st}",{opacity:1},${(T + t).toFixed(3)});`).join("");
}

fs.mkdirSync(path.join(ROOT, "compositions"), { recursive: true });
const hosts = [];
for (const sc of f.scenes) {
  const scDur = sc.shots.reduce((a, s) => a + s.dur, 0);
  let html = "", code = "", z = 1;
  for (const s of sc.shots) {
    const T = s.t0;
    html += `<div id="${s.id}" class="clip shot" data-start="${T.toFixed(3)}" data-duration="${s.dur.toFixed(3)}" data-track-index="0" style="z-index:${z++}">`;
    html += `<div id="${s.id}-cam" class="cam"><div id="${s.id}-shk" class="shk">`;
    html += s.layers.join("");
    if (s.frames) for (let k = 0; k < s.frames.n; k++) html += `<img id="${s.id}-fr${k}" class="bg" src="assets/seq/${s.frames.dir}/f${String(k + 1).padStart(2, "0")}.webp" style="opacity:0" alt="">`;
    html += s.actors.map((a) => a.html).join("");
    html += `</div></div>${(s.overs || []).join("")}<div id="${s.id}-fl" class="flash"></div></div>`;
    if (s.frames) for (let k = 0; k < s.frames.n; k++) {
      code += `tl.set("#${s.id}-fr${k}",{opacity:1},${(T + k / 30).toFixed(3)});`;
      if (k < s.frames.n - 1) code += `tl.set("#${s.id}-fr${k}",{opacity:0},${(T + (k + 1) / 30).toFixed(3)});`;
    }
    // camera
    const keys = s.camKeys.length ? s.camKeys : [[0, 1, 540, 960, 0, "none"]];
    for (const [t, sc2, fx, fy, d, ease] of keys) {
      const [x, y] = camXY(sc2, fx, fy);
      const dd = Math.min(d, s.dur - t - 0.02);
      if (d > 0 && dd > 0.05) code += `tl.to("#${s.id}-cam",{x:${x},y:${y},scale:${sc2},duration:${dd.toFixed(3)},ease:"${ease}"},${(T + t).toFixed(3)});`;
      else if (d > 0) continue;
      else code += `tl.set("#${s.id}-cam",{x:${x},y:${y},scale:${sc2},transformOrigin:"0 0"},${(T + t).toFixed(3)});`;
    }
    for (const [t, d, amp] of s.shakes || []) {
      const R = rng(Math.round((T + t) * 1000));
      const tgt = `#${s.id}-shk`;
      for (let k = 0; k * (1 / 24) < d; k++) {
        const fall = 1 - k / (d * 24);
        code += `tl.to("${tgt}",{x:${((R() * 2 - 1) * amp * fall).toFixed(1)},y:${((R() * 2 - 1) * amp * fall).toFixed(1)},duration:${(1 / 24).toFixed(4)},ease:"none"},${(T + t + k / 24).toFixed(3)});`;
      }
      code += `tl.to("${tgt}",{x:0,y:0,duration:0.04},${Math.min(T + t + d, T + s.dur - 0.06).toFixed(3)});`;
    }
    for (const [t, col] of s.flashes || []) code += `tl.set("#${s.id}-fl",{backgroundColor:"${col}"},${(T + t).toFixed(3)});tl.fromTo("#${s.id}-fl",{opacity:0.95},{opacity:0,duration:0.22,ease:"power2.out",immediateRender:false},${(T + t).toFixed(3)});`;
    for (const fn of s.code) code += fn.replace(/\bT\b/g, T.toFixed(3)) + "\n";
    if (s.typed) code += typeCode(s.typed, T, false);
    if (s.untyped) code += typeCode(s.untyped, T, true);
    for (const [cid, L, t] of s.lipInner || []) code += lipCode(cid, L, T + t);
    if (s.vid) {
      code += `tl.fromTo("#${s.vid}-prog",{scaleX:${s.id === "e1" ? 0.05 : s.id === "e2" ? 0.3 : 0.45}},{scaleX:${s.id === "e1" ? 0.3 : s.id === "e2" ? 0.45 : 0.75},duration:${s.dur},ease:"none",transformOrigin:"0 50%"},${T.toFixed(3)});`;
    }
    for (const a of s.actors) code += a.finish(s.dur) + "\n";
  }
  const file = `<template>
<style>
${CSS}
#root{position:absolute;inset:0;overflow:hidden;background:#1b1414}
</style>
<div id="root" data-composition-id="${sc.id}" data-width="1080" data-height="1920">
${html}
</div>
<script>
(function(){
const tl = gsap.timeline({ paused: true });
${code}
window.__timelines["${sc.id}"] = tl;
})();
</script>
</template>
`;
  fs.writeFileSync(path.join(ROOT, `compositions/${sc.id}.html`), file);
  hosts.push({ id: sc.id, t0: sc.t0, dur: scDur });
}

// captions composition
const total = Math.round(f.t * 1000) / 1000;
let capHtml = "", capCode = "";
f.caps.forEach((c, i) => {
  const next = f.caps[i + 1];
  let d = c.d;
  if (next && next.t < c.t + d) d = next.t - c.t;
  const cls = c.kind === "off" ? "cap off" : c.kind === "shout" ? "cap shout" : c.kind === "echo" ? "cap echo" : "cap";
  capHtml += `<div id="cap${i}" class="clip capw" data-start="${c.t.toFixed(3)}" data-duration="${Math.max(0.2, d).toFixed(3)}" data-track-index="0"><div id="cap${i}-t" class="${cls}">${capHTML(c.text)}</div></div>\n`;
  capCode += `tl.fromTo("#cap${i}-t",{scale:0.82,opacity:0},{scale:1,opacity:1,duration:0.12,ease:"back.out(2.2)"},${c.t.toFixed(3)});\n`;
});
fs.writeFileSync(path.join(ROOT, "compositions/captions.html"), `<template>
<style>
${fs.readFileSync(path.join(ROOT, "tools/captions.css"), "utf8")}
</style>
<div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
${capHtml}</div>
<script>
(function(){
const tl = gsap.timeline({ paused: true });
${capCode}
window.__timelines["captions"] = tl;
})();
</script>
</template>
`);

// root
let audio = "";
f.voices.forEach((v, i) => {
  audio += `<audio id="vo-${v.L}" class="clip" src="assets/voice/${v.L}.wav" data-start="${v.t.toFixed(3)}" data-duration="${LINES[v.L].dur.toFixed(3)}" data-track-index="10" data-volume="1"></audio>\n`;
});
const laneEnds = [];
f.sfxs.sort((a, b) => a.t - b.t).forEach((x, i) => {
  const src = `assets/sfx/${x.src}.wav`;
  const d = Math.min(x.dur || 99, mediaDur(src), total - x.t);
  let lane = laneEnds.findIndex((e) => e <= x.t);
  if (lane < 0) { lane = laneEnds.length; laneEnds.push(0); }
  laneEnds[lane] = x.t + d;
  audio += `<audio id="sfx-${i}" class="clip" src="${src}" data-start="${Math.max(0, x.t).toFixed(3)}" data-duration="${d.toFixed(3)}" data-track-index="${11 + lane}" data-volume="${x.vol}"></audio>\n`;
});
const hostHtml = hosts.map((h, i) => `<div id="${h.id}" data-composition-id="${h.id}" data-composition-src="compositions/${h.id}.html" data-start="${h.t0.toFixed(3)}" data-duration="${h.dur.toFixed(3)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:${i + 1}"></div>`).join("\n");
fs.writeFileSync(path.join(ROOT, "index.html"), `<!doctype html>
<html lang="pt-BR" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>NICO — EP. 01 Valeu, Beto!</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #1b1414; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total.toFixed(3)}" data-width="1080" data-height="1920">
${hostHtml}
<div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${total.toFixed(3)}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:100"></div>
${audio}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
fs.writeFileSync(path.join(ROOT, "tools/shots.json"), JSON.stringify(f.scenes.flatMap((sc) => sc.shots.map((x) => ({ id: x.id, t: Math.round(x.absT0 * 1000) / 1000, d: x.dur }))), null, 0));
console.log("film", total, "s;", f.scenes.map((s) => `${s.id}:${s.shots.reduce((a, b) => a + b.dur, 0).toFixed(2)}`).join(" "), "| voices", f.voices.length, "sfx", f.sfxs.length, "caps", f.caps.length);
