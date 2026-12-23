import { CloudFog, Moon, Sun, Sunrise, type LucideIcon } from "lucide-react";
import React from "react";
import { AbsoluteFill } from "remotion";
import { COR, DISPLAY, FONTE, H, VISUAIS, W, type NomeVisual } from "../tema";
import { CAM, EXPO, lim, misturaVisual, mix, mola, prog } from "../lib/anim";
import { useT } from "../lib/tempo";
import { Card, ComVisual, type Caixa } from "../ui/Card";
import { Cursor } from "../ui/Cursor";
import { BOTAO, DOCK, Dock } from "../ui/Dock";
import { Mundo, type NomeMundo } from "../ui/Mundo";
import { Linha } from "../ui/Titulo";
import { Abas, Agenda, Clima, Comando, Links, Som, Tarefas } from "../ui/widgets";
import { ABRE, CARDS, CEU0, DIA0, ENTER, LAYOUT0, LAYOUT3, PEGA, SOLTA, VISUAL0, palavra } from "../tempo";
import { PILULA } from "../ui/Navegador";
import { pilulaNaTela } from "./Cinza";

const FIM = DIA0;

// ── mundos na batida: [entra em, mundo, segundo do clipe] ──
export const CEUS: [number, NomeMundo, number][] = [
  [ABRE, "ridge", 0], [CEU0, "forest", 0.1], [CEU0 + 0.5, "dunes", 0.1], [CEU0 + 1, "dusk", 0.1], [CEU0 + 1.5, "aurora", 0.1],
  [CEU0 + 2, "city", 0.1], [CEU0 + 2.5, "lake", 0.1], [CEU0 + 3, "milkyway", 0.1], [VISUAL0, "lake", 0.8], [LAYOUT0, "aurora", 0.1],
];
const TEMPO_DO_CEU: Partial<Record<NomeMundo, { i: LucideIcon; ceu: string; g: number; max: number; min: number; som: string; chip: string; hora: string }>> = {
  ridge: { i: Sunrise, ceu: "First light", g: 14, max: 22, min: 11, som: "Coffee shop", chip: "Cafe", hora: "7:02 AM" },
  forest: { i: CloudFog, ceu: "Fog", g: 9, max: 13, min: 6, som: "Wind in the pines", chip: "Pines", hora: "9:15 AM" },
  dunes: { i: Sun, ceu: "Clear skies", g: 31, max: 34, min: 17, som: "Ocean", chip: "Ocean", hora: "12:40 PM" },
  dusk: { i: Sun, ceu: "Soft light", g: 22, max: 25, min: 18, som: "Ocean", chip: "Ocean", hora: "6:05 PM" },
  aurora: { i: Moon, ceu: "Clear night", g: -8, max: -4, min: -15, som: "Fireside", chip: "Fireside", hora: "11:20 PM" },
  city: { i: Moon, ceu: "Clear night", g: 12, max: 17, min: 9, som: "City hum", chip: "City", hora: "8:45 PM" },
  lake: { i: CloudFog, ceu: "Fog", g: 4, max: 9, min: 1, som: "Coffee shop", chip: "Cafe", hora: "7:30 AM" },
  milkyway: { i: Moon, ceu: "Clear night", g: 17, max: 25, min: 14, som: "Night crickets", chip: "Crickets", hora: "1:12 AM" },
};

