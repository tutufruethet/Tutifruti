/** Um coordenador por projeto consome a fila. Não tem acesso ao serviço de entrega. */
import type { Tarefa } from '../compartilhado/tipos.ts';
import { nomeDe } from '../compartilhado/catalogo.ts';
import { emLista, plural } from '../compartilhado/texto.ts';
import { agora, novoId, Recusa, type Loja } from './loja.ts';
import type { Motor } from './motor.ts';
import { executarCodigo, type Ambiente } from './executores/codigo.ts';
import { Interrompida, SemExecutor, type Executor } from './executores/claude.ts';

/** Pergunta sua passa na frente e anda mesmo com a fila parada, sem acordar o resto. Depois vêm os ajustes que você pediu. */
const pergunta = (t: Tarefa) => t.tipo === 'pergunta' || t.tipo === 'diretor', peso = (t: Tarefa) => (pergunta(t) ? 0 : t.rodada > 1 ? 1 : 2);

export class Coordenador {
  private rodando = new Map<string, string>(); // tarefa -> projeto
  private marcado = false; private fechado = false; private relogio: NodeJS.Timeout;
  constructor(readonly l: Loja, readonly m: Motor, readonly amb: Ambiente, readonly ex: Executor, readonly o: { conectado: () => boolean; ritmo?: () => number; versao?: () => string | null }) {
    m.aoMudar = () => this.acordar();
    this.relogio = setInterval(() => this.conferirTurnos(), 5000); this.relogio.unref();
  }
  acordar() { if (this.marcado || this.fechado) return; this.marcado = true; setImmediate(() => { this.marcado = false; if (!this.fechado) this.girar(); }); }
  ocupado(pid?: string) { return pid ? [...this.rodando.values()].filter((x) => x === pid).length : this.rodando.size; }

  private girar() {
    for (const p of this.l.projetos()) {
      for (const t of this.l.tarefas(p.id).filter((x) => x.estado === 'Na fila' && (p.fila_ativa || pergunta(x))).sort((a, b) => peso(a) - peso(b))) {
        const local = this.m.ehCodigo(t, p.briefing);
        if (this.ocupado(p.id) >= Math.max(1, Math.min(6, p.briefing.limites.paralelo))) break;
        if (this.rodando.has(t.id)) continue;
        if (!local && !this.o.conectado()) continue;
        if (!local && this.l.modo === 'real' && this.barrado(t)) { if (pergunta(t)) continue; break; }
        if (!this.vagaNoTurno(p.id)) break;
        this.iniciar(t, local);
      }
    }
  }
  /** Teto do projeto: chamadas ou valor medido. */
  private barrado(t: Tarefa): boolean {
    const pid = t.projeto_id, p = this.l.projeto(pid), c = this.l.consumo(pid), lim = p.briefing.limites, emVoo = [...this.rodando.keys()].length;
    const motivo = c && c.chamadas + emVoo >= lim.max_chamadas ? `Cheguei ao teto de ${plural(lim.max_chamadas, 'chamada', 'chamadas')} deste projeto.` : c?.usd && lim.max_usd && c.usd >= lim.max_usd ? `Cheguei ao teto de US$ ${lim.max_usd} deste projeto.` : null;
    if (!motivo) return false;
    if (!emVoo) { const q = pergunta(t); if (q) this.l.vai(t.id, 'Cancelado', { motivo, resumo: 'A sua pergunta não foi feita: o teto do projeto acabou.' }); else this.pausarFila(pid, motivo); this.l.diz(pid, 'D00', 'voce', `${motivo} ${q ? 'A pergunta não foi feita.' : 'A fila parou.'} Aumente o limite se quiser continuar.`, [{ rotulo: 'Mudar limites', tipo: 'limites' }]); }
    return true;
  }
  private vagaNoTurno(pid: string): boolean {
    const t = this.l.turno(pid); if (!t || t.encerrado_em) return true;
    if (Date.parse(t.ate) <= Date.now()) { this.encerrarTurno(pid, 'O horário combinado acabou.'); return false; }
    if (t.feitas + this.ocupado(pid) >= t.max_tarefas) { if (!this.ocupado(pid)) this.encerrarTurno(pid, `Fiz as ${t.max_tarefas} tarefas combinadas.`); return false; }
    return true;
  }

