import {Composition} from "remotion";
import {VRArena, TOTAL} from "./VRArena";
export const RemotionRoot = () => (
  <Composition id="VRArena" component={VRArena} durationInFrames={TOTAL} fps={30} width={1080} height={1920}
    defaultProps={{cta: "Chama no direct e reserve seu horário"}} />
);
