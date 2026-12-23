import { Plane } from "lucide-react";
import React from "react";
import { AbsoluteFill } from "remotion";
import { COR, FONTE, H, W } from "../tema";
import { CAM, EXPO, lim, mix, mola, prog } from "../lib/anim";
import { useT } from "../lib/tempo";
import { BARRA, BarraDeAbas, BarraDeEndereco } from "../ui/Navegador";
import { D_CORPO, Simbolo } from "../ui/marcas";
import { Mundo } from "../ui/Mundo";
import { Linha } from "../ui/Titulo";
import { FIM, LIMPA, NOVA_ABA, PONTO, SAI_TOQUIO, palavra } from "../tempo";

const ABRA = palavra("16", 0) - 0.08, VOLTE = palavra("17", 0) - 0.08, ASSINA = palavra("18", 0) + 0.06;

/** ponto final de "Volte pra casa": posição medida no quadro (px) */
const FINAL = { x: 889, y: 564.5, r: 13.5 };

// símbolo grande (montagem) -> assinatura final
const GRANDE = 560;
const PEQ = 168;
const grande = { x: W / 2 - GRANDE * 0.5417, y: 470 - GRANDE / 2, s: GRANDE };
const ALTURA = 366; // centro vertical da assinatura, no céu
const assina = { x: 638, y: ALTURA - PEQ / 2, s: PEQ };

