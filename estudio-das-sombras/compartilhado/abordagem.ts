import { CANAIS, NICHOS, OFERTAS, type Nicho } from './catalogo';
import type { Canal, Remetente } from './tipos';
import { camposVazios, chaveTexto, plural } from './texto';

export interface Resultado { variante: string; contatos: number; positivas: number; recusas: number; reunioes: number; de: string; ate: string }
export interface Sugestao { id: string; nome: string; objetivo: string; texto: string; motivo: string }
export interface Recomendacao {
  nicho_id: string | null; nicho_nome: string; hipotese: boolean; motivo: string; amostra: string; sinal: string; cuidado: string;
  recomendada: Sugestao; alternativas: Sugestao[]; sem_sinal: string; resultados: Resultado[]; padrao: boolean;
}

export const AMOSTRA_MINIMA = 10;

export function acharNicho(txt: string): Nicho | null {
  const k = chaveTexto(txt);
  if (!k) return null;
  return NICHOS.find((n) => n.id === txt || chaveTexto(n.nome) === k) ?? NICHOS.find((n) => n.termos.some((t) => k.includes(chaveTexto(t)))) ?? null;
}
/** Uma chave só por nicho: padrão, preferência e resultado moram sempre no mesmo lugar, também nos nichos livres. */
export const chaveNicho = (b: { nicho: string; nicho_id?: string | null }) => b.nicho_id ?? acharNicho(b.nicho)?.id ?? chaveTexto(b.nicho);
export function acharOferta(txt: string): string | null {
  const k = chaveTexto(txt);
  return OFERTAS.find((o) => o.id === txt || chaveTexto(o.nome) === k)?.id
    ?? (/pedido|cardapio/.test(k) ? 'pedido' : /agend|horario|reserva/.test(k) ? 'agenda' : /orcamento/.test(k) ? 'orcamento' : /vitrine|portfolio|catalogo/.test(k) ? 'vitrine' : /institucional/.test(k) ? 'presenca' : null);
}

const preenche = (t: string, r: Remetente) => t.replace(/\[nome\]/g, r.nome.trim() || '[nome]').replace(/\[marca\]/g, r.marca.trim() || '[marca]');

/** Ajusta o texto ao canal. O sentido e a identificação não mudam. */
export function paraCanal(texto: string, canal: Canal): string {
  if (canal === 'direct') return texto.replace(/ no Instagram| pelo Instagram/g, ' por aqui').replace(/pro WhatsApp/g, 'pro WhatsApp de vocês');
  if (canal === 'email') {
    const [ola, ...resto] = texto.split(/(?<=[!.?])\s+/);
    return `Assunto: Uma ideia rápida para vocês\n\n${ola.replace(/^Oi/, 'Olá').replace(/, pessoal/, '')} ${resto[0] ?? ''}\n\n${resto.slice(1).join(' ')}\n\nSe não fizer sentido, é só me avisar que eu não escrevo de novo.`;
  }
  return texto;
}

export interface PedidoSugestao {
  nicho: string; oferta: string; canal: Canal; remetente: Remetente; sinal_confirmado?: boolean; resultados?: Resultado[]; padrao?: { id: string; nome: string; texto: string } | null;
}