// ── grade do produto (px de produto, 4 colunas de 270,5 + 16) com um vão no meio para o título ──
type Id = "clima" | "links" | "agenda" | "som" | "abas" | "tarefas";
const c0 = 0, c1 = 286.5, c2 = 571, c3 = 855.5, w1 = 270.5, w2 = 555;
// linhas: comando 12-60 · A 76-274 · B 290-486 · C 502-710 · dock 724-774
const A = 76, B = 290, C = 502, hA = 198, hB = 196, hC = 208, ALTO = B + hB - A;
const L1: Record<Id, Caixa> = {
  clima: { x: c0, y: A, w: w1, h: hA }, links: { x: c3, y: A, w: w1, h: hA },
  agenda: { x: c0, y: B, w: w1, h: hB }, som: { x: c3, y: B, w: w1, h: hB },
  abas: { x: c0, y: C, w: w2, h: hC }, tarefas: { x: c2, y: C, w: w2, h: hC },
};
// nenhum card cruza o vão: "Today" sobe para a direita e empurra os vizinhos para baixo
const L2: Record<Id, Caixa> = {
  ...L1,
  tarefas: { x: c3, y: A, w: w1, h: ALTO }, links: { x: c2, y: C, w: w1, h: hC }, som: { x: c3, y: C, w: w1, h: hC },
};
const L3: Record<Id, Caixa> = {
  ...L1,
  agenda: { x: c0, y: A, w: w1, h: ALTO }, clima: { x: c0, y: C, w: w1, h: hC }, abas: { x: c1, y: C, w: w1, h: hC },
};
const DOCK_Y = 724, MEIO_Y = 393; // centro vertical da grade
const VEM: Record<Id, [number, number]> = { clima: [-150, -70], links: [150, -70], agenda: [-190, 20], som: [190, 20], abas: [-90, 170], tarefas: [90, 170] };
const ORDEM: Id[] = ["clima", "links", "agenda", "som", "abas", "tarefas"];

// ── S6: os cinco visuais reais ──
export const TROCA_VISUAL: [number, NomeVisual, string][] = (
  [["glass", "Glass"], ["frost", "Frost"], ["ink", "Ink"], ["tint", "Tint"], ["paper", "Paper"], ["glass", "Glass"]] as const
).map(([id, nome], i) => [VISUAL0 + i * 0.5, id, nome]);
const visualEm = (t: number) => {
  const i = TROCA_VISUAL.reduce((a, v, k) => (t >= v[0] ? k : a), 0);
  if (i === 0) return VISUAIS.glass;
  return misturaVisual(VISUAIS[TROCA_VISUAL[i - 1][1]], VISUAIS[TROCA_VISUAL[i][1]], prog(t, TROCA_VISUAL[i][0], 0.34));
};

// ── S7: arrastar ──
const misturaCaixa = (a: Caixa, b: Caixa, p: number): Caixa => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });
const caixaEm = (id: Id, t: number, i: number): Caixa => {
  const arrastada = id === "tarefas";
  const p2 = arrastada ? CAM(lim((t - PEGA - 0.12) / (SOLTA - PEGA - 0.12))) : mola(t, (PEGA + SOLTA) / 2 + i * 0.045);
  const p3 = mola(t, LAYOUT3 + i * 0.045);
  return misturaCaixa(misturaCaixa(L1[id], L2[id], p2), L3[id], p3);
};

