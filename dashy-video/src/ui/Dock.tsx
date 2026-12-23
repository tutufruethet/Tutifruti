import { ChevronLeft, ChevronRight, LayoutGrid, Palette, Plus, Search, Sparkles, User, type LucideIcon } from "lucide-react";
import React from "react";
import { Card, useVisual } from "./Card";

export const DOCK = { w: 444, h: 50 };
/** centro de cada botão, relativo ao canto do dock (px de produto) */
export const BOTAO = { layout: 282, visual: 322, agente: 375 } as const;

export const Dock: React.FC<{ x: number; y: number; hora?: string; p?: number; ativo?: "layout" | "visual" | "agente"; aperta?: number; pagina?: number; z?: number }> = ({
  x, y, hora = "9:41 AM", p = 1, ativo, aperta = 0, pagina = 0, z = 5,
}) => {
  const v = useVisual();
  const B: React.FC<{ de: LucideIcon; on?: boolean }> = ({ de: De, on }) => (
    <span style={{ width: 36, height: 36, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", background: on ? v.acento : "transparent", transform: `scale(${on ? 1 - aperta * 0.12 : 1})` }}>
      <De size={16} color={on ? "#0b0e24" : v.apagado} strokeWidth={2} />
    </span>
  );
  const Risco = () => <span style={{ width: 1, height: 20, margin: "0 4px", background: v.borda }} />;
  return (
    <Card x={x} y={y} w={DOCK.w} h={DOCK.h} p={p} dy={40} raio={99} pad={0} z={z}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, height: "100%", padding: "0 8px", boxSizing: "border-box" }}>
        <span style={{ fontSize: 13.6, padding: "0 8px", width: 66, whiteSpace: "nowrap" }}>{hora}</span><Risco />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <ChevronLeft size={16} color={v.fraco} />
          <span style={{ display: "flex", gap: 4, padding: "0 4px" }}>{[0, 1].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 9, background: v.fraco, opacity: i === pagina ? 1 : 0.6 }} />)}</span>
          <ChevronRight size={16} color={v.fraco} />
        </span>
        <Risco /><B de={Search} /><B de={Plus} /><B de={LayoutGrid} on={ativo === "layout"} /><B de={Palette} on={ativo === "visual"} /><Risco />
        <B de={Sparkles} on={ativo === "agente"} />
        <span style={{ width: 32, height: 32, marginLeft: 2, borderRadius: 99, background: v.vidroClaro, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><User size={16} color={v.apagado} /></span>
      </div>
    </Card>
  );
};
