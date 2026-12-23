/* A ordem do filme. [início, fim (no filme), início, fim (no plano), nome, frio]
   frio: 0 = cor viva; 1 = lembrança sem cor, porque ele acha que foi tudo aposta. */
const MONTAGEM = [
  // 1. A HISTÓRIA DELES
  [0, 3.0, 13.98, 16.3, 'bom dia, flautista'],
  [3.0, 5.4, 16.37, 18.1, 'sorriso no travesseiro'],
  [5.4, 8.0, 18.11, 20.5, 'um café para dois'],
  [8.0, 10.6, 20.51, 22.88, 'espuma'],
  [10.6, 13.2, 22.89, 25.29, 'ela corre com a partitura'],
  [13.2, 15.7, 25.3, 27.69, 'as mãos se encostam'],
  [15.7, 17.7, 50.52, 52.35, 'os bons-dias se empilham'],
  [17.7, 19.7, 52.36, 54.16, 'o riso divide a mesa'],
  [19.7, 21.5, 54.17, 55.94, 'correndo juntos'],
  [21.5, 24.5, 27.7, 30.7, 'ensaio de madrugada'],
  [24.5, 26.9, 30.71, 33.08, 'o olhar dela'],
  [26.9, 28.5, 33.09, 34.6, 'ele espia'],
  [28.5, 33.4, 66.53, 70.67, 'no ombro dele'],
  // 2. A APOSTA
  [33.4, 38.0, 82.6, 87.91, 'bastidores'],
  [38.0, 41.6, 87.92, 90.84, 'a mensagem'],
  [41.6, 51.0, 90.85, 100.71, 'o rosto'],
  [51.0, 52.8, 200, 201.78, 'pega a flauta'],
  // 3. O PALCO, com as lembranças voltando sem cor
  [52.8, 56.6, 1.5, 5.3, 'entra no palco'],
  [56.6, 57.6, 102.3, 103.3, 'lembrança: o café', .8],
  [57.6, 59.6, 5.6, 7.6, 'chega ao centro'],
  [59.6, 60.5, 24.2, 25.1, 'lembrança: ela correndo', .8],
  [60.5, 62.5, 8.12, 10.14, 'olha para a porta'],
  [62.5, 64.5, 10.15, 12.13, 'a porta vazia'],
  [64.5, 65.3, 26.3, 27.1, 'lembrança: as mãos', .8],
  [65.3, 66.3, 68.4, 69.4, 'lembrança: o ombro', .8],
  [66.3, 68.0, 12.14, 13.89, 'a esperança cai'],
  // 4. A MÚSICA
  [68.0, 71.19, 210, 213.19, 'leva a flauta à boca'],
  [71.19, 74.8, 36.0, 39.6, 'as mãos'],
  [74.8, 78.2, 40.2, 43.6, 'olhos fechados'],
  [78.2, 83.5, 45.2, 50.5, 'a cadeira vazia'],
  [83.5, 86.6, 62.4, 65.5, 'a sala esquenta'],
  [86.6, 89.36, 55.95, 58.28, 'silhueta'],
  [89.36, 93.36, 58.285, 62.285, 'a nota errada'],
  [93.36, 97.4, 70.68, 74.19, 'a porta se abre'],
  [97.4, 102.4, 74.2, 79.09, 'tudo âmbar'],
  // 5. SÓ O QUE FOI REAL
  [102.4, 105.7, 100.72, 104.31, 'ela olhava'],
  [105.7, 108.9, 104.32, 107.87, 'ela ficou sorrindo'],
  [108.9, 112.1, 107.88, 111.46, 'ela estava acordada'],
  [112.1, 114.7, 111.47, 114.51, 'seis da manhã, do lado dela'],
  [114.7, 120, 114.52, 120, 'sem resposta'],
];
