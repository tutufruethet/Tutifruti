import { CloudFog, Sun } from "lucide-react";
import React from "react";
import { AbsoluteFill } from "remotion";
import { VISUAIS } from "../tema";
import { CAM, EXPO, lim, mix, mola } from "../lib/anim";
import { useT } from "../lib/tempo";
import { ANOITECE, DIA0, FALA, NOITE_FEITA, durFala, palavra } from "../tempo";
import { Card, ComVisual, useVisual, type Caixa } from "../ui/Card";
import { Cursor } from "../ui/Cursor";
import { Mundo, type NomeMundo } from "../ui/Mundo";
import { Linha } from "../ui/Titulo";
import { Agenda, Citacao, Clima, Notas, Relogio, Som, Tarefas, Timer } from "../ui/widgets";

/** um clique por página: [segundo do clique, página, mundo, clipe] */
export const DIAS: [number, string, NomeMundo, number][] = [[DIA0, "Focus", "forest", 0.5], [DIA0 + 1, "Work", "dunes", 0.5], [DIA0 + 2, "Weekend", "dusk", 0.2]];
const FIM = NOITE_FEITA;
/** a noite cai de cima enquanto o relógio da página corre */
const horaCorre = (t: number) => {
  const min = Math.round(mix(16 * 60 + 20, 23 * 60 + 47, CAM(lim((t - ANOITECE + 0.05) / (NOITE_FEITA - ANOITECE - 0.28)))));
  return { h: min / 60, texto: `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}` };
};
const S = 1.6, X0 = 59, Y0 = 40; // 1126 px de produto -> 1802 px de quadro
const w2 = 555, c2 = 571, w1 = 269.5, c3 = 856.5, T = 64;

type Peca = { id: string; cx: Caixa; el: (t: number) => React.ReactNode };
const PAGINAS: Peca[][] = [
  [
    { id: "relogio", cx: { x: 0, y: T, w: w2, h: 176 }, el: () => <Relogio hora="08:30" /> },
    { id: "timer", cx: { x: c2, y: T, w: w2, h: 176 }, el: (t) => <Timer resta={1500 - (t - DIA0) * 9} rodando /> },
    { id: "uma", cx: { x: 0, y: T + 192, w: w2, h: 215 }, el: () => <Tarefas rotulo="One thing" lado="2 left" unica itens={[{ t: "Reply to Sam about Friday" }]} /> },
    { id: "som", cx: { x: c2, y: T + 192, w: w2, h: 215 }, el: (t) => <Som nome="Wind in the pines" escolha="Pines" icone={CloudFog} tocando t={t} /> },
  ],
  [
    { id: "mes", cx: { x: 0, y: T, w: w2, h: 407 }, el: () => <Agenda mes /> },
    { id: "tarefas", cx: { x: c2, y: T, w: w2, h: 222 }, el: () => <Tarefas itens={[{ t: "Walk before the first meeting", f: 1 }, { t: "Reply to Sam about Friday" }, { t: "Read something long" }]} somar={false} /> },
    { id: "notas", cx: { x: c2, y: T + 238, w: w2, h: 169 }, el: () => <Notas texto="Standup: ship the onboarding fix, review Sam’s PR, draft the release note by four." /> },
  ],
  [
    { id: "hora", cx: { x: 0, y: T, w: w2, h: 407 }, el: (t) => <Relogio hora={horaCorre(t).texto} data="Saturday, January 2" grande ola={horaCorre(t).h > 20 ? "Good night." : horaCorre(t).h > 18 ? "Good evening." : "Good afternoon."} /> },
    { id: "clima", cx: { x: c2, y: T, w: w1, h: 214 }, el: (t) => (horaCorre(t).h > 20 ? <Clima graus={17} max={25} min={18} /> : <Clima icone={Sun} ceu="Soft light" graus={22} max={25} min={18} />) },
    { id: "mar", cx: { x: c3, y: T, w: w1, h: 214 }, el: (t) => <Som nome="Ocean" escolha="Ocean" icone={Sun} tocando t={t} /> },
    { id: "frase", cx: { x: c2, y: T + 230, w: w2, h: 177 }, el: () => <Citacao /> },
  ],
];
const ABA_X = [0, 78, 152], ABA_W = [70, 66, 91];

const Paginas: React.FC<{ ativa: number; p: number; aperta: number }> = ({ ativa, p, aperta }) => {
  const v = useVisual();
  return (
    <>
      {DIAS.map(([, nome], i) => (
        <Card key={nome} x={ABA_X[i]} y={6} w={ABA_W[i]} h={38} raio={99} pad={0} p={p} dy={-60} escala={i === ativa ? 1 - aperta * 0.07 : 1}>
          <div style={{ position: "absolute", inset: -1, borderRadius: 99, border: `1.4px solid ${i === ativa ? v.acento : "transparent"}` }} />
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13.6, color: i === ativa ? v.tinta : v.apagado }}>{nome}</div>
        </Card>
      ))}
    </>
  );
};

