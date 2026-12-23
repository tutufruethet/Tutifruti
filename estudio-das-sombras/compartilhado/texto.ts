export const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const chaveTexto = (s: string) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const NUM = ['Nenhuma', 'Uma', 'Duas', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'];
export const emLista = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
export const porExtenso = (n: number) => NUM[n] ?? String(n);
export const lista = (xs: string[]) => (xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`);

/** Campos que ainda não foram preenchidos, como [nome] ou [ambiente]. */
export const camposVazios = (s: string) => [...new Set([...s.matchAll(/\[([^\]\n]{1,40})\]/g)].map((m) => m[1]))];
export const terminaComPergunta = (s: string) => /\?\s*$/.test(s.trim());

export interface Trecho { tipo: 'igual' | 'sai' | 'entra'; texto: string }
/** Diferença por palavra (maior subsequência comum). */
export function diferenca(a: string, b: string): Trecho[] {
  const A = a.match(/\s+|[^\s]+/g) ?? [], B = b.match(/\s+|[^\s]+/g) ?? [];
  const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: Trecho[] = [];
  const poe = (tipo: Trecho['tipo'], texto: string) => { const u = out[out.length - 1]; if (u && u.tipo === tipo) u.texto += texto; else out.push({ tipo, texto }); };
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { poe('igual', A[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) poe('sai', A[i++]); else poe('entra', B[j++]);
  }
  while (i < n) poe('sai', A[i++]);
  while (j < m) poe('entra', B[j++]);
  return out;
}

const FUSO = 'America/Sao_Paulo';
export const hora = (iso: string) => new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
export const dia = (iso: string) => new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
export const diaHora = (iso: string) => `${dia(iso)} às ${hora(iso)}`;
export function haQuanto(iso: string, agora = Date.now()) {
  const s = Math.max(0, Math.round((agora - Date.parse(iso)) / 1000));
  if (s < 45) return 'agora';
  if (s < 3600) return `há ${Math.max(1, Math.round(s / 60))} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  return `em ${dia(iso)}`;
}
