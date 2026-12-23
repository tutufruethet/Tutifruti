import { AFETADAS, ETAPA, etapasDoPlano, porCodigo, type Etapa } from '../compartilhado/fluxo.ts';
import { POR_ID, nomeDe } from '../compartilhado/catalogo.ts';
import { envelope, validar } from '../compartilhado/contratos.ts';
import { compara, dominio, nomeNormal } from '../compartilhado/leads.ts';
import { chaveNicho, conferirTexto } from '../compartilhado/abordagem.ts';
import { chaveTexto, plural, porExtenso } from '../compartilhado/texto.ts';
import type { Briefing, Canal, Consumo, FichaBruta, Lead, Projeto, Tarefa } from '../compartilhado/tipos.ts';
import { agora, novoId, Recusa, type Loja } from './loja.ts';
import { impressao, rotuloRemetente } from './regras.ts';

export interface Envelope { situacao: 'concluido' | 'bloqueado'; relato: { fiz: string; falta: string; depende_de: string }; fontes: { titulo: string; url: string; data: string }[]; entrega: any }
export interface Meta { consumo?: Consumo | null; simulado?: boolean }

const TAM_LOTE = 4;
const ENTREGUE = ['Concluído', 'Em revisão', 'Aguardando aprovação'];
const TEXTO_FINAL = new Set(['mensagem', 'personalizacao', 'tom', 'objecao', 'roteiro']);
const chave = (tipo: string, escopo: string, r = 1) => (r > 1 ? `${tipo}:${escopo}:r${r}` : `${tipo}:${escopo}`);
export const serieDe = (tipo: string, escopo: string) =>
  TEXTO_FINAL.has(tipo) ? `msg:${escopo}` : tipo === 'textos' || tipo === 'humanizacao' ? `textos:${escopo}` : tipo === 'codigo' || tipo === 'animacao' ? `site:${escopo}` : tipo === 'acabamento' ? `visual:${escopo}` : `${tipo}:${escopo}`;

type Arq = { caminho: string; conteudo: string };
/** Liga o movimento à página. Também evita perder a animação quando só o código é corrigido. */
const comMovimento = (arquivos: Arq[], css: string, js?: string): Arq[] => {
  const arq = arquivos.filter((a) => !/^movimento\.(css|js)$/.test(a.caminho)); arq.push({ caminho: 'movimento.css', conteudo: css }, { caminho: 'movimento.js', conteudo: js || '/* sem script */' }); const i = arq.findIndex((a) => a.caminho === 'index.html'); let h = arq[i].conteudo;
  if (!h.includes('movimento.css')) h = h.replace(/<\/head>/i, '<link rel="stylesheet" href="movimento.css">\n</head>'); if (!h.includes('movimento.js')) h = h.replace(/<\/body>/i, '<script src="movimento.js" defer></script>\n</body>'); arq[i] = { caminho: 'index.html', conteudo: h }; return arq;
};

export class Motor {
  /** Chamado quando há trabalho novo na fila. O coordenador se inscreve aqui. */
  aoMudar: (pid: string) => void = () => {};
  temConector: (tipo: 'mensagem' | 'publicacao', canal: string) => { id: string; nome: string; simulado: boolean } | null = () => null;
  aoAprovar: (decisaoId: string) => void = () => {};
  /** Há quem execute as etapas que dependem do Claude? */
  temClaude: () => boolean = () => true;
  constructor(readonly l: Loja) {}

  // ================= criação e avanço =================
  criar(nome: string, b: Briefing, id?: string): Projeto {
    const p = this.l.criaProjeto({ nome, briefing: b, id });
    this.avancar(p.id); this.retomada(p.id);
    return this.l.projeto(p.id);
  }

  private cria(p: Projeto, tipo: string, escopo: string, m: { r?: number; entrada?: any; lead?: string | null; de?: string; resumo?: string; depende?: string[] } = {}): Tarefa | null {
    const e = ETAPA[tipo], a = POR_ID[e.agente], r = m.r ?? 1, titulo = tipo === 'candidatos' && p.briefing.tem_lista ? 'Importar a sua lista' : e.titulo;
    const turno = this.l.turno(p.id);
    return this.l.criaTarefa({
      projeto_id: p.id, chave: chave(tipo, escopo, r), tipo, escopo, rodada: r, agente_id: a.id, titulo: r > 1 ? `${titulo} (ajuste)` : titulo, entrada: m.entrada ?? {}, lead_id: m.lead ?? null, criterio: a.criterio,
      depende_de: m.depende ?? [], execucao_id: turno && !turno.encerrado_em ? turno.id : null, de: m.de ?? null, resumo: m.resumo,
    });
  }

  /** Olha o que já foi entregue e cria só o próximo trabalho possível. Pode ser chamado quantas vezes for. */
  avancar(pid: string): Tarefa[] {
    const l = this.l, p = l.projeto(pid), b = p.briefing, novas: Tarefa[] = [];
    let ts = l.tarefas(pid);
    const acha = (tipo: string, esc: string, r = 1) => ts.find((t) => t.chave === chave(tipo, esc, r));
    const ok = (tipo: string, esc: string, r = 1) => { const t = acha(tipo, esc, r); return !!t && ENTREGUE.includes(t.estado); };
    const cria = (tipo: string, esc: string, m: Parameters<Motor['cria']>[3] = {}) => { if (acha(tipo, esc, m.r ?? 1)) return null; const t = this.cria(p, tipo, esc, m); if (t) { novas.push(t); ts.push(t); } return t; };
    const noPlano = new Set(etapasDoPlano(b).map((e) => e.tipo));

    cria('inventario', 'geral');
    if (ok('inventario', 'geral')) cria('plano', 'geral', { de: 'S02' });
    if (ok('plano', 'geral')) {
      // ---- pesquisa e fichas
      if (noPlano.has('candidatos')) {
        if (b.tem_lista) {
          const t = cria('candidatos', 'geral', { de: 'S01', entrada: { lista: b.lista ?? null } });
          if (t && !b.lista?.length) l.vai(t.id, 'Bloqueado', { motivo: 'Espera a sua lista de empresas.' });
        } else {
          cria('perfil', 'geral', { de: 'S01' });
          if (ok('perfil', 'geral')) { cria('candidatos', 'geral', { de: 'L01' }); cria('contexto', 'geral', { de: 'L01' }); }
        }
      }
      const leads = l.leads(pid), lotes = [...new Set(leads.filter((x) => x.lote).map((x) => x.lote))];
      if (ok('candidatos', 'geral')) for (const lote of lotes) {
        cria('verificacao', lote, { de: 'L02' });
        if (!ok('verificacao', lote)) continue;
        const vivos = leads.filter((x) => x.lote === lote && ['verificado', 'incompleto'].includes(x.etapa) || (x.lote === lote && x.nota));
        if (vivos.length) { cria('dores', lote, { de: 'L05' }); cria('rota', lote, { de: 'L05' }); }
        if (!vivos.length || (ok('dores', lote) && ok('rota', lote))) cria('nota', lote, { de: vivos.length ? 'L04' : 'L05' });
      }
      const comNota = lotes.length > 0 && lotes.every((x) => ok('nota', x));
      if (comNota || (ok('candidatos', 'geral') && !lotes.length)) {
        cria('segmentos', 'geral', { de: 'L03' });
        if (ok('segmentos', 'geral')) cria('crm', 'geral', { de: 'L07' });
        if (ok('crm', 'geral')) cria('resumo', 'geral', { de: 'L09' });
      }
      // ---- abordagem: cada ficha pronta avança sem esperar as outras
      if (noPlano.has('mensagem')) {
        const prontos = leads.filter((x) => ['priorizar', 'em_abordagem', 'contatado', 'respondeu', 'demonstracao'].includes(x.etapa) && !x.ambigua_com);
        if (prontos.length) cria('estrategia', 'geral', { de: 'L03' });
        if (ok('estrategia', 'geral')) for (const x of prontos) if (cria('mensagem', x.id, { lead: x.id, de: 'A01' })) l.registraLead(x.id, 'Entrou em abordagem.', { etapa: 'em_abordagem', proxima_acao: 'Revisar e aprovar a mensagem' });
      }
      if (noPlano.has('estrutura')) this.avancarSite(pid, 'geral', cria, ok, 'S01');
    }
    // ---- mensagens, respostas e sites em andamento, por escopo e rodada
    ts = l.tarefas(pid);
    for (const t of ts.filter((x) => ENTREGUE.includes(x.estado))) {
      const r = t.rodada, esc = t.escopo, m = { r, lead: t.lead_id, de: t.agente_id };
      if (t.tipo === 'mensagem') cria(r > 1 ? 'tom' : 'personalizacao', esc, m);
      if (t.tipo === 'personalizacao' || t.tipo === 'objecao' || t.tipo === 'roteiro') cria('tom', esc, m);
      if (t.tipo === 'tom') cria('conformidade', esc, m);
      if (t.tipo === 'conformidade' && l.ultimo(pid, `conformidade:${esc}`)?.conteudo?.liberado) cria('aprovacao', esc, m);
      if (t.tipo === 'inventario' && esc.startsWith('site-')) cria('plano', esc, m);
      if (t.tipo === 'plano' && esc.startsWith('site-')) cria('estrutura', esc, m);
    }
    for (const esc of new Set(ts.filter((t) => t.escopo.startsWith('site-')).map((t) => t.escopo))) if (ok('plano', esc)) this.avancarSite(pid, esc, cria, ok, 'S01', ts.find((t) => t.escopo === esc)?.lead_id ?? null);
    for (const t of ts.filter((x) => x.rodada > 1 && ENTREGUE.includes(x.estado) && ETAPA[x.tipo]?.grupo === 'site')) this.avancarRodada(t, cria, ts);
    if (novas.length) this.aoMudar(pid);
    return novas;
  }

