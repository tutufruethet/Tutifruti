import { continueRender, delayRender, staticFile } from "remotion";
import { FONTE } from "../tema";

const lista: [string, string, FontFaceDescriptors][] = [
  [FONTE.display, "fonts/BricolageGrotesque.woff2", { weight: "200 800", stretch: "75% 100%" }],
  [FONTE.ui, "fonts/InstrumentSans.woff2", { weight: "400 700", stretch: "75% 100%" }],
  [FONTE.padrao, "fonts/Roboto.woff2", { weight: "100 900" }],
  [FONTE.jp, "fonts/NotoSansJP-sub.woff2", { weight: "400" }],
];

let pedido = false;
export const carregaFontes = () => {
  if (pedido || typeof document === "undefined") return;
  pedido = true;
  const trava = delayRender("fontes");
  Promise.all(
    lista.map(async ([nome, arq, d]) => {
      const f = new FontFace(nome, `url(${staticFile(arq)}) format("woff2")`, d);
      await f.load();
      document.fonts.add(f);
    }),
  ).then(() => continueRender(trava));
};
