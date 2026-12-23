import React from "react";
import { Composition } from "remotion";
import { DURACAO, FPS, H, W } from "./tema";
import { carregaFontes } from "./lib/fontes";
import { Filme } from "./Filme";

carregaFontes();

export const RemotionRoot: React.FC = () => (
  <Composition id="Dashy" component={Filme} durationInFrames={DURACAO * FPS} fps={FPS} width={W} height={H} />
);
