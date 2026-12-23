/** Conversa com o Claudinho. Os pedidos comuns são entendidos aqui, sem chamar o modelo, e respondidos com os registros. */
import { AGENTES, POR_ID, SALAS, nomeDe } from '../compartilhado/catalogo.ts';
import { chaveTexto, lista, plural, porExtenso } from '../compartilhado/texto.ts';
import type { AcaoChat, Agente, Tarefa } from '../compartilhado/tipos.ts';
import type { Loja } from './loja.ts';
import type { Motor } from './motor.ts';

export interface Fala { texto: string; acoes: AcaoChat[]; chamar?: boolean }
interface Ctx { l: Loja; m: Motor; pid: string; conectado: boolean; fila: (ativa: boolean) => void }

/** Só reconhece o nome quando é nome: "Tom" sim, "o tom da mensagem" não. */
export function acharAgente(txt: string): Agente | null {
  const k = ` ${chaveTexto(txt)} `;
  for (const a of AGENTES) {
    const n = chaveTexto(a.nome), re = new RegExp(`\\b(pra|pro|para|para a|para o|com a|com o|cade|cade a|cade o|onde esta|onde esta a|onde esta o|onde ta|ate a|ate o|da|do|a|o|e) ${n}\\b`), maiusc = new RegExp(`(^|[^\\p{L}])${a.nome}([^\\p{L}]|$)`, 'u').test(txt);
    if ((maiusc && k.includes(` ${n} `)) || (!['tom', 'sol', 'mel', 'val'].includes(n) && re.test(k))) return a;
  }
  return null;
}
const ir = (id: string): AcaoChat => ({ rotulo: `Ir até ${nomeDe(id)}`, tipo: 'focar', alvo: id });

