import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, GOLD, anton, ease, goldText, serif, shake} from './theme';
import {Confetti, Flash, PhotoBg, PhotoCard, Rise, Slam} from './fx';

const display = (size, extra = {}) => ({fontFamily: anton, fontSize: size, lineHeight: 0.9, letterSpacing: '-0.01em', textTransform: 'uppercase', ...extra});
const italic = (size, extra = {}) => ({fontFamily: serif, fontStyle: 'italic', fontSize: size, lineHeight: 1, ...extra});

/* 0 — Refletores acendendo */
export const S0Refletores = () => {
  const f = useCurrentFrame();
  const lamps = [
    {x: 150, at: 4},
    {x: 400, at: 10},
    {x: 680, at: 16},
    {x: 930, at: 22},
  ];
  const lit = lamps.filter((l) => f >= l.at).length;
  const fieldOpacity = interpolate(lit, [0, 4], [0, 0.55]);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{opacity: fieldOpacity}}>
        <PhotoBg src="img/campo-hd.jpg" zoom={[1.3, 1.22]} dur={40} dim={0.3} />
      </AbsoluteFill>
      {lamps.map((l, i) => {
        const on = f >= l.at;
        const flick = on ? interpolate(f - l.at, [0, 1, 2, 3, 5], [1, 0.3, 1, 0.6, 1], {extrapolateRight: 'clamp'}) : 0;
        return (
          <div key={i}>
            {/* feixe de luz */}
            <div
              style={{
                position: 'absolute',
                left: l.x - 260,
                top: 230,
                width: 520,
                height: 1500,
                clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)',
                background: 'linear-gradient(180deg, rgba(255,240,200,.55), rgba(255,231,163,0) 85%)',
                opacity: flick * 0.55,
                mixBlendMode: 'screen',
              }}
            />
            {/* lâmpadas */}
            <div style={{position: 'absolute', left: l.x - 60, top: 190, width: 120, height: 60, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6}}>
              {new Array(8).fill(0).map((_, j) => (
                <div
                  key={j}
                  style={{
                    borderRadius: 99,
                    background: on ? '#fff8e6' : '#2a251c',
                    boxShadow: on ? `0 0 ${30 * flick}px ${10 * flick}px rgba(255,231,163,.8)` : 'none',
                  }}
                />
              ))}
            </div>
            <div style={{position: 'absolute', left: l.x - 2, top: 250, width: 4, height: 1700, background: '#1d1913'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 80, bottom: 260, color: C.cream}}>
        <Rise at={22} dur={12}>
          <div style={display(44, {letterSpacing: '0.2em', color: C.gold})}>VR Arena Janga</div>
        </Rise>
        <Rise at={25} dur={12}>
          <div style={italic(64, {color: C.cream, marginTop: 10})}>as luzes acenderam.</div>
        </Rise>
      </div>
      <Flash at={4} dur={5} peak={0.25} />
      <Flash at={22} dur={6} peak={0.35} />
    </AbsoluteFill>
  );
};

/* 1 — Marcou o jogo? */
export const S1Jogo = () => {
  const f = useCurrentFrame();
  const chip = ease(f, [16, 30], [0, 1]);
  return (
    <AbsoluteFill>
      <PhotoBg src="img/campo-hd.jpg" pos="52% 50%" zoom={[1.35, 1.15]} dur={40} dim={0.35} />
      <div style={{position: 'absolute', left: 70, bottom: 330}}>
        <Rise at={0} dur={10}>
          <div style={display(200, {color: C.cream})}>Marcou</div>
        </Rise>
        <Rise at={13} dur={10}>
          <div style={display(300, goldText)}>o jogo?</div>
        </Rise>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          bottom: 230,
          display: 'flex',
          gap: 20,
          alignItems: 'center',
          opacity: chip,
          transform: `translateY(${(1 - chip) * 40}px)`,
        }}
      >
        <div style={{width: interpolate(chip, [0, 1], [0, 90]), height: 3, background: C.gold}} />
        <div style={display(40, {color: C.cream, letterSpacing: '0.12em'})}>2h de society · R$ 250</div>
      </div>
      <Flash at={0} dur={6} peak={0.5} />
    </AbsoluteFill>
  );
};