  private async iniciar(t: Tarefa, local: boolean) {
    const l = this.l, pid = t.projeto_id;
    try { l.vai(t.id, 'Executando', { resumo: `${nomeDe(t.agente_id)} começou: ${t.titulo.toLowerCase()}.` }); } catch { return; }
    this.rodando.set(t.id, pid);
    try {
      const at = l.tarefa(t.id);
      if (local) { await this.ex.espera?.(at); if (this.fechado) return; this.m.registrar(t.id, executarCodigo(l, at, this.amb)); } else {
        const r = await this.ex.executar(l, at, (resumo, dados) => { if (!this.fechado && ['Executando', 'Pausa solicitada'].includes(l.tarefa(t.id).estado)) l.anota(at, resumo, dados); });
        if (this.fechado) return;
        this.m.registrar(t.id, r.envelope, { consumo: r.consumo });
        if (l.modo === 'real' && t.agente_id !== 'D00' && !['Falhou', 'Na fila'].includes(l.tarefa(t.id).estado)) l.b.roda('INSERT OR REPLACE INTO testados (agente_id, tarefa_id, quando, modelo, versao) VALUES (?, ?, ?, ?, ?)', t.agente_id, t.id, agora(), r.modelo, this.o.versao?.() ?? null);
      }
      if (this.fechado) return;
      const tu = l.turno(pid); if (tu && !tu.encerrado_em) l.b.roda('UPDATE execucoes SET feitas = feitas + 1 WHERE id = ?', tu.id);
    } catch (e: any) { this.tropecou(t, e); } finally { this.rodando.delete(t.id); if (!this.fechado) { this.conferirFim(pid); this.acordar(); } }
  }
  private tropecou(t: Tarefa, e: any) {
    if (this.fechado) return;
    const l = this.l, at = l.tarefa(t.id);
    if (e instanceof Interrompida) { if (['Pausa solicitada', 'Executando'].includes(at.estado)) l.vai(t.id, 'Pausado', { motivo: 'Pausada por você. Recomeça esta etapa quando você retomar.', resumo: `${nomeDe(t.agente_id)} parou com segurança.` }); return; }
    if (e instanceof SemExecutor) { if (at.estado === 'Executando') l.vai(t.id, 'Na fila', { motivo: e.message, resumo: `${nomeDe(t.agente_id)} voltou para a fila: ${e.message}` }); this.pausarFila(t.projeto_id, e.message); l.diz(t.projeto_id, 'D00', 'voce', `${e.message} Parei a fila e guardei tudo.`, [{ rotulo: 'Ver conexão', tipo: 'conexao' }]); const tu = l.turno(t.projeto_id); if (tu && !tu.encerrado_em) this.encerrarTurno(t.projeto_id, e.message); return; }
    if (['Executando', 'Pausa solicitada'].includes(at.estado)) { if (at.tentativas < 2 && at.estado === 'Executando') l.vai(t.id, 'Na fila', { motivo: String(e.message).slice(0, 240), resumo: `${nomeDe(t.agente_id)} vai tentar mais uma vez.` }); else l.vai(t.id, 'Falhou', { motivo: String(e.message).slice(0, 240) }); }
    this.m.retomada(t.projeto_id);
  }

