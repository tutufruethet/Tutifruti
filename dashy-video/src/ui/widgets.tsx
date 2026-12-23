import {
  ArrowRight, CalendarDays, Command as TeclaCmd, LocateFixed, Moon, Pause, Plane, Play, Plus, RefreshCw, RotateCcw,
  Search, Sparkles, StickyNote, WavesHorizontal, type LucideIcon,
} from "lucide-react";
import React from "react";
import { FONTE, VOZ } from "../tema";
import { cor, lim } from "../lib/anim";
import { Coluna, Topo, useVisual } from "./Card";
import { Figma, Gmail, Instagram, Notion, Spotify, YouTube } from "./marcas";

const I: React.FC<{ de: LucideIcon; s?: number; c?: string }> = ({ de: De, s = 16, c }) => <De size={s} color={c} strokeWidth={2} style={{ flexShrink: 0, display: "block" }} />;

export const Clima: React.FC<{ rotulo?: string; icone?: LucideIcon; graus?: number; ceu?: string; max?: number; min?: number; exato?: boolean }> = ({
  rotulo = "Right now", icone = Moon, graus = 17, ceu = "Clear night", max = 25, min = 18, exato = true,
}) => {
  const v = useVisual();
  const pil: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 4, height: 36, borderRadius: 99, border: `1px solid ${v.borda}`, fontSize: 12, boxSizing: "border-box" };
  return (
    <Coluna>
      <Topo rotulo={rotulo} icone={<I de={icone} c={v.apagado} />} />
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontSize: 36.8, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.03em" }}>{Math.round(graus)}°</div>
          <div style={{ marginTop: 6, fontSize: 14, lineHeight: "20px", color: v.apagado, whiteSpace: "nowrap" }}>{ceu}</div>
        </div>
        <span style={{ ...pil, padding: "0 12px", color: v.apagado }}><span style={{ color: v.tinta }}>C</span><span>/</span><span style={{ color: v.fraco }}>F</span></span>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 36 }}>
        <span style={{ fontSize: 12, color: v.fraco }}>H {max}° · L {min}°</span>
        {exato ? <span style={{ ...pil, padding: "0 10px", color: v.fraco }}><I de={LocateFixed} s={12} c={v.fraco} />Exact</span> : null}
      </div>
    </Coluna>
  );
};