  private avancarSite(pid: string, esc: string, cria: any, ok: any, de: string, lead: string | null = null) {
    const m = (x: string) => ({ lead, de: x }), refaz = !!this.l.porChave(pid, chave('codigo', esc, 2)); // em correção, quem testa é a rodada nova
    cria('estrutura', esc, m(de));
    if (ok('estrutura', esc)) { cria('textos', esc, m('S03')); cria('visual', esc, m('S03')); }
    if (ok('textos', esc)) cria('humanizacao', esc, m('S04'));
    if (ok('humanizacao', esc) && ok('visual', esc)) cria('acabamento', esc, m('S05'));
    if (ok('acabamento', esc)) cria('codigo', esc, m('S06'));
    if (ok('codigo', esc)) cria('animacao', esc, m('S07'));
    if (ok('animacao', esc)) cria('marca', esc, m('S08'));
    if (ok('marca', esc) && !refaz) cria('qa', esc, m('S09'));
  }
  /** Rodada de ajuste do site: refaz só as etapas depois da que mudou. */
  private avancarRodada(t: Tarefa, cria: any, ts: Tarefa[]) {
    const de = t.tipo === 'codigo' ? t.entrada.ajuste_de : null, seguinte = de === 'S09' ? 'marca' : de === 'S10' ? 'qa' : AFETADAS[t.tipo]?.[0];
    if (!seguinte) return;
    if (t.tipo === 'visual' && ts.some((x) => x.escopo === t.escopo && x.rodada === t.rodada && x.tipo === 'textos')) return;
    cria(seguinte, t.escopo, { r: t.rodada, lead: t.lead_id, de: t.agente_id });
  }

  // ================= receber entrega =================
  /** Confere o contrato e as regras. Só depois grava, passa adiante e libera a próxima etapa. */
  registrar(tid: string, env: Envelope, meta: Meta = {}): Tarefa {
    const l = this.l, t = l.tarefa(tid), p = l.projeto(t.projeto_id);
    if (!['Executando', 'Pausa solicitada'].includes(t.estado)) throw new Recusa(`A tarefa está "${t.estado}" e não aceita entrega agora.`);
    const contrato = t.tipo === 'candidatos' && p.briefing.tem_lista ? 'importacao' : t.tipo;
    const problemas = validar(envelope(contrato), env, 'resposta');
    if (!problemas.length && env.situacao === 'concluido') problemas.push(...this.regras(t, p, env.entrega));
    if (problemas.length) {
      if (t.tentativas < 2 && t.estado === 'Executando') {
        l.b.roda('UPDATE tarefas SET entrada = ? WHERE id = ?', { ...t.entrada, problemas }, t.id);
        return l.vai(tid, 'Na fila', { motivo: 'Entrega devolvida', consumo: meta.consumo, resumo: `${nomeDe(t.agente_id)} vai refazer: ${problemas[0]}`, dados: { problemas } });
      }
      return l.vai(tid, 'Falhou', { motivo: `A entrega não passou na conferência: ${problemas[0]}`, consumo: meta.consumo, dados: { problemas } });
    }
    if (env.situacao === 'bloqueado') {
      const r = l.vai(tid, 'Bloqueado', { motivo: env.relato.falta || env.relato.fiz, relato: env.relato, consumo: meta.consumo });
      l.diz(p.id, 'D00', 'voce', `${nomeDe(t.agente_id)} parou: ${env.relato.falta || env.relato.fiz}`, [{ rotulo: `Ir até ${nomeDe(t.agente_id)}`, tipo: 'focar', alvo: t.agente_id }]);
      this.retomada(p.id); return r;
    }
    return l.b.transacao(() => {
      const f = this.aplicar(t, p, env, meta);
      const revisor = ETAPA[t.tipo]?.revisor, final = f.estado ?? (revisor ? 'Em revisão' : 'Concluído');
      l.vai(tid, final, { relato: env.relato, artefato_id: f.artefato?.id, versao: f.artefato?.versao, proximo: f.proximo ?? null, consumo: meta.consumo, motivo: f.motivo ?? null, resumo: env.relato.fiz, dados: { pasta: !!f.proximo } });
      if (t.entrada.comentario_id) l.b.roda('UPDATE comentarios SET resolvido_em = ? WHERE id = ?', agora(), t.entrada.comentario_id);
      if (final === 'Concluído') this.liberarRevisados(t);
      this.avancar(p.id); this.falar(t, p, env); this.retomada(p.id);
      return l.tarefa(tid);
    });
  }
  /** Quando o revisor conclui, quem estava "Em revisão" naquele escopo termina. */
  private liberarRevisados(t: Tarefa) {
    for (const x of this.l.tarefas(t.projeto_id)) if (x.escopo === t.escopo && x.rodada === t.rodada && x.estado === 'Em revisão' && ETAPA[x.tipo]?.revisor === t.tipo && x.id !== t.id) this.l.vai(x.id, 'Concluído', { resumo: `${nomeDe(t.agente_id)} revisou o trabalho de ${nomeDe(x.agente_id)}.` });
  }

  private regras(t: Tarefa, p: Projeto, e: any): string[] {
    const b = p.briefing, r: string[] = [];
    const canal = (b.canal ?? 'whatsapp') as Canal, previa = !!this.l.ultimo(p.id, `site:site-${t.lead_id}`);
    const texto = (s: string) => { for (const c of conferirTexto(s, canal, b.remetente, previa)) if (c.grave && !c.ok && c.id !== 'campos') r.push(c.texto); };
    if (['mensagem', 'personalizacao', 'tom'].includes(t.tipo) && !t.escopo.startsWith('resp-')) texto(e.texto);
    if (t.tipo === 'personalizacao' && e.detalhe && !e.fonte_do_detalhe) r.push('O detalhe usado precisa de uma fonte.');
    if (t.tipo === 'verificacao') { const ids = new Set(this.l.leads(p.id).filter((x) => x.lote === t.escopo).map((x) => x.id)); for (const f of e.fichas) if (!ids.has(f.lead_id)) r.push(`Ficha desconhecida: ${f.lead_id}.`); if (e.fichas.some((f: any) => f.site === 'encontrado' && !f.site_url)) r.push('Site encontrado precisa do endereço.'); }
    if (t.tipo === 'dores') for (const f of e.fichas) if (f.confirmado && (!f.sinal || !f.fonte)) r.push('Sinal confirmado precisa de texto e fonte.');
    if (t.tipo === 'rota') for (const f of e.fichas) if (f.verificado && (!f.canal || !f.fonte)) r.push('Canal verificado precisa de endereço e fonte.');
    if (t.tipo === 'candidatos' && !b.tem_lista && Array.isArray(e.candidatos)) for (const c of e.candidatos) if (Number.isNaN(Date.parse(c.data))) r.push(`Data inválida em ${c.empresa}.`);
    if (t.tipo === 'codigo' && !e.arquivos.some((a: any) => a.caminho === 'index.html')) r.push('Falta o arquivo index.html.');
    return r;
  }