/* 2 — Chama a galera! (prancheta tática) */
const PLAYERS = [
  [250, 1240],
  [810, 990],
  [320, 720],
  [740, 450],
];
const GOAL = [540, 150];
const HIT = 15; // "galera" na narração

const ballAt = (f) => {
  const pts = [...PLAYERS, GOAL];
  const start = 2;
  const seg = (HIT - start) / (pts.length - 1);
  const k = Math.max(0, Math.min(pts.length - 1 - 1e-6, (f - start) / seg));
  const i = Math.floor(k);
  const p = k - i;
  const e = 1 - Math.pow(1 - p, 2);
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * e, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * e];
};

export const S2Galera = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sh = shake(f, HIT, 30, 12);
  const pts = [...PLAYERS, GOAL];
  const seg = (HIT - 2) / (pts.length - 1);
  const [bx, by] = ballAt(f);
  const burst = ease(f, [HIT, HIT + 12], [0, 1]);
  return (
    <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
      <PhotoBg src="img/campo-cima-vertical.jpg" zoom={[1.12, 1.04]} dur={30} dim={0.55} />
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={C.gold} />
          </marker>
          <radialGradient id="ballglow">
            <stop offset="0%" stopColor="#fff7dc" stopOpacity="0.9" />
            <stop offset="100%" stopColor={C.gold} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* passes desenhados como em prancheta */}
        {pts.slice(0, -1).map((p, i) => {
          const q = pts[i + 1];
          const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
          const d = ease(f, [2 + i * seg - 1, 2 + (i + 1) * seg], [len, 0]);
          return (
            <line
              key={i}
              x1={p[0]}
              y1={p[1]}
              x2={q[0]}
              y2={q[1]}
              stroke={C.gold}
              strokeWidth="7"
              strokeDasharray={`${len} ${len}`}
              strokeDashoffset={d}
              strokeLinecap="round"
              markerEnd={d < len * 0.15 ? 'url(#arrow)' : undefined}
              opacity="0.95"
            />
          );
        })}
        {/* jogadores */}
        {PLAYERS.map((p, i) => {
          const s = spring({frame: f - i * 2, fps, config: {damping: 10, stiffness: 260}});
          const ring = ((f - i * 2) % 20) / 20;
          return (
            <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
              <circle r={40 + ring * 40} fill="none" stroke={C.gold} strokeWidth="3" opacity={1 - ring} />
              <circle r="34" fill={C.ink} stroke={C.gold} strokeWidth="6" />
              <text y="14" textAnchor="middle" fontFamily={anton} fontSize="40" fill={C.cream}>
                {i + 1}
              </text>
            </g>
          );
        })}
        {/* rajada do gol */}
        {f >= HIT &&
          new Array(16).fill(0).map((_, i) => {
            const a = (i / 16) * Math.PI * 2;
            const r1 = 40 + burst * 120;
            const r2 = 60 + burst * 420;
            return (
              <line
                key={i}
                x1={GOAL[0] + Math.cos(a) * r1}
                y1={GOAL[1] + Math.sin(a) * r1}
                x2={GOAL[0] + Math.cos(a) * r2}
                y2={GOAL[1] + Math.sin(a) * r2}
                stroke={C.goldHi}
                strokeWidth={10 * (1 - burst) + 2}
                opacity={1 - burst}
                strokeLinecap="round"
              />
            );
          })}
        {/* bola */}
        <circle cx={bx} cy={by} r="70" fill="url(#ballglow)" />
        <circle cx={bx} cy={by} r="20" fill="#fffaf0" />
      </svg>
      <div style={{position: 'absolute', left: 70, bottom: 230}}>
        <Rise at={2} dur={10}>
          <div style={italic(120, {color: C.cream})}>chama a</div>
        </Rise>
        <Slam at={HIT}>
          <div style={display(330, goldText)}>galera!</div>
        </Slam>
      </div>
      <Flash at={HIT} dur={8} peak={0.9} />
    </AbsoluteFill>
  );
};

