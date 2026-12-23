import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
import { FPS } from "../tema";

export type NomeMundo = "ridge" | "forest" | "dunes" | "dusk" | "aurora" | "city" | "lake" | "milkyway" | "tokyo";

/**
 * Um mundo vivo (render do HyperFrames) em tela cheia.
 * `de` e `ate` em segundos dentro da cena; `corte` = segundo do clipe em que começa.
 */
export const Mundo: React.FC<{ nome: NomeMundo; de?: number; ate: number; corte?: number; estilo?: React.CSSProperties; escurece?: number }> = ({ nome, de = 0, ate, corte = 0, estilo, escurece = 0 }) => (
  <Sequence name={`mundo: ${nome}`} from={Math.round(de * FPS)} durationInFrames={Math.max(1, Math.round((ate - de) * FPS))} layout="none">
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`mundos/${nome}.mp4`)} trimBefore={Math.round(corte * FPS)} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...estilo }} />
      {escurece > 0 ? <AbsoluteFill style={{ background: `rgba(8,10,18,${escurece})` }} /> : null}
    </AbsoluteFill>
  </Sequence>
);