export function sugerir(p: PedidoSugestao): Recomendacao {
  const n = acharNicho(p.nicho), of = acharOferta(p.oferta) ?? 'livre';
  const oferta = p.oferta.trim() || 'um site próprio';
  const minusc = oferta.charAt(0).toLowerCase() + oferta.slice(1);
  const ideia = n?.ideias[of] ?? { longa: /^(um|uma|o|a)\s/i.test(oferta) ? `ter ${minusc}` : `ter ${of === 'orcamento' || of === 'agenda' || of === 'vitrine' ? 'uma' : 'um'} ${minusc}`, curta: 'facilitar o contato num só link' };
  const nomeN = n?.nome ?? (p.nicho.trim() || 'este nicho');
  const oi = 'Oi, pessoal! Aqui é [nome], da [marca].';
  const pr = (t: string) => paraCanal(preenche(t, p.remetente), p.canal);
  const base: Sugestao[] = n ? [
    { id: 'oportunidade', nome: 'Mostrar uma oportunidade', objetivo: 'Mostrar uma melhoria concreta', texto: pr(`${oi} ${n.abertura} Já pensaram em ${ideia.longa}?`), motivo: `Parte de algo que dá para ver no perfil e liga direto à oferta "${oferta}".` },
    { id: 'processo', nome: 'Entender o processo', objetivo: 'Começar pela rotina do cliente', texto: pr(`Oi! Sou [nome], da [marca]. ${n.pergunta_processo}`), motivo: 'Não oferece nada na primeira linha. Serve quando o sinal é fraco.' },
    { id: 'permissao', nome: 'Pedir permissão', objetivo: 'Pedir licença para explicar', texto: pr(`${oi} ${n.abertura} Posso explicar em duas linhas uma ideia pra ${ideia.curta}?`), motivo: 'A resposta pode ser só "pode". Serve para perfis que recebem muita oferta.' },
  ] : [
    { id: 'processo', nome: 'Entender o processo', objetivo: 'Começar pela rotina do cliente', texto: pr(`Oi! Aqui é [nome], da [marca]. Trabalho com sites para ${nomeN.toLowerCase()}. Como os clientes chegam até vocês hoje?`), motivo: 'Nicho novo: a pergunta ensina como ele funciona antes de oferecer.' },
    { id: 'oportunidade', nome: 'Mostrar uma oportunidade', objetivo: 'Mostrar uma melhoria concreta', texto: pr(`${oi} Vi [detalhe que você encontrou]. Faria sentido ${ideia.longa}?`), motivo: 'Precisa de um detalhe real no lugar do campo entre colchetes.' },
    { id: 'permissao', nome: 'Pedir permissão', objetivo: 'Pedir licença para explicar', texto: pr(`${oi} Posso explicar em duas linhas uma ideia pra ${ideia.curta}?`), motivo: 'A resposta pode ser só "pode".' },
  ];
  let ordem = p.sinal_confirmado === false && n ? [base[1], base[2], base[0]] : base;
  const rs = (p.resultados ?? []).filter((r) => r.contatos > 0), boa = rs.filter((r) => r.contatos >= AMOSTRA_MINIMA).sort((a, b) => b.positivas / b.contatos - a.positivas / a.contatos)[0];
  let hipotese = true, motivo = `${ordem[0].motivo} Ainda não há resultado registrado para comparar, então é uma hipótese.`, amostra = 'Nenhum contato registrado neste nicho e canal.';
  if (rs.length) {
    const tot = rs.reduce((s, r) => s + r.contatos, 0), de = rs.map((r) => r.de).sort()[0], ate = rs.map((r) => r.ate).sort().at(-1)!;
    amostra = `${plural(tot, 'contato único', 'contatos únicos')}, de ${de} a ${ate}.`;
    motivo = `${ordem[0].motivo} A amostra ainda é pequena (${tot}), então continua hipótese.`;
  }
  if (boa) {
    const a = ordem.find((o) => o.id === boa.variante);
    if (a) { ordem = [a, ...ordem.filter((o) => o !== a)]; hipotese = false; motivo = `${boa.positivas} de ${boa.contatos} contatos responderam bem a esta abordagem entre ${boa.de} e ${boa.ate}.`; }
  }
  let padrao = false;
  if (p.padrao) {
    const d: Sugestao = { id: p.padrao.id, nome: p.padrao.nome, objetivo: 'Seu padrão para este nicho', texto: preenche(p.padrao.texto, p.remetente), motivo: 'Você salvou esta abordagem como padrão deste nicho.' };
    ordem = [d, ...ordem.filter((o) => o.id !== d.id)]; padrao = true; motivo = `${d.motivo} ${hipotese ? 'Sem amostra suficiente, segue como hipótese.' : ''}`.trim();
  }
  return {
    nicho_id: n?.id ?? null, nicho_nome: nomeN, hipotese, motivo, amostra, sinal: n?.sinal ?? 'Nenhum sinal conhecido para este nicho. A equipe vai procurar.', cuidado: n?.cuidado ?? '',
    recomendada: ordem[0], alternativas: ordem.slice(1, 3), sem_sinal: n ? pr(`Oi! Sou [nome], da [marca]. ${n.sem_sinal}`) : base[0].texto, resultados: rs, padrao,
  };
}

const CLICHES = ['transformamos sonhos', 'experiências inesquecíveis', 'soluções inovadoras', 'solução inovadora', 'potencializ', 'alavanc', 'próximo nível', 'fora da caixa', 'sucesso garantido', 'líder de mercado', 'excelência'];
const PROMESSAS = [/garant(o|imos|ido|ida)/i, /dobr(ar|e|amos) (as|suas|o)/i, /aument(ar|e|amos) (as |suas |seu )?(vendas|faturamento|lucro)/i, /\d+\s?% (a )?mais/i, /primeiro lugar no google/i];
const PREVIA = [/(já|ja) (fiz|montei|criei|preparei) (um|uma|o|a) (site|pr[ée]via|p[áa]gina|exemplo)/i, /(site|pr[ée]via|p[áa]gina) (já )?(pront[oa]|que (eu )?(fiz|montei))/i];

export interface Conferencia { id: string; ok: boolean; texto: string; grave: boolean }
/** Confere o texto antes de qualquer aprovação. Itens graves bloqueiam. */
export function conferirTexto(texto: string, canal: Canal, r: Remetente, temPrevia = false): Conferencia[] {
  const c = CANAIS.find((x) => x.id === canal)!, t = texto.trim(), k = t.toLowerCase(), vazios = camposVazios(t);
  const cli = CLICHES.filter((x) => k.includes(x)), pro = PROMESSAS.some((x) => x.test(t)), pre = !temPrevia && PREVIA.some((x) => x.test(t));
  const nome = r.nome.trim(), marca = r.marca.trim(), ident = !!nome && !!marca && k.includes(nome.toLowerCase()) && k.includes(marca.toLowerCase());
  return [
    { id: 'campos', grave: true, ok: !vazios.length && t.length > 0, texto: vazios.length ? `Falta preencher: ${vazios.join(', ')}.` : t ? 'Nenhum campo em branco.' : 'A mensagem está vazia.' },
    { id: 'identidade', grave: true, ok: ident, texto: ident ? `Diz quem fala: ${nome}, da ${marca}.` : 'A mensagem precisa dizer seu nome e sua marca.' },
    { id: 'pergunta', grave: false, ok: t.includes('?'), texto: t.includes('?') ? 'Tem uma pergunta para responder.' : 'Falta uma pergunta fácil de responder.' },
    { id: 'tamanho', grave: false, ok: t.length <= c.max, texto: t.length <= c.max ? `${t.length} caracteres, bom para ${c.nome}.` : `${t.length} caracteres. Para ${c.nome}, tente até ${c.max}.` },
    { id: 'cliche', grave: false, ok: !cli.length, texto: cli.length ? `Frase batida: "${cli[0]}".` : 'Sem frase batida.' },
    { id: 'promessa', grave: true, ok: !pro, texto: pro ? 'Promete resultado. Tire a promessa.' : 'Não promete resultado.' },
    { id: 'previa', grave: true, ok: !pre, texto: pre ? 'Diz que já existe uma prévia, e não existe.' : 'Não afirma nada que ainda não existe.' },
  ];
}