  private aplicar(t: Tarefa, p: Projeto, env: Envelope, meta: Meta): { artefato?: { id: string; versao: number }; proximo?: string; estado?: Tarefa['estado']; motivo?: string } {
    const l = this.l, e = env.entrega, b = p.briefing, lead = t.lead_id ? l.lead(t.lead_id) : null;
    const nomeEsc = lead?.empresa ?? (b.site?.cliente || p.nome);
    const guarda = (titulo: string, conteudo: any = e, serie = serieDe(t.tipo, t.escopo)) => l.criaArtefato({ projeto_id: p.id, tarefa_id: t.id, agente_id: t.agente_id, lead_id: t.lead_id, serie, tipo: t.tipo, titulo, resumo: env.relato.fiz, conteudo, fontes: env.fontes, simulado: meta.simulado });
    const textoNovo = (titulo: string, texto: string, extra: any) => {
      const ant = l.ultimo(p.id, `msg:${t.escopo}`);
      if (ant && ant.conteudo.texto === texto && t.tipo !== 'mensagem') return guarda(titulo, { texto, canal: ant.conteudo.canal, mudou: false, ...extra }, `rev:${t.escopo}`);
      const a = guarda(titulo, { texto, canal: ant?.conteudo.canal ?? b.canal, mudou: true, ...extra }, `msg:${t.escopo}`); this.invalidar(p.id, `msg:${t.escopo}`, a.versao); return a;
    };
    switch (t.tipo) {
      case 'inventario': return { artefato: guarda('Inventário de skills e ferramentas'), proximo: 'S01' };
      case 'plano': return { artefato: guarda('Plano do projeto'), proximo: t.escopo === 'geral' ? (b.objetivo === 'site' ? 'S03' : b.tem_lista ? 'L02' : 'L01') : 'S03' };
      case 'perfil': return { artefato: guarda('Critérios de busca'), proximo: 'L02' };
      case 'contexto': return { artefato: guarda('Comparação do nicho'), proximo: 'A01' };
      case 'candidatos': { const r = this.receberCandidatos(p, e.candidatos); return { artefato: guarda(b.tem_lista ? 'Lista importada' : 'Empresas encontradas', { ...e, ...r }), proximo: 'L05' }; }
      case 'verificacao': this.receberVerificacao(p, e.fichas); return { artefato: guarda('Conferência das empresas'), proximo: 'L04' };
      case 'dores': for (const f of e.fichas) l.registraLead(f.lead_id, f.sinal ? `Sinal ${f.confirmado ? 'confirmado' : 'observado'}: ${f.sinal}` : 'Nenhum sinal encontrado.', { sinal: f.sinal ? { texto: f.sinal, evidencia: f.evidencia, fonte: f.fonte, confirmado: f.confirmado } : null, hipotese: f.hipotese }); return { artefato: guarda('Sinais e oportunidades'), proximo: 'L03' };
      case 'rota': for (const f of e.fichas) l.registraLead(f.lead_id, f.canal ? `Canal ${f.verificado ? 'verificado' : 'encontrado'}: ${f.canal}` : 'Canal institucional não encontrado.', { rota: f.canal ? { funcao: f.funcao, canal: f.canal, verificado: f.verificado, fonte: f.fonte } : null }); return { artefato: guarda('Rotas de contato'), proximo: 'L03' };
      case 'nota': for (const f of e.fichas) l.registraLead(f.lead_id, f.nota.prevalece ? f.nota.prevalece : `Nota ${f.nota.total} de 10: ${f.nota.faixa}.`, { nota: f.nota, etapa: f.etapa, proxima_acao: f.proxima_acao }); return { artefato: guarda('Notas explicadas'), proximo: e.fichas.some((f: any) => f.etapa === 'priorizar') && ['completo', 'abordagens'].includes(b.objetivo) ? 'A01' : 'L07' };
      case 'segmentos': for (const g of e.grupos) for (const id of g.leads) { const x = l.lead(id); x.segmento = g.nome; l.salvaLead(x); } return { artefato: guarda('Segmentos'), proximo: 'L09' };
      case 'crm': return { artefato: guarda('Fichas organizadas'), proximo: 'L10' };
      case 'resumo': return { artefato: guarda('Relatório de leads'), proximo: 'D00' };
      case 'estrategia': return { artefato: guarda('Estratégia de abordagem'), proximo: 'A02' };
      case 'mensagem': return { artefato: textoNovo(`Mensagem para ${nomeEsc}`, e.texto, { pergunta: e.pergunta, justificativa: e.justificativa }), proximo: t.rodada > 1 ? 'A05' : 'A03' };
      case 'personalizacao': return { artefato: textoNovo(`Mensagem para ${nomeEsc}`, e.texto, { detalhe: e.detalhe, fonte_do_detalhe: e.fonte_do_detalhe }), proximo: 'A05' };
      case 'tom': return { artefato: textoNovo(`Mensagem para ${nomeEsc}`, e.texto, { ajustes: e.ajustes }), proximo: 'A09' };
      case 'objecao': case 'roteiro': { const a = textoNovo(`Resposta para ${nomeEsc}`, e.resposta, e); if (t.tipo === 'objecao' && e.duvida_para_diretor) l.criaDecisao({ projeto_id: p.id, tipo: 'pergunta', titulo: e.duvida_para_diretor, motivo: `Eva precisa disso para responder ${nomeEsc}.`, lead_id: t.lead_id, artefato_id: a.id, versao: a.versao }); return { artefato: a, proximo: 'A05' }; }
      case 'conformidade': { const a = guarda(`Conferência de contato: ${nomeEsc}`); return e.liberado ? { artefato: a, proximo: 'A10' } : { artefato: a, estado: 'Bloqueado', motivo: e.motivo }; }
      case 'aprovacao': return this.levarAprovacao(t, p, lead!, guarda);
      case 'followup': { const q = new Date(Date.now() + e.dias * 86_400_000).toISOString(); l.b.insere('lembretes', { id: novoId('lem'), projeto_id: p.id, lead_id: t.lead_id, quando: q, texto: e.texto, estado: 'ativo', motivo: e.condicao_parada }); l.registraLead(t.lead_id!, `Lembrete criado para daqui a ${plural(e.dias, 'dia', 'dias')}.`, { proxima_acao: 'Esperar resposta' }); return { artefato: guarda(`Lembrete: ${nomeEsc}`) }; }
      case 'classificacao': return this.receberClassificacao(t, p, lead!, e, guarda);
      case 'pergunta': l.diz(p.id, t.agente_id, 'voce', e.resposta); return {};
      case 'diretor': return this.acaoDoDiretor(p, e);
      case 'estrutura': return { artefato: guarda(`Estrutura: ${nomeEsc}`), proximo: 'S04' };
      case 'textos': return { artefato: guarda(`Textos: ${nomeEsc}`), proximo: 'S05' };
      case 'humanizacao': { const ant = l.ultimo(p.id, `textos:${t.escopo}`); return { artefato: guarda(`Textos: ${nomeEsc}`, { perguntas: ant?.conteudo.perguntas ?? [], pendencias: ant?.conteudo.pendencias ?? [], ...e }), proximo: 'S06' }; }
      case 'visual': return { artefato: guarda(`Visual: ${nomeEsc}`), proximo: 'S06' };
      case 'acabamento': return { artefato: guarda(`Visual: ${nomeEsc}`), proximo: 'S07' };
      case 'codigo': { // correção pedida por Alex ou Val: a animação continua ligada e só a conferência deles roda de novo
        const de = t.entrada.ajuste_de as string | undefined, ant = de ? l.ultimo(p.id, `site:${t.escopo}`)?.conteudo : null, pega = (n: string) => [...e.arquivos, ...(ant?.arquivos ?? [])].find((a: Arq) => a.caminho === n)?.conteudo, css = de ? pega('movimento.css') : null;
        return { artefato: guarda(`Site: ${nomeEsc}`, css ? { ...e, arquivos: comMovimento(e.arquivos, css, pega('movimento.js')), interacoes: ant?.interacoes ?? [] } : e), proximo: de ?? 'S08' };
      }
      case 'animacao': {
        const ant = l.ultimo(p.id, `site:${t.escopo}`)!, arq = comMovimento(ant.conteudo.arquivos, e.css, e.js);
        return { artefato: guarda(`Site: ${nomeEsc}`, { arquivos: arq, pendencias: ant.conteudo.pendencias, interacoes: e.interacoes }), proximo: 'S09' };
      }
      case 'marca': {
        const a = guarda(`Revisão de marca: ${nomeEsc}`), ruim = e.itens.filter((x: any) => !x.ok && x.ajuste);
        if (!e.aceite && ruim.length && t.rodada < 2) { const s = l.ultimo(p.id, `site:${t.escopo}`); this.rodadaDeAjuste(p, 'codigo', t.escopo, ruim.map((x: any, i: number) => `${i + 1}) ${x.criterio}: ${x.ajuste}`).join(' '), s?.id ?? null, t.lead_id, null, 'S09'); return { artefato: a, proximo: 'S07' }; }
        return { artefato: a, proximo: 'S10' };
      }
      case 'qa': return this.receberTestes(t, p, e, guarda, nomeEsc);
    }
    return { artefato: guarda(t.titulo) };
  }

