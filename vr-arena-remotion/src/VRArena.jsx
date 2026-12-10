import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, random} from "remotion";
import {C, display, serif, ease} from "./theme";

/*
  Tudo sincronizado com a trilha (scripts/trilha.py): 120 BPM a 30 fps -> 1 batida = 15 frames.
  Se mudar algum tempo aqui, mude também no script e gere a trilha de novo.
*/
const S = {
  hook: [0, 120],
  nope: [120, 75],
  logo: [195, 120],
  daily: [315, 120],
  fun: [435, 105],
  pitch: [540, 105],
  cta: [645, 135],
};
export const TOTAL = 780;
const DROP = 240;                       // logo entra + batida completa
const HITS = [150, DROP, 720];          // impactos: tremida + flash
const CUTS = [120, 195, 315, 435, 540, 645];
const KICKS = [];
for (let b = DROP; b < 720; b += 60) for (const s of [0, 7, 10]) KICKS.push(b + s * 3.75);
const PAD = 90;

const decay = (f, list, tau) => {
  let v = 0;
  for (const h of list) if (f >= h) v = Math.max(v, Math.exp(-(f - h) / tau));
  return v;
};

/* ---------- Texto ---------- */

/*
  Palavra por palavra, entrando de lado: mola com leve overshoot, inclinação,
  desfoque de movimento e (opcional) rastro de cópias atrás da palavra.
  from: "right" | "left" | "alt"
*/
const Words = ({text, delay = 0, stagger = 4, from = "right", dist = 240, trail = false, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{display: "flex", flexWrap: "wrap", columnGap: "0.24em", ...style}}>
      {text.split(" ").map((w, i) => {
        const d = delay + i * stagger;
        const dir = from === "alt" ? (i % 2 ? -1 : 1) : from === "left" ? -1 : 1;
        const sp = spring({frame: f - d, fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
        const rest = 1 - sp;
        const x = rest * dist * dir;
        const skew = rest * -20 * dir;
        const blur = (1 - ease(f, d, 12)) * 16;
        const op = ease(f, d, 7);
        const tf = (extra) => `translateX(${x + extra}px) skewX(${skew}deg)`;
        return (
          <span key={i} style={{position: "relative", display: "inline-block", whiteSpace: "pre"}}>
            {trail && f >= d && [3, 2, 1].map((k) => (
              <span key={k} aria-hidden style={{position: "absolute", left: 0, top: 0, transform: tf(rest * dir * k * 90),
                opacity: Math.min(1, rest * 2.5) * (0.32 - k * 0.08), filter: `blur(${4 + k * 3}px)`}}>{w}</span>
            ))}
            <span style={{display: "inline-block", transform: tf(0), filter: `blur(${blur}px)`, opacity: op}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

// Palavra que bate na tela (escala grande -> 1) no tempo de um impacto
const Slam = ({text, at, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sp = spring({frame: f - at, fps, config: {damping: 11, stiffness: 220, mass: 0.6}});
  return (
    <div style={{transform: `scale(${2.4 - sp * 1.4})`, opacity: f >= at ? Math.min(1, sp * 2) : 0, filter: `blur(${(1 - Math.min(sp, 1)) * 20}px)`, transformOrigin: "left center", ...style}}>
      {text}
    </div>
  );
};

const Label = ({delay = 0, children, color = C.gray}) => {
  const f = useCurrentFrame();
  const w = ease(f, delay, 20);
  return (
    <div style={{display: "flex", alignItems: "center", gap: 22}}>
      <div style={{width: 70 * w, height: 3, background: C.gold}} />
      <Words text={children} delay={delay + 4} stagger={2} dist={80} style={{fontFamily: display, fontSize: 34, letterSpacing: "0.14em", color, textTransform: "uppercase"}} />
    </div>
  );
};

/* ---------- Cena: corte rápido de lado na entrada e na saída ---------- */

const Scene = ({dur, children, style, enter = true}) => {
  const f = useCurrentFrame();
  const inP = enter ? ease(f, 0, 10) : 1;
  const out = ease(f, dur - 8, 8);
  const x = (1 - inP) * 320 - out * 380;
  const blur = (1 - inP) * 22 + out * 26;
  const skew = (1 - inP) * -10 + out * 10;
  return (
    <AbsoluteFill style={{padding: PAD, justifyContent: "center", opacity: Math.min(1, inP * 1.4) * (1 - out),
      transform: `translateX(${x}px) skewX(${skew}deg)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, ...style}}>
      {children}
    </AbsoluteFill>
  );
};

const Logo = ({size, delay = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - delay, fps, config: {damping: 12, stiffness: 140, mass: 0.8}});
  const shine = interpolate(f - delay, [10, 40], [-60, 160], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const float = Math.sin((f - delay) / 18) * 8;
  return (
    <div style={{position: "relative", width: size, height: size * 0.715, transform: `translateY(${float}px) scale(${0.4 + s * 0.6})`,
      opacity: f >= delay ? Math.min(1, s * 1.8) : 0, filter: `blur(${Math.max(0, 1 - s) * 18}px)`}}>
      <Img src={staticFile("logo.png")} style={{width: "100%", height: "100%"}} />
      {/* faixa de brilho mascarada pela própria logo */}
      <div style={{position: "absolute", inset: 0, mixBlendMode: "color-dodge", WebkitMaskImage: `url(${staticFile("logo.png")})`, WebkitMaskSize: "100% 100%",
        background: `linear-gradient(105deg, transparent ${shine - 12}%, rgba(255,240,200,.95) ${shine}%, transparent ${shine + 12}%)`}} />
    </div>
  );
};

/* ---------- Fundo vivo ---------- */

const Background = () => {
  const f = useCurrentFrame();
  const kick = decay(f, KICKS, 5);
  const dropped = f >= DROP;
  const sweep = Math.sin(f / (dropped ? 22 : 40)) * (dropped ? 14 : 8);
  const glowY = interpolate(f, [0, TOTAL], [30, 70]);
  const speed = dropped ? 9 : 4;
  const marqueeX = f < DROP ? f * 4 : DROP * 4 + (f - DROP) * speed;
  return (
    <AbsoluteFill style={{background: C.ink, overflow: "hidden"}}>
      <AbsoluteFill style={{background: `radial-gradient(60% 40% at 70% ${glowY}%, rgba(242,182,48,${0.14 + kick * 0.12}), transparent 70%)`}} />
      {[-1, 1].map((d) => (
        <div key={d} style={{position: "absolute", top: -300, left: d < 0 ? -200 : 780, width: 520, height: 2600,
          background: `linear-gradient(180deg, rgba(255,236,190,${0.12 + kick * 0.1}), transparent 65%)`,
          transform: `rotate(${d * (-22 + sweep * d)}deg)`, transformOrigin: "top center", filter: "blur(30px)"}} />
      ))}
      <div style={{position: "absolute", top: 1380, whiteSpace: "nowrap", fontFamily: display, fontSize: 420, lineHeight: 1,
        color: "transparent", WebkitTextStroke: "2px rgba(237,235,230,.07)", transform: `translateX(${-marqueeX % 2400}px)`}}>
        VR ARENA JANGA · VR ARENA JANGA · VR ARENA JANGA ·
      </div>
      <svg width="100%" height="100%" style={{position: "absolute", opacity: 0.07, mixBlendMode: "overlay"}}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 20} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

// Câmera: pulso no kick + tremida nos impactos
const Camera = ({children}) => {
  const f = useCurrentFrame();
  const pulse = decay(f, KICKS, 4);
  const hit = decay(f, HITS, 5);
  const sx = (random(`x${f}`) - 0.5) * 40 * hit;
  const sy = (random(`y${f}`) - 0.5) * 40 * hit;
  const zoom = 1 + pulse * 0.018 + hit * 0.05 + interpolate(f, [0, TOTAL], [0, 0.03]);
  return <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zoom})`}}>{children}</AbsoluteFill>;
};

const Flash = () => {
  const f = useCurrentFrame();
  const hit = decay(f, HITS, 4);
  const cut = decay(f, CUTS, 3);
  return (
    <AbsoluteFill style={{pointerEvents: "none", mixBlendMode: "screen",
      background: `radial-gradient(circle at 50% 50%, rgba(255,226,150,${hit * 0.55 + cut * 0.16}), rgba(242,182,48,${hit * 0.2}) 60%, transparent 90%)`}} />
  );
};

const Chrome = () => {
  const f = useCurrentFrame();
  const scenes = Object.values(S);
  const idx = Math.max(0, scenes.findIndex(([a, d]) => f >= a && f < a + d));
  const t = {fontFamily: display, fontSize: 28, letterSpacing: "0.16em", color: C.gray};
  const show = ease(f, 4, 30);
  return (
    <AbsoluteFill style={{opacity: show}}>
      <div style={{...t, position: "absolute", top: 80, left: PAD}}>VR ARENA <span style={{color: C.gold}}>—</span> JANGA</div>
      <div style={{...t, position: "absolute", top: 80, right: PAD}}>{String(idx + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}</div>
      <div style={{...t, position: "absolute", bottom: 80, left: PAD}}>SOCIETY · PAULISTA/PE</div>
      <div style={{position: "absolute", bottom: 60, left: PAD, right: PAD, height: 3, background: "rgba(237,235,230,.12)"}}>
        <div style={{width: `${(f / TOTAL) * 100}%`, height: "100%", background: C.gold}} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Cenas ---------- */

const big = {fontFamily: display, color: C.paper, lineHeight: 0.95, letterSpacing: "-0.01em", textTransform: "uppercase"};
const it = {fontFamily: serif, fontStyle: "italic", color: C.paper, letterSpacing: "-0.02em", lineHeight: 1.05};

const Hook = () => (
  <Scene dur={S.hook[1]} enter={false}>
    <Label delay={4}>Pergunta rápida</Label>
    <div style={{height: 40}} />
    <Words text="Procurando um" delay={10} from="left" style={{...it, fontSize: 120}} />
    <Words text="SOCIETY" delay={22} trail dist={520} style={{...big, fontSize: 270, color: C.gold}} />
    <Words text="no Janga" delay={34} from="left" trail dist={360} style={{...big, fontSize: 150}} />
    <div style={{height: 30}} />
    <Words text="pra jogar com a galera?" delay={50} stagger={4} style={{...it, fontSize: 72, color: C.gray}} />
  </Scene>
);

const Nope = () => {
  const f = useCurrentFrame();
  const strike = ease(f, 32, 14);
  return (
    <Scene dur={S.nope[1]}>
      <Words text="…e não" delay={6} from="left" stagger={6} style={{...it, fontSize: 140, color: C.gray}} />
      <div style={{position: "relative", alignSelf: "flex-start"}}>
        <Slam text="ACHOU?" at={26} style={{...big, fontSize: 330}} />
        <div style={{position: "absolute", left: -20, top: "50%", height: 24, width: `${strike * 105}%`, background: C.gold, transform: "rotate(-3deg)"}} />
      </div>
    </Scene>
  );
};

const LogoScene = () => {
  const f = useCurrentFrame();
  const L0 = DROP - S.logo[0];                // 45: logo no drop
  const ring = ease(f, L0, 40);
  const ring2 = ease(f, L0 + 6, 46);
  const relaxOut = ease(f, L0 - 8, 8);
  return (
    <Scene dur={S.logo[1]} style={{alignItems: "center"}}>
      <div style={{position: "absolute", top: 640, left: PAD, opacity: 1 - relaxOut, transform: `scale(${1 + relaxOut * 0.4})`, filter: `blur(${relaxOut * 20}px)`}}>
        <Words text="Relaxa." delay={6} from="left" trail dist={400} style={{...it, fontSize: 220}} />
        <Words text="a gente resolveu." delay={18} stagger={4} style={{...it, fontSize: 76, color: C.gray}} />
      </div>
      {[ring, ring2].map((r, i) => (
        <div key={i} style={{position: "absolute", top: 960, left: 540, width: 900, height: 900, marginLeft: -450, marginTop: -450,
          borderRadius: "50%", border: `${i ? 2 : 5}px solid ${C.gold}`, transform: `scale(${0.3 + r * (1.3 + i * 0.3)})`, opacity: f >= L0 ? 1 - r : 0}} />
      ))}
      <div style={{marginTop: 120}}><Logo size={980} delay={L0} /></div>
      <div style={{marginTop: 30}}>
        <Words text="a resposta chegou no Janga." delay={L0 + 22} stagger={3} from="alt" dist={140} style={{...it, fontSize: 64, color: C.gray, justifyContent: "center"}} />
      </div>
    </Scene>
  );
};

const Daily = () => {
  const f = useCurrentFrame();
  const days = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];
  return (
    <Scene dur={S.daily[1]}>
      <Label delay={4} color={C.gold}>Recém-inaugurada</Label>
      <div style={{height: 40}} />
      <Words text="e já tem" delay={8} from="left" style={{...it, fontSize: 110}} />
      <Words text="PELADA" delay={16} trail dist={560} style={{...big, fontSize: 300, color: C.gold}} />
      <Words text="todo dia." delay={28} from="left" trail dist={380} style={{...big, fontSize: 170}} />
      <div style={{display: "flex", gap: 14, marginTop: 70}}>
        {days.map((d, i) => {
          const at = 45 + i * 7.5;                 // = "tic" da trilha
          const on = ease(f, at, 8);
          const pop = f >= at ? Math.exp(-(f - at) / 5) : 0;
          return (
            <div key={d} style={{flex: 1, height: 120, border: `3px solid ${on > 0.5 ? C.gold : "rgba(237,235,230,.25)"}`,
              background: `rgba(242,182,48,${on})`, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: display, fontSize: 34, letterSpacing: "0.08em", color: on > 0.5 ? C.ink : C.gray,
              transform: `translateY(${-pop * 26}px) scale(${1 + pop * 0.14})`}}>
              {d}
            </div>
          );
        })}
      </div>
    </Scene>
  );
};

const Fun = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = Math.max(0, f - 34);
  const bounce = Math.abs(Math.sin(t / 7)) * 260 * Math.exp(-t / 60);
  const bx = interpolate(t, [0, 60], [-200, 640], {extrapolateRight: "clamp"});
  const appear = spring({frame: f - 32, fps});
  return (
    <Scene dur={S.fun[1]}>
      <Words text="Feita pro seu" delay={6} from="left" style={{...it, fontSize: 120}} />
      <Words text="LAZER" delay={16} trail dist={520} style={{...big, fontSize: 340, color: C.gold}} />
      <div style={{height: 60}} />
      <Label delay={28} color={C.paper}>Pra família inteira</Label>
      <div style={{height: 24}} />
      <Words text="Brinquedos pra criançada ↗" delay={34} stagger={5} from="alt" style={{...big, fontSize: 96, maxWidth: 760}} />
      <Words text="enquanto você joga." delay={52} stagger={4} style={{...it, fontSize: 60, color: C.gray, marginTop: 14}} />
      <div style={{position: "absolute", left: bx, top: 1500 - bounce, width: 110, height: 110, borderRadius: "50%",
        background: `radial-gradient(circle at 35% 30%, #fff3cf, ${C.gold} 55%, #8a5f0c)`, transform: `rotate(${t * 9}deg) scale(${appear})`,
        boxShadow: "0 0 60px rgba(242,182,48,.4)"}}>
        <div style={{position: "absolute", inset: 32, background: C.ink, clipPath: "polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)"}} />
      </div>
    </Scene>
  );
};

const Pitch = () => {
  const f = useCurrentFrame();
  const draw = ease(f, 8, 50);
  const Ld = 4000;
  const line = {fill: "none", stroke: C.gold, strokeWidth: 5, strokeDasharray: Ld, strokeDashoffset: Ld * (1 - draw)};
  return (
    <Scene dur={S.pitch[1]} style={{justifyContent: "flex-start", paddingTop: 260}}>
      <Words text="CAMPO" delay={4} from="left" trail dist={520} style={{...big, fontSize: 280}} />
      <Words text="tamanho oficial" delay={14} stagger={6} trail dist={420} style={{...big, fontSize: 150, color: C.gold, maxWidth: 700}} />
      <Words text="pra sentir o jogo de verdade." delay={30} stagger={3} from="alt" dist={140} style={{...it, fontSize: 64, color: C.gray, marginTop: 20}} />
      <div style={{position: "absolute", left: 90, right: 90, top: 1130, height: 620, perspective: 1100}}>
        <svg viewBox="0 0 900 600" style={{width: "100%", height: "100%", transform: `rotateX(${interpolate(draw, [0, 1], [70, 52])}deg)`, transformOrigin: "bottom"}}>
          <rect x="5" y="5" width="890" height="590" style={line} />
          <line x1="450" y1="5" x2="450" y2="595" style={line} />
          <circle cx="450" cy="300" r="90" style={line} />
          <rect x="5" y="170" width="120" height="260" style={line} />
          <rect x="775" y="170" width="120" height="260" style={line} />
          <circle cx="450" cy="300" r="8" fill={C.gold} opacity={draw} />
        </svg>
      </div>
    </Scene>
  );
};

const Cta = ({cta}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const END = 720 - S.cta[0];                 // 75: impacto final
  const btn = spring({frame: f - 40, fps, config: {damping: 12}});
  const pulse = 1 + decay(f, [END], 6) * 0.12 + Math.sin(Math.max(0, f - 50) / 6) * 0.02;
  return (
    <Scene dur={S.cta[1] + 30} style={{alignItems: "center", justifyContent: "flex-start", paddingTop: 230}}>
      <Logo size={820} delay={4} />
      <div style={{height: 40}} />
      <Words text="Bora pro jogo?" delay={18} stagger={5} from="alt" style={{...it, fontSize: 96, justifyContent: "center"}} />
      <Words text="CHAMA A RESENHA" delay={26} stagger={5} trail dist={360} from="alt" style={{...big, fontSize: 132, color: C.gold, justifyContent: "center"}} />
      <div style={{marginTop: 60, opacity: Math.min(1, btn * 1.5), transform: `translateY(${(1 - btn) * 80}px) scale(${pulse})`,
        background: C.gold, color: C.ink, fontFamily: display, fontSize: 44, letterSpacing: "0.06em", padding: "34px 56px", textTransform: "uppercase", textAlign: "center", maxWidth: 900}}>
        {cta} ↗
      </div>
    </Scene>
  );
};

/* ---------- Composição ---------- */

export const VRArena = ({cta}) => (
  <AbsoluteFill style={{background: C.ink}}>
    <Audio src={staticFile("trilha.wav")} />
    <Camera>
      <Background />
      <Sequence from={S.hook[0]} durationInFrames={S.hook[1]}><Hook /></Sequence>
      <Sequence from={S.nope[0]} durationInFrames={S.nope[1]}><Nope /></Sequence>
      <Sequence from={S.logo[0]} durationInFrames={S.logo[1]}><LogoScene /></Sequence>
      <Sequence from={S.daily[0]} durationInFrames={S.daily[1]}><Daily /></Sequence>
      <Sequence from={S.fun[0]} durationInFrames={S.fun[1]}><Fun /></Sequence>
      <Sequence from={S.pitch[0]} durationInFrames={S.pitch[1]}><Pitch /></Sequence>
      <Sequence from={S.cta[0]} durationInFrames={S.cta[1]}><Cta cta={cta} /></Sequence>
    </Camera>
    <Flash />
    <Chrome />
  </AbsoluteFill>
);
