import { Moon } from "lucide-react";
import React from "react";
import { AbsoluteFill } from "remotion";
import { COR, FONTE, H, VISUAIS, W } from "../tema";
import { CAM, EXPO, digita, lim, mix, mola, prog } from "../lib/anim";
import { useT } from "../lib/tempo";
import { Assistente, PEDIDO, RESPOSTA } from "../ui/Assistente";
import { Card, ComVisual } from "../ui/Card";
import { Cursor } from "../ui/Cursor";
import { BOTAO, DOCK, Dock } from "../ui/Dock";
import { Mundo } from "../ui/Mundo";
import { Linha } from "../ui/Titulo";
import { Clima, Contagem, Palavras, Tarefas } from "../ui/widgets";
import { ANOITECE, CLICA_IA, DIGITA, DROP, ENVIA, FALA, FEITOS, MARCA_HOTEL, NOITE_FEITA, PASSOS_EM, SAI_TOQUIO, VIRA_PALAVRA, durFala, palavra } from "../tempo";

const SP = 1.8, PW = 570, PH = 452, PH0 = 126, PY = 128, ESQ = 64;
const DOCK_S = 1.5;
const dockPos = { x: W / 2 - (DOCK.w * DOCK_S) / 2, y: 942 };
const botao = { x: dockPos.x + BOTAO.agente * DOCK_S, y: dockPos.y + (DOCK.h * DOCK_S) / 2 };
/** o "ok" do passo 5: é dele que Tóquio nasce */
const OK = { x: ESQ + 531 * SP, y: PY + 319 * SP };
const FUGA = { x: 940, y: 507 }; // ponto de fuga da rua

type Pose = { x: number; y: number; s: number; w: number; h: number };
const mistura = (a: Pose, b: Pose, p: number): Pose => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: Math.exp(mix(Math.log(a.s), Math.log(b.s), p)), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });

/** card solto no quadro (posição em px de tela, tamanho em px de produto) */
const Solto: React.FC<{ pose: Pose; p: number; op?: number; dx?: number; dy?: number; z?: number; children: React.ReactNode }> = ({ pose, p, op, dx = 0, dy = 40, z = 1, children }) =>
  p <= 0 ? null : (
    <div style={{ position: "absolute", left: 0, top: 0, zIndex: z, transform: `translate(${pose.x}px, ${pose.y}px) scale(${pose.s})`, transformOrigin: "0 0" }}>
      <Card x={0} y={0} w={pose.w} h={pose.h} p={p} dx={dx} dy={dy} op={op}>{children}</Card>
    </div>
  );

const S9 = 1.315, RX = 1124;
// segunda pose = Tóquio: já descontado o quanto cada card cresce até o fim do plano, para terminar a 44 px da borda
const POSES: Record<"contagem" | "clima" | "tarefas", [Pose, Pose]> = {
  contagem: [{ x: RX, y: 198, s: S9, w: 270.5, h: 251 }, { x: 140, y: 104, s: 2.05, w: 250, h: 184 }],
  clima: [{ x: RX + 376.7, y: 198, s: S9, w: 270.5, h: 251 }, { x: 1386, y: 88, s: 1.48, w: 280, h: 196 }],
  tarefas: [{ x: RX, y: 549, s: S9, w: 557, h: 299 }, { x: 1386, y: 398, s: 1.48, w: 280, h: 256 }],
};
const PROF = { contagem: 0.12, clima: 0.085, tarefas: 0.085, palavras: 0.11 };
const PALAVRAS: Pose = { x: 133, y: 634, s: 2.05, w: 318, h: 164 };