  // ================= fichas =================
  private receberCandidatos(p: Projeto, cs: FichaBruta[]) {
    const l = this.l, b = p.briefing, antes = l.leads(p.id), unidas: { ficha: string; com: string; motivo: string }[] = [], ambiguas: string[] = [];
    const recusas = new Set(l.b.todos(`SELECT dados FROM leads WHERE etapa = 'recusou'`).map((x) => JSON.parse(x.dados) as Lead).flatMap((x) => [nomeNormal(x.empresa), dominio(x.dominio)]).filter(Boolean));
    let n = antes.filter((x) => x.lote).length;
    for (const c of cs) {
      const vivos = l.leads(p.id).filter((x) => !x.duplicata_de), dom = dominio(c.dominio || ''), data = c.data && !Number.isNaN(Date.parse(c.data)) ? c.data : agora().slice(0, 10);
      const novo: Lead = {
        id: novoId('lead'), projeto_id: p.id, empresa: c.empresa.trim(), cidade: c.cidade?.trim() || b.cidade, uf: (c.uf || b.uf || '').toUpperCase(), bairro: c.bairro?.trim() ?? '', nicho: b.nicho, canal: c.canal?.trim() ?? '', dominio: dom,
        fontes: c.origem || c.url ? [{ titulo: c.origem || 'Página informada', url: c.url ?? '', data }] : [], origem: c.origem || (b.tem_lista ? 'Lista importada' : 'Pesquisa'), site: 'inconclusivo', site_url: '', atividade: 'incerta', confirmado: false, incertezas: [], sinal: null,
        hipotese: c.observacao ?? '', rota: null, nota: null, segmento: '', restricoes: [], historico: [{ quando: agora(), texto: b.tem_lista ? 'Importada da sua lista.' : 'Encontrada na pesquisa.' }], etapa: 'candidato', proxima_acao: 'Conferir identidade e site', duplicata_de: null, ambigua_com: null, lote: '',
      };
      const nn = nomeNormal(novo.empresa);
      if (b.filtros.excluir.some((x) => x && (chaveTexto(novo.empresa).includes(chaveTexto(x)) || (dom && dom === dominio(x)))) || recusas.has(nn) || (dom && recusas.has(dom))) { novo.restricoes.push(recusas.has(nn) || recusas.has(dom) ? 'recusou' : 'exclusao'); novo.etapa = 'arquivado'; novo.proxima_acao = 'Nenhuma: está fora por recusa ou exclusão'; l.criaLead(novo); continue; }
      const igual = vivos.map((x) => ({ x, r: compara(novo, x) })).find((k) => k.r.resultado === 'duplicada');
      if (igual) {
        novo.duplicata_de = igual.x.id; novo.etapa = 'duplicado'; novo.proxima_acao = 'Nenhuma: unida a outra ficha'; l.criaLead(novo);
        const o = l.lead(igual.x.id); o.fontes.push(...novo.fontes.filter((f) => !o.fontes.some((g) => g.url === f.url && g.titulo === f.titulo))); o.canal ||= novo.canal; o.dominio ||= novo.dominio; o.bairro ||= novo.bairro; o.historico.push({ quando: agora(), texto: `Unida a "${novo.empresa}": ${igual.r.motivo}.` }); l.salvaLead(o);
        unidas.push({ ficha: novo.empresa, com: o.empresa, motivo: igual.r.motivo }); continue;
      }
      const duvida = vivos.map((x) => ({ x, r: compara(novo, x) })).find((k) => k.r.resultado === 'ambigua');
      if (duvida) novo.ambigua_com = duvida.x.id;
      novo.lote = `lote-${Math.floor(n++ / TAM_LOTE) + 1}`; l.criaLead(novo);
      if (duvida) { ambiguas.push(novo.empresa); l.criaDecisao({ projeto_id: p.id, tipo: 'duplicata', titulo: `${novo.empresa} e ${duvida.x.empresa} são a mesma empresa?`, motivo: `Encontrei ${duvida.r.motivo}.`, lead_id: novo.id, dados: { a: novo.id, b: duvida.x.id } }); }
    }
    return { recebidas: cs.length, unidas, ambiguas, empresas: l.leads(p.id).filter((x) => !x.duplicata_de).length };
  }
  private receberVerificacao(p: Projeto, fichas: any[]) {
    const l = this.l, b = p.briefing;
    for (const f of fichas) {
      const x = l.lead(f.lead_id); if (x.etapa === 'duplicado') continue;
      Object.assign(x, { confirmado: f.confirmado, atividade: f.atividade, site: f.site, site_url: f.site_url, dominio: x.dominio || dominio(f.site_url), incertezas: f.incertezas });
      for (const v of f.evidencias) if (!x.fontes.some((g) => g.url === v.fonte && g.titulo === v.fato)) x.fontes.push({ titulo: v.fato, url: v.fonte, data: v.data });
      if (f.atividade === 'inativa') { x.etapa = 'arquivado'; x.proxima_acao = 'Nenhuma: sem atividade'; } else if (b.filtros.site_nao_localizado && f.site === 'encontrado') { x.etapa = 'fora_do_filtro'; x.proxima_acao = 'Nenhuma: já tem site'; } else { x.etapa = f.confirmado ? 'verificado' : 'incompleto'; x.proxima_acao = 'Procurar sinal e canal'; }
      x.historico.push({ quando: agora(), texto: `Conferida: ${f.confirmado ? 'identidade confirmada' : 'identidade incerta'}, ${({ encontrado: 'site encontrado', nao_localizado: 'site não localizado', ausencia_confirmada: 'sem site, confirmado', inconclusivo: 'site inconclusivo' } as any)[f.site]}.` }); l.salvaLead(x);
    }
  }

