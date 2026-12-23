import { ArrowLeft, ArrowRight, Camera, Grip, Mic, Plus, RotateCw, Sparkles, Star, X } from "lucide-react";
import React from "react";
import { COR, FONTE } from "../tema";
import { Figma, Gmail, Notion, YouTube } from "./marcas";

export const BARRA = 132; // abas + barra de endereço
export const PILULA = { x: 430, y: 604, w: 1060, h: 84 };

const Bolinha: React.FC<React.PropsWithChildren<{ s: number; bg?: string }>> = ({ s, bg = COR.cinzaCard, children }) => (
  <span style={{ width: s, height: s, borderRadius: 999, background: bg, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{children}</span>
);

/** Barra de abas. `ps[i]` = presença da aba i (0→1); as larguras se espremem sozinhas. */
export const BarraDeAbas: React.FC<{ ps: number[]; ativa: number; rotulos?: (string | undefined)[]; icones?: React.ReactNode[]; claro?: number }> = ({ ps, ativa, rotulos, icones }) => {
  const soma = ps.reduce((a, b) => a + b, 0);
  const larg = Math.min(300, 1650 / Math.max(1, soma));
  let x = 118;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 64, background: "#151618", fontFamily: FONTE.padrao }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ position: "absolute", left: 26 + i * 26, top: 25, width: 15, height: 15, borderRadius: 99, background: "#4a4c50" }} />)}
      {ps.map((p, i) => {
        const w = larg * p;
        const este = x;
        x += w;
        if (p < 0.02) return null;
        const on = i === ativa;
        return (
          <div key={i} style={{ position: "absolute", left: este, top: 12, width: w, height: 52, boxSizing: "border-box", borderRadius: "14px 14px 0 0", background: on ? "#2b2c2f" : "transparent", display: "flex", alignItems: "center", gap: 12, padding: `0 ${Math.min(18, w * 0.24)}px`, overflow: "hidden", zIndex: on ? 2 : 1 }}>
            {icones?.[i] ?? <span style={{ width: 20, height: 20, borderRadius: 99, border: `3px solid ${on ? "#9aa0a6" : "#5f6368"}`, boxSizing: "border-box", flexShrink: 0 }} />}
            {w > 130 ? <span style={{ flex: 1, fontSize: 20, color: on ? COR.cinzaTexto : COR.cinzaFraco, whiteSpace: "nowrap", overflow: "hidden" }}>{rotulos?.[i] ?? "Nova guia"}</span> : null}
            {w > 130 ? <X size={18} color={COR.cinzaFraco} /> : null}
            {!on && i !== ativa - 1 ? <span style={{ position: "absolute", right: 0, top: 16, width: 1.5, height: 22, background: "#3c4043" }} /> : null}
          </div>
        );
      })}
      <span style={{ position: "absolute", left: x + 18, top: 24 }}><Plus size={24} color={COR.cinzaFraco} /></span>
    </div>
  );
};

