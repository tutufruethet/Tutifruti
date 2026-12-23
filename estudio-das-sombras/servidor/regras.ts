import { createHash } from 'node:crypto';
import type { Briefing, Canal, Lead, Remetente } from '../compartilhado/tipos.ts';
import { conferirTexto, type Conferencia } from '../compartilhado/abordagem.ts';
import { dominio } from '../compartilhado/leads.ts';

/** Impressão da versão exata. Mudou texto, versão, canal, destino ou remetente, muda o hash. */
export const impressao = (d: { artefato_id: string; versao: number; texto: string; canal: string; destino: string; remetente: string }) =>
  createHash('sha256').update(JSON.stringify([d.artefato_id, d.versao, d.texto, d.canal, d.destino, d.remetente])).digest('hex');
export const rotuloRemetente = (r: Remetente) => (r.nome && r.marca ? `${r.nome}, da ${r.marca}` : '');

export interface Item { criterio: string; ok: boolean; motivo: string; grave: boolean }
/** Trabalho do Otto: condições de contato. Liberar aqui só permite a revisão, nunca o envio. */
export function conformidade(l: Lead, texto: string, b: Briefing, extra: { canal: Canal; temPrevia: boolean; jaEnviado: boolean; ehResposta: boolean }): { itens: Item[]; liberado: boolean; motivo: string } {
  const itens: Item[] = [
    { criterio: 'Destinatário', grave: true, ok: !!l.empresa && !l.duplicata_de, motivo: l.duplicata_de ? 'É duplicata de outra ficha.' : `${l.empresa}, ${l.cidade}/${l.uf}.` },
    { criterio: 'Recusas e exclusões', grave: true, ok: !l.restricoes.length, motivo: l.restricoes.includes('recusou') ? 'A empresa recusou contato.' : l.restricoes.length ? 'Está na lista de exclusão.' : 'Não recusou e não está na lista de exclusão.' },
    { criterio: 'Canal institucional', grave: true, ok: extra.ehResposta || !!l.rota?.verificado, motivo: extra.ehResposta ? 'Resposta no mesmo canal em que a empresa escreveu.' : l.rota?.verificado ? `${l.rota.canal}, divulgado pela empresa.` : 'Canal ainda não verificado.' },
    { criterio: 'Base para o contato', grave: true, ok: extra.ehResposta || (!!l.rota?.verificado && !!l.rota.fonte), motivo: extra.ehResposta ? 'A empresa respondeu e espera retorno.' : l.rota?.fonte ? 'Canal aberto pela empresa para contato comercial. O envio ainda depende de você.' : 'Dado público, sozinho, não libera contato.' },
    { criterio: 'Origem registrada', grave: true, ok: l.fontes.length > 0, motivo: l.fontes.length ? `${l.fontes.length} fonte${l.fontes.length > 1 ? 's' : ''} com data.` : 'Nenhuma fonte na ficha.' },
    { criterio: 'Contato repetido', grave: true, ok: extra.ehResposta || !extra.jaEnviado, motivo: extra.jaEnviado && !extra.ehResposta ? 'Já houve um envio para esta empresa, sem resposta.' : 'Nenhum envio anterior pendente de resposta.' },
    ...conferirTexto(texto, extra.canal, b.remetente, extra.temPrevia).filter((c) => !(extra.ehResposta && c.id === 'identidade')).map((c: Conferencia) => ({ criterio: `Texto: ${({ campos: 'campos', identidade: 'remetente', pergunta: 'pergunta', tamanho: 'tamanho', cliche: 'frase batida', promessa: 'promessa', previa: 'prévia' } as any)[c.id]}`, ok: c.ok, motivo: c.texto, grave: c.grave })),
  ];
  const ruim = itens.filter((i) => i.grave && !i.ok);
  return { itens, liberado: !ruim.length, motivo: ruim.length ? ruim.map((r) => r.motivo).join(' ') : 'Liberado para a sua revisão. O envio depende da sua aprovação.' };
}

