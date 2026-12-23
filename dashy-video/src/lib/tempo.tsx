import React, { createContext, useContext } from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { FPS } from "../tema";

const Inicio = createContext(0);

/** Uma cena na linha do tempo. Dentro dela, useT() continua devolvendo o tempo do FILME, em segundos. */
export const Cena: React.FC<{ nome: string; de: number; ate: number; children: React.ReactNode }> = ({ nome, de, ate, children }) => {
  const base = useContext(Inicio);
  return (
    <Sequence name={nome} from={Math.round((de - base) * FPS)} durationInFrames={Math.round((ate - de) * FPS)} layout="none">
      <Inicio.Provider value={de}>{children}</Inicio.Provider>
    </Sequence>
  );
};

export const useT = () => useCurrentFrame() / FPS + useContext(Inicio);