export const Abre: React.FC = () => {
  const t = useT();
  const nasc = t - ABRE;
  // a barra vira o mundo
  const pil = pilulaNaTela(ABRE);
  const g = CAM(lim((t - ABRE - 0.08) / 0.78));
  const r = { x: mix(pil.x, 0, g), y: mix(pil.y, 0, g), w: mix(pil.w, W, g), h: mix(pil.h, H, g) };
  const raio = mix(pil.h / 2, 0, lim(g * 1.15));
  const cheio = g >= 1;

  const iCeu = CEUS.reduce((a, c, k) => (t >= c[0] ? k : a), 0);
  const ceu = TEMPO_DO_CEU[CEUS[iCeu][1]]!;
  const visual = visualEm(t);

  // câmera: começa colada no título e recua até caber tudo
  const S = mix(1.54, 1.32, CAM(lim((t - palavra("05", 0) + 0.45) / 0.85)));
  const quadro = (x: number, y: number) => ({ x: W / 2 + (x - 563) * S, y: H / 2 + (y - MEIO_Y) * S });
  const sai = CAM(lim((t - FIM + 0.28) / 0.36));

  const sobe = CAM(lim((t - palavra("05", 0) + 0.45) / 0.75));
  const arrastando = lim((t - PEGA) / 0.12) - lim((t - SOLTA) / 0.16);
  const tar = caixaEm("tarefas", t, 0);
  const pegada = quadro(tar.x + Math.min(120, tar.w * 0.4), tar.y + 30);
  const botao = quadro(341 + BOTAO.layout, DOCK_Y + DOCK.h / 2);
  // cursor: entra de fora, pega o card, solta, vai ao botão de layout
  const ent = EXPO(lim((t - PEGA + 0.52) / 0.5));
  const ida = CAM(lim((t - SOLTA - 0.15) / 0.5));
  const cur = { x: mix(mix(2050, pegada.x, ent), botao.x, ida), y: mix(mix(1000, pegada.y, ent), botao.y, ida) };
  const cliqueLayout = Math.sin(lim((t - LAYOUT3 + 0.05) / 0.2) * Math.PI);
  const saiCur = CAM(lim((t - LAYOUT3 - 0.45) / 0.55));

  return (
    <AbsoluteFill style={{ opacity: 1 }}>
      <AbsoluteFill style={cheio ? undefined : { clipPath: `inset(${r.y}px ${W - r.x - r.w}px ${H - r.y - r.h}px ${r.x}px round ${raio}px)` }}>
        {CEUS.map(([de, nome, corte], i) => {
          const ate = CEUS[i + 1]?.[0] ?? FIM + 0.4;
          const x = t - de;
          const e = i === 0 ? mix(1.3, 1, EXPO(lim(nasc / 1.9))) : mix(1.1, 1, EXPO(lim(x / 0.7)));
          return <Mundo key={`${nome}-${de}`} nome={nome} de={de - ABRE} ate={ate - ABRE} corte={corte} estilo={{ transform: `scale(${e})` }} escurece={nome === "lake" ? 0.26 : nome === "ridge" ? 0.17 : nome === "dunes" ? 0.12 : 0.04} />;
        })}
        <AbsoluteFill style={{ background: COR.cinzaCard, opacity: 1 - lim((t - ABRE) / 0.26) }} />
      </AbsoluteFill>
      {!cheio ? <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: raio, boxShadow: `0 0 0 ${3 * (1 - g)}px ${COR.acento}` }} /> : null}

      {/* "minha." fica dentro da barra enquanto ela vira o mundo */}
      {t < ENTER + 1.05 ? (
        <span style={{ position: "absolute", left: pil.x + (28 + 31 + 20) * pil.s, top: pil.alvoY, transform: "translateY(-50%)", fontFamily: FONTE.padrao, fontSize: 30 * pil.s, lineHeight: `${PILULA.h * pil.s}px`, color: "#fff", opacity: 1 - lim((t - ENTER - 0.62) / 0.3) }}>minha.</span>
      ) : null}

      <ComVisual value={visual}>
        <div style={{ position: "absolute", left: W / 2, top: H / 2, transform: `scale(${S * mix(1, 1.12, sai)})`, transformOrigin: "0 0" }}>
          <div style={{ position: "absolute", left: -563, top: -MEIO_Y }}>
            {/* a barra de vidro nasce onde estava a cinza e sobe para o lugar dela no produto */}
            <Card x={mix(238, 0, sobe)} y={mix(401, 12, sobe)} w={mix(650, 1126, sobe)} h={48} escala={mix(1.3, 1, sobe)} p={mola(t, ABRE + 0.62, 200, 25) * (1 - sai)} dy={0} pad={0} raio={Math.min(24, visual.raio + 2)} z={2}><div style={{ padding: "0 20px", height: "100%" }}><Comando /></div></Card>
            {ORDEM.map((id, i) => {
              const b = caixaEm(id, t, i);
              const p = mola(t, CARDS + i * 0.13) * (1 - sai);
              const ergue = id === "tarefas" ? arrastando : 0;
              return (
                <Card key={id} {...b} p={p} dx={VEM[id][0]} dy={VEM[id][1]} escala={1 + ergue * 0.045} z={ergue > 0 ? 20 : 1}>
                  {id === "clima" ? <Clima icone={ceu.i} ceu={ceu.ceu} graus={ceu.g} max={ceu.max} min={ceu.min} /> : null}
                  {id === "links" ? <Links /> : null}
                  {id === "agenda" ? <Agenda mes={b.h > 330} /> : null}
                  {id === "som" ? <Som tocando={t > CARDS + 1.55} t={t} nome={ceu.som} escolha={ceu.chip} icone={ceu.i} /> : null}
                  {id === "abas" ? <Abas /> : null}
                  {id === "tarefas" ? <Tarefas itens={[{ t: "Walk before the first meeting", f: prog(t, CARDS + 2, 0.4) }, { t: "Reply to Sam about Friday" }, { t: "Read something long" }]} somar={b.h > 215} /> : null}
                </Card>
              );
            })}
            <Dock x={341} y={DOCK_Y} p={mola(t, CARDS + 0.95) * (1 - sai)} hora={ceu.hora} ativo={t >= VISUAL0 && t < LAYOUT0 ? "visual" : t >= LAYOUT3 - 0.08 ? "layout" : undefined} aperta={cliqueLayout} />
          </div>
        </div>
      </ComVisual>

      {/* o nome entra onde ficaria o logo: mesmo quadro do "Até agora.", agora com a barra de vidro */}
      {t < palavra("05", 0) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 306, display: "flex", justifyContent: "center", gap: 48, ...DISPLAY, fontSize: 196, lineHeight: 1, whiteSpace: "nowrap" }}>
          {([["A nova", palavra("04", 3) - 0.12], ["Dashy.", palavra("04", 4) - 0.1]] as const).map(([p, de]) => (
            <div key={p} style={{ position: "relative" }}>
              <span style={{ visibility: "hidden" }}>{p}</span>
              <div style={{ position: "absolute", left: 0, top: 0 }}><Linha t={t} de={de} ate={palavra("05", 0) - 0.46} tam={196} dur={0.6} some>{p}</Linha></div>
            </div>
          ))}
        </div>
      ) : null}

      {/* o título mora no vão da grade: os cards pousam em volta dele */}
      <div style={{ position: "absolute", left: 610, top: 0 }}>
        <div style={{ position: "absolute", top: 154 }}>
          <Linha t={t} de={palavra("05", 0) - 0.1} ate={CEU0 - 0.78} tam={110}>Um dashboard</Linha>
          <Linha t={t} de={palavra("05", 2) - 0.12} ate={CEU0 - 0.75} tam={110}>lindo.</Linha>
          <Linha t={t} de={palavra("05", 3) - 0.1} ate={CEU0 - 0.72} tam={128} voz>Feito em volta</Linha>
          <Linha t={t} de={palavra("05", 6) - 0.12} ate={CEU0 - 0.69} tam={128} voz>de você.</Linha>
        </div>
        {t >= CEU0 - 0.32 ? (
          <div style={{ position: "absolute", top: 196 }}>
            <Linha t={t} de={palavra("06", 0) - 0.02} ate={FIM - 0.4} tam={158} dur={0.6}>Qualquer</Linha>
            <div style={{ position: "relative", height: 216 }}>
              {([[palavra("06", 1) - 0.06, VISUAL0 + 0.2, "wallpaper."], [palavra("07", 1) - 0.06, LAYOUT0 + 0.2, "visual."], [palavra("08", 1) - 0.06, FIM - 0.36, "layout."]] as const).map(([de, ate, p]) => (
                <div key={p} style={{ position: "absolute", left: 0, top: 0 }}>{t >= de - 0.02 && t < ate + 0.4 ? <Linha t={t} de={de} ate={ate} tam={214} voz dur={0.55} altura={0.98} some>{p}</Linha> : null}</div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* os cinco visuais, ao lado da palavra; o que está na tela fica aceso */}
      {t >= VISUAL0 && t < LAYOUT0 + 0.3 ? (
        <div style={{ position: "absolute", left: 1062, top: 356, fontFamily: FONTE.ui, fontWeight: 500, fontSize: 36, lineHeight: "43px", color: COR.tinta }}>
          {TROCA_VISUAL.slice(0, 5).map(([de, id, nome], i) => {
            const on = lim((t - de) / 0.12) * (1 - lim((t - TROCA_VISUAL[i + 1][0]) / 0.12));
            return (
              <div key={id} style={{ opacity: mix(0.42, 1, on) * EXPO(lim((t - VISUAL0 - 0.42 - i * 0.05) / 0.4)) * (1 - lim((t - LAYOUT0 + 0.05) / 0.22)), display: "flex", alignItems: "center" }}>
                <span style={{ width: 12 * on, height: 12, borderRadius: 99, background: COR.acento, marginRight: 14 * on }} />{nome}
              </div>
            );
          })}
        </div>
      ) : null}

      {t >= PEGA - 0.52 && t < FIM - 0.05 ? <Cursor x={cur.x + saiCur * 260} y={cur.y + saiCur * 420} clique={Math.max(cliqueLayout, 0)} mao={arrastando} /> : null}
    </AbsoluteFill>
  );
};
