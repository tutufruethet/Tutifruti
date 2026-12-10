import {AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, random} from "remotion";
import {C, display, serif, ease} from "./theme";

// Cenas: [início, duração]
const S = {
  hook: [0, 110],
  nope: [110, 75],
  logo: [185, 115],
  daily: [300, 110],
  fun: [410, 95],
  pitch: [505, 105],
  cta: [610, 125],
};
export const TOTAL = 735;
const PAD = 90;

/* ---------- Peças reutilizáveis ---------- */

// Texto revelado por linha com máscara
const Line = ({delay = 0, children, style}) => {
  const f = useCurrentFrame();
  const y = ease(f, delay, 27, 115, 0);
  return (
    <div style={{overflow: "hidden", paddingBottom: "0.08em", marginBottom: "-0.08em"}}>
      <div style={{transform: `translateY(${y}%)`, ...style}}>{children}</div>
    </div>
  );
};

// Letra por letra, subindo com leve rotação
const Chars = ({text, delay = 0, stagger = 2, style}) => {
  const f = useCurrentFrame();
  return (
    <div style={{display: "flex", overflow: "hidden", paddingBottom: "0.06em", ...style}}>
      {text.split("").map((ch, i) => {
        const p = ease(f, delay + i * stagger, 24);
        return (
          <span key={i} style={{display: "inline-block", transform: `translateY(${(1 - p) * 105}%) rotate(${(1 - p) * 12}deg)`, transformOrigin: "left bottom", whiteSpace: "pre"}}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// Rótulo pequeno em caixa alta
const Label = ({delay = 0, children, color = C.gray}) => {
  const f = useCurrentFrame();
  const w = ease(f, delay, 24);
  return (
    <div style={{display: "flex", alignItems: "center", gap: 22, opacity: w}}>
      <div style={{width: 70 * w, height: 3, background: C.gold}} />
      <div style={{fontFamily: display, fontSize: 34, letterSpacing: "0.14em", color, textTransform: "uppercase"}}>{children}</div>
    </div>
  );
};

// Saída da cena: sobe e some nos últimos quadros
const Scene = ({dur, children, style}) => {
  const f = useCurrentFrame();
  const out = ease(f, dur - 12, 12);
  return (
    <AbsoluteFill style={{padding: PAD, justifyContent: "center", opacity: 1 - out, transform: `translateY(${-out * 80}px)`, filter: `blur(${out * 8}px)`, ...style}}>
      {children}
    </AbsoluteFill>
  );
};

const Logo = ({size, delay = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - delay, fps, config: {damping: 13, mass: 0.9}});
  const shine = interpolate(f - delay, [12, 45], [-60, 160], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return (
    <div><div style={{position: "relative", width: size, height: size * 0.715, transform: `scale(${0.55 + s * 0.45})`, opacity: Math.min(1, s * 1.6), filter: `blur(${(1 - Math.min(1, s)) * 14}px)`}}>
      <Img src={staticFile("logo.png")} style={{width: "100%", height: "100%"}} />
      {/* faixa de brilho que só acende o dourado (color-dodge sobre preto = preto) */}
      <div style={{position: "absolute", inset: 0, mixBlendMode: "color-dodge", WebkitMaskImage: `url(${staticFile("logo.png")})`, WebkitMaskSize: "100% 100%",
        background: `linear-gradient(105deg, transparent ${shine - 12}%, rgba(255,240,200,.9) ${shine}%, transparent ${shine + 12}%)`}} />
    </div></div>
  );
};

/* ---------- Fundo vivo ---------- */

const Background = () => {
  const f = useCurrentFrame();
  const sweep = Math.sin(f / 40) * 8;
  const glowY = interpolate(f, [0, TOTAL], [30, 70]);
  return (
    <AbsoluteFill style={{background: C.ink, overflow: "hidden"}}>
      <AbsoluteFill style={{background: `radial-gradient(60% 40% at 70% ${glowY}%, rgba(242,182,48,.16), transparent 70%)`}} />
      {/* feixes de refletor do estádio */}
      {[-1, 1].map((d) => (
        <div key={d} style={{position: "absolute", top: -300, left: d < 0 ? -200 : 780, width: 520, height: 2600,
          background: "linear-gradient(180deg, rgba(255,236,190,.13), transparent 65%)",
          transform: `rotate(${d * (-22 + sweep * d)}deg)`, transformOrigin: "top center", filter: "blur(30px)"}} />
      ))}
      {/* letreiro gigante vazado ao fundo (linear só aqui) */}
      <div style={{position: "absolute", top: 1380, whiteSpace: "nowrap", fontFamily: display, fontSize: 420, lineHeight: 1,
        color: "transparent", WebkitTextStroke: "2px rgba(237,235,230,.07)", transform: `translateX(${-(f * 4) % 2400}px)`}}>
        VR ARENA JANGA · VR ARENA JANGA · VR ARENA JANGA ·
      </div>
      {/* grão */}
      <svg width="100%" height="100%" style={{position: "absolute", opacity: 0.07, mixBlendMode: "overlay"}}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 20} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

// Metadados nos cantos + barra de progresso
const Chrome = () => {
  const f = useCurrentFrame();
  const scenes = Object.values(S);
  const idx = scenes.findIndex(([a, d]) => f >= a && f < a + d);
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

const big = {fontFamily: display, color: C.paper, lineHeight: 0.92, letterSpacing: "-0.01em", textTransform: "uppercase"};
const it = {fontFamily: serif, fontStyle: "italic", color: C.paper, letterSpacing: "-0.02em"};

const Hook = () => (
  <Scene dur={S.hook[1]}>
    <Label delay={4}>Pergunta rápida</Label>
    <div style={{height: 40}} />
    <Line delay={10} style={{...it, fontSize: 120}}>Procurando um</Line>
    <Chars text="SOCIETY" delay={20} style={{...big, fontSize: 270, color: C.gold}} />
    <Line delay={36} style={{...big, fontSize: 150}}>no Janga</Line>
    <div style={{height: 30}} />
    <Line delay={48} style={{...it, fontSize: 72, color: C.gray}}>pra jogar com a galera?</Line>
  </Scene>
);

const Nope = () => {
  const f = useCurrentFrame();
  const shake = f > 22 && f < 42 ? (random(`s${f}`) - 0.5) * 34 : 0;
  const strike = ease(f, 40, 20);
  return (
    <Scene dur={S.nope[1]}>
      <Line delay={2} style={{...it, fontSize: 130, color: C.gray}}>…e não</Line>
      <div style={{transform: `translateX(${shake}px)`, position: "relative", alignSelf: "flex-start"}}>
        <Chars text="ACHOU?" delay={8} stagger={3} style={{...big, fontSize: 330}} />
        <div style={{position: "absolute", left: 0, top: "52%", height: 22, width: `${strike * 100}%`, background: C.gold}} />
      </div>
    </Scene>
  );
};

const LogoScene = () => {
  const f = useCurrentFrame();
  const ring = ease(f, 30, 50);
  const relaxOut = ease(f, 26, 14);
  return (
    <Scene dur={S.logo[1]} style={{alignItems: "center"}}>
      <div style={{position: "absolute", top: 560, left: PAD, opacity: 1 - relaxOut, transform: `translateY(${-relaxOut * 60}px)`}}>
        <Line delay={2} style={{...it, fontSize: 190}}>Relaxa.</Line>
      </div>
      {/* anel de impacto */}
      <div style={{position: "absolute", top: 960, left: 540, width: 900, height: 900, marginLeft: -450, marginTop: -450,
        borderRadius: "50%", border: `4px solid ${C.gold}`, transform: `scale(${0.3 + ring * 1.2})`, opacity: f > 30 ? 1 - ring : 0}} />
      <div style={{marginTop: 120}}><Logo size={980} delay={32} /></div>
      <div style={{marginTop: 30}}>
        <Line delay={62} style={{...it, fontSize: 64, color: C.gray, textAlign: "center"}}>a resposta chegou no Janga.</Line>
      </div>
    </Scene>
  );
};

const Daily = () => {
  const f = useCurrentFrame();
  const days = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];
  return (
    <Scene dur={S.daily[1]}>
      <Label delay={2} color={C.gold}>Recém-inaugurada</Label>
      <div style={{height: 40}} />
      <Line delay={6} style={{...it, fontSize: 110}}>e já tem</Line>
      <Chars text="PELADA" delay={14} style={{...big, fontSize: 300, color: C.gold}} />
      <Line delay={28} style={{...big, fontSize: 170}}>todo dia.</Line>
      <div style={{display: "flex", gap: 14, marginTop: 70}}>
        {days.map((d, i) => {
          const on = ease(f, 40 + i * 5, 12);
          return (
            <div key={d} style={{flex: 1, height: 120, border: `3px solid ${on > 0.5 ? C.gold : "rgba(237,235,230,.25)"}`,
              background: `rgba(242,182,48,${on})`, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: display, fontSize: 34, letterSpacing: "0.08em", color: on > 0.5 ? C.ink : C.gray, transform: `scale(${1 + Math.sin(on * Math.PI) * 0.12})`}}>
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
  // bola quicando
  const t = Math.max(0, f - 30);
  const bounce = Math.abs(Math.sin(t / 7)) * 260 * Math.exp(-t / 60);
  const bx = interpolate(t, [0, 60], [-200, 640], {extrapolateRight: "clamp"});
  const appear = spring({frame: f - 28, fps});
  return (
    <Scene dur={S.fun[1]}>
      <Line delay={2} style={{...it, fontSize: 120}}>Feita pro seu</Line>
      <Chars text="LAZER" delay={10} stagger={3} style={{...big, fontSize: 340, color: C.gold}} />
      <div style={{height: 60}} />
      <Label delay={30} color={C.paper}>Pra família inteira</Label>
      <div style={{height: 24}} />
      <Line delay={36} style={{...big, fontSize: 96}}>Brinquedos pra</Line>
      <Line delay={42} style={{...big, fontSize: 96}}>criançada ↗</Line>
      <Line delay={50} style={{...it, fontSize: 60, color: C.gray, marginTop: 14}}>enquanto você joga.</Line>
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
  const draw = ease(f, 4, 50);
  const L = 4000;
  const line = {fill: "none", stroke: C.gold, strokeWidth: 5, strokeDasharray: L, strokeDashoffset: L * (1 - draw)};
  return (
    <Scene dur={S.pitch[1]} style={{justifyContent: "flex-start", paddingTop: 260}}>
      <Chars text="CAMPO" delay={2} stagger={3} style={{...big, fontSize: 280}} />
      <Line delay={14} style={{...big, fontSize: 150, color: C.gold}}>tamanho</Line>
      <Line delay={20} style={{...big, fontSize: 150, color: C.gold}}>oficial</Line>
      <Line delay={30} style={{...it, fontSize: 64, color: C.gray, marginTop: 20}}>pra sentir o jogo de verdade.</Line>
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
  const pulse = 1 + Math.sin(Math.max(0, f - 60) / 6) * 0.03;
  const btn = ease(f, 48, 24);
  return (
    <Scene dur={S.cta[1] + 20} style={{alignItems: "center", justifyContent: "flex-start", paddingTop: 230}}>
      <Logo size={820} delay={2} />
      <div style={{height: 40}} />
      <Line delay={22} style={{...it, fontSize: 96, textAlign: "center"}}>Bora pro jogo?</Line>
      <Chars text="CHAMA A RESENHA" delay={30} stagger={1.5} style={{...big, fontSize: 132, color: C.gold, justifyContent: "center"}} />
      <div style={{marginTop: 60, opacity: btn, transform: `translateY(${(1 - btn) * 40}px) scale(${pulse})`,
        background: C.gold, color: C.ink, fontFamily: display, fontSize: 44, letterSpacing: "0.06em", padding: "34px 56px", textTransform: "uppercase", textAlign: "center", maxWidth: 900}}>
        {cta} ↗
      </div>
    </Scene>
  );
};

/* ---------- Composição ---------- */

export const VRArena = ({cta}) => (
  <AbsoluteFill>
    <Background />
    <Sequence from={S.hook[0]} durationInFrames={S.hook[1]}><Hook /></Sequence>
    <Sequence from={S.nope[0]} durationInFrames={S.nope[1]}><Nope /></Sequence>
    <Sequence from={S.logo[0]} durationInFrames={S.logo[1]}><LogoScene /></Sequence>
    <Sequence from={S.daily[0]} durationInFrames={S.daily[1]}><Daily /></Sequence>
    <Sequence from={S.fun[0]} durationInFrames={S.fun[1]}><Fun /></Sequence>
    <Sequence from={S.pitch[0]} durationInFrames={S.pitch[1]}><Pitch /></Sequence>
    <Sequence from={S.cta[0]} durationInFrames={S.cta[1]}><Cta cta={cta} /></Sequence>
    <Chrome />
  </AbsoluteFill>
);
