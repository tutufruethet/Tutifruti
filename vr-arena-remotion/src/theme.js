import {Easing, interpolate} from "remotion";
import {staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
// fontes locais (o render não depende de rede)
loadFont({family: "Anton", url: staticFile("fonts/anton.woff2")});
loadFont({family: "Instrument Serif", url: staticFile("fonts/serif-italic.woff2"), style: "italic"});
export const display = "Anton";
export const serif = "Instrument Serif";
export const C = {ink: "#0b0b0c", paper: "#edebe6", gray: "#8a8883", gold: "#f2b630"};
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const ease = (f, start, dur = 27, from = 0, to = 1) =>
  interpolate(f, [start, start + dur], [from, to], {easing: EASE, extrapolateLeft: "clamp", extrapolateRight: "clamp"});
