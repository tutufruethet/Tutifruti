import { ArrowUp, Check, CloudSun, Image as Foto, LayoutGrid, ListTodo, LoaderCircle, Plane, Plus, Sparkles, type LucideIcon } from "lucide-react";
import React from "react";
import { lim } from "../lib/anim";
import { useVisual } from "./Card";

export const PEDIDO = "Set up my Japan trip. I fly to Tokyo on the 25th.";
export const RESPOSTA = "On it. I will make a dashboard for the trip and fill it in.";
export const PASSOS: [LucideIcon, string, string][] = [
  [LayoutGrid, "Create dashboard", "Japan trip"],
  [Plane, "Add countdown widget", "Jan 25"],
  [CloudSun, "Add weather widget", "Tokyo"],
  [ListTodo, "Add tasks", "trip to-dos"],
  [Foto, "Set wallpaper", "Tokyo"],
  [Sparkles, "Add custom widget", "Common words card"],
];

/** Conteúdo do painel do agente. `feitos[i]` é o segundo em que o passo i termina. */
export const Assistente: React.FC<{ t: number; digitado: string; enviado: number; resposta: string; passosEm: number; feitos: number[]; caret: boolean }> = ({
  t, digitado, enviado, resposta, passosEm, feitos, caret,
}) => {
  const v = useVisual();
  const mandou = enviado > 0.001;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderBottom: `1px solid ${v.borda}` }}>
        <span style={{ fontSize: 13.6 }}>Assistant</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: v.apagado }}><span style={{ width: 6, height: 6, borderRadius: 9, background: v.acento }} />connected to Dashy</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12, padding: 16, overflow: "hidden" }}>
        {mandou ? (
          <div style={{ display: "flex", justifyContent: "flex-end", transform: `translateY(${(1 - enviado) * 46}px)`, opacity: lim(enviado * 2) }}>
            <span style={{ borderRadius: "18px 18px 6px 18px", background: v.vidroClaro, padding: "8px 14px", fontSize: 14.7, lineHeight: 1.6 }}>{PEDIDO}</span>
          </div>
        ) : null}
        {resposta ? <span style={{ fontSize: 14.7, lineHeight: 1.6 }}>{resposta}</span> : null}
        {t >= passosEm ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 4, borderRadius: 14, border: `1px solid ${v.borda}`, padding: 6 }}>
            {PASSOS.map(([De, a, b], i) => {
              const feito = t >= feitos[i];
              const roda = !feito && (i === 0 || t >= feitos[i - 1]);
              const bate = lim((t - feitos[i]) / 0.22);
              return (
                <div key={a} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 32, padding: "0 8px", borderRadius: 8, fontSize: 13.6, opacity: feito || roda ? 1 : 0.4 }}>
                  <De size={14} color={v.apagado} />
                  <span style={{ flex: 1, whiteSpace: "nowrap" }}>{a}<span style={{ color: v.apagado }}> · {b}</span></span>
                  {feito ? <Check size={15} color={v.acento} strokeWidth={2.6} style={{ transform: `scale(${1 + 0.5 * Math.sin(bate * Math.PI) * (1 - bate)})` }} />
                    : roda ? <LoaderCircle size={14} color={v.apagado} style={{ transform: `rotate(${(t * 400) % 360}deg)` }} />
                    : <span style={{ width: 6, height: 6, borderRadius: 9, background: v.fraco, opacity: 0.6, marginRight: 4 }} />}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
      <div style={{ padding: "0 12px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 99, border: `1px solid ${v.bordaForte}`, background: v.vidroClaro, padding: "6px 8px" }}>
          <span style={{ width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Plus size={16} color={v.apagado} /></span>
          <span style={{ flex: 1, fontSize: 14.4, color: digitado && !mandou ? v.tinta : v.apagado, whiteSpace: "nowrap" }}>
            {mandou ? "Message" : digitado || (caret ? "" : "Ask anything")}
            {caret && !mandou ? <span style={{ display: "inline-block", width: 1.6, height: 16, marginLeft: 1.5, transform: "translateY(3px)", background: v.acento }} /> : null}
          </span>
          <span style={{ width: 32, height: 32, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", background: digitado && !mandou ? v.tinta : v.vidroClaro }}>
            <ArrowUp size={16} color={digitado && !mandou ? "#0b0d14" : v.fraco} />
          </span>
        </div>
      </div>
    </div>
  );
};