export const Links: React.FC<{ n?: 3 | 4 }> = ({ n = 3 }) => {
  const v = useVisual();
  const l = [["YouTube", YouTube], ["Gmail", Gmail], ["Spotify", Spotify], ["Notion", Notion]] as const;
  return (
    <Coluna>
      <Topo rotulo="Quick links" />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${n}, 1fr)`, gap: 8 }}>
        {l.slice(0, n).map(([nome, Logo]) => (
          <div key={nome} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, color: v.apagado, fontSize: 12, lineHeight: "18px" }}>
            <span style={{ width: 40, height: 40, borderRadius: 99, background: v.vidroClaro, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo s={20} /></span>
            {nome}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: v.fraco, minHeight: 28 }}><I de={Plus} s={12} c={v.fraco} /> Add anything</div>
    </Coluna>
  );
};

export type Tarefa = { t: string; f?: number };
export const Tarefas: React.FC<{ rotulo?: string; itens: Tarefa[]; unica?: boolean; somar?: boolean; lado?: string }> = ({ rotulo = "Today", itens, unica, somar = true, lado }) => {
  const v = useVisual();
  const faltam = itens.filter((i) => (i.f ?? 0) < 0.5).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Topo rotulo={rotulo} lado={<span style={{ fontSize: 14 }}>{lado ?? `${faltam} left`}</span>} />
      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 2 }}>
        {itens.map(({ t, f = 0 }) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 40, padding: "0 4px" }}>
            <span style={{ width: 18, height: 18, borderRadius: 99, boxSizing: "border-box", border: `1px solid ${cor(v.bordaForte, v.acento, f)}`, flexShrink: 0, position: "relative" }}>
              <span style={{ position: "absolute", inset: -1, borderRadius: 99, background: v.acento, transform: `scale(${f})` }} />
            </span>
            <span style={{ position: "relative", fontSize: unica ? 18.4 : 15.2, fontWeight: unica ? 500 : 400, color: cor(v.tinta, v.fraco, f), whiteSpace: "nowrap" }}>
              {t}
              <span style={{ position: "absolute", left: 0, top: "54%", height: 1.2, width: `${lim(f) * 100}%`, background: v.fraco }} />
            </span>
          </div>
        ))}
      </div>
      {somar && !unica ? (
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 8, fontSize: 14.4, color: v.fraco, minHeight: 30 }}><I de={Plus} s={14} c={v.fraco} /> Add a task</div>
      ) : null}
    </div>
  );
};

export const Abas: React.FC = () => {
  const v = useVisual();
  const l = [["Instagram", "instagram.com", Instagram], ["Launch page · Figma", "figma.com", Figma], ["Trip planning · Notion", "notion.so", Notion]] as const;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Topo rotulo="Pick up where you left off" lado={<span style={{ fontSize: 14 }}>3 tabs</span>} />
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 2 }}>
        {l.map(([a, b, Logo]) => (
          <div key={a} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 44, padding: "0 4px" }}>
            <span style={{ width: 32, height: 32, borderRadius: 8, background: v.vidroClaro, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo s={18} /></span>
            <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.35 }}>
              <span style={{ fontSize: 15.2 }}>{a}</span><span style={{ fontSize: 12, color: v.fraco }}>{b}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Evento: React.FC<{ h: string; t: string; forte?: boolean }> = ({ h, t, forte }) => {
  const v = useVisual();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: 44, flexShrink: 0, fontSize: 14, color: v.apagado }}>{h}</span>
      <span style={{ width: 2, height: 16, borderRadius: 9, flexShrink: 0, background: forte ? v.acento : v.fraco }} />
      <span style={{ fontSize: 15.2, whiteSpace: "nowrap" }}>{t}</span>
    </div>
  );
};

export const Agenda: React.FC<{ mes?: boolean }> = ({ mes }) => {
  const v = useVisual();
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Topo rotulo={mes ? "January 2027" : "Up next"} icone={<I de={CalendarDays} c={v.apagado} />} />
      {mes ? (
        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 4, textAlign: "center", fontSize: 12 }}>
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} style={{ color: v.fraco, lineHeight: "18px" }}>{d}</span>)}
          {[0, 1, 2, 3].map((i) => <span key={`v${i}`} />)}
          {Array.from({ length: 31 }, (_, i) => (
            <span key={i} style={{ justifySelf: "center", width: 32, height: 32, lineHeight: "32px", borderRadius: 99, background: i === 0 ? v.acento : "transparent", color: i === 0 ? "#0b0e24" : v.apagado }}>{i + 1}</span>
          ))}
        </div>
      ) : null}
      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        <Evento h="10:00" t="Design review" forte /><Evento h="14:30" t="A walk, no phone" />
      </div>
    </div>
  );
};

const ALTURAS = [0.35, 0.7, 1, 0.55, 0.85, 0.45, 0.75, 0.6];
export const Som: React.FC<{ nome?: string; escolha?: string; icone?: LucideIcon; tocando?: boolean; t?: number }> = ({ nome = "Night crickets", escolha = "Crickets", icone = Moon, tocando, t = 0 }) => {
  const v = useVisual();
  const chips = ["Rain", "Ocean", "Pines", "Crickets", "Cafe", "Fireside", "City"];
  const de = Math.max(0, chips.indexOf(escolha) - 1);
  return (
    <Coluna>
      <Topo rotulo="Soundscape" icone={<I de={WavesHorizontal} c={v.apagado} />} />
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
        <div>
          <div style={{ fontSize: 20.8, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{nome}</div>
          <div style={{ marginTop: 6, fontSize: 14, lineHeight: "20px", color: v.apagado }}>{tocando ? "Playing" : "Tap to play"}</div>
        </div>
        <span style={{ width: 40, height: 40, borderRadius: 99, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: tocando ? v.acento : "transparent", border: `1px solid ${tocando ? v.acento : v.bordaForte}` }}>
          {tocando ? <Pause size={15} color="#0b0e24" fill="#0b0e24" strokeWidth={0} /> : <Play size={16} color={v.tinta} fill={v.tinta} strokeWidth={0} style={{ marginLeft: 2 }} />}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, height: 36, borderRadius: 99, padding: "0 10px", boxSizing: "border-box", border: "1px solid rgba(139,156,255,.35)", background: v.acentoSuave, fontSize: 12 }}>
        <I de={icone} s={14} c={v.acento} /><span style={{ color: v.apagado, whiteSpace: "nowrap" }}>For your weather</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 16, flexShrink: 0 }}>
          {ALTURAS.map((a, i) => (
            <span key={i} style={{ width: 2, borderRadius: 9, height: `${a * 100}%`, transformOrigin: "bottom", background: tocando ? v.acento : v.fraco, opacity: tocando ? 1 : 0.4, transform: `scaleY(${tocando ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (7 + (i % 3) * 1.9) + i * 1.3)) : 1})` }} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, overflow: "hidden", flex: 1 }}>
          {chips.slice(de).map((c) => (
            <span key={c} style={{ height: 32, lineHeight: "30px", padding: "0 10px", borderRadius: 99, fontSize: 12, flexShrink: 0, boxSizing: "border-box", border: `1px solid ${c === escolha ? v.acento : v.borda}`, color: c === escolha ? v.tinta : v.fraco }}>{c}</span>
          ))}
        </div>
      </div>
    </Coluna>
  );
};

export const Notas: React.FC<{ texto?: string; caret?: boolean }> = ({ texto = "Plan the trip. Water the plants. Call back when it’s quiet.", caret }) => {
  const v = useVisual();
  const n = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  return (
    <Coluna>
      <div>
        <Topo rotulo="Notes" icone={<I de={StickyNote} c={v.apagado} />} />
        <div style={{ marginTop: 12, lineHeight: 1.65 }}>{texto}{caret ? <span style={{ display: "inline-block", width: 2, height: 17, marginLeft: 2, transform: "translateY(3px)", background: v.acento }} /> : null}</div>
      </div>
      <span style={{ fontSize: 12, color: v.fraco }}>{n} words · stays on this device</span>
    </Coluna>
  );
};

export const Relogio: React.FC<{ hora: string; data?: string; grande?: boolean; ola?: string }> = ({ hora, data = "Friday, January 1", grande, ola = "Good afternoon." }) => {
  const v = useVisual();
  return (
    <Coluna style={{ justifyContent: grande ? "space-between" : "flex-start" }}>
      {grande ? <span style={{ fontSize: 14, color: v.apagado }}>{ola}</span> : null}
      <div>
        <div style={{ fontSize: grande ? 80 : 33.6, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.035em" }}>{hora}</div>
        <div style={{ marginTop: 8, fontSize: 14, color: v.apagado }}>{data}</div>
      </div>
    </Coluna>
  );
};

export const Timer: React.FC<{ resta: number; rodando?: boolean }> = ({ resta, rodando }) => {
  const v = useVisual();
  const m = Math.floor(resta / 60), s = Math.floor(resta % 60);
  const BotaoI = rodando ? Pause : Play;
  return (
    <Coluna>
      <Topo rotulo="Focus" lado={<span style={{ fontSize: 14 }}>{rodando ? "Running" : "25 min"}</span>} />
      <div style={{ fontSize: 38.4, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.03em" }}>{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}</div>
      <div style={{ height: 4, borderRadius: 9, background: v.vidroClaro, overflow: "hidden" }}><div style={{ height: "100%", width: `${(1 - resta / 1500) * 100}%`, borderRadius: 9, background: v.acento }} /></div>
      <div style={{ display: "flex", gap: 8 }}>
        <span style={{ height: 36, display: "inline-flex", alignItems: "center", gap: 6, padding: "0 14px", borderRadius: 99, background: v.acento, color: "#0b0e24", fontSize: 13.6, fontWeight: 500 }}><BotaoI size={14} fill="#0b0e24" strokeWidth={0} />{rodando ? "Pause" : "Start"}</span>
        <span style={{ width: 36, height: 36, boxSizing: "border-box", borderRadius: 99, border: `1px solid ${v.borda}`, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><I de={RotateCcw} s={14} c={v.apagado} /></span>
      </div>
    </Coluna>
  );
};

export const Citacao: React.FC = () => {
  const v = useVisual();
  return (
    <Coluna>
      <Topo rotulo="Today" icone={<I de={RefreshCw} s={14} c={v.apagado} />} />
      <div>
        <div style={{ ...VOZ, fontWeight: 400, fontSize: 25, lineHeight: 1.25, color: v.tinta }}>“Attention is the beginning of devotion.”</div>
        <div style={{ marginTop: 8, fontSize: 14, color: v.apagado }}>Mary Oliver</div>
      </div>
    </Coluna>
  );
};

export const Contagem: React.FC<{ dias: number }> = ({ dias }) => {
  const v = useVisual();
  return (
    <Coluna>
      <Topo rotulo="Countdown" icone={<I de={Plane} c={v.apagado} />} />
      <div>
        <div style={{ fontSize: 36.8, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.03em" }}>{Math.round(dias)}</div>
        <div style={{ marginTop: 6, fontSize: 14, lineHeight: "20px", color: v.apagado, whiteSpace: "nowrap" }}>days to Tokyo <span style={{ color: v.fraco }}>· Jan 25</span></div>
      </div>
    </Coluna>
  );
};

export const Palavras: React.FC<{ jp?: string; som?: string; en?: string; vira?: number }> = ({ jp = "ありがとう", som = "arigatou", en = "thank you", vira = 1 }) => {
  const v = useVisual();
  return (
    <Coluna>
      <Topo rotulo="Common words" lado={<span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 22, padding: "0 8px", borderRadius: 99, border: "1px solid rgba(139,156,255,.35)", background: v.acentoSuave, color: v.tinta, fontSize: 11.2, fontWeight: 500 }}><I de={Sparkles} s={11} c={v.tinta} />Custom</span>} />
      <div style={{ opacity: vira }}>
        <div style={{ fontFamily: FONTE.jp, fontSize: 30, lineHeight: 1.15 }}>{jp}</div>
        <div style={{ marginTop: 6, fontSize: 14 }}>{som} <span style={{ color: v.apagado }}>· {en}</span></div>
      </div>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.8, color: v.apagado }}>Next word <I de={ArrowRight} s={14} c={v.apagado} /></span>
    </Coluna>
  );
};

export const Comando: React.FC<{ texto?: string }> = ({ texto = "Search or run a command" }) => {
  const v = useVisual();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, height: "100%", color: v.apagado }}>
      <I de={Search} c={v.apagado} /><span style={{ flex: 1, fontSize: 15.2 }}>{texto}</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 6px", borderRadius: 6, border: `1px solid ${v.borda}`, fontSize: 12, color: v.fraco }}><I de={TeclaCmd} s={12} c={v.fraco} />K</span>
    </div>
  );
};