  // ================= aprovação =================
  /** Dados exatos que a aprovação cobre, lidos do banco na hora. */
  alvo(pid: string, serie: string, lead: Lead | null) {
    const b = this.l.projeto(pid).briefing, a = this.l.ultimo(pid, serie); if (!a) throw new Recusa('Não há versão para aprovar.');
    if (serie.startsWith('site:')) { const c = this.temConector('publicacao', 'site'); const destino = c?.nome ?? ''; return { a, canal: 'site', destino, remetente: b.remetente.marca, texto: JSON.stringify(a.conteudo.arquivos) }; }
    return { a, canal: String(a.conteudo.canal ?? b.canal), destino: lead?.rota?.canal || lead?.canal || '', remetente: rotuloRemetente(b.remetente), texto: String(a.conteudo.texto) };
  }
  private levarAprovacao(t: Tarefa, p: Projeto, lead: Lead, guarda: any) {
    const serie = `msg:${t.escopo}`, x = this.alvo(p.id, serie, lead), con = this.temConector('mensagem', x.canal), resp = t.escopo.startsWith('resp-');
    this.l.b.roda(`UPDATE decisoes SET estado = 'invalidada', decidido_em = ? WHERE projeto_id = ? AND serie = ? AND estado = 'pendente'`, agora(), p.id, serie);
    const motivo = resp ? 'Resposta ao contato que a empresa fez.' : lead.sinal?.confirmado ? `Sinal confirmado: ${lead.sinal.texto}` : `Nota ${lead.nota?.total ?? 0} de 10.`;
    const d = this.l.criaDecisao({ projeto_id: p.id, tarefa_id: t.id, tipo: 'mensagem', serie, artefato_id: x.a.id, versao: x.a.versao, lead_id: lead.id, canal: x.canal, destino: x.destino, remetente: x.remetente, hash: impressao({ artefato_id: x.a.id, versao: x.a.versao, texto: x.texto, canal: x.canal, destino: x.destino, remetente: x.remetente }), titulo: `${resp ? 'Resposta' : 'Mensagem'} para ${lead.empresa}`, motivo, dados: { conector: con, resposta: resp } });
    return { artefato: guarda(`Para sua aprovação: ${lead.empresa}`, { decisao_id: d.id, texto: x.texto, canal: x.canal, destino: x.destino, remetente: x.remetente, versao: x.a.versao, motivo }), estado: 'Aguardando aprovação' as const, motivo: 'Espera a sua decisão.' };
  }
  /** Nova versão, novo canal ou novo destino derruba qualquer aprovação anterior. */
  invalidar(pid: string, serie: string, versao: number | null) {
    const alvo = this.l.decisoes(pid).filter((d) => d.serie === serie && ['pendente', 'aprovada'].includes(d.estado) && (versao === null || d.versao !== versao));
    for (const d of alvo) {
      if (this.l.b.um(`SELECT 1 FROM entregas WHERE decisao_id = ? AND estado IN ('confirmada', 'informada', 'incerta')`, d.id)) continue;
      if (!this.l.decide(d.id, ['pendente', 'aprovada'], 'invalidada')) continue;
      this.l.evento({ tipo: 'decisao', projeto_id: pid, agente_id: 'A10', artefato_id: d.artefato_id, versao: d.versao, resumo: `A aprovação da versão ${d.versao} caiu porque o conteúdo mudou.`, dados: { decisao_id: d.id, estado: 'invalidada' } });
      const t = (this.l.decisao(d.id) as any).tarefa_id; if (t && this.l.tarefa(t).estado === 'Aguardando aprovação') this.l.vai(t, 'Cancelado', { resumo: 'Trocada por uma versão nova.' });
    }
  }
  aprovar(id: string, c: { versao: number; hash: string; canal: string; destino: string }) {
    const l = this.l, d = l.decisao(id);
    if (d.estado === 'aprovada') return { decisao: d, repetida: true };
    if (d.estado !== 'pendente') throw new Recusa(d.estado === 'invalidada' ? 'O conteúdo mudou depois desta decisão. Confira a versão nova.' : `Esta decisão já foi ${d.estado}.`);
    if (d.tipo !== 'mensagem' && d.tipo !== 'publicacao') throw new Recusa('Esta decisão não usa aprovação.');
    const lead = d.lead_id ? l.lead(d.lead_id) : null, x = this.alvo(d.projeto_id, d.serie!, lead);
    const atual = impressao({ artefato_id: x.a.id, versao: x.a.versao, texto: x.texto, canal: x.canal, destino: x.destino, remetente: x.remetente });
    if (atual !== d.hash || c.hash !== d.hash || c.versao !== d.versao || c.canal !== d.canal || c.destino !== d.destino) { l.decide(id, ['pendente'], 'invalidada'); l.evento({ tipo: 'decisao', projeto_id: d.projeto_id, agente_id: 'A10', resumo: 'Aprovação recusada: texto, versão, canal ou destino mudou.', dados: { decisao_id: id, estado: 'invalidada' } }); this.refazerAprovacao(d.projeto_id, d.serie!, d.lead_id); throw new Recusa('Algo mudou desde que você abriu. Confira de novo antes de aprovar.'); }
    if (lead?.restricoes.length) throw new Recusa('Esta empresa recusou contato ou está na lista de exclusão.');
    if (!l.decide(id, ['pendente'], 'aprovada')) return { decisao: l.decisao(id), repetida: true };
    l.evento({ tipo: 'decisao', projeto_id: d.projeto_id, agente_id: 'A10', artefato_id: d.artefato_id, versao: d.versao, resumo: `Você aprovou a versão ${d.versao} para ${d.destino || lead?.empresa}.`, dados: { decisao_id: id, estado: 'aprovada' } });
    if (d.tarefa_id && l.tarefa(d.tarefa_id).estado === 'Aguardando aprovação') { l.vai(d.tarefa_id, 'Concluído', { resumo: `${nomeDe(l.tarefa(d.tarefa_id).agente_id)}: aprovado por você.` }); }
    this.aoAprovar(id); this.retomada(d.projeto_id);
    return { decisao: l.decisao(id), repetida: false };
  }
  refazerAprovacao(pid: string, serie: string, lead: string | null) {
    const esc = serie.replace(/^msg:/, ''), r = Math.max(1, ...this.l.tarefas(pid).filter((t) => t.escopo === esc).map((t) => t.rodada)) + 1;
    this.cria(this.l.projeto(pid), 'conformidade', esc, { r, lead, de: 'D00' }); this.aoMudar(pid);
  }
  descartar(id: string) {
    const d = this.l.decisao(id); if (!this.l.decide(id, ['pendente', 'aprovada'], 'descartada')) throw new Recusa('Esta decisão já foi resolvida.');
    if (d.tarefa_id && this.l.tarefa(d.tarefa_id).estado === 'Aguardando aprovação') this.l.vai(d.tarefa_id, 'Cancelado', { resumo: 'Você descartou a mensagem.' });
    if (d.lead_id && d.tipo === 'mensagem') this.l.registraLead(d.lead_id, 'Mensagem descartada por você.', { proxima_acao: 'Decidir se tenta outra abordagem' });
    this.retomada(d.projeto_id);
  }
  /** Você editou o texto: vira versão nova e passa de novo pela conferência. */
  editar(id: string, texto: string) {
    const d = this.l.decisao(id), l = this.l; if (d.tipo !== 'mensagem' || !['pendente', 'aprovada'].includes(d.estado)) throw new Recusa('Esta mensagem não pode mais ser editada.');
    const ant = l.artefato(d.artefato_id!); if (ant.conteudo.texto === texto.trim()) throw new Recusa('O texto está igual ao atual.', 400);
    const a = l.criaArtefato({ projeto_id: d.projeto_id, agente_id: 'voce', lead_id: d.lead_id, serie: d.serie!, tipo: 'mensagem', titulo: ant.titulo, resumo: 'Editada por você.', conteudo: { texto: texto.trim(), canal: ant.conteudo.canal, mudou: true } });
    this.invalidar(d.projeto_id, d.serie!, a.versao); this.refazerAprovacao(d.projeto_id, d.serie!, d.lead_id); return a;
  }
  resolverDuplicata(id: string, mesma: boolean) {
    const d = this.l.decisao(id), l = this.l; if (d.tipo !== 'duplicata' || !l.decide(id, ['pendente'], mesma ? 'aprovada' : 'descartada')) throw new Recusa('Esta dúvida já foi resolvida.');
    const a = l.lead(d.dados.a), b = l.lead(d.dados.b);
    if (mesma) { l.registraLead(b.id, `Unida a "${a.empresa}" por você.`, { fontes: [...b.fontes, ...a.fontes] }); l.registraLead(a.id, `Você confirmou que é a mesma empresa que "${b.empresa}".`, { duplicata_de: b.id, ambigua_com: null, etapa: 'duplicado', proxima_acao: 'Nenhuma: unida a outra ficha' }); } else l.registraLead(a.id, `Você confirmou que não é "${b.empresa}".`, { ambigua_com: null });
    l.evento({ tipo: 'decisao', projeto_id: d.projeto_id, agente_id: 'L09', resumo: mesma ? 'Fichas unidas por você.' : 'Fichas mantidas separadas por você.', dados: { decisao_id: id } }); this.avancar(d.projeto_id); this.retomada(d.projeto_id);
  }
  responderPergunta(id: string, texto: string) {
    const d = this.l.decisao(id); if (d.tipo !== 'pergunta' || !this.l.decide(id, ['pendente'], 'aprovada')) throw new Recusa('Esta pergunta já foi respondida.');
    this.ajustar(d.artefato_id!, `Informação confirmada por mim: ${texto}`);
  }