  // ---------- controles ----------
  pausar(id: string) {
    const t = this.l.tarefa(id);
    if (['Na fila', 'Bloqueado'].includes(t.estado) && t.estado === 'Na fila') return this.l.vai(id, 'Pausado', { motivo: 'Pausada por você.', resumo: `${nomeDe(t.agente_id)} está em pausa.` });
    if (t.estado !== 'Executando') throw new Recusa('Só dá para pausar o que está na fila ou em execução.');
    const r = this.l.vai(id, 'Pausa solicitada', { motivo: 'Esperando um ponto seguro para parar.', resumo: `Pedi para ${nomeDe(t.agente_id)} parar.` }); this.ex.interromper(id); return r;
  }
  ativarFila(pid: string) {
    if (this.l.projeto(pid).motivo_fila?.startsWith('O aplicativo foi fechado')) this.reavaliar(pid);
    for (const t of this.l.tarefas(pid)) if (t.estado === 'Pausado' && t.motivo?.startsWith('Interrompida')) this.l.vai(t.id, 'Na fila', { resumo: `${nomeDe(t.agente_id)} voltou para a fila.` });
    this.l.mudaProjeto(pid, { fila_ativa: true, motivo_fila: null }); this.m.retomada(pid); this.l.evento({ tipo: 'fila', projeto_id: pid, resumo: 'A fila está andando.', dados: { ativa: true } }); this.acordar();
  }
  /** Na volta, Yara confere de novo as ferramentas, por código. Só vira versão nova se algo mudou. */
  private reavaliar(pid: string) {
    const l = this.l, t = l.porChave(pid, 'inventario:geral'), ult = l.ultimo(pid, 'inventario:geral'); if (!t || !ult || this.amb.conexao().situacao === 'verificando') return;
    let novo: any; try { novo = executarCodigo(l, t, this.amb).entrega; } catch { return; } const mapa = (x: any) => new Map<string, boolean>(x.itens.map((i: any) => [i.nome, i.disponivel])), antes = mapa(ult.conteudo), hoje = mapa(novo), junta = (n: string[]) => (n.length > 3 ? `${n.slice(0, 3).join(', ')} e mais ${n.length - 3}` : emLista(n));
    const chegou = [...hoje].filter(([n, d]) => d && !antes.get(n)).map(([n]) => n), saiu = [...antes].filter(([n, d]) => d && !hoje.get(n)).map(([n]) => n); if (!chegou.length && !saiu.length) { l.evento({ tipo: 'inventario', projeto_id: pid, agente_id: 'S02', resumo: 'Yara conferiu as ferramentas de novo. Nada mudou.' }); return; }
    const resumo = `Desde a última vez${chegou.length ? `, chegou: ${junta(chegou)}` : ''}${saiu.length ? `${chegou.length ? '. Saiu' : ', saiu'}: ${junta(saiu)}` : ''}.`, a = l.criaArtefato({ projeto_id: pid, tarefa_id: t.id, agente_id: 'S02', serie: 'inventario:geral', tipo: 'inventario', titulo: ult.titulo, resumo, conteudo: novo });
    l.evento({ tipo: 'inventario', projeto_id: pid, agente_id: 'S02', artefato_id: a.id, versao: a.versao, resumo }); l.diz(pid, 'S02', 'voce', resumo, [{ rotulo: 'Ver inventário', tipo: 'artefato', alvo: a.id }]);
  }
  pausarFila(pid: string, motivo = 'Você pausou a fila.') { this.l.mudaProjeto(pid, { fila_ativa: false, motivo_fila: motivo }); this.m.retomada(pid); this.l.evento({ tipo: 'fila', projeto_id: pid, resumo: motivo, dados: { ativa: false } }); }