export interface TesteSite { nome: string; ok: boolean; detalhe: string; responsavel: string }
/** Parte do trabalho da Val que não precisa de navegador: lê os arquivos e procura problema. */
export function testarSite(arquivos: { caminho: string; conteudo: string }[]): TesteSite[] {
  const html = arquivos.find((a) => a.caminho === 'index.html')?.conteudo ?? '', css = arquivos.filter((a) => a.caminho.endsWith('.css')).map((a) => a.conteudo).join('\n') + (html.match(/<style[\s\S]*?<\/style>/g) ?? []).join('\n');
  const js = arquivos.filter((a) => a.caminho.endsWith('.js')).map((a) => a.conteudo).join('\n') + (html.match(/<script(?![^>]*src)[\s\S]*?<\/script>/g) ?? []).join('\n');
  const nomes = new Set(arquivos.map((a) => a.caminho)), t: TesteSite[] = [];
  const p = (nome: string, ok: boolean, bom: string, ruim: string, responsavel = 'S07') => t.push({ nome, ok, detalhe: ok ? bom : ruim, responsavel });
  const visivel = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  p('Página inicial', /<html[\s>]/i.test(html) && /<\/html>/i.test(html), 'index.html completo.', 'Falta um index.html completo.');
  p('Idioma e título', /<html[^>]+lang=/i.test(html) && /<title>[^<]{3,}<\/title>/i.test(html), 'Idioma e título definidos.', 'Falta idioma ou título.');
  p('Celular', /<meta[^>]+name=["']viewport/i.test(html), 'Preparada para telas pequenas.', 'Falta a configuração de tela pequena.');
  p('Um título principal', (html.match(/<h1[\s>]/gi) ?? []).length === 1, 'Um título principal.', 'A página precisa de exatamente um título principal.');
  const semAlt = (html.match(/<img\b(?![^>]*\balt=)[^>]*>/gi) ?? []).length; p('Imagens descritas', !semAlt, 'Toda imagem tem descrição.', `${semAlt} imagem sem descrição.`);
  const svgs = html.match(/<svg\b[\s\S]*?<\/svg>/gi) ?? [], desenho = /\bid=["']desenho["']/.test(html) || /<(canvas|img|picture)\b/i.test(html) || svgs.some((s) => /^<svg[^>]*\bid=/i.test(s) || (s.match(/<(path|circle|rect|ellipse|polygon|polyline|line|use)\b/gi) ?? []).length >= 6);
  p('Imagem na página', desenho, 'A página tem imagem própria.', 'A página só tem texto. Falta o desenho da primeira tela.');
  const ext = [...html.matchAll(/<(?:script|img|iframe|source)[^>]+src=["'](https?:)?\/\//gi), ...html.matchAll(/<link[^>]+href=["'](https?:)?\/\//gi), ...css.matchAll(/url\(["']?(https?:)?\/\//gi)].length;
  p('Sem recurso externo', !ext, 'Funciona sem internet.', `${ext} recurso vem de outro endereço.`);
  const falta = [...html.matchAll(/(?:src|href)=["']([^"'#:]+?)["']/gi)].map((m) => m[1].replace(/^\.\//, '').split('?')[0]).filter((x) => x && !x.startsWith('/') && !nomes.has(x));
  p('Links internos', !falta.length, 'Todos os arquivos citados existem.', `Não encontrei: ${[...new Set(falta)].slice(0, 4).join(', ')}.`);
  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1])), anc = [...html.matchAll(/href=["']#([^"']+)["']/g)].map((m) => m[1]).filter((x) => !ids.has(x));
  p('Âncoras', !anc.length, 'Todas as âncoras levam a uma seção.', `Âncora sem destino: ${[...new Set(anc)].slice(0, 4).join(', ')}.`);
  p('Formulários não enviam', !/<form[^>]+action=["']https?:/i.test(html) && !/\b(fetch|XMLHttpRequest|sendBeacon)\s*\(/.test(js), 'Nada é enviado durante os testes.', 'Há um envio de dados na página.');
  p('Campos com rótulo', (html.match(/<(input|select|textarea)\b(?![^>]*type=["'](hidden|submit|button)["'])/gi) ?? []).length <= (html.match(/<label\b|aria-label(ledby)?=/gi) ?? []).length, 'Os campos têm rótulo.', 'Há campo sem rótulo.');
  const vaz = [...visivel.matchAll(/\[[^\]\n]{2,40}\]|lorem ipsum/gi)].map((m) => m[0]); p('Textos finais', !vaz.length, 'Nenhum texto provisório.', `Texto provisório: ${vaz.slice(0, 3).join(', ')}.`, 'S04');
  p('Menos movimento', !/@keyframes|animation:|transition:/.test(css) || /prefers-reduced-motion/.test(css + js), 'Respeita quem pede menos movimento.', 'Falta a alternativa para quem pede menos movimento.', 'S08');
  return t;
}
export const hostExterno = (url: string) => !!dominio(url);
