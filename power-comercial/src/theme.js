// Paleta: 3 neutros + prata como "acento" (o metal é o acento, não uma cor nova).
export const COLORS = {
  ink: '#050506',      // preto obsidiana
  carbon: '#0c0c0e',   // superfície do cartão
  paper: '#f2f2f0',    // branco puro levemente quente
  silver: '#c9ccd1',   // prata metálica
  mute: '#8a8c90',     // texto secundário
};

export const FONTS = {
  display: 'Unbounded',        // wordmark e título
  text: 'Instrument Sans',     // frase de apoio
};

// Dimensões ISO ID-1 em unidades de cena (1 unidade = 10 mm), cartão em pé.
export const CARD = {
  W: 5.398,
  H: 8.56,
  T: 0.08,       // espessura total (cartão metálico ~0,8 mm)
  R: 0.318,      // raio do canto
  BEVEL: 0.014,
};

// Posições no rosto do cartão (coordenadas locais, origem no centro).
export const LAYOUT = {
  chip: { x: 0.8, y: 2.72, w: 0.82, h: 1.05 },
  contactless: { x: 1.52, y: 2.72 },
  lockup: { cx: 0.04, cy: 0.0, cap: 0.44, emblem: 0.8, gap: 0.2 },
};
