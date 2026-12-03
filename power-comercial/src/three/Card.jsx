import React, { useMemo } from 'react';
import { CARD, LAYOUT } from '../theme';
import {
  cardBody, glossWedge, glossChamfer, hairlines, chipParts, contactless, lockupGeometry,
} from './geometry';
import { makeMaterials } from './materials';

const FZ = CARD.T / 2; // plano do rosto

export const Card = ({ pose }) => {
  const geo = useMemo(() => ({
    body: cardBody(),
    wedge: glossWedge(),
    chamfer: glossChamfer(),
    lines: hairlines(),
    chip: chipParts(),
    nfc: contactless(),
    lockup: lockupGeometry(),
  }), []);
  const mat = useMemo(() => makeMaterials(), []);
  const { chip } = LAYOUT;

  return (
    <group position={pose.pos} rotation={pose.rot}>
      {/* corpo: tampas pretas + laterais prata */}
      <mesh geometry={geo.body} material={[mat.face, mat.edge]} castShadow receiveShadow />

      {/* facetas e linhas gravadas */}
      <mesh geometry={geo.wedge} material={mat.gloss} position={[0, 0, FZ + 0.0004]} />
      <mesh geometry={geo.chamfer} material={mat.gloss} position={[0, 0, FZ + 0.0004]} />
      <mesh geometry={geo.lines} material={mat.hairline} position={[0, 0, FZ + 0.0008]} />

      {/* chip: rebaixo escuro + base + contatos em relevo */}
      <group position={[chip.x, chip.y, FZ]}>
        <mesh geometry={geo.chip.recess} material={mat.recess} position={[0, 0, 0.0005]} />
        <mesh geometry={geo.chip.base} material={mat.chipBase} position={[0, 0, 0.003]} castShadow />
        <mesh geometry={geo.chip.pads} material={mat.chipPad} position={[0, 0, 0.0115]} />
      </group>

      {/* contactless */}
      <mesh geometry={geo.nfc} material={mat.silver} position={[LAYOUT.contactless.x + 0.2, LAYOUT.contactless.y, FZ]} />

      {/* emblema (duas facetas) + POWER */}
      <mesh geometry={geo.lockup.embUpper} material={mat.silver} position={[0, 0, FZ]} />
      <mesh geometry={geo.lockup.embLower} material={mat.silverDark} position={[0, 0, FZ]} />
      <mesh geometry={geo.lockup.word} material={mat.silver} position={[0, 0, FZ]} />
    </group>
  );
};