export function entender(txt: string, c: Ctx): Fala {
  const { l, m, pid } = c, k = chaveTexto(txt), ts = l.tarefas(pid), p = l.projeto(pid), ag = acharAgente(txt), em = (...e: string[]) => ts.filter((t) => e.includes(t.estado));

  if (/turno da noite|modo noturno|trabalh\w* (de|a|durante a) (noite|madrugada)/.test(k)) return { texto: 'Certo. Antes de começar, confira o escopo e os limites do turno.', acoes: [{ rotulo: 'Ver limites do turno', tipo: 'turno' }] };

  if (/quem .*(parad|travad|bloquead|esperando)|por ?que .*(parou|parad|travou)|o que .*(travou|parou)/.test(k)) {
    const ps: { t: Tarefa; porque: string }[] = [];
    for (const t of em('Falhou', 'Bloqueado', 'Pausado', 'Aguardando aprovação')) ps.push({ t, porque: t.estado === 'Aguardando aprovação' ? 'espera a sua aprovação' : (t.motivo ?? t.estado).replace(/\.$/, '').replace(/^./, (x) => x.toLowerCase()) });
    const fila = em('Na fila'), por = !p.fila_ativa && fila.length ? ` ${porExtenso(fila.length)} ${fila.length === 1 ? 'tarefa está' : 'tarefas estão'} na fila, que está parada: ${(p.motivo_fila ?? 'ainda não foi iniciada').replace(/^./, (x) => x.toLowerCase())}` : fila.length && !c.conectado && l.modo === 'real' ? ` ${plural(fila.length, 'tarefa espera', 'tarefas esperam')} o Claude Code conectar.` : '';
    if (!ps.length) return { texto: por.trim() || 'Ninguém está parado agora.', acoes: por ? [{ rotulo: 'Retomar a fila', tipo: 'fila', dados: { ativa: true } }] : [] };
    return { texto: `${ps.slice(0, 5).map(({ t, porque }) => `${nomeDe(t.agente_id)}: ${porque}.`).join(' ')}${por}`, acoes: ps.slice(0, 4).map(({ t }) => ir(t.agente_id)) };
  }
  if (/quem .*trabalh|quem esta fazendo|o que .*equipe .*fazendo/.test(k)) { const x = em('Executando'); return x.length ? { texto: x.map((t) => `${nomeDe(t.agente_id)} está em "${t.titulo.toLowerCase()}".`).join(' '), acoes: x.slice(0, 4).map((t) => ir(t.agente_id)) } : { texto: 'Ninguém está trabalhando agora.', acoes: em('Na fila').length ? [{ rotulo: 'Retomar a fila', tipo: 'fila', dados: { ativa: true } }] : [] }; }

  if (/(ultima versao|previa|mostra .*(site|pagina|celular)|(ver|abre|abrir) .*(site|pagina|previa)|como ficou)/.test(k) && !/pede|pedir/.test(k)) {
    const larg = /celular|telefone|mobile/.test(k) ? 'celular' : /computador|desktop|tela grande/.test(k) ? 'desktop' : 'celular', s = l.b.um(`SELECT id, versao FROM artefatos WHERE projeto_id = ? AND serie LIKE 'site:%' ORDER BY criado_em DESC, rowid DESC LIMIT 1`, pid);
    if (s) return { texto: `Aqui está a versão ${s.versao} do site, na largura do ${larg === 'celular' ? 'celular' : 'computador'}.`, acoes: [{ rotulo: larg === 'celular' ? 'Ver no celular' : 'Ver no computador', tipo: 'previa', alvo: s.id, dados: { largura: larg, abrir: true } }] };
    const x = l.b.um(`SELECT id, versao FROM artefatos WHERE projeto_id = ? AND serie LIKE 'msg:%' ORDER BY criado_em DESC, rowid DESC LIMIT 1`, pid);
    return x ? { texto: `Ainda não há site. A entrega mais recente para ver no celular é a mensagem, versão ${x.versao}.`, acoes: [{ rotulo: 'Ver a mensagem', tipo: 'artefato', alvo: x.id, dados: { abrir: true } }] } : { texto: 'Ainda não há site nem mensagem neste projeto.', acoes: [] };
  }

  const pedido = txt.match(/\b(?:pede|peça|peca|pedir|fala|diz|manda)\b\s+(?:pra|pro|para|para a|para o|com a|com o|a|o)?\s*(?:a\s+|o\s+)?\p{L}+\s*,?\s*(?:pra|para|que|:)?\s*([\s\S]+)$/iu);
  if (ag && pedido?.[1] && !/^\?*$/.test(pedido[1])) {
    const instr = pedido[1].trim().replace(/[.!]+$/, '');
    if (/^(o )?que |^quem |^por ?que |^como |^quando |\?$/.test(instr.toLowerCase())) { m.perguntar(pid, ag.id, instr); return { texto: `Levei a sua pergunta para ${ag.nome}.`, acoes: [ir(ag.id)] }; }
    if (ag.executor === 'codigo') return { texto: `${ag.nome} trabalha por regra fixa, então não muda por pedido. Mude o dado na ficha e a conta é refeita.`, acoes: [ir(ag.id)] };
    const minhas = ts.filter((t) => t.agente_id === ag.id && t.artefato_id && t.estado !== 'Cancelado' && t.tipo !== 'pergunta'), alvo = /primeir/.test(k) ? minhas[0] : minhas.at(-1);
    if (!alvo) return { texto: `${ag.nome} ainda não entregou nada neste projeto. Assim que entregar, dá para pedir ajuste.`, acoes: [ir(ag.id)] };
    const serie = l.artefato(alvo.artefato_id!).serie, ult = l.ultimo(pid, serie) ?? l.artefato(alvo.artefato_id!), { tarefa } = m.ajustar(ult.id, instr), dep = tarefa.tipo === 'mensagem' ? ' Depois, Tom, Otto e Jade conferem de novo.' : '';
    if (!p.fila_ativa) c.fila(true);
    return { texto: `Pedi para ${nomeDe(tarefa.agente_id)}: "${instr}".${dep}`, acoes: [ir(tarefa.agente_id)] };
  }
  if (ag && /pergunta|pergunte/.test(k)) { const q = txt.replace(/^.*?\p{L}*pergunt\p{L}*\s+(pra|pro|para|a|o|à|ao)?\s*(a\s+|o\s+)?\p{L}+\s*,?\s*/iu, ''); m.perguntar(pid, ag.id, q || txt); return { texto: `Levei a sua pergunta para ${ag.nome}.`, acoes: [ir(ag.id)] }; }
  if (ag && /onde|cade|vai ate|mostra|abre|ficha|ver /.test(k)) { const e = l.instantaneo(pid).agentes[ag.id], s = SALAS.find((x) => x.id === ag.sala)!; return { texto: `${ag.nome} fica na sala ${s.nome}, mesa ${ag.mesa}. ${e.tarefa ? `${e.estado}: ${e.tarefa.toLowerCase()}.` : 'Disponível.'}`, acoes: [ir(ag.id)] }; }

  if (/decis|aprovar|aprovac|meu ok|precisa de mim|rascunhos? pronto/.test(k)) { const d = l.decisoes(pid).filter((x) => x.estado === 'pendente'); return d.length ? { texto: `${porExtenso(d.length)} ${d.length === 1 ? 'decisão espera' : 'decisões esperam'} por você: ${lista(d.slice(0, 3).map((x) => x.titulo.toLowerCase()))}.`, acoes: [{ rotulo: 'Abrir decisões', tipo: 'decisoes' }] } : { texto: 'Nada espera por você agora.', acoes: [] }; }
  if (/^(pausa|pausar|para|parar|segura)\b.*(tudo|fila|equipe|trabalho)?/.test(k) && !ag) { c.fila(false); return { texto: 'Fila pausada. Quem já começou termina a etapa e para.', acoes: [{ rotulo: 'Retomar a fila', tipo: 'fila', dados: { ativa: true } }] }; }
  if (/^(retoma|retomar|continua|continuar|segue|volta ao trabalho|bora|pode seguir)/.test(k)) { c.fila(true); return { texto: em('Na fila', 'Pausado').length ? `Fila andando. Próximo passo: ${p.proximo_passo.replace(/^./, (x) => x.toLowerCase())}.` : `Não há nada na fila. ${p.proximo_passo}`, acoes: [] }; }
  if (/organograma/.test(k)) return { texto: 'Abrindo o organograma.', acoes: [{ rotulo: 'Abrir organograma', tipo: 'visao', dados: { visao: 'organograma', abrir: true } }] };
  if (/fichas|leads|empresas|crm/.test(k) && /mostra|abre|ver|lista|quais|quantas/.test(k)) return { texto: m.panorama(pid), acoes: [{ rotulo: 'Ver as fichas', tipo: 'fichas' }] };
  if (/resumo|como (estamos|esta|ta|anda)|status|panorama|andamento|onde paramos|novidade/.test(k)) { const d = l.decisoes(pid).some((x) => x.estado === 'pendente'); return { texto: m.panorama(pid), acoes: [...(d ? [{ rotulo: 'Ver decisões', tipo: 'decisoes' }] : []), ...(l.leads(pid).length ? [{ rotulo: 'Ver as fichas', tipo: 'fichas' }] : [])] }; }

  if (c.conectado && l.modo === 'real') return { texto: '', acoes: [], chamar: true };
  return { texto: `Não entendi esse pedido${l.modo === 'real' ? ', e sem o Claude Code só reconheço os mais comuns' : ''}. Tente "Quem está parado e por quê?", "Mostra a última versão no celular" ou "Pede pra Bia encurtar a primeira mensagem".`, acoes: [] };
}
export const nomeValido = (id: string) => !!POR_ID[id];