export const Agente: React.FC = () => {
  const t = useT();
  const drop = t - DROP;
  const inunda = CAM(lim((drop + 0.02) / 0.78));

  // painel: nasce do botão, digita no centro, vai para a esquerda quando o pedido é enviado
  const abre = CAM(lim((t - CLICA_IA) / 0.5));
  const lado = CAM(lim((t - ENVIA - 0.05) / 0.62));
  const zoom = mix(1.42, 1, lado);
  const cresce = CAM(lim((t - ENVIA) / 0.46)); // compacto enquanto digita, abre para a conversa
  const centroX = (W - PW * SP) / 2;
  const px = mix(centroX, ESQ, lado);
  const altoAberto = mix(PH0, PH, cresce);
  const larg = mix(36, PW, abre), alt = mix(36, altoAberto, abre);
  const painel = {
    x: mix(botao.x - 18 * DOCK_S, px, abre), y: mix(botao.y - 18 * DOCK_S, mix(H / 2 - (PH0 * SP) / 2, PY, cresce), abre), s: mix(DOCK_S, SP, abre),
  };
  const foge = CAM(lim((drop - 0.12) / 0.5));
  const sumiuDock = CAM(lim((t - CLICA_IA - 0.02) / 0.34));

  // cursor
  const e = EXPO(lim((t - CLICA_IA + 0.6) / 0.5));
  const volta = CAM(lim((t - CLICA_IA - 0.15) / 0.6));
  const cur = { x: mix(mix(1520, botao.x, e), 2020, volta), y: mix(mix(1180, botao.y + 4, e), 900, volta) };
  const clique = Math.sin(lim((t - CLICA_IA + 0.07) / 0.2) * Math.PI);

  // em Tóquio os cards ficam pendurados na rua: crescem a partir do ponto de fuga, cada um na sua profundidade
  const anda = lim((drop - 0.2) / 5.6);
  const naRua = (p: Pose, prof: number): Pose => {
    const k = 1 + prof * anda;
    return { ...p, x: FUGA.x + (p.x - FUGA.x) * k, y: FUGA.y + (p.y - FUGA.y) * k, s: p.s * k };
  };
  const vai = CAM(lim((drop - 0.1) / 0.72));
  const fim = CAM(lim((t - SAI_TOQUIO) / 0.42));
  const pose = (id: keyof typeof POSES) => naRua(mistura(POSES[id][0], POSES[id][1], vai), PROF[id] * vai);
  const opFim = 1 - fim;
  const hotel = prog(t, MARCA_HOTEL, 0.4);
  const vira = t < VIRA_PALAVRA ? 1 - lim((t - VIRA_PALAVRA + 0.14) / 0.14) : lim((t - VIRA_PALAVRA) / 0.18);
  const manha = t >= VIRA_PALAVRA;

  return (
    <AbsoluteFill>
      {t < DROP + 0.9 ? (
        <Mundo nome="milkyway" de={0} ate={DROP + 0.95 - NOITE_FEITA} corte={NOITE_FEITA - ANOITECE} estilo={{ transform: `scale(${mix(1, 1.05, lim((t - NOITE_FEITA) / 6))})` }} escurece={0.1} />
      ) : null}

      <ComVisual value={VISUAIS.glass}>
        {/* dock e título ficam sozinhos na noite até o clique */}
        {t < CLICA_IA + 0.5 ? (
          <div style={{ position: "absolute", left: dockPos.x, top: dockPos.y, transform: `scale(${DOCK_S})`, transformOrigin: "0 0" }}>
            <Dock x={0} y={0} hora="11:47 PM" p={mola(t, NOITE_FEITA + 0.12) * (1 - sumiuDock)} ativo={t >= CLICA_IA - 0.05 ? "agente" : undefined} aperta={clique} />
          </div>
        ) : null}

        {/* resultados: cada passo concluído pousa um card */}
        {t >= FEITOS[0] && foge < 1 ? (
          <div style={{ position: "absolute", left: RX, top: PY, transform: `scale(1.5) translateX(${-foge * 40}px)`, transformOrigin: "0 0", opacity: 1 - foge }}>
            <Card x={0} y={0} w={94} h={36} raio={99} pad={0} p={mola(t, FEITOS[0])} dy={-20}><div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13.6 }}>Japan trip</div></Card>
          </div>
        ) : null}
        {inunda >= 1 ? null : <Resultados t={t} pose={pose} opFim={opFim} hotel={hotel} />}

        {/* o agente */}
        {t >= CLICA_IA && foge < 1 ? (
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translateX(${-foge * 1180}px) scale(${zoom})`, transformOrigin: "50% 50%" }}>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${painel.x}px, ${painel.y}px) scale(${painel.s})`, transformOrigin: "0 0" }}>
              <Card x={0} y={0} w={larg} h={alt} pad={0} raio={Math.min(alt / 2, mix(60, 22, abre))} op={1}>
                <div style={{ position: "absolute", inset: 0, background: COR.acento, opacity: 1 - lim((t - CLICA_IA) / 0.2) }} />
                <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: altoAberto, opacity: lim((abre - 0.55) / 0.4) }}>
                  <Assistente t={t} digitado={digita(PEDIDO, t, DIGITA[0], DIGITA[1] - DIGITA[0])} enviado={EXPO(lim((t - ENVIA - 0.06) / 0.5))} resposta={digita(RESPOSTA, t, ENVIA + 0.36, 0.26)} passosEm={PASSOS_EM} feitos={FEITOS} caret={t < DIGITA[0] ? Math.floor(t / 0.25) % 2 === 0 : t < ENVIA} />
                </div>
              </Card>
            </div>
          </div>
        ) : null}
      </ComVisual>

      {/* o drop: Tóquio nasce do "ok" do passo Set wallpaper */}
      {t >= DROP - 0.02 ? (
        <AbsoluteFill style={{ clipPath: inunda < 1 ? `circle(${inunda * 2100}px at ${OK.x}px ${OK.y}px)` : undefined }}>
          <Mundo nome="tokyo" de={DROP - 0.02 - NOITE_FEITA} ate={42.75 - NOITE_FEITA} estilo={{ transform: `scale(${mix(1.42, 1, EXPO(lim(drop / 1.9)))})` }} />
          <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,14,24,.5), rgba(6,14,24,0) 46%), linear-gradient(0deg, rgba(6,14,24,.42), rgba(6,14,24,0) 40%)", opacity: lim((drop - 0.2) / 0.6) }} />
          <ComVisual value={VISUAIS.glass}>
            <Resultados t={t} pose={pose} opFim={opFim} hotel={hotel} />
            <Solto pose={naRua(PALAVRAS, PROF.palavras)} p={mola(t, FEITOS[5])} op={Math.min(1, mola(t, FEITOS[5]) * 1.6) * opFim} dx={-60} dy={30} z={4}>
              <Palavras jp={manha ? "おはよう" : "ありがとう"} som={manha ? "ohayou" : "arigatou"} en={manha ? "good morning" : "thank you"} vira={vira} />
            </Solto>
          </ComVisual>
        </AbsoluteFill>
      ) : null}

      <div style={{ position: "absolute", left: 110, top: 300 }}>
        <Linha t={t} de={palavra("12", 0) - 0.08} ate={CLICA_IA - 0.02} tam={196} dur={0.75}>Fale com</Linha>
        <Linha t={t} de={palavra("12", 2) - 0.14} ate={CLICA_IA + 0.01} tam={232} voz dur={0.75}>a sua IA.</Linha>
      </div>
      <div style={{ position: "absolute", left: 128, top: 742 }}>
        <Linha t={t} de={palavra("14", 1) - 0.1} ate={FALA["14"] + durFala("14") + 0.25} tam={236} voz dur={0.8} estilo={{ textShadow: "0 6px 60px rgba(0,0,0,.45)" }}>Veja aparecer.</Linha>
      </div>
      {t > CLICA_IA - 0.62 && t < CLICA_IA + 0.8 ? <Cursor x={cur.x} y={cur.y} clique={clique} /> : null}
      <span style={{ fontFamily: FONTE.jp, position: "absolute", opacity: 0 }}>あ</span>
    </AbsoluteFill>
  );
};

