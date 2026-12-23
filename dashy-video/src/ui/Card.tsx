import React, { createContext, useContext } from "react";
import { FONTE, VISUAIS, type Visual } from "../tema";

const Ctx = createContext<Visual>(VISUAIS.glass);
export const ComVisual = Ctx.Provider;
export const useVisual = () => useContext(Ctx);

export type Caixa = { x: number; y: number; w: number; h: number };

/** Card de vidro do produto, em "px de produto". A câmera escala o conjunto por fora. */
export const Card: React.FC<
  Caixa & {
    /** 0 = ainda não chegou, 1 = no lugar */
    p?: number;
    /** de onde vem, em px de produto */
    dx?: number;
    dy?: number;
    escala?: number;
    op?: number;
    pad?: number;
    z?: number;
    raio?: number;
    children?: React.ReactNode;
  }
> = ({ x, y, w, h, p = 1, dx = 0, dy = 18, escala = 1, op, pad = 20, z = 1, raio, children }) => {
  const v = useVisual();
  if (p <= 0.001 && op === undefined) return null;
  const o = op ?? Math.min(1, p * 1.6);
  const r = raio ?? v.raio;
  return (
    <div
      style={{
        position: "absolute", left: 0, top: 0, width: w, height: h, zIndex: z, opacity: o,
        transform: `translate(${x + dx * (1 - p)}px, ${y + dy * (1 - p)}px) scale(${escala * (0.94 + 0.06 * p)})`,
        borderRadius: r, background: v.vidro, border: `1px solid ${v.borda}`,
        boxShadow: `inset 0 1px 0 ${v.brilho}, 0 24px 60px -30px ${v.sombra}`,
        backdropFilter: `blur(${v.desfoque}px)`, WebkitBackdropFilter: `blur(${v.desfoque}px)`,
        boxSizing: "border-box", padding: pad, color: v.tinta, fontFamily: FONTE.ui, fontSize: 15.2, lineHeight: 1.5,
        fontVariantNumeric: "tabular-nums", overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};

export const Topo: React.FC<{ rotulo: string; icone?: React.ReactNode; lado?: React.ReactNode }> = ({ rotulo, icone, lado }) => {
  const v = useVisual();
  return (
    <div style={{ display: "flex", minHeight: 20, alignItems: "center", justifyContent: "space-between", gap: 12, color: v.apagado }}>
      <span style={{ fontSize: 14, lineHeight: "20px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{rotulo}</span>
      {lado ?? icone ?? null}
    </div>
  );
};

export const Coluna: React.FC<React.PropsWithChildren<{ style?: React.CSSProperties }>> = ({ children, style }) => (
  <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", ...style }}>{children}</div>
);
