import * as THREE from 'three';
import { grainTexture } from './textures';

export function makeMaterials() {
  const grain = grainTexture();

  // Preto acetinado com grão fino + verniz leve.
  const face = new THREE.MeshPhysicalMaterial({
    color: 0x050506, metalness: 0.35, roughness: 0.38,
    roughnessMap: grain, bumpMap: grain, bumpScale: 0.14,
    clearcoat: 0.75, clearcoatRoughness: 0.1,
  });
  // Facetas espelhadas (verniz alto).
  const gloss = new THREE.MeshPhysicalMaterial({
    color: 0x040405, metalness: 0.3, roughness: 0.1,
    clearcoat: 1, clearcoatRoughness: 0.04,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  // Borda prata polida.
  const edge = new THREE.MeshPhysicalMaterial({
    color: 0xd9dbdf, metalness: 1, roughness: 0.16, clearcoat: 0.3, clearcoatRoughness: 0.1,
  });
  // Linhas finas gravadas.
  const hairline = new THREE.MeshPhysicalMaterial({
    color: 0xcfd2d6, metalness: 1, roughness: 0.22,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  // Prata do logo.
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xeceef1, metalness: 1, roughness: 0.2 });
  const silverDark = new THREE.MeshPhysicalMaterial({ color: 0x8f949b, metalness: 1, roughness: 0.32 });
  // Chip
  const chipBase = new THREE.MeshPhysicalMaterial({ color: 0x5e6268, metalness: 1, roughness: 0.42 });
  const chipPad = new THREE.MeshPhysicalMaterial({
    color: 0xd4d7db, metalness: 1, roughness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.12,
  });
  const recess = new THREE.MeshStandardMaterial({
    color: 0x010101, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const back = face;
  return { grain, face, gloss, edge, hairline, silver, silverDark, chipBase, chipPad, recess, back };
}
