// Tokens lidos do CSS e do código de dashyapp.com (23/12/2026). Mude aqui e o filme inteiro acompanha.
export const FPS = 60;
export const W = 1920;
export const H = 1080;
export const BPM = 120;
export const TEMPO = 60 / BPM; // 0,5 s
export const DURACAO = 50;

export const COR = {
  tinta: "#f4f5fa",
  apagado: "#b4bac8",
  fraco: "#9099ac",
  fundo: "#0b0d14",
  acento: "#8b9cff",
  acentoClaro: "#a5b4fc",
  acentoTinta: "#0b0e24",
  // a página cinza do navegador
  cinza: "#202124",
  cinzaCard: "#303134",
  cinzaTexto: "#e8eaed",
  cinzaFraco: "#9aa0a6",
} as const;

export const FONTE = {
  display: "Bricolage",
  ui: "Instrument",
  padrao: "RobotoVF",
  jp: "NotoJP",
} as const;

// as duas vozes tipográficas da marca
export const DISPLAY = {
  fontFamily: FONTE.display,
  fontVariationSettings: '"opsz" 96, "wdth" 100',
  fontWeight: 500,
  letterSpacing: "-0.045em",
} as const;
export const VOZ = {
  fontFamily: FONTE.display,
  fontVariationSettings: '"opsz" 96, "wdth" 78',
  fontWeight: 300,
  letterSpacing: "-0.02em",
} as const;

export type Visual = {
  vidro: string;
  vidroClaro: string;
  borda: string;
  bordaForte: string;
  desfoque: number;
  raio: number;
  brilho: string; // linha de luz no topo do card
  sombra: string;
  tinta: string;
  apagado: string;
  fraco: string;
  acento: string;
  acentoSuave: string;
};
export type NomeVisual = "glass" | "frost" | "ink" | "tint" | "paper";

export const VISUAIS: Record<NomeVisual, Visual> = {
  glass: {
    vidro: "rgba(16,18,28,0.5)", vidroClaro: "rgba(255,255,255,0.07)", borda: "rgba(255,255,255,0.12)",
    bordaForte: "rgba(255,255,255,0.22)", desfoque: 22, raio: 22, brilho: "rgba(255,255,255,0.06)", sombra: "rgba(0,0,0,0.7)",
    tinta: "rgba(244,245,250,1)", apagado: "rgba(180,186,200,1)", fraco: "rgba(144,153,172,1)",
    acento: "rgba(139,156,255,1)", acentoSuave: "rgba(139,156,255,0.16)",
  },
  frost: {
    vidro: "rgba(255,255,255,0.66)", vidroClaro: "rgba(16,18,28,0.06)", borda: "rgba(255,255,255,0.85)",
    bordaForte: "rgba(16,18,28,0.18)", desfoque: 28, raio: 26, brilho: "rgba(255,255,255,0.8)", sombra: "rgba(0,0,0,0.55)",
    tinta: "rgba(17,20,42,1)", apagado: "rgba(74,80,104,1)", fraco: "rgba(123,129,153,1)",
    acento: "rgba(110,128,240,1)", acentoSuave: "rgba(139,156,255,0.2)",
  },
  ink: {
    vidro: "rgba(14,16,24,0.86)", vidroClaro: "rgba(255,255,255,0.06)", borda: "rgba(255,255,255,0.08)",
    bordaForte: "rgba(255,255,255,0.18)", desfoque: 14, raio: 14, brilho: "rgba(255,255,255,0.02)", sombra: "rgba(0,0,0,0.9)",
    tinta: "rgba(244,245,250,1)", apagado: "rgba(174,180,196,1)", fraco: "rgba(136,145,166,1)",
    acento: "rgba(139,156,255,1)", acentoSuave: "rgba(139,156,255,0.16)",
  },
  tint: {
    vidro: "rgba(28,33,65,0.86)", vidroClaro: "rgba(184,191,255,0.12)", borda: "rgba(200,210,255,0.1)",
    bordaForte: "rgba(195,204,255,0.55)", desfoque: 24, raio: 30, brilho: "rgba(255,255,255,0.1)", sombra: "rgba(20,20,60,0.8)",
    tinta: "rgba(246,247,255,1)", apagado: "rgba(215,221,245,1)", fraco: "rgba(188,197,230,1)",
    acento: "rgba(184,191,255,1)", acentoSuave: "rgba(184,191,255,0.14)",
  },
  paper: {
    vidro: "rgba(245,239,228,0.9)", vidroClaro: "rgba(40,30,16,0.07)", borda: "rgba(40,30,16,0.08)",
    bordaForte: "rgba(40,30,16,0.22)", desfoque: 12, raio: 8, brilho: "rgba(255,255,255,0.3)", sombra: "rgba(40,30,16,0.6)",
    tinta: "rgba(30,26,20,1)", apagado: "rgba(101,93,80,1)", fraco: "rgba(143,134,119,1)",
    acento: "rgba(110,122,220,1)", acentoSuave: "rgba(139,156,255,0.18)",
  },
};