  // ---------- turno da noite ----------
  iniciarTurno(pid: string, minutos: number, max: number) {
    const p = this.l.projeto(pid), tu = this.l.turno(pid); if (tu && !tu.encerrado_em) throw new Recusa('O turno da noite já está em andamento.');
    if (!(minutos >= 5 && minutos <= 720) || !(max >= 1 && max <= 200)) throw new Recusa('Escolha de 5 minutos a 12 horas e até 200 tarefas.', 400);
    if (p.briefing.objetivo && !this.o.conectado() && !this.l.tarefas(pid).some((t) => t.estado === 'Na fila' && this.m.ehCodigo(t, p.briefing))) throw new Recusa('Sem o Claude Code conectado, não há trabalho para o turno.');
    this.l.b.insere('execucoes', { id: novoId('turno'), projeto_id: pid, tipo: 'noturno', escopo: 'Só trabalho interno: pesquisa, textos, notas e testes. Nada é enviado nem publicado.', ate: new Date(Date.now() + minutos * 60_000).toISOString(), max_tarefas: max, iniciado_em: agora() });
    this.l.evento({ tipo: 'turno', projeto_id: pid, resumo: `Turno da noite começou: até ${plural(max, 'tarefa', 'tarefas')} em ${minutos} minutos.`, dados: { ativo: true } }); this.ativarFila(pid); this.conferirFim(pid);
  }
  encerrarTurno(pid: string, motivo: string) {
    const t = this.l.turno(pid); if (!t || t.encerrado_em) return;
    this.l.b.roda('UPDATE execucoes SET encerrado_em = ?, motivo = ? WHERE id = ?', agora(), motivo, t.id); this.pausarFila(pid, motivo); this.m.retomada(pid);
    const ts = this.l.tarefas(pid).filter((x) => x.concluida_em && x.concluida_em >= t.iniciado_em && x.estado === 'Concluído'), p = this.l.projeto(pid);
    this.l.evento({ tipo: 'turno', projeto_id: pid, resumo: `Turno da noite terminou. ${motivo}`, dados: { ativo: false } });
    this.l.diz(pid, 'D00', 'voce', `Fim do turno. ${motivo} ${ts.length ? `Feito: ${ts.map((x) => `${nomeDe(x.agente_id)}, ${x.titulo.toLowerCase()}`).slice(0, 6).join('; ')}.` : 'Nada novo ficou pronto.'} Próximo passo: ${p.proximo_passo.charAt(0).toLowerCase()}${p.proximo_passo.slice(1)}`, [{ rotulo: 'Ver decisões', tipo: 'decisoes' }]);
  }
  private conferirTurnos() { for (const p of this.l.projetos()) this.vagaNoTurno(p.id); }
  /** No turno, parar quando só restar decisão sua ou nada para fazer. */
  private conferirFim(pid: string) {
    const t = this.l.turno(pid); if (!t || t.encerrado_em || this.ocupado(pid)) return;
    const ts = this.l.tarefas(pid); if (ts.some((x) => x.estado === 'Na fila')) return;
    this.encerrarTurno(pid, ts.some((x) => x.estado === 'Aguardando aprovação') ? 'O que resta precisa da sua decisão.' : 'Não há mais trabalho interno na fila.');
  }

  /** Ao abrir: nada recomeça sozinho. Confere se alguma execução interrompida deixou resultado. */
  reconciliar(reler?: (t: Tarefa) => { envelope: any; consumo: any } | null) {
    let n = 0;
    for (const p of this.l.projetos(true)) {
      if (p.fila_ativa) this.l.mudaProjeto(p.id, { fila_ativa: false, motivo_fila: 'O aplicativo foi fechado. Retome quando quiser.' });
      for (const t of this.l.tarefas(p.id).filter((x) => ['Executando', 'Pausa solicitada'].includes(x.estado))) {
        const r = reler?.(t) ?? null; n++;
        if (r) { this.m.registrar(t.id, r.envelope, { consumo: r.consumo }); this.l.evento({ tipo: 'reconciliacao', projeto_id: p.id, tarefa_id: t.id, agente_id: t.agente_id, resumo: `${nomeDe(t.agente_id)} tinha terminado antes do fechamento. Recuperei a entrega.` }); } else this.l.vai(t.id, 'Pausado', { motivo: 'Interrompida quando o aplicativo fechou. Conferi e não havia resultado.', resumo: `${nomeDe(t.agente_id)} foi interrompido. Conferi e não havia resultado.` });
      }
      for (const t of this.l.tarefas(p.id).filter((x) => pergunta(x) && ['Na fila', 'Pausado'].includes(x.estado))) { this.l.vai(t.id, 'Cancelado', { motivo: 'O aplicativo fechou antes da resposta. Pergunte de novo.', resumo: 'Uma pergunta ficou sem resposta no fechamento.' }); }
      const tu = this.l.turno(p.id); if (tu && !tu.encerrado_em) this.encerrarTurno(p.id, 'O computador ou o aplicativo foi fechado. O ponto de retomada está salvo.'); this.m.retomada(p.id);
    }
    return n;
  }
  fechar() { this.fechado = true; clearInterval(this.relogio); for (const id of this.rodando.keys()) this.ex.interromper(id); }
}