/* 3 — Bateu a fome? Tem restaurante. */
const Plate = ({at}) => {
  const f = useCurrentFrame();
  const draw = (len, a, b) => ease(f, [at + a, at + b], [len, 0]);
  const steamOn = ease(f, [at + 6, at + 16], [0, 1]);
  return (
    <svg width="420" height="520" viewBox="0 0 420 520" style={{position: 'absolute', right: 40, top: 1080}}>
      {[0, 1, 2].map((i) => {
        const x = 150 + i * 60;
        const ph = f * 0.25 + i * 1.7;
        const pts = new Array(12).fill(0).map((_, k) => `${x + Math.sin(ph + k * 0.7) * 16},${250 - k * 20 - ((f * 3) % 20)}`);
        return <polyline key={i} points={pts.join(' ')} fill="none" stroke={C.cream} strokeWidth="6" strokeLinecap="round" opacity={steamOn * (0.75 - i * 0.12)} />;
      })}
      <circle cx="210" cy="380" r="110" fill="none" stroke={C.gold} strokeWidth="7" strokeDasharray="700 700" strokeDashoffset={draw(700, 0, 12)} />
      <circle cx="210" cy="380" r="72" fill="none" stroke={C.gold} strokeWidth="4" strokeDasharray="460 460" strokeDashoffset={draw(460, 3, 14)} />
      <path d="M50 290 V470 M35 290 V340 Q50 360 65 340 V290" fill="none" stroke={C.gold} strokeWidth="6" strokeLinecap="round" strokeDasharray="320 320" strokeDashoffset={draw(320, 5, 16)} />
      <path d="M370 290 Q395 330 370 380 V470" fill="none" stroke={C.gold} strokeWidth="6" strokeLinecap="round" strokeDasharray="220 220" strokeDashoffset={draw(220, 5, 16)} />
    </svg>
  );
};

export const S3Restaurante = () => {
  const f = useCurrentFrame();
  const HIT_R = 28;
  const sh = shake(f, HIT_R, 22, 10);
  return (
    <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
      <PhotoBg src="img/fachada.jpg" pos="70% 50%" blur={28} zoom={[1.25, 1.15]} dim={0.6} />
      <div style={{position: 'absolute', left: 70, top: 180}}>
        <Rise at={2} dur={10}>
          <div style={display(170, {color: C.cream})}>Bateu</div>
        </Rise>
        <Rise at={6} dur={10}>
          <div style={display(170, {color: C.cream})}>a fome?</div>
        </Rise>
      </div>
      <PhotoCard src="img/fachada.jpg" x={50} y={590} w={980} h={644} at={0} rot={[8, -2.5]} pos="60% 50%" />
      <Plate at={HIT_R - 4} />
      <div style={{position: 'absolute', left: 70, bottom: 190}}>
        <Rise at={HIT_R - 4} dur={8}>
          <div style={italic(100, {color: C.cream})}>tem</div>
        </Rise>
        <Slam at={HIT_R}>
          <div style={display(178, goldText)}>restaurante</div>
        </Slam>
      </div>
      <Flash at={0} dur={6} peak={0.45} />
      <Flash at={HIT_R} dur={7} peak={0.6} />
    </AbsoluteFill>
  );
};

/* 4 — Aniversário? Tem festa com piscina! */
const Water = ({at}) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0) return null;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
      {[0, 6, 12].map((d, i) => {
        const p = Math.max(0, Math.min(1, (k - d) / 20));
        return <ellipse key={i} cx="540" cy="1680" rx={60 + p * 520} ry={14 + p * 110} fill="none" stroke={C.cream} strokeWidth={6 * (1 - p) + 1} opacity={(1 - p) * 0.8} />;
      })}
      {new Array(18).fill(0).map((_, i) => {
        const x = 100 + random(`bx${i}`) * 880;
        const sp = 14 + random(`bs${i}`) * 20;
        const y = 1900 - (k - random(`bd${i}`) * 10) * sp;
        const r = 8 + random(`br${i}`) * 18;
        return <circle key={`b${i}`} cx={x + Math.sin(k * 0.3 + i) * 12} cy={y} r={r} fill="none" stroke={C.cream} strokeWidth="3" opacity="0.6" />;
      })}
    </svg>
  );
};

