// 2D cartoon character rig (SVG) for NICO EP01.
// Style: flat colour, thick warm-black outline, one shade tone on clothes, big eyes.
// Box: 400 x 1000 units, feet at y=1000. Parts get ids `${id}-xxx` so GSAP can drive them
// (always with svgOrigin, never with a transform attribute on the animated node).

export const INK = "#2a1f1d";
const OW = 8; // outline width in rig units

export const CAST = {
  nico: { skin: "#8d5a3b", hair: "short", hairC: "#1d1513", shirt: "#8fb3d9", bottom: "shorts", bottomC: "#3e6b4f", feet: "bare", build: 1, stubble: true },
  nico_pm: { skin: "#8d5a3b", hair: "short", hairC: "#1d1513", shirt: "#2b2b30", bottom: "pants", bottomC: "#4b5563", feet: "boots", build: 1, stubble: true },
  lia: { skin: "#c98d66", hair: "long", hairC: "#3b2219", shirt: "#f07a6a", bottom: "shorts", bottomC: "#4a74b8", feet: "chinelo", sole: "#f2b84b", build: 0.9, earrings: true, lashes: true },
  beto: { skin: "#a86b45", hair: "cap", hairC: "#1d1513", capC: "#c0392b", shirt: "#8fc93a", tank: true, bottom: "shorts", bottomC: "#2b2b30", stripe: true, feet: "bare", build: 0.86, mustache: "thin" },
  cida: { skin: "#c98d66", hair: "bun", hairC: "#b8b8bf", shirt: "#9b6fc9", dress: true, dots: "#f2d35b", apron: "#f4f1e8", feet: "chinelo", sole: "#3e6fb8", build: 1.2, glasses: true, lashes: true },
  ze: { skin: "#e0b48c", hair: "baker", hairC: "#8a8a8f", shirt: "#f4f4f2", apron: "#ffffff", bottom: "pants", bottomC: "#5b5d66", feet: "shoes", build: 1.22, mustache: "big" },
  andre: { skin: "#5c3a26", hair: "buzz", hairC: "#1d1513", shirt: "#5e7491", pm: true, bottom: "pants", bottomC: "#2f3640", feet: "boots", build: 1.05 },
  cli1: { skin: "#e0b48c", hair: "long", hairC: "#a5622f", shirt: "#6fb7c9", bottom: "pants", bottomC: "#3b4a66", feet: "shoes", build: 0.95, earrings: true, lashes: true },
  cli2: { skin: "#7a4b33", hair: "buzz", hairC: "#1d1513", shirt: "#f2b84b", bottom: "pants", bottomC: "#2b2b30", feet: "shoes", build: 1.1 },
  cli3: { skin: "#c98d66", hair: "bald", hairC: "#5b4a40", shirt: "#c96f9b", bottom: "pants", bottomC: "#5b5d66", feet: "shoes", build: 1.15, mustache: "thin" },
};

export function shade(hex, k = 0.8) {
  const h = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k));
  return "#" + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
}

// pose -> vertical offset of the upper body and the legs drawing
const POSE_OFF = { stand: 0, sit: 175, floor: 330, kneel: 255 };

function limb(x1, y1, x2, y2, w, col) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w + OW * 2}" stroke-linecap="round"/>` +
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}

