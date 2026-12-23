import type { Briefing, Lead, Nota, Parcelas } from './tipos';
import { chaveTexto } from './texto';

const REDES = ['instagram.com', 'facebook.com', 'wa.me', 'whatsapp.com', 'tiktok.com', 'linktr.ee', 'google.com', 'maps.app.goo.gl', 'youtube.com'];

export function dominio(url: string): string {
  const s = (url || '').trim().toLowerCase();
  if (!s || s.includes(' ')) return '';
  try {
    const h = new URL(/^https?:/.test(s) ? s : `https://${s}`).hostname.replace(/^www\./, '');
    return h.includes('.') && !REDES.some((r) => h === r || h.endsWith(`.${r}`)) ? h : '';
  } catch { return ''; }
}

/** Canal comparável: @perfil, telefone só com dígitos ou e-mail. */
export function canalNormal(c: string): string {
  const s = (c || '').trim().toLowerCase();
  if (!s) return '';
  const ig = s.match(/instagram\.com\/([a-z0-9._]+)/) ?? s.match(/^@([a-z0-9._]+)$/);
  if (ig) return `ig:${ig[1].replace(/\.$/, '')}`;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mail:${s}`;
  const d = s.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  return d.length >= 10 ? `tel:${d}` : '';
}

const GENERICAS = new Set(['pizzaria', 'pizza', 'restaurante', 'salao', 'de', 'beleza', 'studio', 'estudio', 'loja', 'empresa', 'ltda', 'me', 'eireli', 'barbearia', 'hamburgueria', 'oficial', 'e', 'do', 'da', 'dos', 'das', 'o', 'a']);
export const nomeNormal = (n: string) => chaveTexto(n).split(' ').filter((p) => !GENERICAS.has(p)).join(' ');

type Cand = Pick<Lead, 'empresa' | 'cidade' | 'canal' | 'dominio'>;
/** Compara duas fichas. `ambigua` nunca é unida sozinha: vira decisão para o usuário. */
export function compara(a: Cand, b: Cand): { resultado: 'duplicada' | 'ambigua' | 'diferente'; motivo: string } {
  const da = dominio(a.dominio), db = dominio(b.dominio), ca = canalNormal(a.canal), cb = canalNormal(b.canal);
  if (da && da === db) return { resultado: 'duplicada', motivo: `mesmo domínio (${da})` };
  if (ca && ca === cb) return { resultado: 'duplicada', motivo: 'mesmo canal de contato' };
  const na = nomeNormal(a.empresa), nb = nomeNormal(b.empresa), mesma = chaveTexto(a.cidade) === chaveTexto(b.cidade);
  if (!na || !nb || !mesma) return { resultado: 'diferente', motivo: '' };
  if (na === nb) return da && db ? { resultado: 'ambigua', motivo: 'mesmo nome e cidade, domínios diferentes' } : { resultado: 'duplicada', motivo: 'mesmo nome e região' };
  const A = new Set(na.split(' ')), B = new Set(nb.split(' ')), i = [...A].filter((x) => B.has(x)).length;
  return i && i / Math.min(A.size, B.size) >= 0.75 ? { resultado: 'ambigua', motivo: 'nomes parecidos na mesma cidade' } : { resultado: 'diferente', motivo: '' };
}

const DIAS = 86_400_000;
/** Nota de 0 a 10. Dado desconhecido vale zero na parcela correspondente. */
export function pontuar(l: Lead, b: Briefing, agora = Date.now()): Nota {
  const mesmoNicho = !!l.nicho && (chaveTexto(l.nicho).includes(chaveTexto(b.nicho).slice(0, 6)) || chaveTexto(b.nicho).includes(chaveTexto(l.nicho).slice(0, 6)));
  const regiao = b.online || (!!l.cidade && chaveTexto(l.cidade) === chaveTexto(b.cidade));
  const recentes = new Set(l.fontes.filter((f) => f.data && agora - Date.parse(f.data) <= 90 * DIAS && agora - Date.parse(f.data) > -2 * DIAS).map((f) => f.url || f.titulo)).size;
  const parcelas: Parcelas = {
    aderencia: (mesmoNicho ? 2 : 0) + (regiao ? 1 : 0),
    oportunidade: l.sinal?.confirmado && l.sinal.fonte ? 3 : l.sinal?.evidencia ? 1 : 0,
    evidencias: !l.fontes.length ? 0 : recentes >= 2 ? 2 : recentes === 1 ? 1 : 0,
    canal: l.rota?.verificado ? 2 : l.canal ? 1 : 0,
  };
  const motivos: Record<keyof Parcelas, string> = {
    aderencia: [mesmoNicho ? 'É do nicho pedido' : 'Nicho não confirmado', regiao ? 'fica na região' : 'região não confirmada'].join(', ') + '.',
    oportunidade: parcelas.oportunidade === 3 ? `Sinal confirmado: ${l.sinal!.texto}` : parcelas.oportunidade ? 'Há um indício, ainda sem confirmação.' : 'Nenhum sinal confirmado. Vale zero.',
    evidencias: ['Sem fonte dos últimos 90 dias. Vale zero.', 'Uma fonte dos últimos 90 dias.', 'Duas ou mais fontes recentes.'][parcelas.evidencias],
    canal: ['Nenhum canal conhecido. Vale zero.', 'Canal encontrado, ainda não verificado.', `Canal institucional verificado: ${l.rota?.canal ?? ''}.`][parcelas.canal],
  };
  const total = parcelas.aderencia + parcelas.oportunidade + parcelas.evidencias + parcelas.canal;
  const prevalece = l.restricoes.includes('recusou') ? 'A empresa recusou contato.'
    : l.duplicata_de ? 'É a mesma empresa de outra ficha.'
    : l.atividade === 'inativa' ? 'A empresa não está em atividade.'
    : b.filtros.site_nao_localizado && l.site === 'encontrado' ? 'Tem site verificado, e o filtro pede empresas sem site localizado.'
    : null;
  return { parcelas, total, faixa: prevalece ? 'arquivar' : total >= 8 ? 'priorizar' : total >= 5 ? 'revisar' : 'arquivar', motivos, prevalece };
}

export const ROTULO_SITE: Record<Lead['site'], string> = {
  encontrado: 'Site encontrado', nao_localizado: 'Site não localizado', ausencia_confirmada: 'Sem site, confirmado', inconclusivo: 'Site inconclusivo',
};
export const ROTULO_ETAPA: Record<Lead['etapa'], string> = {
  candidato: 'Candidata', verificado: 'Verificada', incompleto: 'Dados insuficientes', fora_do_filtro: 'Fora do filtro', duplicado: 'Duplicada', priorizar: 'Priorizar',
  revisar: 'Revisar', arquivado: 'Arquivada', em_abordagem: 'Em abordagem', contatado: 'Contatada', respondeu: 'Respondeu', demonstracao: 'Demonstração', recusou: 'Recusou',
};

/** Lê CSV com vírgula ou ponto e vírgula, com aspas. */
export function lerCSV(txt: string): Record<string, string>[] {
  const s = txt.replace(/^\uFEFF/, '').trim();
  if (!s) return [];
  const cab = s.split(/\r?\n/)[0], sep = (cab.match(/;/g)?.length ?? 0) > (cab.match(/,/g)?.length ?? 0) ? ';' : ',';
  const linhas: string[][] = [[]]; let c = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const h = s[i];
    if (q) { if (h === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += h; } else if (h === '"') q = true;
    else if (h === sep) { linhas[linhas.length - 1].push(c); c = ''; } else if (h === '\n') { linhas[linhas.length - 1].push(c); c = ''; linhas.push([]); } else if (h !== '\r') c += h;
  }
  linhas[linhas.length - 1].push(c);
  const nomes = linhas[0].map((x) => chaveTexto(x).replace(/ /g, '_'));
  return linhas.slice(1).filter((l) => l.some((x) => x.trim())).map((l) => Object.fromEntries(nomes.map((n, i) => [n, (l[i] ?? '').trim()])));
}
/** Protege contra fórmula em planilha: célula que começa com =, +, - ou @ ganha apóstrofo. */
export const celulaCSV = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
