/** Demonstração: mesma fila, mesmos estados e mesmas conferências. Só muda quem escreve as entregas. */
import { ajustarTexto, briefingDemo, DEMO_ID, fichasDemo, PENDENCIAS, RESPOSTA_CLIENTE, SITE, TEXTOS, url } from '../demo/dados.ts';
import html from '../demo/site/index.html?raw';
import css from '../demo/site/estilo.css?raw';
import js from '../demo/site/script.js?raw';
import movCss from '../demo/site/movimento.css?raw';
import movJs from '../demo/site/movimento.js?raw';
import { sugerir } from '../compartilhado/abordagem.ts';
import type { DemoEstado, Tarefa } from '../compartilhado/tipos.ts';
import { Recusa, type Loja } from './loja.ts';
import type { Envelope, Motor } from './motor.ts';
import { Interrompida, type Executor, type Resultado } from './executores/claude.ts';

const hoje = () => new Date().toISOString().slice(0, 10);
/** Duração de cada etapa em ms, fixa. Serve para dar tempo de acompanhar, não simula progresso. */
const TEMPO: Record<string, number> = { inventario: 1900, plano: 1900, candidatos: 1700, verificacao: 3000, dores: 2400, rota: 2100, nota: 1700, segmentos: 1200, crm: 1200, resumo: 1300, estrategia: 1900, mensagem: 2800, personalizacao: 2200, tom: 1900, conformidade: 1600, aprovacao: 1100, classificacao: 1700, roteiro: 2100, objecao: 2000, followup: 1500, estrutura: 1900, textos: 2600, humanizacao: 2300, visual: 2300, acabamento: 1500, codigo: 3400, animacao: 2200, marca: 1700, qa: 1700, pergunta: 900, diretor: 700 };
const PASSOS: Record<string, string[]> = { verificacao: ['Abriu a página fictícia de Forno da Várzea', 'Comparou nome, canal e bairro'], dores: ['Olhou os destaques do perfil fictício'], rota: ['Procurou o canal divulgado pela empresa'], mensagem: ['Leu o tom e a estratégia'], codigo: ['Montou a página', 'Ligou os sabores ao pedido'] };

export class ExecutorDemo implements Executor {
  private esperas = new Map<string, { parar: (e: Error) => void; ja: () => void }>();
  private pulando = false;
  constructor(readonly ritmo: () => number) {}
  private dorme(id: string, ms: number): Promise<void> {
    const t = this.pulando ? 0 : ms * this.ritmo(); if (t <= 0) return Promise.resolve();
    return new Promise((ok, no) => { const h = setTimeout(() => { this.esperas.delete(id); ok(); }, t); this.esperas.set(id, { parar: (e) => { clearTimeout(h); this.esperas.delete(id); no(e); }, ja: () => { clearTimeout(h); this.esperas.delete(id); ok(); } }); });
  }
  espera(t: Tarefa) { return this.dorme(t.id, TEMPO[t.tipo] ?? 1500); }
  interromper(id: string) { this.esperas.get(id)?.parar(new Interrompida()); }
  /** Pula a animação até a próxima decisão. O resultado é o mesmo. */
  pular() { this.pulando = true; for (const e of [...this.esperas.values()]) e.ja(); }
  parou() { this.pulando = false; }
  async executar(l: Loja, t: Tarefa, passo: (r: string) => void): Promise<Resultado> {
    const ps = PASSOS[t.tipo] ?? [], total = TEMPO[t.tipo] ?? 1500;
    for (const p of ps) { await this.dorme(t.id, total / (ps.length + 1)); passo(p); }
    await this.dorme(t.id, total / (ps.length + 1));
    return { envelope: resposta(l, t), consumo: null, modelo: null };
  }
}