export const S4Festa = () => {
  const f = useCurrentFrame();
  const HIT_F = 19;
  const POOL = 32;
  const sh = shake(f, HIT_F, 26, 12);
  return (
    <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
      <PhotoBg src="img/festa.jpg" blur={30} zoom={[1.4, 1.25]} dim={0.6} />
      <div style={{position: 'absolute', left: 70, top: 170}}>
        <Rise at={4} dur={10}>
          <div style={display(150, {color: C.cream})}>Aniversário?</div>
        </Rise>
      </div>
      <PhotoCard src="img/festa.jpg" x={40} y={420} w={1000} h={357} at={2} fromX={-1100} rot={[-7, 2]} />
      <PhotoCard src="img/salao-campo.jpg" x={260} y={730} w={760} h={301} at={8} fromX={1100} rot={[9, -3]} />
      <Confetti at={HIT_F} x={540} y={1250} seed="festa" />
      <Water at={POOL - 2} />
      <div style={{position: 'absolute', left: 70, bottom: 260}}>
        <Slam at={HIT_F}>
          <div style={display(380, goldText)}>festa</div>
        </Slam>
        <Rise at={POOL - 2} dur={10}>
          <div style={italic(130, {color: C.cream, marginTop: -10})}>com piscina!</div>
        </Rise>
      </div>
      <Flash at={2} dur={6} peak={0.45} />
      <Flash at={HIT_F} dur={7} peak={0.7} />
    </AbsoluteFill>
  );
};

/* 5 — Placar: VR Arena Janga. Vem conhecer! */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const Flap = ({ch, settle, w = 104, h = 150, size = 120}) => {
  const f = useCurrentFrame();
  const done = f >= settle;
  const shown = ch === ' ' ? ' ' : done ? ch : f < settle - 14 ? ' ' : GLYPHS[Math.floor(random(`g${ch}${settle}${f}`) * GLYPHS.length)];
  const flip = done ? ease(f, [settle, settle + 6], [-90, 0]) : 0;
  return (
    <div
      style={{
        width: w,
        height: h,
        background: ch === ' ' ? 'transparent' : '#0d0b08',
        border: ch === ' ' ? 'none' : '2px solid #2c261c',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: 400,
      }}
    >
      <div style={{...display(size, done ? goldText : {color: C.gray}), transform: `rotateX(${flip}deg)`}}>{shown}</div>
      {ch !== ' ' && <div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 3, background: '#000'}} />}
    </div>
  );
};

export const S5Placar = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const HIT_V = 38;
  const sh = shake(f, HIT_V, 24, 10);
  const panel = spring({frame: f, fps, config: {damping: 14, stiffness: 160}});
  const row1 = 'VR ARENA';
  const row2 = 'JANGA';
  const hours = Math.round(ease(f, [4, 30], [6, 24]));
  const clock = `${String(hours % 24).padStart(2, '0')}:00`;
  return (
    <AbsoluteFill style={{background: C.ink, transform: `translate(${sh.x}px, ${sh.y}px)`}}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(233,185,73,.16) 2px, transparent 3px)',
          backgroundSize: '22px 22px',
          maskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%, black, transparent)',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 40%, rgba(233,185,73,.25), transparent 70%)'}} />
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 480,
          width: 960,
          padding: '36px 40px 40px',
          background: C.panel,
          border: `4px solid ${C.gold}`,
          transform: `translateY(${(1 - panel) * 900}px)`,
          boxShadow: '0 0 120px rgba(233,185,73,.25)',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 28}}>
          <div style={display(40, {color: C.gray, letterSpacing: '0.2em'})}>Placar · Hoje</div>
          <div style={display(56, {...goldText, letterSpacing: '0.06em'})}>06:00 → {f < 30 ? clock : '00:00'}</div>
        </div>
        <div style={{display: 'flex', gap: 8, marginBottom: 12}}>
          {row1.split('').map((ch, i) => (
            <Flap key={i} ch={ch} settle={2 + i * 2} />
          ))}
        </div>
        <div style={{display: 'flex', gap: 8, justifyContent: 'center'}}>
          {row2.split('').map((ch, i) => (
            <Flap key={i} ch={ch} settle={14 + i * 2} />
          ))}
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 30}}>
          {['Futebol', 'Festa', 'Restaurante'].map((s, i) => (
            <div key={s} style={display(40, {color: C.cream, opacity: ease(f, [18 + i * 3, 26 + i * 3], [0, 1]), letterSpacing: '0.12em'})}>
              {s}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, bottom: 260}}>
        <Slam at={HIT_V}>
          <div style={display(176, goldText)}>Vem conhecer!</div>
        </Slam>
      </div>
      <Flash at={HIT_V} dur={7} peak={0.7} />
    </AbsoluteFill>
  );
};