export const Casa: React.FC = () => {
  const t = useT();
  const desce = CAM(lim((t - SAI_TOQUIO) / 0.42));
  const sobe = CAM(lim((t - LIMPA + 0.75) / 0.5));
  const p = prog(t, NOVA_ABA, 0.3);
  const abre = CAM(lim((t - NOVA_ABA - 0.04) / 0.7));
  // a página se desenrola do corpo da aba nova
  const aba = { x: 118 + 300, y: 64, w: 300, h: 4 };
  const r = { x: mix(aba.x, 0, abre), y: mix(aba.y, 0, abre), w: mix(aba.w, W, abre), h: mix(aba.h, H, abre) };

  // o ponto: fica parado quando a frase vai embora, viaja até o centro e cresce
  const viaja = CAM(lim((t - LIMPA - 0.12) / (PONTO - LIMPA - 0.12)));
  const encolhe = CAM(lim((t - PONTO - 0.6) / 0.52));
  const sim = { x: mix(grande.x, assina.x, encolhe), y: mix(grande.y, assina.y, encolhe), s: Math.exp(mix(Math.log(GRANDE), Math.log(PEQ), encolhe)) };
  const alvo = { x: sim.x + sim.s * 0.4375, y: sim.y + sim.s * 0.5, r: (sim.s * 1.5) / 24 };
  const ponto = { x: mix(FINAL.x, alvo.x, viaja), y: mix(FINAL.y, alvo.y, viaja) - Math.sin(viaja * Math.PI) * 70, r: mix(FINAL.r, alvo.r, viaja) };
  const bate = Math.sin(lim((t - PONTO) / 0.3) * Math.PI) * 0.16;
  const volta = CAM(lim((t - PONTO) / 0.68)); // o D nasce em volta do ponto
  const nome = EXPO(lim((t - ASSINA) / 0.95));
  const linha = palavra("18", 1) - 0.1;
  const olha = CAM(lim((t - LIMPA) / 1.3)); // a câmera levanta para o céu

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: abre < 1 ? `inset(${r.y}px ${W - r.x - r.w}px ${H - r.y - r.h}px ${r.x}px round ${mix(14, 0, abre)}px)` : undefined, visibility: t >= NOVA_ABA ? "visible" : "hidden" }}>
        {t >= NOVA_ABA - 0.02 ? <Mundo nome="ridge" de={NOVA_ABA - SAI_TOQUIO} ate={FIM - SAI_TOQUIO + 0.1} corte={0.25} estilo={{ transform: `translateY(${olha * 52}px) scale(${mix(1.24, 1.02, EXPO(lim((t - NOVA_ABA) / 2))) + olha * 0.12})` }} escurece={0.15} /> : null}
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: BARRA, transform: `translateY(${(-1 + desce - sobe) * BARRA}px)` }}>
        <BarraDeAbas ps={[1, p]} ativa={t >= NOVA_ABA ? 1 : 0} rotulos={["Japan trip", "Nova guia"]} icones={[<Plane key="a" size={20} color={COR.cinzaTexto} />, <Simbolo key="d" s={24} id="aba" />]} />
        <BarraDeEndereco />
      </div>

      <div style={{ position: "absolute", left: 110, top: 236 }}>
        <Linha t={t} de={ABRA} ate={LIMPA} tam={166}>Abra uma nova aba.</Linha>
        <Linha t={t} de={VOLTE} ate={LIMPA + 0.03} tam={214} voz altura={0.98}>Volte pra casa</Linha>
      </div>
      {t >= VOLTE ? <Ponto t={t} ponto={ponto} bate={bate} parado={t < LIMPA} /> : null}

      {/* o D nasce em volta do ponto: dois braços abrem em leque por trás dele e se fecham na frente */}
      {t >= PONTO ? (
        <svg width={sim.s} height={sim.s} viewBox="0 0 24 24" style={{ position: "absolute", left: sim.x, top: sim.y, maskImage: volta < 1 ? `conic-gradient(from ${270 - volta * 180}deg at 43.75% 50%, #000 0deg ${volta * 360 - 0.6}deg, transparent ${volta * 360}deg)` : undefined }}>
          <defs>
            <linearGradient id="fim-corpo" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#C7D2FE" /><stop offset="0.4" stopColor="#818CF8" /><stop offset="1" stopColor="#4338CA" /></linearGradient>
          </defs>
          <path d={D_CORPO} fill="url(#fim-corpo)" fillRule="evenodd" clipRule="evenodd" />
        </svg>
      ) : null}
      {t >= PONTO ? <Ponto t={t} ponto={ponto} bate={bate} parado={false} /> : null}

      <div style={{ position: "absolute", left: assina.x + PEQ + 12, top: ALTURA - 100, height: 210, overflow: "hidden", clipPath: `inset(0 ${(1 - nome) * 100}% 0 0)` }}>
        <div style={{ fontFamily: FONTE.ui, fontWeight: 600, fontSize: 158, lineHeight: "200px", letterSpacing: "-0.03em", color: COR.tinta, transform: `translateX(${(1 - nome) * 46}px)`, paddingRight: 20 }}>Dashy</div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 508, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Linha t={t} de={linha} tam={56} altura={1.2} estilo={{ letterSpacing: "-0.026em" }}>A nova versão chega em janeiro de 2027</Linha>
        <div style={{ height: 82, padding: "0 42px", borderRadius: 99, background: COR.acento, color: COR.acentoTinta, display: "flex", alignItems: "center", fontFamily: FONTE.ui, fontWeight: 600, fontSize: 36, letterSpacing: "-0.01em", transform: `scale(${0.8 + 0.2 * mola(t, linha + 0.25, 260, 20)})`, opacity: lim((t - linha - 0.25) / 0.12) }}>dashyapp.com</div>
      </div>
    </AbsoluteFill>
  );
};

const Ponto: React.FC<{ t: number; ponto: { x: number; y: number; r: number }; bate: number; parado: boolean }> = ({ t, ponto, bate, parado }) => {
  // enquanto é só o ponto final, entra junto com a linha
  const ent = EXPO(lim((t - VOLTE) / 0.95));
  const y = parado ? ponto.y + (1 - ent) * 214 * 1.28 : ponto.y;
  if (parado && ent < 0.35) return null;
  return (
    <div style={{ position: "absolute", left: ponto.x - ponto.r, top: y - ponto.r, width: ponto.r * 2, height: ponto.r * 2, borderRadius: 999, transform: `scale(${1 + bate})`, background: COR.tinta }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: "radial-gradient(circle, #F0F4FF 0%, #C7D2FE 60%, #A5B4FC 100%)", opacity: lim((t - LIMPA - 0.2) / 0.5) }} />
    </div>
  );
};