function resposta(l: Loja, t: Tarefa): Envelope {
  const p = l.projeto(t.projeto_id), b = p.briefing, d = hoje(), ok = (fiz: string, entrega: any, falta = '', depende_de = '', fontes: any[] = []): Envelope => ({ situacao: 'concluido', relato: { fiz, falta, depende_de }, fontes, entrega });
  const nao = (falta: string): Envelope => ({ situacao: 'bloqueado', relato: { fiz: 'Não consegui fazer este pedido na demonstração.', falta, depende_de: 'Você' }, fontes: [], entrega: vazia(t.tipo) });
  const lote = l.leads(p.id).filter((x) => x.lote === t.escopo && !x.duplicata_de), forno = lote.find((x) => x.empresa === 'Forno da Várzea'), perfil = { titulo: 'Perfil fictício do Forno da Várzea', url: url('forno-da-varzea'), data: d };
  const atual = String(l.ultimo(p.id, `msg:${t.escopo}`)?.conteudo.texto ?? ''), aj = t.entrada.ajuste ? String(t.entrada.ajuste) : null, lead = t.lead_id ? l.lead(t.lead_id) : null;
  switch (t.tipo) {
    case 'verificacao': return ok('Conferi 3 empresas: duas confirmadas e uma ainda incerta.', { fichas: lote.map((x) => x.empresa === 'Forno da Várzea' ? { lead_id: x.id, confirmado: true, atividade: 'confirmada', site: 'nao_localizado', site_url: '', evidencias: [{ fato: 'Perfil ativo, com cardápio nos destaques', fonte: url('forno-da-varzea'), data: d }], incertezas: [] } : x.empresa === 'Maré de Queijo' ? { lead_id: x.id, confirmado: true, atividade: 'confirmada', site: 'encontrado', site_url: 'https://maredequeijo.exemplo', evidencias: [{ fato: 'Site próprio com carrinho e pagamento', fonte: url('mare-de-queijo'), data: d }], incertezas: [] } : { lead_id: x.id, confirmado: false, atividade: 'incerta', site: 'inconclusivo', site_url: '', evidencias: [], incertezas: ['Nenhum perfil ou página oficial encontrada', 'Só há um comentário antigo em um guia'] }) }, 'Massa do Capibaribe não tem página oficial.', 'Novas fontes', [perfil]);
    case 'dores': return ok('Achei um sinal confirmado no Forno da Várzea.', { fichas: lote.filter((x) => ['verificado', 'incompleto'].includes(x.etapa)).map((x) => x === forno || x.id === forno?.id ? { lead_id: x.id, sinal: 'Cardápio nos destaques do Instagram e pedido pelo WhatsApp.', evidencia: 'O destaque "Cardápio" está no perfil e a descrição diz "Pedidos pelo WhatsApp".', fonte: url('forno-da-varzea'), confirmado: true, hipotese: 'Chegar com o pedido montado pode evitar ida e volta na conversa.' } : { lead_id: x.id, sinal: '', evidencia: '', fonte: '', confirmado: false, hipotese: 'Sem página para observar.' }) }, 'Massa do Capibaribe ficou sem sinal.', 'Novas fontes', [perfil]);
    case 'rota': return ok('Encontrei o canal que o Forno da Várzea divulga para pedidos.', { fichas: lote.filter((x) => ['verificado', 'incompleto'].includes(x.etapa)).map((x) => x.id === forno?.id ? { lead_id: x.id, funcao: 'Atendimento e pedidos', canal: 'WhatsApp da página @fornodavarzea.exemplo', verificado: true, fonte: url('forno-da-varzea') } : { lead_id: x.id, funcao: '', canal: '', verificado: false, fonte: '' }) }, 'Massa do Capibaribe ficou sem canal.', 'Novas fontes', [perfil]);
    case 'estrategia': { const s = sugerir({ nicho: b.nicho, oferta: b.oferta, canal: b.canal, remetente: b.remetente, sinal_confirmado: true }), x = (k: any) => ({ nome: k.nome, objetivo: k.objetivo, texto_base: k.texto }); return ok('Escolhi mostrar uma oportunidade, porque o sinal está confirmado.', { recomendada: x(s.recomendada), alternativas: s.alternativas.map(x), motivo: s.motivo, hipotese: true }, 'Sem histórico, é uma hipótese.', 'Respostas reais'); }
    case 'mensagem': {
      if (aj) { const r = ajustarTexto(atual, aj, lead?.empresa ?? ''); if (!r) return nao('Na demonstração eu sei encurtar, terminar com pergunta, deixar mais formal e citar o nome da empresa. Para pedidos livres, conecte o Claude Code.'); return ok(`${r.fez.replace(/^./, (c) => c.toUpperCase())}, como você pediu.`, { texto: r.texto, pergunta: r.texto.match(/[^.!?]*\?/)?.[0].trim() ?? 'O que acham?', justificativa: `Pedido seu: "${aj}"` }, '', 'Tom'); }
      return ok('Preparei a pergunta sobre a escolha dos sabores.', { texto: TEXTOS.v1, pergunta: 'Já pensaram em deixar o cliente escolher os sabores numa página e mandar o pedido montado pro WhatsApp?', justificativa: 'Uma pergunta só, sobre algo que eles já fazem.' }, 'Um detalhe confirmado da empresa.', 'Noa');
    }
    case 'personalizacao': return ok('Pus o detalhe do cardápio nos destaques, que está na ficha.', { texto: TEXTOS.v2, detalhe: 'Cardápio nos destaques e pedido pelo WhatsApp', fonte_do_detalhe: url('forno-da-varzea') }, '', 'Tom', [perfil]);
    case 'tom': return atual === TEXTOS.v2 ? ok('Deixei a frase do WhatsApp mais natural e cortei uma repetição.', { texto: TEXTOS.v3, ajustes: [{ antes: 'que os pedidos são fechados via WhatsApp', depois: 'que vocês fecham os pedidos pelo WhatsApp', motivo: 'Fala com a pessoa, em vez de descrever um processo.' }, { antes: 'posso explicar como funcionaria pra vocês', depois: 'eu explico como funcionaria', motivo: '"Vocês" já aparece antes.' }] }, '', 'Otto') : ok('Li como quem recebe. Está bom, não mexi.', { texto: atual, ajustes: [] }, '', 'Otto');
    case 'followup': return ok('Deixei um lembrete para daqui a 3 dias.', { dias: 3, novidade: 'Um exemplo de cardápio com pizza meio a meio', texto: 'Oi, pessoal! Duda, da Heaven, de novo. Fiz um rascunho de como a escolha meio a meio ficaria numa página. Quer que eu mande?', condicao_parada: 'Qualquer resposta suspende. Uma recusa encerra o contato.' }, 'Esperar a resposta.', 'Forno da Várzea');
    case 'classificacao': return ok('A empresa quer ver uma demonstração.', { intencao: 'demonstracao', trecho: 'Dá pra ver como ficaria com o nosso cardápio?', resposta_sugerida: TEXTOS.resposta, proximo: 'A08', atualizacao_crm: 'Interesse em ver uma demonstração com o cardápio.' }, 'Montar o roteiro da demonstração.', 'Liz');
    case 'roteiro': { if (aj) { const r = ajustarTexto(atual, aj, lead?.empresa ?? ''); if (!r) return nao('Na demonstração eu sei encurtar, terminar com pergunta e deixar mais formal.'); return ok(`${r.fez.replace(/^./, (c) => c.toUpperCase())}, como você pediu.`, { necessidade: 'Ver o próprio cardápio numa página', cenas: [{ mostrar: 'Montagem meio a meio', falar: 'O cliente escolhe e já vê o total', existe: false }], pedido_para_site: 'Página com montagem e resumo do pedido', resposta: r.texto }); }
      return ok('Roteiro de três cenas e a resposta para eles.', { necessidade: 'Ver o próprio cardápio numa página, com pizza meio a meio', cenas: [{ mostrar: 'Montagem meio a meio', falar: 'O cliente escolhe os dois sabores e vê o total', existe: false }, { mostrar: 'Resumo do pedido', falar: 'O texto chega pronto na conversa', existe: false }, { mostrar: 'Cardápio', falar: 'Vocês mudam preço e sabor quando quiserem', existe: false }], pedido_para_site: 'Página com cardápio, montagem meio a meio e resumo do pedido, sem envio.', resposta: TEXTOS.resposta }, 'A página ainda é uma ideia.', 'Equipe de site'); }
    case 'estrutura': return ok('Quatro seções, cada uma responde a uma dúvida de quem vai pedir.', SITE.estrutura, '', 'Mila e Íris');
    case 'textos': return ok('Escrevi os textos das quatro seções.', SITE.textos, 'Preço, horário e taxa são do cliente.', 'Cris');
    case 'humanizacao': return ok('Troquei duas frases que serviam para qualquer pizzaria.', SITE.humanizacao, 'Confirmar preço, horário e taxa.', 'Forno da Várzea');
    case 'visual': return ok('Visual de caixa de pizza impressa, com faixa de cobogó.', SITE.visual, 'Conferir com o texto final.', 'Cris');
    case 'acabamento': return ok('Com o texto final, o botão de sabor passou a ter duas linhas: nome e preço.', { ...SITE.visual, componentes: SITE.visual.componentes.map((x: string) => (x === 'Lista de sabores' ? 'Lista de sabores, com nome e preço em duas linhas' : x)) }, '', 'Ben');
    case 'codigo': {
      const ant = l.ultimo(p.id, `site:${t.escopo}`), arq = (ant?.conteudo.arquivos as { caminho: string; conteudo: string }[] | undefined) ?? [{ caminho: 'index.html', conteudo: html }, { caminho: 'estilo.css', conteudo: css }, { caminho: 'script.js', conteudo: js }];
      if (!aj) return ok('A página está de pé: montagem, cardápio e resumo do pedido.', { arquivos: arq, pendencias: PENDENCIAS }, 'Confirmar os dados do cliente.', 'Zoe');
      const cor = Object.entries({ verde: ['#1d5a3b', '#123c27'], azul: ['#17476e', '#0e2d47'], vermelho: ['#c5341a', '#8e2110'], roxo: ['#5b2a6e', '#3c1a4a'], preto: ['#231a18', '#120c0b'] }).find(([k]) => aj.toLowerCase().includes(k));
      if (!cor) return nao('Na demonstração eu sei trocar a cor de fundo: verde, azul, vermelho, roxo ou preto. Para pedidos livres, conecte o Claude Code.');
      return ok(`Troquei a cor de fundo para ${cor[0]}.`, { arquivos: arq.map((a) => a.caminho === 'estilo.css' ? { ...a, conteudo: a.conteudo.replace(/--tijolo:#[0-9a-f]{6};--tijolo-escuro:#[0-9a-f]{6}/, `--tijolo:${cor[1][0]};--tijolo-escuro:${cor[1][1]}`) } : a), pendencias: PENDENCIAS }, '', 'Zoe');
    }
    case 'animacao': return ok('Os ingredientes caem na metade que você troca.', { css: movCss, js: movJs, interacoes: SITE.interacoes }, '', 'Alex');
    case 'marca': return ok('A página segue a marca do cliente. Aceite interno dado.', SITE.marca, '', 'Val');
    case 'pergunta': { const u = l.tarefas(p.id).filter((x) => x.agente_id === t.agente_id && x.relato).at(-1); return ok('Respondi com o que está registrado.', { resposta: u?.relato ? `${u.relato.fiz}${u.relato.falta ? ` ${u.relato.falta}` : ''} Na demonstração, respondo só com o que está registrado.` : 'Ainda não trabalhei neste projeto. Na demonstração, respondo só com o que está registrado.' }); }
    case 'diretor': return ok('Respondi.', { resposta: 'Na demonstração entendo pedidos como "Quem está parado e por quê?", "Mostra a última versão no celular" e "Pede pra Bia encurtar a primeira mensagem".', acao: 'nenhuma', agente: '', instrucao: '' });
  }
  return nao('Esta etapa não faz parte da demonstração.');
}
/** Entrega vazia, mas válida, para acompanhar um bloqueio. */
function vazia(tipo: string): any {
  if (tipo === 'mensagem') return { texto: 'Sem alteração nesta versão.', pergunta: 'Sem alteração.', justificativa: 'Sem alteração.' };
  if (tipo === 'roteiro') return { necessidade: '-', cenas: [{ mostrar: '-', falar: '-', existe: false }], pedido_para_site: '-', resposta: 'Sem alteração.' };
  if (tipo === 'codigo') return { arquivos: [{ caminho: 'index.html', conteudo: '-' }], pendencias: [] };
  return {};
}

export class Demo {
  constructor(readonly l: Loja, readonly m: Motor, readonly ex: ExecutorDemo, readonly fila: { ativar: (p: string) => void; ocupado: () => number }) {}
  existe() { return this.l.temProjeto(DEMO_ID); }
  iniciar() {
    if (!this.existe()) { const s = sugerir({ nicho: 'pizzarias', oferta: 'pedido', canal: 'whatsapp', remetente: { nome: 'Duda', marca: 'Heaven' } }); this.m.criar('Pizzarias em Recife', briefingDemo(s.recomendada.texto), DEMO_ID); }
    this.fila.ativar(DEMO_ID); return this.l.projeto(DEMO_ID);
  }
  lead() { return this.l.leads(DEMO_ID).find((x) => x.empresa === 'Forno da Várzea' && !x.duplicata_de) ?? null; }
  acao(qual: string) {
    if (!this.existe()) throw new Recusa('Inicie a demonstração primeiro.'); const x = this.lead();
    if (qual === 'importar') this.m.importarLista(DEMO_ID, fichasDemo());
    else if (qual === 'resposta' && x) { if (this.l.respostas(DEMO_ID).length) throw new Recusa('A resposta fictícia já chegou.'); this.m.responder(x.id, RESPOSTA_CLIENTE, 'demonstracao'); } else if (qual === 'site' && x) this.m.pedirSite(DEMO_ID, x.id); else throw new Recusa('Este passo ainda não está disponível.');
    this.fila.ativar(DEMO_ID);
  }
  estado(): DemoEstado {
    const l = this.l, ts = l.tarefas(DEMO_ID), x = this.lead(), ok = (c: string) => ['Concluído', 'Em revisão', 'Aguardando aprovação'].includes(ts.find((t) => t.chave === c)?.estado ?? ''), dec = l.decisoes(DEMO_ID), pend = dec.find((d) => d.estado === 'pendente' && !d.serie?.includes('resp-'));
    const ocupado = ts.some((t) => ['Na fila', 'Executando', 'Pausa solicitada'].includes(t.estado)), r = (passo: number, titulo: string, texto: string, acao: string | null = null): DemoEstado => ({ passo, titulo, texto, acao, ocupado });
    if (!ts.length || !ok('plano:geral')) return r(1, 'O plano', 'Yara confere as skills e as ferramentas. Hugo fecha o plano com o que ela achou.');
    if (ts.find((t) => t.chave === 'candidatos:geral')?.estado === 'Bloqueado') return r(2, 'As fichas', 'O plano está pronto e a equipe espera uma lista. Importe quatro fichas fictícias.', 'importar');
    const aprovada = dec.find((d) => d.estado === 'aprovada' && !d.serie?.includes('resp-')), ajuste = ts.some((t) => t.tipo === 'mensagem' && t.rodada > 1);
    if (!aprovada && !pend) return r(ajuste ? 3 : 2, ajuste ? 'O ajuste' : 'A conferência', ajuste ? 'Bia refaz a mensagem. Só Tom, Otto e Jade conferem de novo.' : 'Quatro fichas viram três, uma sai do filtro e outra fica sem dados. Siga a pasta de Teo até Bia.');
    if (pend && !ajuste) return r(3, 'A mensagem', 'Só o Forno da Várzea avançou. Abra a fonte, leia a mensagem e peça: "Deixa mais curto e termina com uma pergunta".', 'ajustar');
    if (pend) return r(4, 'A sua decisão', 'Compare as duas versões e aprove o envio simulado. Nada sai deste computador.', 'aprovar');
    const enviado = l.entregas(DEMO_ID).some((e) => e.estado === 'confirmada') && l.lembretes(DEMO_ID).length > 0;
    if (!l.respostas(DEMO_ID).length) return ocupado || !enviado ? r(4, 'O envio simulado', 'Jade registra o comprovante simulado e Sol prepara um lembrete.') : r(4, 'A resposta', 'O envio simulado foi registrado. Agora simule a resposta da pizzaria.', 'resposta');
    const site = x ? ts.find((t) => t.chave === `inventario:site-${x.id}`) : null;
    if (!site) return x?.etapa === 'demonstracao' ? r(5, 'O pedido', 'Eles querem ver como ficaria. Peça a demonstração para a equipe de site.', 'site') : r(4, 'A resposta', 'Gui entende o que a pizzaria quer.');
    const s = x ? l.ultimo(DEMO_ID, `site:site-${x.id}`) : null, qa = ts.filter((t) => t.tipo === 'qa').at(-1);
    if (!s || !qa || qa.estado !== 'Concluído') return r(5, 'O site', 'Da estrutura aos testes: Léo, Mila, Cris, Íris, Ben, Zoe, Alex e Val.', qa?.estado === 'Em revisão' ? 'previa' : null);
    return r(6, 'Pronto', 'Abra a página no celular e no computador. Depois feche o aplicativo e abra de novo: tudo continua aqui.', 'previa');
  }
}