  // ================= ajustes =================
  /** Seu comentário vira uma versão nova. Só as etapas afetadas são refeitas. */
  ajustar(artefatoId: string, comentario: string, salvar?: 'projeto' | 'nicho' | null): { tarefa: Tarefa; comentario_id: string } {
    const l = this.l, a = l.artefato(artefatoId), p = l.projeto(a.projeto_id), txt = comentario.trim();
    if (txt.length < 3) throw new Recusa('Escreva o que você quer mudar.', 400);
    const orig = a.tarefa_id ? l.tarefa(a.tarefa_id) : null; let tipo = orig?.tipo ?? a.tipo; const esc = orig?.escopo ?? a.serie.split(':').slice(1).join(':');
    if (['personalizacao', 'tom', 'aprovacao', 'conformidade'].includes(tipo) || (tipo === 'mensagem' && !orig)) tipo = esc.startsWith('resp-') ? (l.tarefas(p.id).find((t) => t.escopo === esc && ['roteiro', 'objecao'].includes(t.tipo))?.tipo ?? 'roteiro') : 'mensagem';
    if (['marca', 'qa', 'animacao'].includes(tipo)) tipo = tipo === 'animacao' ? 'animacao' : 'codigo';
    if (salvar) l.prefere(salvar, salvar === 'projeto' ? p.id : chaveNicho(p.briefing), txt);
    const c = l.comenta(p.id, artefatoId, txt);
    const t = this.rodadaDeAjuste(p, tipo, esc, txt, artefatoId, a.lead_id, c.id);
    l.b.roda('UPDATE comentarios SET tarefa_id = ? WHERE id = ?', t.id, c.id); this.retomada(p.id); this.aoMudar(p.id);
    return { tarefa: t, comentario_id: c.id };
  }
  private rodadaDeAjuste(p: Projeto, tipo: string, esc: string, texto: string, artefatoId: string | null, lead: string | null, comentario_id: string | null, quem: 'S09' | 'S10' | null = null): Tarefa {
    const l = this.l, ts = l.tarefas(p.id).filter((t) => t.escopo === esc), r = Math.max(1, ...ts.filter((t) => t.tipo === tipo || AFETADAS[tipo]?.includes(t.tipo)).map((t) => t.rodada)) + 1;
    for (const t of ts) if (AFETADAS[tipo]?.includes(t.tipo) || t.tipo === tipo) {
      if (['Na fila', 'Pausado', 'Bloqueado', 'Falhou', 'Aguardando aprovação', 'Em revisão'].includes(t.estado)) l.vai(t.id, t.estado === 'Em revisão' ? 'Concluído' : 'Cancelado', { resumo: 'Trocada pelo seu ajuste.' });
    }
    const serie = serieDe(tipo, esc); this.invalidar(p.id, serie, null);
    const nome = nomeDe(ETAPA[tipo].agente);
    const t = this.cria(p, tipo, esc, { r, lead, de: quem ?? 'D00', resumo: `${quem ? `${nomeDe(quem)} pediu ajuste` : 'Pedido de ajuste'} para ${nome}: "${texto.slice(0, 120)}"`, entrada: { ...(quem ? { ajuste_de: quem } : {}), ajuste: texto, artefato_anterior: l.ultimo(p.id, serie)?.id ?? artefatoId, comentario_id } });
    if (!t) throw new Recusa('Este ajuste já está na fila.');
    return t;
  }

  // ================= respostas dos clientes =================
  responder(leadId: string, texto: string, origem: 'colada' | 'conector' | 'demonstracao') {
    const l = this.l, lead = l.lead(leadId), pid = lead.projeto_id; if (texto.trim().length < 2) throw new Recusa('Cole a resposta que você recebeu.', 400);
    const r = { id: novoId('resp'), projeto_id: pid, lead_id: leadId, texto: texto.trim(), origem, recebida_em: agora() }; l.b.insere('respostas', r);
    l.b.roda(`UPDATE lembretes SET estado = 'suspenso', motivo = 'A empresa respondeu.' WHERE lead_id = ? AND estado = 'ativo'`, leadId);
    for (const t of l.tarefas(pid)) if (t.tipo === 'followup' && t.lead_id === leadId && ['Na fila', 'Pausado', 'Bloqueado'].includes(t.estado)) l.vai(t.id, 'Cancelado', { resumo: 'A empresa respondeu. O lembrete foi suspenso.' });
    l.registraLead(leadId, 'A empresa respondeu.', { etapa: 'respondeu', proxima_acao: 'Responder' });
    l.evento({ tipo: 'resposta', projeto_id: pid, agente_id: 'A07', resumo: `${lead.empresa} respondeu: "${r.texto.slice(0, 120)}"`, dados: { resposta_id: r.id, lead_id: leadId } });
    this.cria(l.projeto(pid), 'classificacao', r.id, { lead: leadId, de: 'D00', entrada: { resposta: r.texto } }); this.retomada(pid); this.aoMudar(pid); return r;
  }
  private receberClassificacao(t: Tarefa, p: Projeto, lead: Lead, e: any, guarda: any) {
    const l = this.l, a = guarda(`Resposta de ${lead.empresa}`), desf = ({ interesse: 'interesse', demonstracao: 'demonstracao', recusa: 'recusa', objecao: 'objecao', duvida: 'duvida', incerto: null } as any)[e.intencao];
    if (desf) l.b.roda('UPDATE resultados SET desfecho = ?, desfecho_em = ? WHERE projeto_id = ? AND lead_id = ?', desf, agora(), p.id, lead.id);
    if (e.intencao === 'recusa') { l.b.roda(`UPDATE lembretes SET estado = 'cancelado', motivo = 'A empresa recusou.' WHERE lead_id = ?`, lead.id); l.registraLead(lead.id, 'A empresa recusou. Contato encerrado.', { etapa: 'recusou', restricoes: [...new Set([...lead.restricoes, 'recusou'])], proxima_acao: 'Nenhuma: respeitar a recusa' }); for (const d of l.decisoes(p.id)) if (d.lead_id === lead.id && d.estado === 'pendente') this.descartar(d.id); return { artefato: a }; }
    l.registraLead(lead.id, e.atualizacao_crm, { etapa: e.intencao === 'demonstracao' ? 'demonstracao' : 'respondeu', proxima_acao: e.intencao === 'demonstracao' ? 'Mostrar uma demonstração' : 'Responder' });
    if (e.proximo === 'A06' || e.proximo === 'A08') { this.cria(p, e.proximo === 'A06' ? 'objecao' : 'roteiro', t.escopo, { lead: lead.id, de: 'A07', entrada: { resposta: t.entrada.resposta, classificacao: e } }); return { artefato: a, proximo: e.proximo as string }; }
    if (e.proximo === 'D00') l.diz(p.id, 'D00', 'voce', `Não ficou claro o que ${lead.empresa} quer: "${e.trecho}". Como você quer responder?`, [{ rotulo: 'Ver a resposta', tipo: 'artefato', alvo: a.id }]);
    return { artefato: a, proximo: 'D00' };
  }