function foot(cx, cy, s, flip) {
  const sk = s.skin;
  if (s.feet === "boots" || s.feet === "shoes") {
    const c = s.feet === "boots" ? "#1f2026" : "#3b3b44";
    return `<path d="M${cx - 30},${cy + 18} Q${cx - 32},${cy - 14} ${cx},${cy - 16} Q${cx + 34},${cy - 14} ${cx + 36 * (flip ? 1 : 1)},${cy + 18} Z" fill="${c}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  }
  let out = "";
  if (s.feet === "chinelo") out += `<ellipse cx="${cx}" cy="${cy + 16}" rx="36" ry="10" fill="${s.sole}" stroke="${INK}" stroke-width="${OW}"/>`;
  out += `<ellipse cx="${cx}" cy="${cy + 4}" rx="26" ry="15" fill="${sk}" stroke="${INK}" stroke-width="${OW}"/>`;
  if (s.feet === "chinelo") out += `<path d="M${cx - 16},${cy + 10} L${cx},${cy - 6} L${cx + 16},${cy + 10}" fill="none" stroke="${s.sole}" stroke-width="7" stroke-linecap="round"/>`;
  return out;
}

function legs(s, pose) {
  const sk = s.skin, bc = s.bottomC || s.shirt;
  const long = s.bottom === "pants";
  if (pose === "stand") {
    let o = "";
    for (const x of [158, 242]) {
      if (long) o += limb(x, 610, x, 955, 50, bc);
      else o += limb(x, 700, x, 960, 38, sk);
    }
    o += foot(158, 965, s) + foot(242, 965, s, true);
    return o;
  }
  if (pose === "sit") { // seated on a chair/sofa, knees towards camera
    let o = "";
    for (const x of [156, 244]) {
      o += limb(x, 800, x + (x < 200 ? -6 : 6), 840, 70, long || s.dress ? (s.dress ? s.shirt : bc) : bc); // thighs foreshortened
      o += limb(x + (x < 200 ? -6 : 6), 860, x + (x < 200 ? -8 : 8), 958, 40, long ? bc : sk);
    }
    o += foot(148, 965, s) + foot(252, 965, s, true);
    return o;
  }
  if (pose === "floor") { // sitting on the floor, knees up in front of the body, feet flat
    const lc = long ? bc : sk, shc = long ? bc : (s.bottomC || s.shirt);
    let o = "";
    for (const [hx, kx, fx] of [[165, 70, 58], [235, 330, 342]]) {
      o += limb(kx, 770, fx, 968, 40, lc);                       // shin
      o += limb(hx, 945, kx, 770, 54, lc);                       // thigh
      o += `<ellipse cx="${kx}" cy="770" rx="30" ry="28" fill="${lc}" stroke="${INK}" stroke-width="${OW}"/>`;
      o += `<ellipse cx="${fx}" cy="980" rx="30" ry="15" fill="${sk}" stroke="${INK}" stroke-width="${OW}"/>`;
    }
    return o;
  }
  if (pose === "kneel") { // knees on the floor, soles peeking out behind
    const shc = long ? bc : (s.bottomC || s.shirt);
    let o = "";
    for (const [fx] of [[96], [304]]) o += `<ellipse cx="${fx}" cy="992" rx="24" ry="13" fill="${sk}" stroke="${INK}" stroke-width="${OW}"/>`;
    for (const [hx, kx] of [[166, 146], [234, 254]]) {
      o += limb(hx, 950, kx, 978, 52, long ? bc : sk);
      o += `<ellipse cx="${kx}" cy="984" rx="36" ry="21" fill="${long ? bc : sk}" stroke="${INK}" stroke-width="${OW}"/>`;
    }
    return o;
  }
  return "";
}

function torso(s, id) {
  const b = s.build || 1, cx = 200;
  const sw = 92 * b, ww = (s.build > 1.1 ? 100 : 80) * b; // shoulder and waist half-widths
  const top = 290, bot = s.dress ? 800 : 610;
  const sc = shade(s.shirt);
  let o = "";
  // neck
  o += `<rect x="178" y="232" width="44" height="70" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/>`;
  const belly = s.build > 1.1 ? `C${cx + ww + 30},${480} ${cx + ww + 20},${560} ${cx + ww},${bot}` : `L${cx + ww},${bot}`;
  const bellyL = s.build > 1.1 ? `C${cx - ww - 20},${560} ${cx - ww - 30},${480} ${cx - sw - 6},${top + 46}` : `L${cx - sw - 6},${top + 46}`;
  const body = s.dress
    ? `M${cx - sw},${top} Q${cx},${top - 14} ${cx + sw},${top} L${cx + sw + 6},${top + 46} C${cx + ww + 30},480 ${cx + ww + 10},560 ${cx + ww + 40},${bot} L${cx - ww - 40},${bot} C${cx - ww - 10},560 ${cx - ww - 30},480 ${cx - sw - 6},${top + 46} Z`
    : `M${cx - sw},${top} Q${cx},${top - 14} ${cx + sw},${top} L${cx + sw + 6},${top + 46} ${belly} L${cx - ww},${bot} ${bellyL} Z`;
  o += `<clipPath id="${id}-tc"><path d="${body}"/></clipPath>`;
  o += `<path d="${body}" fill="${s.shirt}"/>`;
  o += `<rect x="${cx + 12}" y="${top - 20}" width="200" height="${bot - top + 40}" fill="${sc}" clip-path="url(#${id}-tc)"/>`;
  if (s.dots) for (let i = 0; i < 26; i++) {
    const x = cx - 120 + ((i * 53) % 240), y = top + 40 + ((i * 97) % (bot - top - 60));
    o += `<circle cx="${x}" cy="${y}" r="9" fill="${s.dots}" clip-path="url(#${id}-tc)"/>`;
  }
  if (s.apron) o += `<path d="M${cx - 70},${top + 70} L${cx + 70},${top + 70} L${cx + 85},${bot - (s.dress ? 30 : 10)} L${cx - 85},${bot - (s.dress ? 30 : 10)} Z" fill="${s.apron}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round" clip-path="url(#${id}-tc)"/>`;
  if (s.tank) o += `<path d="M${cx - 60},${top - 6} Q${cx},${top + 70} ${cx + 60},${top - 6}" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/>`;
  else o += `<path d="M${cx - 32},${top - 8} Q${cx},${top + 34} ${cx + 32},${top - 8}" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/>`;
  if (s.pm) {
    o += `<rect x="${cx - 70}" y="${top + 60}" width="34" height="40" rx="4" fill="#f2b84b" stroke="${INK}" stroke-width="5"/>`;
    o += `<line x1="${cx}" y1="${top + 20}" x2="${cx}" y2="${bot}" stroke="${INK}" stroke-width="4"/>`;
  }
  o += `<path d="${body}" fill="none" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  if (!s.dress && s.bottom === "shorts") {
    const sh = shade(s.bottomC);
    o += `<path d="M${cx - ww - 4},${bot - 10} L${cx + ww + 4},${bot - 10} L${cx + ww + 12},720 L${cx + 6},720 L${cx},660 L${cx - 6},720 L${cx - ww - 12},720 Z" fill="${s.bottomC}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
    o += `<path d="M${cx + 8},${bot - 4} L${cx + ww},${bot - 4} L${cx + ww + 7},714 L${cx + 12},714 Z" fill="${sh}"/>`;
    if (s.stripe) o += `<line x1="${cx - ww - 2}" y1="${bot}" x2="${cx - ww - 8}" y2="714" stroke="#ffffff" stroke-width="8"/><line x1="${cx + ww + 2}" y1="${bot}" x2="${cx + ww + 8}" y2="714" stroke="#ffffff" stroke-width="8"/>`;
  }
  if (!s.dress && s.bottom === "pants") {
    o += `<path d="M${cx - ww - 4},${bot - 10} L${cx + ww + 4},${bot - 10} L${cx + ww + 6},660 L${cx - ww - 6},660 Z" fill="${s.bottomC}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
    o += `<line x1="${cx - ww}" y1="${bot - 6}" x2="${cx + ww}" y2="${bot - 6}" stroke="${shade(s.bottomC, 0.7)}" stroke-width="10"/>`;
  }
  return o;
}

const PROPS = {
  broom: `<line x1="0" y1="-210" x2="0" y2="260" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><line x1="0" y1="-210" x2="0" y2="260" stroke="#e3b35a" stroke-width="12" stroke-linecap="round"/>` +
    `<path d="M-60,250 L60,250 L74,320 L-74,320 Z" fill="#b8873f" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><rect x="-62" y="236" width="124" height="22" rx="6" fill="#c0392b" stroke="${INK}" stroke-width="7"/>` +
    `<path d="M-50,272 L-56,312 M-20,272 L-22,314 M10,272 L10,314 M40,272 L46,312" stroke="#8a5f2a" stroke-width="5"/>`,
  pa: `<line x1="0" y1="-10" x2="0" y2="170" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><line x1="0" y1="-10" x2="0" y2="170" stroke="#2f6db5" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M-80,170 L80,170 L70,240 L-70,240 Z" fill="#2f6db5" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-70,232 L70,232" stroke="#6fa2e6" stroke-width="8"/>`,
  phone: `<rect x="-26" y="-58" width="52" height="96" rx="10" fill="#22232a" stroke="${INK}" stroke-width="7"/><rect x="-19" y="-49" width="38" height="76" rx="5" fill="#7cc3ff"/>`,
  phone_up: `<rect x="-34" y="-120" width="68" height="124" rx="12" fill="#22232a" stroke="${INK}" stroke-width="7"/><circle cx="-12" cy="-100" r="7" fill="#3b4a66"/><circle cx="-12" cy="-100" r="3" fill="#7cc3ff"/>`,
  baguette: `<g transform="rotate(-70)"><rect x="-140" y="-20" width="280" height="40" rx="20" fill="#e2a14a" stroke="${INK}" stroke-width="7"/><path d="M-90,-10 l20,18 M-30,-10 l20,18 M30,-10 l20,18 M90,-10 l20,18" stroke="#b5752f" stroke-width="6" stroke-linecap="round"/></g>`,
  bread: `<ellipse cx="0" cy="-8" rx="46" ry="30" fill="#e2a14a" stroke="${INK}" stroke-width="7"/><path d="M-22,-24 q22,16 44,0" fill="none" stroke="#b5752f" stroke-width="6"/>`,
  bread_squish: `<path d="M-50,-10 q12,-26 26,-8 q12,-24 26,-6 q14,-22 26,-2 q16,8 -4,22 q-30,10 -70,4 q-20,-6 -4,-10z" fill="#e2a14a" stroke="${INK}" stroke-width="7"/>`,
  pizza: `<path d="M0,0 L-50,-150 Q0,-172 50,-150 Z" fill="#f2c14e" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M-50,-150 Q0,-172 50,-150 L46,-138 Q0,-158 -46,-138Z" fill="#c98a3a"/><circle cx="-10" cy="-100" r="11" fill="#c0392b"/><circle cx="14" cy="-62" r="10" fill="#c0392b"/><circle cx="-4" cy="-34" r="8" fill="#c0392b"/><circle cx="20" cy="-120" r="9" fill="#c0392b"/>`,
  ps5: `<g transform="rotate(8)"><path d="M-30,-150 L-60,-160 L-50,160 L-22,150 Z" fill="#f7f7f5" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><rect x="-24" y="-150" width="48" height="300" rx="8" fill="#22232a" stroke="${INK}" stroke-width="7"/><path d="M30,-150 L60,-160 L50,160 L22,150 Z" fill="#f7f7f5" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>`,
};

function arm(s, id, side, prop) {
  // left arm drawn on screen-left; the right one is the mirror (x -> 400 - x)
  const sx = side === "L" ? 104 - (s.build - 1) * 70 : 296 + (s.build - 1) * 70;
  const dir = side === "L" ? -1 : 1;
  const ex = sx + dir * 4, ey = 470, hx = sx + dir * 6, hy = 612;
  const sleeve = s.tank ? s.skin : s.shirt;
  let o = `<g id="${id}-a${side}">`;
  o += limb(sx, 305, ex, ey, 40, s.skin);
  if (!s.tank) o += limb(sx, 302, sx + dir * 2, 360, 48, sleeve);
  if (s.pm || (s.bottom === "pants" && s.feet === "boots" && !s.tank && s.shirt === "#2b2b30")) {}
  o += `<g id="${id}-f${side}">`;
  o += limb(ex, ey, hx, hy - 10, 36, s.skin);
  o += `<circle cx="${hx}" cy="${hy}" r="25" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/>`;
  if (prop && PROPS[prop]) o += `<g id="${id}-p${side}"><g transform="translate(${hx},${hy})">${PROPS[prop]}</g></g>`;
  o += `</g></g>`;
  return { svg: o, shoulder: [sx, 305], elbow: [ex, ey], hand: [hx, hy] };
}

function hair(s, part) {
  const c = s.hairC;
  const st = `fill="${c}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"`;
  if (part === "back") {
    if (s.hair === "long") return `<path d="M98,150 C70,250 80,360 110,400 C140,380 150,330 150,300 L250,300 C250,330 260,380 290,400 C320,360 330,250 302,150 C300,60 100,60 98,150 Z" ${st}/>`;
    if (s.hair === "bun") return `<circle cx="200" cy="38" r="40" ${st}/>`;
    return "";
  }
  if (s.hair === "short") return `<path d="M112,150 C104,72 150,42 200,42 C252,42 296,72 288,150 C280,122 262,104 240,108 C222,96 182,94 164,106 C140,102 120,120 112,150 Z" ${st}/>`;
  if (s.hair === "buzz") return `<path d="M114,138 C112,74 152,50 200,50 C248,50 288,74 286,138 C266,106 232,98 200,98 C168,98 134,106 114,138 Z" ${st}/>`;
  if (s.hair === "long") return `<path d="M108,170 C96,80 150,44 210,46 C262,48 300,86 294,170 C276,120 250,96 214,92 C200,120 160,128 120,128 C114,140 110,155 108,170 Z" ${st}/>`;
  if (s.hair === "bun") return `<path d="M110,150 C104,78 150,52 200,52 C250,52 296,78 290,150 C270,110 240,98 200,98 C160,98 130,110 110,150 Z" ${st}/>`;
  if (s.hair === "cap") return `<path d="M108,140 C108,62 150,36 200,36 C250,36 292,62 292,140 C260,124 140,124 108,140 Z" fill="${s.capC}" stroke="${INK}" stroke-width="${OW}"/>` +
    `<path d="M150,44 C170,20 230,20 250,44" fill="none" stroke="${INK}" stroke-width="5"/><rect x="186" y="30" width="28" height="12" rx="5" fill="${shade(s.capC, 0.7)}" stroke="${INK}" stroke-width="5"/>`;
  if (s.hair === "baker") return `<path d="M118,112 C100,60 140,20 170,40 C180,0 240,0 244,38 C270,16 310,58 282,112 Z" fill="#ffffff" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/><rect x="116" y="100" width="168" height="34" rx="8" fill="#f4f4f2" stroke="${INK}" stroke-width="${OW}"/>`;
  if (s.hair === "bald") return `<path d="M112,165 C108,140 116,128 124,124 L124,175 Z M288,165 C292,140 284,128 276,124 L276,175 Z" ${st}/>`;
  return "";
}

function face(s, id) {
  const sk = s.skin;
  let o = "";
  // eyes with clipped lids
  for (const [k, ex] of [["L", 164], ["R", 236]]) {
    o += `<clipPath id="${id}-ec${k}"><circle cx="${ex}" cy="150" r="27"/></clipPath>`;
    o += `<circle cx="${ex}" cy="150" r="27" fill="#ffffff" stroke="${INK}" stroke-width="${OW}"/>`;
    o += `<g clip-path="url(#${id}-ec${k})"><g id="${id}-pu${k}"><circle cx="${ex}" cy="153" r="11" fill="#1d1513"/><circle cx="${ex + 4}" cy="149" r="3.5" fill="#ffffff"/></g>`;
    o += `<rect id="${id}-lid${k}" x="${ex - 30}" y="121" width="60" height="0" fill="${sk}"/><line id="${id}-lidl${k}" x1="${ex - 30}" y1="121" x2="${ex + 30}" y2="121" stroke="${INK}" stroke-width="6" opacity="0"/></g>`;
    o += `<circle cx="${ex}" cy="150" r="27" fill="none" stroke="${INK}" stroke-width="${OW}"/>`;
    if (s.lashes) o += `<path d="M${ex + (k === "L" ? -24 : 24)},${136} l${k === "L" ? -12 : 12},-8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
  }
  // brows (rotated per mood)
  o += `<g id="${id}-bL"><line x1="140" y1="112" x2="186" y2="112" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>`;
  o += `<g id="${id}-bR"><line x1="214" y1="112" x2="260" y2="112" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>`;
  if (s.glasses) o += `<circle cx="164" cy="150" r="36" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="236" cy="150" r="36" fill="none" stroke="${INK}" stroke-width="7"/><line x1="192" y1="146" x2="208" y2="146" stroke="${INK}" stroke-width="7"/>`;
  o += `<path d="M200,168 Q190,196 206,198" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  if (s.stubble) o += `<path d="M128,205 C140,252 260,252 272,205 C250,240 150,240 128,205 Z" fill="${shade(sk, 0.86)}"/>`;
  // mouths
  const dark = "#5a1f1d";
  const M = {
    closed: `<path d="M178,222 Q200,230 222,222" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    smile: `<path d="M170,214 Q200,244 230,214" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    grin: `<path d="M166,210 Q200,262 234,210 Z" fill="${dark}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M172,213 L228,213 L224,226 L176,226 Z" fill="#ffffff"/>`,
    open: `<ellipse cx="200" cy="226" rx="17" ry="17" fill="${dark}" stroke="${INK}" stroke-width="7"/><ellipse cx="200" cy="234" rx="9" ry="5" fill="#e0625a"/>`,
    wide: `<path d="M166,206 Q200,196 234,206 Q240,262 200,268 Q160,262 166,206 Z" fill="${dark}" stroke="${INK}" stroke-width="7"/><path d="M172,208 L228,208 L224,220 L176,220 Z" fill="#ffffff"/><ellipse cx="200" cy="252" rx="16" ry="8" fill="#e0625a"/>`,
    frown: `<path d="M178,230 Q200,214 222,230" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    smirk: `<path d="M180,224 Q204,232 228,210" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    o: `<ellipse cx="200" cy="226" rx="10" ry="12" fill="${dark}" stroke="${INK}" stroke-width="7"/>`,
    clench: `<rect x="172" y="212" width="56" height="22" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="7"/><line x1="174" y1="223" x2="226" y2="223" stroke="${INK}" stroke-width="4"/><line x1="190" y1="214" x2="190" y2="232" stroke="${INK}" stroke-width="3"/><line x1="210" y1="214" x2="210" y2="232" stroke="${INK}" stroke-width="3"/>`,
  };
  o += `<g id="${id}-mo">`;
  for (const [k, v] of Object.entries(M)) o += `<g id="${id}-m-${k}" opacity="${k === "closed" ? 1 : 0}">${v}</g>`;
  o += `</g>`;
  if (s.mustache === "big") o += `<path d="M150,206 C168,186 192,192 200,200 C208,192 232,186 250,206 C236,214 214,210 200,206 C186,210 164,214 150,206 Z" fill="${s.hairC}" stroke="${INK}" stroke-width="6"/>`;
  if (s.mustache === "thin") o += `<path d="M176,206 Q200,196 224,206" fill="none" stroke="${s.hairC}" stroke-width="7" stroke-linecap="round"/>`;
  return o;
}

export const MOUTHS = ["closed", "smile", "grin", "open", "wide", "frown", "smirk", "o", "clench"];

/** Build one character. opts: {pose, propL, propR, scaleX(-1 to face left)} */
export function charSVG(id, key, opts = {}) {
  const s = CAST[key];
  const pose = opts.pose || "stand";
  const off = POSE_OFF[pose];
  const aL = arm(s, id, "L", opts.propL), aR = arm(s, id, "R", opts.propR);
  let head = "";
  head += hair(s, "back");
  head += `<circle cx="112" cy="162" r="20" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/><circle cx="288" cy="162" r="20" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/>`;
  if (s.earrings) head += `<circle cx="110" cy="200" r="15" fill="none" stroke="#f2b84b" stroke-width="6"/><circle cx="290" cy="200" r="15" fill="none" stroke="#f2b84b" stroke-width="6"/>`;
  const jaw = s.build > 1.15 ? `M110,150 C108,60 150,46 200,46 C250,46 292,60 290,150 C296,238 250,262 200,262 C150,262 104,238 110,150 Z`
    : `M112,150 C110,64 152,46 200,46 C248,46 290,64 288,150 C290,226 252,256 200,258 C148,256 110,226 112,150 Z`;
  head += `<path d="${jaw}" fill="${s.skin}" stroke="${INK}" stroke-width="${OW}"/>`;
  head += `<path id="${id}-flush" d="${jaw}" fill="#ff2a1a" opacity="0"/>`;
  head += face(s, id);
  head += hair(s, "front");
  const vein = "M-24,-7 Q-11,-9 -7,-24 M7,-24 Q11,-9 24,-7 M24,7 Q11,9 7,24 M-7,24 Q-11,9 -24,7";
  head += `<g id="${id}-vein" opacity="0"><g id="${id}-veinS"><g transform="translate(262,70)"><path d="${vein}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="${vein}" fill="none" stroke="#ff3b30" stroke-width="9" stroke-linecap="round"/></g></g></g>`;
  for (const [k, ex, dir] of [["L", 96, -1], ["R", 304, 1]]) {
    head += `<g id="${id}-steam${k}" opacity="0">`;
    for (const [dx, dy, r] of [[dir * 8, -6, 16], [dir * 30, -34, 21], [dir * 20, -72, 26]]) head += `<circle cx="${ex + dx}" cy="${150 + dy}" r="${r}" fill="#ffffff" stroke="${INK}" stroke-width="6"/>`;
    head += `</g>`;
  }
  const svg = `<clipPath id="${id}-floorclip"><rect x="-400" y="-400" width="1200" height="${pose === "stand" || pose === "sit" ? 1500 : 1408}"/></clipPath><g id="${id}-rig" clip-path="url(#${id}-floorclip)">` +
    (pose === "floor" || pose === "kneel" ? "" : `<g id="${id}-legs">${legs(s, pose)}</g>`) +
    `<g transform="translate(0,${off})"><g id="${id}-up">` +
    aL.svg +
    torso(s, id) + aR.svg +
    `<g id="${id}-hd">${head}</g>` +
    `</g></g>` +
    (pose === "floor" || pose === "kneel" ? `<g id="${id}-legs">${legs(s, pose)}</g>` : "") +
    `</g>`;
  const meta = { off, shoulderL: aL.shoulder, elbowL: aL.elbow, shoulderR: aR.shoulder, elbowR: aR.elbow, neck: [200, 280] };
  return { svg, meta };
}

/** Wrap a rig in an absolutely placed <svg>. x = centre px, y = feet px, h = full standing height px. */
export function placeChar(id, key, { x, y, h, pose = "stand", propL, propR, flip = false, z = 5, cls = "" }) {
  const { svg, meta } = charSVG(id, key, { pose, propL, propR });
  const w = h * 0.4;
  const style = `position:absolute;left:${(x - w / 2).toFixed(1)}px;top:${(y - h).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;overflow:visible;z-index:${z};`;
  return { html: `<div id="${id}-box" class="chr ${cls}" style="${style}"><svg id="${id}" viewBox="0 0 400 1000" width="100%" height="100%" overflow="visible"${flip ? ' style="transform:scaleX(-1)"' : ""}>${svg}</svg></div>`, meta };
}