export const Dias: React.FC = () => {
  const t = useT();
  const i = DIAS.reduce((a, d, k) => (t >= d[0] ? k : a), 0);
  const alvo = (k: number) => ({ x: X0 + (ABA_X[k] + ABA_W[k] * 0.52) * S, y: Y0 + 30 * S });
  const clique = DIAS.reduce((a, [c]) => Math.max(a, Math.sin(lim((t - c + 0.06) / 0.2) * Math.PI)), 0);
  // cursor viaja entre as abas do topo
  const e0 = EXPO(lim((t - DIA0 + 0.42) / 0.38));
  const p1 = CAM(lim((t - DIA0 - 0.35) / 0.5)), p2 = CAM(lim((t - DIA0 - 1.35) / 0.5)), sai = CAM(lim((t - DIA0 - 2.5) / 0.7));
  const a0 = alvo(0), a1 = alvo(1), a2 = alvo(2);
  const cur = {
    x: mix(mix(mix(mix(900, a0.x, e0), a1.x, p1), a2.x, p2), 1500, sai),
    y: mix(mix(mix(mix(-80, a0.y, e0), a1.y, p1), a2.y, p2), 1160, sai),
  };
  const fim = CAM(lim((t - NOITE_FEITA + 0.5) / 0.36));
  const fimHora = CAM(lim((t - NOITE_FEITA + 0.3) / 0.3)); // o relógio é o último a sair
  const cai = lim((t - ANOITECE) / (NOITE_FEITA - ANOITECE));
  const sairTitulo = FALA["11"] + durFala("11") - 0.35;
  return (
    <AbsoluteFill>
      {/* a página nova inteira (mundo + cards) nasce dentro da íris que sai do clique */}
      {DIAS.map(([de, nome, mundo, corte], k) => {
        const ate = DIAS[k + 1] ? DIAS[k + 1][0] + 0.75 : FIM + 0.6;
        if (t < de - 0.02 || t > ate + 0.05) return null;
        const a = alvo(k);
        const abre = CAM(lim((t - de) / 0.66));
        return (
          <AbsoluteFill key={nome} style={{ clipPath: abre < 1 ? `circle(${abre * 2250}px at ${a.x}px ${a.y}px)` : undefined }}>
            {/* depois que a noite fecha, quem segura o céu é a cena do agente */}
            {k < 2 || t < NOITE_FEITA ? <Mundo nome={mundo} de={de - DIA0} ate={ate - DIA0} corte={corte} estilo={{ transform: `scale(${mix(1.16, 1, EXPO(lim((t - de) / 1.3)))})` }} escurece={0.12} /> : null}
            {k === 2 && t >= ANOITECE && t < NOITE_FEITA ? (
              <AbsoluteFill style={{ maskImage: cai < 1 ? `linear-gradient(180deg, #000 ${mix(-70, 100, cai)}%, transparent ${mix(0, 170, cai)}%)` : undefined }}>
                <Mundo nome="milkyway" de={ANOITECE - DIA0} ate={FIM + 0.6 - DIA0} escurece={0.1} />
              </AbsoluteFill>
            ) : null}
            <ComVisual value={VISUAIS.glass}>
              <div style={{ position: "absolute", left: X0, top: Y0, transform: `scale(${S})`, transformOrigin: "0 0" }}>
                {PAGINAS[k].map((pc, j) => {
                  const p = mola(t, de + 0.06 + j * 0.07, 200, 24);
                  return <Card key={pc.id} {...pc.cx} p={p} dx={-30} dy={46} op={1 - (pc.id === "hora" ? fimHora : fim)} escala={1 - (pc.id === "hora" ? fimHora : fim) * 0.06}>{pc.el(t)}</Card>;
                })}
              </div>
            </ComVisual>
          </AbsoluteFill>
        );
      })}
      <ComVisual value={VISUAIS.glass}>
        <div style={{ position: "absolute", left: X0, top: Y0, transform: `scale(${S})`, transformOrigin: "0 0" }}>
          <Paginas ativa={i} p={mola(t, DIA0 - 0.22) * (1 - fim)} aperta={clique} />
        </div>
      </ComVisual>
      <div style={{ position: "absolute", left: 62, top: 850, display: "flex", gap: 34, alignItems: "flex-end" }}>
        <Linha t={t} de={palavra("10", 0) - 0.06} ate={sairTitulo} tam={132} altura={1.1}>Um clique</Linha>
        <Linha t={t} de={palavra("10", 2) - 0.12} ate={sairTitulo + 0.04} tam={150} voz altura={1.02}>e o dia muda de forma.</Linha>
      </div>
      {t > DIA0 - 0.42 && t < DIA0 + 3.3 ? <Cursor x={cur.x} y={cur.y} clique={clique} /> : null}
    </AbsoluteFill>
  );
};
