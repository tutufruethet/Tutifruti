import React from "react";
import { COR, DISPLAY, VOZ } from "../tema";
import { EXPO, SAI, lim } from "../lib/anim";

/** Linha revelada por máscara: sobe uma vez, pousa e fica imóvel. Sai mais rápido do que entrou. */
export const Linha: React.FC<{ t: number; de: number; ate?: number; tam: number; voz?: boolean; cor?: string; altura?: number; dur?: number; some?: boolean; estilo?: React.CSSProperties; children: React.ReactNode }> = ({
  t, de, ate = 1e9, tam, voz, cor = COR.tinta, altura = 1, dur = 0.95, some, estilo, children,
}) => {
  const entra = EXPO(lim((t - de) / dur));
  const sai = SAI(lim((t - ate) / 0.34));
  if (t < de || sai >= 1) return <div style={{ height: tam * altura }} />;
  return (
    <div style={{ height: tam * altura, overflow: "visible", clipPath: "inset(-8% -20% -24% -4%)" }}>
      <div style={{ ...(voz ? VOZ : DISPLAY), fontSize: tam, lineHeight: altura, color: cor, whiteSpace: "nowrap", opacity: some ? 1 - lim((sai - 0.06) / 0.34) : 1, transform: `translateY(${(1 - entra) * 128 - sai * 118}%)`, ...estilo }}>{children}</div>
    </div>
  );
};