export const BarraDeEndereco: React.FC<{ texto?: string }> = ({ texto = "Pesquise no Google ou digite um URL" }) => (
  <div style={{ position: "absolute", left: 0, top: 64, width: 1920, height: 68, background: "#2b2c2f", display: "flex", alignItems: "center", gap: 26, padding: "0 30px", boxSizing: "border-box", fontFamily: FONTE.padrao }}>
    <ArrowLeft size={25} color={COR.cinzaTexto} /><ArrowRight size={25} color="#5f6368" /><RotateCw size={23} color={COR.cinzaTexto} />
    <div style={{ flex: 1, height: 46, borderRadius: 99, background: COR.cinza, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", fontSize: 21, color: COR.cinzaFraco }}>{texto}<Star size={21} color={COR.cinzaFraco} /></div>
    <Bolinha s={40} bg="#5f6368" />
  </div>
);

export const PilulaCinza: React.FC<{ texto?: string; caret?: boolean; estilo?: React.CSSProperties }> = ({ texto, caret, estilo }) => (
  <div style={{ position: "absolute", left: PILULA.x, top: PILULA.y, width: PILULA.w, height: PILULA.h, borderRadius: 99, background: COR.cinzaCard, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 20, padding: "0 16px 0 28px", boxShadow: "0 2px 12px rgba(0,0,0,.42)", color: COR.cinzaTexto, fontFamily: FONTE.padrao, ...estilo }}>
    <Plus size={31} strokeWidth={1.75} />
    <span style={{ flex: 1, fontSize: 30, color: texto ? "#fff" : COR.cinzaFraco, whiteSpace: "nowrap" }}>
      {texto}
      <span style={{ display: "inline-block", width: 3, height: 36, marginLeft: texto ? 3 : -6, marginRight: texto ? 0 : 3, transform: "translateY(7px)", background: COR.acentoClaro, opacity: caret ? 1 : 0 }} />
      {texto ? null : "Pesquise no Google ou digite um URL"}
    </span>
    <Mic size={29} strokeWidth={1.75} /><Camera size={29} strokeWidth={1.75} />
    <span style={{ height: 52, borderRadius: 99, background: "#3c4043", display: "inline-flex", alignItems: "center", gap: 10, padding: "0 20px", fontSize: 21 }}><Sparkles size={21} />Modo IA</span>
  </div>
);

const baseDaPalavra = (p: string, tam: number) => (/[gpqjy]/.test(p) ? PILULA.y + PILULA.h - 6 - tam * 0.215 : PILULA.y + 22) + tam * 0.045;

/** A página que todo mundo abre: fonte padrão, cinza padrão. A palavra mora onde ficaria o logo. */
export const PaginaCinza: React.FC<{ palavra?: string; tam?: number; corPalavra?: string; pilula?: React.ReactNode; escalaPalavra?: number; sobePalavra?: number; simples?: boolean; resto?: number }> = ({
  palavra, tam = 560, corPalavra = "#f1f3f4", pilula, escalaPalavra = 1, sobePalavra = 0, simples, resto = 1,
}) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: COR.cinza, fontFamily: FONTE.padrao, overflow: "hidden" }}>
    {!simples ? (
      <div style={{ position: "absolute", right: 34, top: BARRA + 26, display: "flex", alignItems: "center", gap: 30, fontSize: 21, color: COR.cinzaTexto, opacity: resto }}>
        <span>Gmail</span><span>Imagens</span><Grip size={25} /><Bolinha s={46} bg="#5f6368" />
      </div>
    ) : null}
    {palavra ? (
      // a linha de base encosta atrás da barra; pernas de g e p terminam escondidas nela
      <div style={{ position: "absolute", left: -200, right: -200, top: baseDaPalavra(palavra, tam) - tam * 0.93 - sobePalavra, height: tam, display: "flex", justifyContent: "center", transform: `scale(${escalaPalavra})`, transformOrigin: "50% 80%" }}>
        <span style={{ fontSize: tam, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.055em", color: corPalavra, whiteSpace: "nowrap" }}>{palavra}</span>
      </div>
    ) : null}
    {pilula ?? <PilulaCinza />}
    <div style={{ opacity: resto }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 728, display: "flex", justifyContent: "center", gap: 62, color: COR.cinzaTexto, fontSize: 20 }}>
        {([["YouTube", <YouTube key="y" s={36} />], ["Gmail", <Gmail key="g" s={36} />], ["Adicionar atalho", <Plus key="p" size={32} />]] as const).map(([n, ic]) => (
          <div key={n} style={{ width: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}><Bolinha s={78}>{ic}</Bolinha><span>{n}</span></div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 440, top: 890, width: 1040, height: 320, borderRadius: 24, background: COR.cinzaCard, padding: 18, boxSizing: "border-box", boxShadow: "0 2px 12px rgba(0,0,0,.35)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "2px 16px 12px", fontSize: 22, color: COR.cinzaTexto }}><span>Continue com estas guias</span><span style={{ color: COR.cinzaFraco }}>···</span></div>
        <div style={{ borderRadius: 16, background: COR.cinza, padding: 10 }}>
          {([["Viagem ao Japão · Notion", "notion.so · Você visita com frequência", <Notion key="n" s={32} />], ["Launch page · Figma", "figma.com · Você visitou há 2 horas", <Figma key="i" s={32} />]] as const).map(([a, b, ic]) => (
            <div key={a} style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 12px" }}>
              <span style={{ width: 60, height: 60, borderRadius: 14, background: COR.cinzaCard, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{ic}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 3 }}><span style={{ fontSize: 23, color: COR.cinzaTexto }}>{a}</span><span style={{ fontSize: 18, color: COR.cinzaFraco }}>{b}</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);