  // ================= site =================
  pedirSite(pid: string, leadId: string) {
    const lead = this.l.lead(leadId), esc = `site-${leadId}`; if (lead.projeto_id !== pid) throw new Recusa('Esta ficha é de outro projeto.');
    if (this.l.porChave(pid, chave('inventario', esc))) throw new Recusa('A demonstração desta empresa já foi pedida.');
    const t = this.cria(this.l.projeto(pid), 'inventario', esc, { lead: leadId, de: 'D00', resumo: `Você pediu um site de demonstração para ${lead.empresa}. Yara confere se o plano cobre.` });
    this.l.registraLead(leadId, 'Demonstração de site pedida por você.', { etapa: 'demonstracao', proxima_acao: 'Construir a demonstração' }); this.retomada(pid); this.aoMudar(pid); return t!;
  }
  private receberTestes(t: Tarefa, p: Projeto, e: any, guarda: any, nome: string) {
    const ruins = e.verificacoes.filter((v: any) => !v.ok), site = this.l.ultimo(p.id, `site:${t.escopo}`)!;
    const a = guarda(`Testes do site: ${nome}`, { ...e, site_id: site.id, versao_site: site.versao });
    if (ruins.length && t.rodada < 3 && e.navegador) { this.rodadaDeAjuste(p, 'codigo', t.escopo, `Corrija o que falhou nos testes: ${ruins.map((v: any) => `${v.nome}: ${v.detalhe}`).join(' ')}`, site.id, t.lead_id, null, 'S10'); return { artefato: a, proximo: 'S07' }; }
    if (!e.navegador) return { artefato: a, estado: 'Em revisão' as const, motivo: 'Falta testar no navegador. A prévia faz isso sozinha quando o escritório está aberto.' };
    return { artefato: a, proximo: 'D00' };
  }
  /** Resultado do teste feito no navegador do usuário, nas duas larguras. */
  sonda(siteId: string, medidas: { largura: number; ok: boolean; estouro: number; erros: string[]; pequenos: number }[]) {
    const l = this.l, site = l.artefato(siteId), esc = site.serie.replace(/^site:/, ''), t = l.tarefas(site.projeto_id).filter((x) => x.tipo === 'qa' && x.escopo === esc && x.estado === 'Em revisão').at(-1);
    const qa = l.ultimo(site.projeto_id, `qa:${esc}`); if (!t || !qa || qa.conteudo.site_id !== siteId) return null;
    const nav = medidas.map((m) => ({ nome: `Navegador em ${m.largura} px`, ok: m.ok, detalhe: m.ok ? 'Abriu sem erro e sem rolagem lateral.' : [m.estouro > 0 ? `passa ${m.estouro} px da tela` : '', m.erros.length ? `erro: ${m.erros[0]}` : ''].filter(Boolean).join(', '), responsavel: 'S07' }));
    const todas = [...qa.conteudo.verificacoes, ...nav], ruins = todas.filter((v: any) => !v.ok), p = l.projeto(site.projeto_id);
    const a = l.criaArtefato({ projeto_id: p.id, tarefa_id: t.id, agente_id: 'S10', lead_id: site.lead_id, serie: `qa:${esc}`, tipo: 'qa', titulo: qa.titulo, resumo: ruins.length ? `${plural(ruins.length, 'teste falhou', 'testes falharam')}.` : `${todas.length} testes passaram, em celular e desktop.`, conteudo: { ...qa.conteudo, verificacoes: todas, navegador: medidas } });
    if (ruins.length && t.rodada < 3) { l.vai(t.id, 'Concluído', { artefato_id: a.id, resumo: a.resumo, proximo: 'S07', dados: { pasta: true } }); this.rodadaDeAjuste(p, 'codigo', esc, `Corrija o que falhou nos testes: ${ruins.map((v: any) => `${v.nome}: ${v.detalhe}`).join(' ')}`, site.id, site.lead_id, null, 'S10'); this.aoMudar(p.id); return a; }
    const feito = l.vai(t.id, 'Concluído', { artefato_id: a.id, resumo: a.resumo, relato: { fiz: a.resumo, falta: ruins.length ? 'Há itens para corrigir.' : '', depende_de: 'Sua revisão' }, proximo: 'D00' }); this.liberarRevisados(feito);
    const con = this.temConector('publicacao', 'site');
    if (con && !ruins.length) { const x = this.alvo(p.id, `site:${esc}`, null); l.criaDecisao({ projeto_id: p.id, tarefa_id: null, tipo: 'publicacao', serie: `site:${esc}`, artefato_id: site.id, versao: site.versao, lead_id: null, canal: 'site', destino: x.destino, remetente: x.remetente, hash: impressao({ artefato_id: site.id, versao: site.versao, texto: x.texto, canal: 'site', destino: x.destino, remetente: x.remetente }), titulo: `Publicar ${site.titulo.toLowerCase()}`, motivo: a.resumo, dados: { conector: con, qa: a.id } }); }
    l.diz(p.id, 'D00', 'voce', ruins.length ? `O site está de pé, mas ${plural(ruins.length, 'teste falhou', 'testes falharam')}. Quer ver?` : `O site está pronto para você revisar.${con ? '' : ' Sem conector de publicação, ele sai como arquivo.'}`, [{ rotulo: 'Ver no celular', tipo: 'previa', alvo: site.id, dados: { largura: 'celular' } }, { rotulo: 'Ver no computador', tipo: 'previa', alvo: site.id, dados: { largura: 'desktop' } }]);
    this.retomada(p.id); return a;
  }

  // ================= controles =================
  importarLista(pid: string, lista: FichaBruta[]) {
    const l = this.l, p = l.projeto(pid), boas = lista.filter((x) => x.empresa?.trim()).slice(0, 200); if (!boas.length) throw new Recusa('Não encontrei nenhuma empresa na lista.', 400);
    const t = l.porChave(pid, 'candidatos:geral'); if (t && !['Bloqueado', 'Na fila', 'Pausado'].includes(t.estado)) throw new Recusa('Este projeto já recebeu uma lista.');
    l.mudaProjeto(pid, { briefing: { ...p.briefing, tem_lista: true, lista: boas } });
    if (t) { l.b.roda('UPDATE tarefas SET entrada = ? WHERE id = ?', { ...t.entrada, lista: boas }, t.id); if (t.estado !== 'Na fila') l.vai(t.id, 'Na fila', { resumo: `${plural(boas.length, 'ficha recebida', 'fichas recebidas')}. Caio vai importar.` }); } else this.avancar(pid);
    this.retomada(pid); this.aoMudar(pid); return boas.length;
  }
  promover(leadId: string) { const x = this.l.lead(leadId); if (!['revisar', 'incompleto', 'arquivado'].includes(x.etapa) || x.restricoes.length) throw new Recusa('Esta ficha não pode avançar.'); this.l.registraLead(leadId, 'Você decidiu avançar com esta ficha.', { etapa: 'priorizar', proxima_acao: 'Preparar mensagem' }); this.avancar(x.projeto_id); this.retomada(x.projeto_id); }
  cancelar(tid: string) {
    const t = this.l.vai(tid, 'Cancelado', { resumo: 'Você cancelou esta tarefa.' });
    // Ajuste cancelado: a última versão boa volta para a sua aprovação.
    if (t.rodada > 1 && ['mensagem', 'objecao', 'roteiro'].includes(t.tipo) && this.l.ultimo(t.projeto_id, `msg:${t.escopo}`)) this.refazerAprovacao(t.projeto_id, `msg:${t.escopo}`, t.lead_id);
    this.retomada(t.projeto_id); return t;
  }
  retomarTarefa(tid: string) { const t = this.l.tarefa(tid); if (t.tipo === 'candidatos' && this.l.projeto(t.projeto_id).briefing.tem_lista && !(t.entrada as any).lista?.length) throw new Recusa('Falta a lista de empresas. Importe um CSV ou cole as empresas.'); const r = this.l.vai(tid, 'Na fila', { resumo: `${nomeDe(t.agente_id)} voltou para a fila.` }); this.retomada(t.projeto_id); this.aoMudar(t.projeto_id); return r; }