const Resultados: React.FC<{ t: number; pose: (id: keyof typeof POSES) => Pose; opFim: number; hotel: number }> = ({ t, pose, opFim, hotel }) => {
  const p1 = mola(t, FEITOS[1]), p2 = mola(t, FEITOS[2]), p3 = mola(t, FEITOS[3]);
  return (
    <>
      <Solto pose={pose("contagem")} p={p1} op={Math.min(1, p1 * 1.6) * opFim} dx={-60} z={3}><Contagem dias={mix(31, 24, EXPO(lim((t - FEITOS[1] - 0.05) / 0.9)))} /></Solto>
      <Solto pose={pose("clima")} p={p2} op={Math.min(1, p2 * 1.6) * opFim} dx={-60} z={2}><Clima rotulo="Tokyo" icone={Moon} ceu="Clear night" graus={8} max={11} min={2} exato={false} /></Solto>
      <Solto pose={pose("tarefas")} p={p3} op={Math.min(1, p3 * 1.6) * opFim} dx={-60} z={3}>
        <Tarefas rotulo="Trip to-dos" itens={[{ t: "Book the rail pass" }, { t: "Order yen" }, { t: "Confirm the Shinjuku hotel", f: hotel }, { t: "Pack the adapter" }]} />
      </Solto>
    </>
  );
};