/* 6 — Tela final com logo */
export const S6Final = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const logo = spring({frame: f, fps, config: {damping: 11, stiffness: 140, mass: 0.8}});
  const shine = interpolate(f, [8, 40], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const marquee = (f * 7) % 1400;
  const line = ease(f, [30, 50], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% 33%, rgba(233,185,73,.12) 0deg 6deg, transparent 6deg 18deg)`,
          maskImage: 'radial-gradient(circle at 50% 33%, black 0%, transparent 60%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 540 - 290,
          top: 170,
          width: 580,
          height: 611,
          transform: `scale(${interpolate(logo, [0, 1], [0.35, 1])}) rotate(${interpolate(logo, [0, 1], [-10, 0])}deg)`,
          filter: 'drop-shadow(0 0 60px rgba(233,185,73,.45))',
        }}
      >
        <Img src={staticFile('img/logo.png')} style={{width: '100%', height: '100%'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(110deg, transparent ${shine - 20}%, rgba(255,255,255,.75) ${shine}%, transparent ${shine + 20}%)`,
            WebkitMaskImage: `url(${staticFile('img/logo.png')})`,
            maskImage: `url(${staticFile('img/logo.png')})`,
            WebkitMaskSize: '100% 100%',
            maskSize: '100% 100%',
            mixBlendMode: 'screen',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: -100,
          top: 900,
          width: 1400,
          height: 110,
          background: GOLD,
          transform: `rotate(-4deg) translateX(${ease(f, [6, 22], [-1500, 0])}px)`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div style={{display: 'flex', whiteSpace: 'nowrap', transform: `translateX(${-marquee}px)`}}>
          {new Array(6).fill(0).map((_, i) => (
            <span key={i} style={display(72, {color: C.ink, paddingRight: 40, letterSpacing: '0.04em'})}>
              Futebol • Festa • Restaurante •
            </span>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 1140, right: 80}}>
        <Rise at={16} dur={14}>
          <div style={display(84, {color: C.cream})}>Todo dia · 06h → 00h</div>
        </Rise>
        <Rise at={20} dur={14}>
          <div style={italic(96, {...goldText, marginTop: 24})}>@vr.arenajanga</div>
        </Rise>
        <div style={{height: 3, width: `${line * 100}%`, background: C.gold, opacity: 0.6, margin: '36px 0'}} />
        <Rise at={26} dur={14}>
          <div style={display(46, {color: C.cream, letterSpacing: '0.1em'})}>Reserve: vrarenajanga.online</div>
        </Rise>
        <Rise at={30} dur={14}>
          <div style={display(36, {color: C.gray, letterSpacing: '0.12em', marginTop: 20, lineHeight: 1.2})}>
            Av. Dr. Cláudio Gueiros Leite, 4998 · Janga, Paulista–PE
          </div>
        </Rise>
      </div>
      <Flash at={0} dur={8} peak={0.8} />
    </AbsoluteFill>
  );
};