  perguntar(pid: string, agente: string, texto: string): Tarefa {
    const l = this.l, q = texto.trim(); if (q.length < 2) throw new Recusa('Escreva a sua pergunta.', 400);
    l.diz(pid, 'voce', agente, q);
    const ult = l.tarefas(pid).filter((t) => t.agente_id === agente && t.artefato_id).at(-1), id = novoId('perg');
    const t = l.criaTarefa({ projeto_id: pid, chave: `pergunta:${id}`, tipo: agente === 'D00' ? 'diretor' : 'pergunta', escopo: id, agente_id: agente, titulo: agente === 'D00' ? 'Responder você' : 'Responder a sua pergunta', entrada: { pergunta: q, artefato_id: ult?.artefato_id ?? null }, criterio: 'Resposta direta, com base no que está registrado.', resumo: `Você perguntou para ${nomeDe(agente)}: "${q.slice(0, 100)}"` })!;
    this.aoMudar(pid); return t;
  }
  private acaoDoDiretor(p: Projeto, e: any) {
    const l = this.l, ag = POR_ID[e.agente] ? e.agente : null, ac: any[] = [];
    if (e.acao === 'ajuste' && ag && e.instrucao) { const art = l.tarefas(p.id).filter((t) => t.agente_id === ag && t.artefato_id).at(-1); if (art) ac.push({ rotulo: `Pedir para ${nomeDe(ag)}`, tipo: 'ajuste', alvo: art.artefato_id, dados: { texto: e.instrucao } }); }
    if (e.acao === 'focar' && ag) ac.push({ rotulo: `Ir até ${nomeDe(ag)}`, tipo: 'focar', alvo: ag });
    if (e.acao === 'abrir_decisoes') ac.push({ rotulo: 'Abrir decisões', tipo: 'decisoes' });
    if (e.acao === 'pausar_fila' || e.acao === 'retomar_fila') ac.push({ rotulo: e.acao === 'pausar_fila' ? 'Pausar a fila' : 'Retomar a fila', tipo: 'fila', dados: { ativa: e.acao === 'retomar_fila' } });
    if (e.acao === 'abrir_previa') { const s = l.b.um(`SELECT id FROM artefatos WHERE projeto_id = ? AND serie LIKE 'site:%' ORDER BY criado_em DESC LIMIT 1`, p.id); if (s) ac.push({ rotulo: 'Abrir a prévia', tipo: 'previa', alvo: s.id, dados: { largura: 'celular' } }); }
    l.diz(p.id, 'D00', 'voce', e.resposta, ac); return {};
  }

  // ================= voz do Diretor e retomada =================
  private falar(t: Tarefa, p: Projeto, env: Envelope) {
    const l = this.l;
    if (t.tipo === 'plano' && t.escopo === 'geral') { const esp = l.porChave(p.id, 'candidatos:geral'); if (esp?.estado === 'Bloqueado') l.diz(p.id, 'D00', 'voce', 'Plano pronto. Para seguir, preciso da sua lista de empresas.', [{ rotulo: 'Importar lista', tipo: 'importar' }, { rotulo: 'Ver o plano', tipo: 'serie', alvo: 'plano:geral' }]); else l.diz(p.id, 'D00', 'voce', 'Plano pronto. A equipe já começou.', [{ rotulo: 'Ver o plano', tipo: 'serie', alvo: 'plano:geral' }]); }
    if (t.tipo === 'aprovacao') { const d = l.decisoes(p.id).filter((x) => x.estado === 'pendente').at(-1); if (d) l.diz(p.id, 'D00', 'voce', `${d.titulo}: tudo pronto. Só falta o seu ok.`, [{ rotulo: 'Revisar', tipo: 'decisao', alvo: d.id }]); }
    if (t.tipo === 'resumo') l.diz(p.id, 'D00', 'voce', env.relato.fiz + (env.relato.falta ? ` ${env.relato.falta}` : ''), [{ rotulo: 'Ver relatório', tipo: 'serie', alvo: 'resumo:geral' }, { rotulo: 'Ver as fichas', tipo: 'fichas' }]);
    if (t.tipo === 'classificacao') { const x = l.lead(t.lead_id!); if (x.etapa === 'demonstracao') l.diz(p.id, 'D00', 'voce', `${x.empresa} quer ver como ficaria. Autoriza a equipe de site a montar uma demonstração?`, [{ rotulo: 'Pedir demonstração de site', tipo: 'site', alvo: x.id }]); }
  }
  /** Resumo curto e próximo passo. É o que a próxima sessão lê primeiro. */
  retomada(pid: string) {
    const l = this.l, p = l.projeto(pid), ts = l.tarefas(pid), dec = l.decisoes(pid).filter((d) => d.estado === 'pendente'), leads = l.leads(pid).filter((x) => !x.duplicata_de), c = (...e: string[]) => ts.filter((t) => e.includes(t.estado));
    const val = leads.filter((x) => x.confirmado).length, inc = leads.filter((x) => ['incompleto', 'candidato'].includes(x.etapa)).length, site = l.b.um(`SELECT versao FROM artefatos WHERE projeto_id = ? AND serie LIKE 'site:%' ORDER BY criado_em DESC LIMIT 1`, pid);
    const partes = [leads.length ? `${plural(val, 'empresa validada', 'empresas validadas')}${inc ? `, ${inc} com dados insuficientes` : ''}` : '', dec.length ? `${plural(dec.length, 'decisão espera', 'decisões esperam')} por você` : '', site ? 'site de demonstração pronto para ver' : ''].filter(Boolean);
    const resumo = partes.length ? `${partes.join('. ').replace(/^./, (x) => x.toUpperCase())}.` : c('Concluído').length ? `${plural(c('Concluído').length, 'etapa concluída', 'etapas concluídas')}.` : 'Projeto criado. O trabalho ainda não começou.';
    const bl = c('Bloqueado', 'Falhou')[0], q = c('Na fila', 'Pausado').length, dem = leads.find((x) => x.etapa === 'demonstracao' && !l.porChave(pid, `inventario:site-${x.id}`));
    const prox = dec.length ? `Revisar: ${dec[0].titulo}` : dem ? `Decidir sobre a demonstração para ${dem.empresa}` : bl ? `Resolver com ${nomeDe(bl.agente_id)}: ${bl.motivo ?? bl.titulo}` : c('Executando').length ? `Acompanhar ${nomeDe(c('Executando')[0].agente_id)}: ${c('Executando')[0].titulo.toLowerCase()}` : q ? (!p.fila_ativa ? `Retomar a fila: ${plural(q, 'tarefa parada', 'tarefas paradas')}` : this.temClaude() ? `Esperar ${plural(q, 'tarefa', 'tarefas')} na fila` : `Ligar o Claude Code ou usar a fila manual: ${plural(q, 'tarefa espera', 'tarefas esperam')}`) : leads.some((x) => x.etapa === 'contatado') ? 'Registrar as respostas que chegarem' : 'Tudo em dia. Peça um ajuste ou comece outro projeto.';
    if (resumo !== p.resumo || prox !== p.proximo_passo) l.mudaProjeto(pid, { resumo, proximo_passo: prox });
  }
  /** Frase do Diretor com números que vêm do banco. */
  panorama(pid: string) {
    const l = this.l, leads = l.leads(pid).filter((x) => !x.duplicata_de), val = leads.filter((x) => x.confirmado).length, conf = leads.filter((x) => ['incompleto', 'candidato', 'revisar'].includes(x.etapa)).length, dec = l.decisoes(pid).filter((d) => d.estado === 'pendente' && d.tipo === 'mensagem').length;
    const f: string[] = [];
    if (leads.length) f.push(`Validei ${plural(val, 'empresa', 'empresas')}.`);
    if (conf) f.push(`${porExtenso(conf)} ainda ${conf === 1 ? 'precisa' : 'precisam'} de conferência.`);
    if (dec) f.push(`Quer ver ${dec === 1 ? 'o rascunho pronto' : `os ${dec} rascunhos prontos`}?`);
    if (!f.length) { const p = l.projeto(pid); f.push(p.resumo, `Próximo passo: ${p.proximo_passo.charAt(0).toLowerCase()}${p.proximo_passo.slice(1)}`); }
    return f.join(' ');
  }
  nichoId = (b: Briefing) => chaveNicho(b);
  ehCodigo = (t: Tarefa, b: Briefing) => t.tipo !== 'pergunta' && !!ETAPA[t.tipo] && porCodigo(ETAPA[t.tipo] as Etapa, b.tem_lista);
}
