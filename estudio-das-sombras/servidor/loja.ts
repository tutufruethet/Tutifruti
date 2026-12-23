import { randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { Banco, json, type Linha } from './banco.ts';
import { estadoDoAgente, podeIr } from '../compartilhado/maquina.ts';
import { AGENTES, nomeDe } from '../compartilhado/catalogo.ts';
import type { Artefato, ArtefatoResumo, Briefing, Comentario, Decisao, Entrega, Estado, EstadoTarefa, Evento, Instantaneo, Lead, Lembrete, Mensagem, Modo, Preferencia, Projeto, Resposta, Tarefa, Turno } from '../compartilhado/tipos.ts';
import { chaveNicho, type Resultado } from '../compartilhado/abordagem.ts';
import { dia } from '../compartilhado/texto.ts';

export const agora = () => new Date().toISOString();
export const novoId = (p: string) => `${p}-${randomUUID().slice(0, 13)}`;
export class Recusa extends Error { constructor(msg: string, readonly codigo = 409) { super(msg); } }

const projeto = (l: Linha): Projeto => ({ id: l.id, modo: l.modo, nome: l.nome, objetivo: l.objetivo, briefing: json(l.briefing, {} as Briefing), fila_ativa: !!l.fila_ativa, motivo_fila: l.motivo_fila, resumo: l.resumo, proximo_passo: l.proximo_passo, criado_em: l.criado_em, atualizado_em: l.atualizado_em, aberto_em: l.aberto_em, arquivado: !!l.arquivado });
const tarefa = (l: Linha): Tarefa => ({ ...(l as any), entrada: json(l.entrada, {}), depende_de: json(l.depende_de, []), relato: json(l.relato, null), consumo: json(l.consumo, null) });
const artefato = (l: Linha): Artefato => ({ ...(l as any), conteudo: json(l.conteudo, null), fontes: json(l.fontes, []), simulado: !!l.simulado });
const decisao = (l: Linha): Decisao => ({ ...(l as any), dados: json(l.dados, {}) });
const evento = (l: Linha): Evento => ({ ...(l as any), dados: json(l.dados, {}) });

/** Acesso ao banco de um modo (real ou demonstração). Toda mudança gera um evento gravado. */
export class Loja {
  readonly sinal = new EventEmitter();
  constructor(readonly b: Banco, readonly modo: Modo) { this.sinal.setMaxListeners(0); }

  // ---------- eventos ----------
  evento(e: Partial<Evento> & { tipo: string; projeto_id: string; resumo: string }): Evento {
    const l = { id: randomUUID(), tipo: e.tipo, modo: this.modo, projeto_id: e.projeto_id, execucao_id: e.execucao_id ?? null, tarefa_id: e.tarefa_id ?? null, agente_id: e.agente_id ?? null, estado: e.estado ?? null, versao: e.versao ?? null, artefato_id: e.artefato_id ?? null, resumo: e.resumo, proximo_agente_id: e.proximo_agente_id ?? null, horario: agora(), dados: e.dados ?? {} };
    this.b.insere('eventos', l);
    const seq = Number(this.b.um('SELECT seq FROM eventos WHERE id = ?', l.id)!.seq);
    const ev = { seq, ...l } as Evento;
    this.b.roda('UPDATE projetos SET atualizado_em = ? WHERE id = ?', l.horario, e.projeto_id);
    queueMicrotask(() => this.sinal.emit('evento', ev));
    return ev;
  }
  eventos(pid: string, desde = 0, limite = 300) { return this.b.todos('SELECT * FROM (SELECT * FROM eventos WHERE projeto_id = ? AND seq > ? ORDER BY seq DESC LIMIT ?) ORDER BY seq', pid, desde, limite).map(evento); }
  seq(pid: string) { return Number(this.b.um('SELECT COALESCE(MAX(seq), 0) AS s FROM eventos WHERE projeto_id = ?', pid)!.s); }

  // ---------- projetos ----------
  projetos(comArquivados = false) { return this.b.todos(`SELECT * FROM projetos ${comArquivados ? '' : 'WHERE arquivado = 0'} ORDER BY COALESCE(aberto_em, atualizado_em) DESC`).map(projeto); }
  projeto(id: string): Projeto { const l = this.b.um('SELECT * FROM projetos WHERE id = ?', id); if (!l) throw new Recusa('Projeto não encontrado.', 404); return projeto(l); }
  temProjeto(id: string) { return !!this.b.um('SELECT 1 FROM projetos WHERE id = ?', id); }
  criaProjeto(p: { id?: string; nome: string; briefing: Briefing }): Projeto {
    const t = agora(), id = p.id ?? novoId('proj');
    this.b.insere('projetos', { id, modo: this.modo, nome: p.nome, objetivo: p.briefing.objetivo, briefing: p.briefing, criado_em: t, atualizado_em: t });
    this.evento({ tipo: 'projeto', projeto_id: id, resumo: `Projeto "${p.nome}" criado.` });
    return this.projeto(id);
  }
  mudaProjeto(id: string, m: Partial<{ nome: string; briefing: Briefing; fila_ativa: boolean; motivo_fila: string | null; resumo: string; proximo_passo: string; aberto_em: string; arquivado: boolean; demo: any }>) {
    const k = Object.keys(m) as (keyof typeof m)[];
    if (k.length) this.b.roda(`UPDATE projetos SET ${k.map((c) => `${c} = ?`).join(', ')}, atualizado_em = ? WHERE id = ?`, ...k.map((c) => m[c]), agora(), id);
  }
  demoDe(id: string) { return json<any>(this.b.um('SELECT demo FROM projetos WHERE id = ?', id)?.demo, null); }

  // ---------- tarefas ----------
  tarefas(pid: string) { return this.b.todos('SELECT * FROM tarefas WHERE projeto_id = ? ORDER BY criada_em, rowid', pid).map(tarefa); }
  tarefa(id: string): Tarefa { const l = this.b.um('SELECT * FROM tarefas WHERE id = ?', id); if (!l) throw new Recusa('Tarefa não encontrada.', 404); return tarefa(l); }
  porChave(pid: string, chave: string) { const l = this.b.um('SELECT * FROM tarefas WHERE projeto_id = ? AND chave = ?', pid, chave); return l ? tarefa(l) : null; }
  /** Cria a tarefa só se a chave ainda não existir. É o que impede trabalho em dobro. */
  criaTarefa(t: { projeto_id: string; chave: string; tipo: string; escopo: string; rodada?: number; agente_id: string; titulo: string; entrada?: any; depende_de?: string[]; proximo_agente_id?: string | null; lead_id?: string | null; criterio?: string; execucao_id?: string | null; resumo?: string; de?: string | null }): Tarefa | null {
    const m = agora();
    const n = this.b.roda(`INSERT OR IGNORE INTO tarefas (id, projeto_id, execucao_id, chave, tipo, escopo, rodada, agente_id, titulo, estado, entrada, depende_de, proximo_agente_id, lead_id, criterio, criada_em, atualizada_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Na fila', ?, ?, ?, ?, ?, ?, ?)`,
      novoId('tar'), t.projeto_id, t.execucao_id ?? null, t.chave, t.tipo, t.escopo, t.rodada ?? 1, t.agente_id, t.titulo, t.entrada ?? {}, t.depende_de ?? [], t.proximo_agente_id ?? null, t.lead_id ?? null, t.criterio ?? '', m, m);
    if (!n) return null;
    const nova = this.porChave(t.projeto_id, t.chave)!;
    this.evento({ tipo: 'tarefa', projeto_id: t.projeto_id, tarefa_id: nova.id, agente_id: t.agente_id, estado: 'Na fila', execucao_id: t.execucao_id, resumo: t.resumo ?? `${t.titulo}: entrou na fila de ${nomeDe(t.agente_id)}.`, dados: { titulo: t.titulo, de: t.de ?? null } });
    return nova;
  }
  /** Código da execução: a tarefa mais a tentativa. É o mesmo nome do registro em `dados/execucoes`. */
  private execucao(t: Tarefa) { return t.tentativas ? `exec-${t.id.replace(/^tar-/, '')}-${t.tentativas}` : t.execucao_id; }
  /** Muda o estado de forma atômica. Se outra parte já mudou, recusa. */
  vai(id: string, para: EstadoTarefa, m: { motivo?: string | null; resumo?: string; relato?: any; artefato_id?: string | null; versao?: number | null; proximo?: string | null; consumo?: any; dados?: any } = {}): Tarefa {
    const t = this.tarefa(id);
    if (t.estado === para) return t;
    if (!podeIr(t.estado, para)) throw new Recusa(`Não dá para ir de "${t.estado}" para "${para}".`);
    const h = agora(), fim = ['Concluído', 'Falhou', 'Cancelado'].includes(para);
    const n = this.b.roda(`UPDATE tarefas SET estado = ?, motivo = ?, atualizada_em = ?, iniciada_em = CASE WHEN ? = 'Executando' THEN ? ELSE iniciada_em END, tentativas = tentativas + CASE WHEN ? = 'Executando' THEN 1 ELSE 0 END, concluida_em = CASE WHEN ? THEN ? ELSE NULL END, relato = COALESCE(?, relato), artefato_id = COALESCE(?, artefato_id), proximo_agente_id = COALESCE(?, proximo_agente_id), consumo = COALESCE(?, consumo) WHERE id = ? AND estado = ?`,
      para, m.motivo ?? null, h, para, h, para, fim, h, m.relato ?? null, m.artefato_id ?? null, m.proximo ?? null, m.consumo ?? null, id, t.estado);
    if (!n) throw new Recusa('Esta tarefa já mudou de estado.');
    this.evento({ tipo: 'estado', projeto_id: t.projeto_id, tarefa_id: id, agente_id: t.agente_id, execucao_id: this.execucao(this.tarefa(id)), estado: para, versao: m.versao ?? null, artefato_id: m.artefato_id ?? t.artefato_id, proximo_agente_id: m.proximo ?? t.proximo_agente_id, resumo: m.resumo ?? m.motivo ?? `${nomeDe(t.agente_id)}: ${para.toLowerCase()}.`, dados: { titulo: t.titulo, de: t.estado, ...(m.dados ?? {}) } });
    return this.tarefa(id);
  }
  anota(t: Tarefa, resumo: string, dados: any = {}) {
    this.b.roda('UPDATE tarefas SET atualizada_em = ? WHERE id = ?', agora(), t.id);
    return this.evento({ tipo: 'progresso', projeto_id: t.projeto_id, tarefa_id: t.id, agente_id: t.agente_id, execucao_id: this.execucao(this.tarefa(t.id)), estado: 'Executando', resumo, dados });
  }

  // ---------- artefatos ----------
  criaArtefato(a: { projeto_id: string; tarefa_id?: string | null; agente_id: string; lead_id?: string | null; serie: string; tipo: string; titulo: string; resumo: string; conteudo: any; fontes?: any[]; simulado?: boolean }): Artefato {
    const v = Number(this.b.um('SELECT COALESCE(MAX(versao), 0) AS v FROM artefatos WHERE projeto_id = ? AND serie = ?', a.projeto_id, a.serie)!.v) + 1, id = novoId('art');
    this.b.insere('artefatos', { id, projeto_id: a.projeto_id, tarefa_id: a.tarefa_id ?? null, agente_id: a.agente_id, lead_id: a.lead_id ?? null, serie: a.serie, versao: v, tipo: a.tipo, titulo: a.titulo, resumo: a.resumo, conteudo: JSON.stringify(a.conteudo), fontes: a.fontes ?? [], criado_em: agora(), simulado: a.simulado ?? this.modo === 'demo' });
    return this.artefato(id);
  }
  artefato(id: string): Artefato { const l = this.b.um('SELECT * FROM artefatos WHERE id = ?', id); if (!l) throw new Recusa('Entrega não encontrada.', 404); return artefato(l); }
  artefatos(pid: string): ArtefatoResumo[] { return this.b.todos('SELECT id, projeto_id, tarefa_id, agente_id, lead_id, serie, versao, tipo, titulo, resumo, fontes, criado_em, simulado FROM artefatos WHERE projeto_id = ? ORDER BY criado_em, rowid', pid).map((l) => { const { conteudo, ...r } = artefato(l); return r; }); }
  serie(pid: string, serie: string) { return this.b.todos('SELECT * FROM artefatos WHERE projeto_id = ? AND serie = ? ORDER BY versao', pid, serie).map(artefato); }
  ultimo(pid: string, serie: string): Artefato | null { const l = this.b.um('SELECT * FROM artefatos WHERE projeto_id = ? AND serie = ? ORDER BY versao DESC LIMIT 1', pid, serie); return l ? artefato(l) : null; }
  ultimoTipo(pid: string, tipo: string): Artefato | null { const l = this.b.um('SELECT * FROM artefatos WHERE projeto_id = ? AND tipo = ? ORDER BY criado_em DESC, rowid DESC LIMIT 1', pid, tipo); return l ? artefato(l) : null; }

  // ---------- comentários e preferências ----------
  comenta(pid: string, artefato_id: string, texto: string, tarefa_id: string | null = null): Comentario {
    const c = { id: novoId('com'), projeto_id: pid, artefato_id, texto, criado_em: agora(), tarefa_id, resolvido_em: null };
    this.b.insere('comentarios', c); return c;
  }
  comentarios(pid: string) { return this.b.todos('SELECT * FROM comentarios WHERE projeto_id = ? ORDER BY criado_em, rowid', pid) as unknown as Comentario[]; }
  preferencias(pid: string, nicho: string) { return this.b.todos(`SELECT * FROM preferencias WHERE (escopo = 'projeto' AND dono = ?) OR (escopo = 'nicho' AND dono = ?) ORDER BY criado_em`, pid, nicho) as unknown as Preferencia[]; }
  /** As do projeto e as do nicho dele. Valem para as próximas tarefas, e não só para o ajuste em que nasceram. */
  preferenciasDe(p: Projeto) { return this.preferencias(p.id, chaveNicho(p.briefing)); }
  esquece(p: Projeto, id: string) { const x = this.preferenciasDe(p).find((y) => y.id === id); if (!x) throw new Recusa('Preferência não encontrada.', 404); this.b.roda('DELETE FROM preferencias WHERE id = ?', id); return x; }
  prefere(escopo: 'projeto' | 'nicho', dono: string, texto: string) { if (!this.b.um('SELECT 1 FROM preferencias WHERE escopo = ? AND dono = ? AND texto = ?', escopo, dono, texto)) this.b.insere('preferencias', { id: novoId('pref'), escopo, dono, texto, criado_em: agora() }); }
  padrao(nicho: string, canal: string) { return (this.b.um('SELECT id, nome, texto FROM padroes WHERE nicho = ? AND canal = ?', nicho, canal) as { id: string; nome: string; texto: string } | undefined) ?? null; }
  salvaPadrao(nicho: string, canal: string, p: { id: string; nome: string; texto: string }) { this.b.roda('INSERT OR REPLACE INTO padroes (nicho, canal, id, nome, texto, criado_em) VALUES (?, ?, ?, ?, ?, ?)', nicho, canal, p.id, p.nome, p.texto, agora()); }

  // ---------- leads ----------
  leads(pid: string) { return this.b.todos('SELECT dados FROM leads WHERE projeto_id = ? ORDER BY criado_em, rowid', pid).map((l) => json(l.dados, {} as Lead)); }
  lead(id: string): Lead { const l = this.b.um('SELECT dados FROM leads WHERE id = ?', id); if (!l) throw new Recusa('Ficha não encontrada.', 404); return json(l.dados, {} as Lead); }
  criaLead(l: Lead) { const t = agora(); this.b.insere('leads', { id: l.id, projeto_id: l.projeto_id, dados: JSON.stringify(l), etapa: l.etapa, criado_em: t, atualizado_em: t }); return l; }
  salvaLead(l: Lead) { this.b.roda('UPDATE leads SET dados = ?, etapa = ?, atualizado_em = ? WHERE id = ?', JSON.stringify(l), l.etapa, agora(), l.id); return l; }
  registraLead(id: string, texto: string, m: Partial<Lead> = {}) { const l = this.lead(id); Object.assign(l, m); l.historico.push({ quando: agora(), texto }); return this.salvaLead(l); }

  // ---------- decisões, entregas ----------
  criaDecisao(d: Partial<Decisao> & { projeto_id: string; tipo: Decisao['tipo']; titulo: string; tarefa_id?: string | null }): Decisao {
    const l = { id: novoId('dec'), projeto_id: d.projeto_id, tipo: d.tipo, serie: d.serie ?? null, artefato_id: d.artefato_id ?? null, versao: d.versao ?? null, lead_id: d.lead_id ?? null, canal: d.canal ?? '', destino: d.destino ?? '', remetente: d.remetente ?? '', hash: d.hash ?? '', titulo: d.titulo, motivo: d.motivo ?? '', estado: 'pendente', criado_em: agora(), decidido_em: null, dados: d.dados ?? {}, tarefa_id: d.tarefa_id ?? null };
    this.b.insere('decisoes', l);
    this.evento({ tipo: 'decisao', projeto_id: d.projeto_id, tarefa_id: d.tarefa_id, agente_id: d.tipo === 'publicacao' ? 'S10' : d.tipo === 'duplicata' ? 'L09' : 'A10', estado: 'Aguardando aprovação', artefato_id: d.artefato_id, versao: d.versao, resumo: d.titulo, dados: { decisao_id: l.id } });
    return this.decisao(l.id);
  }
  decisao(id: string): Decisao & { tarefa_id: string | null } { const l = this.b.um('SELECT * FROM decisoes WHERE id = ?', id); if (!l) throw new Recusa('Decisão não encontrada.', 404); return decisao(l) as any; }
  decisoes(pid: string) { return this.b.todos('SELECT * FROM decisoes WHERE projeto_id = ? ORDER BY criado_em, rowid', pid).map(decisao); }
  decide(id: string, de: Decisao['estado'][], para: Decisao['estado']) { return this.b.roda(`UPDATE decisoes SET estado = ?, decidido_em = ? WHERE id = ? AND estado IN (${de.map(() => '?').join(', ')})`, para, agora(), id, ...de); }
  entregas(pid: string) { return this.b.todos('SELECT * FROM entregas WHERE projeto_id = ? ORDER BY criado_em, rowid', pid).map((l) => ({ ...l, comprovante: json(l.comprovante, null) })) as Entrega[]; }

  // ---------- conversa, respostas, lembretes ----------
  diz(pid: string, de: string, para: string, texto: string, acoes: Mensagem['acoes'] = []): Mensagem {
    const m = { id: novoId('msg'), projeto_id: pid, de, para, texto, acoes, criado_em: agora() };
    this.b.insere('mensagens', m);
    this.evento({ tipo: 'conversa', projeto_id: pid, agente_id: de === 'voce' ? null : de, resumo: texto.slice(0, 160), dados: { de, para } });
    return m;
  }
  mensagens(pid: string, n = 80) { return this.b.todos('SELECT * FROM (SELECT *, rowid AS r FROM mensagens WHERE projeto_id = ? ORDER BY criado_em DESC, rowid DESC LIMIT ?) ORDER BY criado_em, r', pid, n).map(({ r, ...l }) => ({ ...l, acoes: json(l.acoes, []) }) as unknown as Mensagem); }
  respostas(pid: string) { return this.b.todos('SELECT * FROM respostas WHERE projeto_id = ? ORDER BY recebida_em, rowid', pid) as unknown as Resposta[]; }
  lembretes(pid: string) { return this.b.todos('SELECT * FROM lembretes WHERE projeto_id = ? ORDER BY quando', pid) as unknown as Lembrete[]; }

  // ---------- resultados reais por nicho e canal ----------
  resultados(nicho: string, canal: string): Resultado[] {
    if (this.modo === 'demo') return [];
    return this.b.todos(`SELECT variante, COUNT(DISTINCT lead_id) AS contatos, SUM(desfecho IN ('interesse', 'demonstracao', 'reuniao')) AS positivas, SUM(desfecho = 'recusa') AS recusas, SUM(desfecho = 'reuniao') AS reunioes, MIN(enviado_em) AS de, MAX(enviado_em) AS ate FROM resultados WHERE nicho = ? AND canal = ? GROUP BY variante`, nicho, canal)
      .map((l) => ({ variante: l.variante, contatos: Number(l.contatos), positivas: Number(l.positivas ?? 0), recusas: Number(l.recusas ?? 0), reunioes: Number(l.reunioes ?? 0), de: dia(l.de), ate: dia(l.ate) }));
  }

  // ---------- ajustes ----------
  ajuste<T>(chave: string, padrao: T): T { return json(this.b.um('SELECT valor FROM ajustes WHERE chave = ?', chave)?.valor, padrao); }
  ajusta(chave: string, valor: unknown) { this.b.roda('INSERT OR REPLACE INTO ajustes (chave, valor) VALUES (?, ?)', chave, JSON.stringify(valor)); }

  turno(pid: string): Turno | null {
    const l = this.b.um(`SELECT * FROM execucoes WHERE projeto_id = ? AND tipo = 'noturno' ORDER BY iniciado_em DESC LIMIT 1`, pid);
    return l ? { id: l.id, ate: l.ate, max_tarefas: l.max_tarefas, feitas: l.feitas, iniciado_em: l.iniciado_em, encerrado_em: l.encerrado_em, motivo: l.motivo, escopo: l.escopo } : null;
  }
  consumo(pid: string) {
    const l = this.b.um(`SELECT COUNT(*) AS n, SUM(json_extract(consumo, '$.usd')) AS usd, SUM(json_extract(consumo, '$.entrada') + json_extract(consumo, '$.saida')) AS tk FROM tarefas WHERE projeto_id = ? AND consumo IS NOT NULL`, pid)!;
    return Number(l.n) ? { chamadas: Number(l.n), usd: l.usd === null ? null : Number(l.usd), tokens: Number(l.tk ?? 0) } : null;
  }

  instantaneo(pid: string): Instantaneo {
    const p = this.projeto(pid), tarefas = this.tarefas(pid), c = (e: Estado[]) => tarefas.filter((t) => e.includes(t.estado)).length;
    return {
      projeto: p, seq: this.seq(pid), agentes: Object.fromEntries(AGENTES.map((a) => [a.id, estadoDoAgente(a.id, tarefas)])), tarefas, artefatos: this.artefatos(pid), leads: this.leads(pid),
      decisoes: this.decisoes(pid), entregas: this.entregas(pid), mensagens: this.mensagens(pid), comentarios: this.comentarios(pid), eventos: this.eventos(pid, 0, 120),
      contagem: { trabalhando: c(['Executando', 'Pausa solicitada']), na_fila: c(['Na fila']), bloqueadas: c(['Bloqueado', 'Falhou']), aguardando: this.decisoes(pid).filter((d) => d.estado === 'pendente').length, concluidas: c(['Concluído']) },
      consumo: this.consumo(pid), turno: this.turno(pid), demo: null, respostas: this.respostas(pid), lembretes: this.lembretes(pid), preferencias: this.preferenciasDe(p),
    };
  }
}
