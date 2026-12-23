import React from "react";
import { AbsoluteFill } from "remotion";
import { COR, H, W } from "../tema";
import { CAM, EXPO, digita, lim, mix, prog } from "../lib/anim";
import { useT } from "../lib/tempo";
import { ENTER, ENTRA_SUA, RECUA, TECLA0, VIRA, palavra } from "../tempo";
import { BarraDeAbas, BarraDeEndereco, PaginaCinza, PilulaCinza, PILULA } from "../ui/Navegador";

// ── 1. Trinta ───────────────────────────────────────────────
/** cada palavra falada é uma aba nova: [segundo do corte, palavra, tamanho, total de abas] */
export const CORTES: [number, string, number, number][] = (
  [["Você", 600, 1], ["abre", 600, 2], ["esta", 620, 3], ["página", 500, 5], ["trinta", 600, 9], ["vezes", 540, 16], ["por", 640, 23], ["dia.", 640, 30]] as const
).map(([p, tam, abas], i) => [i ? palavra("01", i) - 0.03 : 0, p, tam, abas]);
const NASCE = CORTES.flatMap(([t, , , n], i) => {
  const antes = i ? CORTES[i - 1][3] : 0;
  return Array.from({ length: n - antes }, (_, j) => t + (j / Math.max(1, n - antes)) * 0.2);
});

// ── 2. A parede: 6 x 5 abas, as 12 palavras das duas frases ocupam duas fileiras exatas ──
const COLS = 6, LINS = 5, PX = 2040, PY = 1190;
const FRASE: Record<string, [string, number]> = Object.fromEntries(
  [...CORTES.map(([, p, s]) => [p, s] as [string, number]), ["Ela", 660] as [string, number], ["nunca", 540] as [string, number], ["foi", 700] as [string, number], ["sua.", 600] as [string, number]]
    .map((v, i) => [`${1 + Math.floor(i / 6)}-${i % 6}`, v]),
);
/** segundo em que cada palavra da segunda frase acende */
export const ACENDE: Record<string, number> = Object.fromEntries([0, 1, 2, 3].map((i) => [`2-${i + 2}`, palavra("02", i) - 0.03]));
const centro = (l: number, c: number) => ({ x: c * PX + W / 2, y: l * PY + H / 2 });
const MEIO = { x: ((COLS - 1) * PX + W) / 2, y: ((LINS - 1) * PY + H) / 2 };

const Janela: React.FC<{ t: number }> = ({ t }) => {
  const i = CORTES.reduce((a, c, k) => (t >= c[0] ? k : a), 0);
  const [corte, palavra, tam] = CORTES[i];
  const ps = NASCE.map((n) => (n === 0 ? 1 : prog(t, n, 0.24)));
  const ativa = NASCE.reduce((a, n, k) => (t >= n ? k : a), 0);
  const bate = i === 0 ? 1 : EXPO(lim((t - corte) / 0.28));
  return (
    <>
      <PaginaCinza palavra={palavra} tam={tam} escalaPalavra={mix(1.07, 1, bate)} />
      <BarraDeAbas ps={ps} ativa={ativa} />
      <BarraDeEndereco />
    </>
  );
};

/** câmera sobre a parede: zoom com ponto fixo (o centro acompanha a largura da vista) */
const camera = (t: number) => {
  const a = centro(2, 1), z = centro(2, 5);
  const cheia = 12650, quase = 11500;
  if (t < RECUA + 0.92) {
    const p = CAM(lim((t - RECUA) / 0.92));
    const w = Math.exp(mix(Math.log(W), Math.log(cheia), p));
    const k = (w - W) / (cheia - W);
    return { x: mix(a.x, MEIO.x, k), y: mix(a.y, MEIO.y, k), s: W / w };
  }
  const deriva = lim((t - RECUA - 0.92) / (ENTRA_SUA - RECUA - 0.92));
  const w0 = mix(cheia, quase, deriva);
  if (t < ENTRA_SUA) return { x: MEIO.x, y: MEIO.y, s: W / w0 };
  const p = CAM(lim((t - ENTRA_SUA) / 0.72));
  const w = Math.exp(mix(Math.log(w0), Math.log(W), p));
  const k = (w0 - w) / (w0 - W);
  return { x: mix(MEIO.x, z.x, k), y: mix(MEIO.y, z.y, k), s: W / w };
};

