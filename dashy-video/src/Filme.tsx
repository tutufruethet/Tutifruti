import React from "react";
import { AbsoluteFill } from "remotion";
import { COR } from "./tema";
import { ABRE, DIA0, FIM, NOITE_FEITA, SAI_TOQUIO } from "./tempo";
import { Cena } from "./lib/tempo";
import { Abre } from "./cenas/Abre";
import { Agente } from "./cenas/Agente";
import { Casa } from "./cenas/Casa";
import { Cinza } from "./cenas/Cinza";
import { Dias } from "./cenas/Dias";
import { Som } from "./som/Som";

/** Trinta. Ordem = pilha: a cena de baixo na lista fica por cima no quadro. */
export const Filme: React.FC = () => (
  <AbsoluteFill style={{ background: COR.cinza }}>
    <Cena nome="1-3 Trinta abas cinzas" de={0} ate={8.6}><Cinza /></Cena>
    <Cena nome="4-7 A aba se abre" de={ABRE} ate={DIA0 + 0.7}><Abre /></Cena>
    <Cena nome="9-10 Agente e Tóquio" de={NOITE_FEITA} ate={42.8}><Agente /></Cena>
    <Cena nome="8 O dia muda de forma" de={DIA0} ate={NOITE_FEITA + 0.4}><Dias /></Cena>
    <Cena nome="11-12 Casa e marca" de={SAI_TOQUIO} ate={FIM}><Casa /></Cena>
    <Som />
  </AbsoluteFill>
);
