import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { FPS } from "../tema";
import falas from "../falas.json";
import {
  ABRE, CARDS, CLICA_IA, DIA0, DIGITA, DROP, ENTER, ENTRA_SUA, ENVIA, FALA, FEITOS, FIM, LAYOUT0, LAYOUT3, MARCA_HOTEL, NOVA_ABA, PEGA, RECUA,
  SAI_TOQUIO, SOLTA, TECLA0, VIRA_PALAVRA, VISUAL0, palavra, type IdFala,
} from "../tempo";
import { lim, mix } from "../lib/anim";

/** volume da trilha: cheia sozinha, recolhida enquanto a voz fala */
const TRILHA = 0.73;
const RECOLHE = 0.4;
const EFEITO = 1.15;
const ids = Object.keys(FALA) as IdFala[];
const comVoz = (t: number) =>
  ids.reduce((m, id) => {
    const de = FALA[id], ate = de + falas[id].dur;
    return Math.max(m, Math.min(lim((t - de + 0.16) / 0.16), 1 - lim((t - ate) / 0.45)));
  }, 0);
const volumeDaTrilha = (t: number) => TRILHA * mix(1, RECOLHE, comVoz(t));

type Efeito = { arq: "tecla" | "clique" | "pouso" | "vento" | "digitando"; em: number; v: number; tom?: number };
const EFEITOS: Efeito[] = [
  // Ctrl+T em cada palavra; as abas que chegam em bando estalam baixinho
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i): Efeito => ({ arq: "tecla", em: i ? palavra("01", i) - 0.03 : 0, v: 0.34, tom: [1, 0.96, 1.05, 0.93][i % 4] })),
  ...[4, 5, 6, 7].flatMap((i) => [0.07, 0.13, 0.19].map((d, k): Efeito => ({ arq: "clique", em: palavra("01", i) + d, v: 0.09, tom: 1.1 + 0.08 * k }))),
  { arq: "vento", em: RECUA + 0.12, v: 0.2, tom: 0.7 },
  ...[0, 1, 2, 3].map((i): Efeito => ({ arq: "tecla", em: palavra("02", i) - 0.03, v: 0.2, tom: 0.82 + 0.03 * i })),
  { arq: "vento", em: ENTRA_SUA + 0.16, v: 0.2, tom: 0.85 },
  ...[0, 1, 2, 3, 4, 5].map((i): Efeito => ({ arq: "tecla", em: TECLA0 + 0.05 + i * 0.068, v: 0.2, tom: [1.08, 0.98, 1.12, 1.02, 0.95, 1.05][i] })),
  { arq: "tecla", em: ENTER, v: 0.5, tom: 0.72 },
  { arq: "vento", em: ABRE + 0.2, v: 0.34, tom: 0.62 },
  ...[0, 1, 2, 3, 4, 5].map((i): Efeito => ({ arq: "pouso", em: CARDS + 0.1 + i * 0.13, v: 0.1, tom: 0.9 + 0.05 * i })),
  { arq: "clique", em: CARDS + 2.02, v: 0.22, tom: 1.15 },
  ...[1, 2, 3, 4, 5].map((i): Efeito => ({ arq: "clique", em: VISUAL0 + i * 0.5, v: 0.24, tom: 0.92 + 0.04 * i })),
  { arq: "clique", em: PEGA, v: 0.3, tom: 0.9 },
  { arq: "pouso", em: SOLTA, v: 0.26, tom: 0.85 },
  { arq: "clique", em: LAYOUT3, v: 0.32 },
  { arq: "vento", em: LAYOUT0 - 0.1, v: 0.08, tom: 1.2 },
  ...[0, 1, 2].flatMap((i): Efeito[] => [{ arq: "clique", em: DIA0 + i, v: 0.34, tom: 1 + 0.03 * i }, { arq: "vento", em: DIA0 + i + 0.05, v: 0.15, tom: [0.9, 1, 0.78][i] }]),
  { arq: "clique", em: CLICA_IA, v: 0.34 },
  { arq: "digitando", em: DIGITA[0], v: 0.26 },
  { arq: "clique", em: ENVIA, v: 0.34, tom: 0.9 },
  ...[0, 1, 2, 3].map((i): Efeito => ({ arq: "pouso", em: FEITOS[i], v: 0.3, tom: 0.84 + 0.08 * i })),
  { arq: "vento", em: DROP - 0.06, v: 0.42, tom: 0.58 },
  { arq: "clique", em: MARCA_HOTEL, v: 0.24, tom: 1.12 },
  { arq: "pouso", em: FEITOS[5], v: 0.26, tom: 0.9 },
  { arq: "clique", em: VIRA_PALAVRA, v: 0.2, tom: 1.2 },
  { arq: "vento", em: SAI_TOQUIO, v: 0.1, tom: 1.1 },
  { arq: "tecla", em: NOVA_ABA, v: 0.5, tom: 0.9 },
  { arq: "vento", em: NOVA_ABA + 0.1, v: 0.26, tom: 0.66 },
  { arq: "pouso", em: palavra("18", 1) + 0.18, v: 0.2, tom: 0.95 },
];

/** Voz, efeitos e trilha em faixas separadas: dá para trocar qualquer uma sem mexer nas cenas. */
export const Som: React.FC = () => (
  <>
    <Sequence name="♪ trilha" layout="none">
      <Audio src={staticFile("audio/trilha.mp3")} volume={(f) => volumeDaTrilha(f / FPS)} />
    </Sequence>
    {ids.map((id) => (
      <Sequence key={id} name={`voz ${id}: ${falas[id].texto}`} from={Math.round(FALA[id] * FPS)} durationInFrames={Math.min(Math.ceil((falas[id].dur + 0.35) * FPS), Math.round((FIM - FALA[id]) * FPS))} layout="none">
        <Audio src={staticFile(`audio/voz/${id}.mp3`)} volume={1} />
      </Sequence>
    ))}
    {EFEITOS.map((e, i) => (
      <Sequence key={i} name={`efeito: ${e.arq}`} from={Math.round(e.em * FPS)} durationInFrames={Math.round(1.2 * FPS)} layout="none">
        <Audio src={staticFile(`audio/sfx/${e.arq}.wav`)} volume={Math.min(1, e.v * EFEITO)} playbackRate={e.tom ?? 1} />
      </Sequence>
    ))}
  </>
);
