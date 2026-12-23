/**
 * O relógio do filme, em segundos. A voz manda: cada deixa abaixo sai de quando a palavra é dita.
 * Para mudar o ritmo, mexa aqui; as cenas, a voz, os efeitos e a trilha leem estes números
 * (a trilha é gerada por tools/trilha.py: rode de novo se mover o que está marcado com ♪).
 */
import falas from "./falas.json";

export type IdFala = keyof typeof falas;

/** quando cada fala começa */
export const FALA: Record<IdFala, number> = {
  "01": 0.06, // Você abre esta página trinta vezes por dia.
  "02": 3.93, // Ela nunca foi sua.
  "03": 6.05, // Até agora...
  "04": 7.78, // Essa é a nova Dashy.
  "05": 9.8, // Um dashboard lindo... feito em volta de você.
  "06": 13.72, // Qualquer wallpaper.
  "07": 18.0, // Qualquer visual.
  "08": 20.5, // Qualquer layout.
  "09": 22.5, // Do seu jeito.
  "10": 23.88, // Um clique... e o dia muda de forma.
  "11": 26.95, // No fim de semana, nada te cobra.
  "12": 30.12, // Fale com a sua IA.
  "13": 31.78, // Monta a minha viagem pro Japão!
  "14": 36.5, // E veja tudo aparecer.
  "15": 39.5, // Até como agradecer em japonês.
  "16": 42.5, // Abra uma nova aba.
  "17": 44.0, // Volte pra casa.
  "18": 46.95, // Dashy. Chega em janeiro.
};
export const durFala = (id: IdFala) => falas[id].dur;
/** segundo do filme em que a n-ésima palavra de uma fala começa */
export const palavra = (id: IdFala, n: number) => FALA[id] + (falas[id].palavras[n]?.[1] as number);

// 1 a 3: a página cinza
export const RECUA = 3.1;
export const ENTRA_SUA = 5.3;
export const VIRA = 6.03;
export const TECLA0 = 6.7;
export const ENTER = 7.3;
// 4 a 7: a aba se abre
export const ABRE = 7.5;
export const CARDS = 11; // "feito em volta": os cards pousam em volta do título
export const CEU0 = 14; // ♪ um céu por tempo
export const VISUAL0 = 18; // ♪ um visual por tempo
export const LAYOUT0 = 20.5; // ♪
export const PEGA = 21.05;
export const SOLTA = 22;
export const LAYOUT3 = 22.75;
// 8: páginas do dia
export const DIA0 = 24; // ♪ um clique por meio compasso: 24, 25, 26
export const ANOITECE = 28.9;
export const NOITE_FEITA = 30; // ♪ a trilha respira
// 9 e 10: agente e Tóquio
export const CLICA_IA = 31;
export const DIGITA = [31.72, 33.02] as const;
export const ENVIA = 33.2;
export const PASSOS_EM = 33.86;
export const DROP = 36; // ♪ Tóquio
/** fim de cada passo: painel, contagem, clima, tarefas, WALLPAPER (o drop), palavras */
export const FEITOS = [34, 34.5, 35, 35.5, DROP, 39.55];
export const MARCA_HOTEL = 38.6;
export const VIRA_PALAVRA = 41;
export const SAI_TOQUIO = 41.55;
// 11 e 12: casa e marca
export const NOVA_ABA = 42; // ♪
export const LIMPA = 45.2; // o texto sai, o ponto final fica
export const PONTO = 46; // ♪ o ponto chega; o D nasce em volta
export const FIM = 50;