const Parede: React.FC<{ t: number }> = ({ t }) => {
  const cam = camera(t);
  return (
    <AbsoluteFill style={{ background: "#0f1011" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${W / 2 - cam.x * cam.s}px, ${H / 2 - cam.y * cam.s}px) scale(${cam.s})` }}>
        {Array.from({ length: LINS * COLS }, (_, n) => {
          const l = Math.floor(n / COLS), c = n % COLS, k = `${l}-${c}`;
          const x = c * PX, y = l * PY;
          const sx = W / 2 + (x + W / 2 - cam.x) * cam.s, sy = H / 2 + (y + H / 2 - cam.y) * cam.s;
          if (Math.abs(sx - W / 2) > W / 2 + (W / 2) * cam.s || Math.abs(sy - H / 2) > H / 2 + (H / 2) * cam.s) return null;
          const f = FRASE[k];
          const segunda = k in ACENDE;
          const visivel = f && (!segunda || t >= ACENDE[k]);
          const apaga = prog(t, RECUA + 0.2, 0.5);
          const bate = segunda ? EXPO(lim((t - ACENDE[k]) / 0.3)) : 1;
          return (
            <div key={k} style={{ position: "absolute", left: x, top: y, width: W, height: H, borderRadius: 34, overflow: "hidden" }}>
              <PaginaCinza palavra={visivel ? f[0] : undefined} tam={f?.[1]} corPalavra={segunda ? "#f1f3f4" : `rgba(241,243,244,${mix(1, 0.26, apaga)})`} escalaPalavra={mix(1.1, 1, bate)} />
              {/* a aba que falou por último e a próxima usam a barra real; nas outras 28, pastilhas */}
              {k === "2-1" || k === "2-5" ? <BarraDeAbas ps={Array(30).fill(1)} ativa={k === "2-1" ? 29 : 17} /> : (
                <>
                  <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 64, background: "#151618" }} />
                  <div style={{ position: "absolute", left: 118, top: 20, width: 1650, height: 34, background: "repeating-linear-gradient(90deg, #26272b 0 45px, #151618 45px 55px)" }} />
                  <div style={{ position: "absolute", left: 118 + (n % 30) * 55, top: 12, width: 50, height: 52, borderRadius: "14px 14px 0 0", background: "#3a3b3f" }} />
                </>
              )}
              <BarraDeEndereco />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** foco e resposta: "Até agora." em cima, "minha." na barra */
export const escalaFoco = (t: number) => mix(1, 1.2, CAM(lim((t - VIRA - 0.1) / 1.15)));
/** retângulo da barra na tela, já com a câmera */
export const pilulaNaTela = (t: number) => {
  const s = escalaFoco(t), cx = PILULA.x + PILULA.w / 2, cy = PILULA.y + PILULA.h / 2;
  const alvoY = mix(cy, 590, CAM(lim((t - VIRA - 0.1) / 1.15)));
  return { x: cx - (PILULA.w * s) / 2, y: alvoY - (PILULA.h * s) / 2, w: PILULA.w * s, h: PILULA.h * s, s, cy, alvoY };
};

const AteAgora: React.FC<{ t: number }> = ({ t }) => {
  const virou = t >= VIRA;
  const bate = EXPO(lim((t - VIRA) / 0.32));
  const { s, cy, alvoY } = pilulaNaTela(t);
  const some = prog(t, ENTER + 0.12, 0.3, (x) => x);
  const texto = digita("minha.", t, TECLA0, 0.4);
  const aceso = prog(t, ENTER - 0.05, 0.25);
  const aperta = Math.sin(lim((t - ENTER) / 0.22) * Math.PI) * 0.022;
  return (
    <AbsoluteFill style={{ background: COR.cinza }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: `960px ${cy}px`, transform: `translateY(${alvoY - cy}px) scale(${s})` }}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - some, filter: some > 0 ? `blur(${some * 12}px)` : undefined }}>
          <PaginaCinza palavra={virou ? "Até agora." : "sua."} tam={virou ? 318 : 600} corPalavra={virou ? COR.acentoClaro : "#f1f3f4"} escalaPalavra={virou ? mix(1.06, 1, bate) : 1} sobePalavra={virou ? 76 : 0} pilula={<span />} />
          <BarraDeAbas ps={Array(30).fill(1)} ativa={17} /><BarraDeEndereco />
        </div>
        <PilulaCinza
          texto={texto || undefined}
          caret={t >= VIRA && t < ENTER + 0.05 && (t > TECLA0 - 0.05 ? true : Math.floor((t - VIRA) / 0.25) % 2 === 0)}
          estilo={{ transform: `scale(${1 - aperta})`, boxShadow: `0 2px 12px rgba(0,0,0,.42), 0 0 0 ${2.5 * aceso}px ${COR.acento}` }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const Cinza: React.FC = () => {
  const t = useT();
  if (t < RECUA) return <Janela t={t} />;
  if (t < ENTRA_SUA + 0.72) return <Parede t={t} />;
  return <AteAgora t={t} />;
};
