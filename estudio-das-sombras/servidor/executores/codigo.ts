/** Etapas feitas por código local: zero chamadas ao modelo. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { etapasDoPlano, porCodigo } from '../../compartilhado/fluxo.ts';
import { POR_ID } from '../../compartilhado/catalogo.ts';
import { pontuar } from '../../compartilhado/leads.ts';
import { plural } from '../../compartilhado/texto.ts';
import type { Conexao, Lead, Tarefa } from '../../compartilhado/tipos.ts';
import type { Loja } from '../loja.ts';
import type { Envelope } from '../motor.ts';
import { conformidade, testarSite } from '../regras.ts';
import { pastaDeNotas } from '../estudo.ts';

export interface Ambiente { raiz: string; conexao: () => Conexao; conectores: () => { id: string; nome: string; tipo: string; canais: string[]; simulado: boolean }[] }
const ok = (fiz: string, entrega: any, falta = '', depende_de = '', fontes: Envelope['fontes'] = []): Envelope => ({ situacao: 'concluido', relato: { fiz, falta, depende_de }, fontes, entrega });

/** Lê nome e descrição das skills instaladas, sem abrir mais nada. */
export function skillsLocais(raiz: string, casa = homedir()): { nome: string; descricao: string; origem: string }[] {
  const out: { nome: string; descricao: string; origem: string }[] = [], vistos = new Set<string>();
  const le = (dir: string, origem: string) => {
    if (!existsSync(dir)) return;
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      const f = join(dir, d.name, 'SKILL.md'); if (!existsSync(f)) continue;
      const c = readFileSync(f, 'utf8').slice(0, 4000).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      const nome = c.match(/^name:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? d.name, descricao = (c.match(/^description:\s*["']?([\s\S]+?)["']?\s*(?=\n[a-z-]+:|$)/m)?.[1] ?? '').replace(/\s+/g, ' ').replace(/^[>|]-?\s*/, '');
      if (!vistos.has(nome)) { vistos.add(nome); out.push({ nome, descricao: descricao.slice(0, 260), origem }); }
    }
  };
  le(join(raiz, '.claude', 'skills'), 'Pasta deste projeto'); le(join(casa, '.claude', 'skills'), 'Sua conta neste computador');
  const pl = join(casa, '.claude', 'plugins'); const anda = (d: string, n: number) => { if (n > 6 || out.length > 220 || !existsSync(d)) return; for (const x of readdirSync(d, { withFileTypes: true })) if (x.isDirectory() && x.name !== 'node_modules' && !x.name.startsWith('.')) { if (x.name === 'skills') le(join(d, x.name), 'Plugin instalado'); else anda(join(d, x.name), n + 1); } };
  try { anda(pl, 0); } catch { /* pasta de plugins ilegível: segue sem ela */ }
  return out;
}
const UTEIS: [RegExp, string, string[]][] = [
  [/\b(site|sites|landing|front-?end|web page|webpage|p[áa]gina web)\b/i, 'Construir e revisar a página', ['site', 'completo']],
  [/\b(copy|copywriting|ux-copy|textos? de vendas)\b/i, 'Escrever textos', ['site', 'abordagens', 'completo']],
  [/\b(design|ui|ux|tipografia|layout)\b/i, 'Decidir o visual', ['site', 'completo']],
  [/\b(gsap|motion|anima[çt])/i, 'Dar movimento', ['site', 'completo']],
  [/\b(accessibility|a11y|acessibilidade)\b/i, 'Conferir acessibilidade', ['site', 'completo']],
  [/\b(leads?|prospec|crm|planilha|spreadsheet|xlsx|csv)\b/i, 'Organizar fichas', ['leads', 'abordagens', 'completo']],
  [/\b(research|pesquisa|competitive|concorrentes)\b/i, 'Apoiar a pesquisa', ['leads', 'completo']],
  [/\b(e-?mail|mensagem|outreach|abordagem)\b/i, 'Apoiar a abordagem', ['abordagens', 'completo']],
];

export function executarCodigo(l: Loja, t: Tarefa, amb: Ambiente): Envelope {
  const p = l.projeto(t.projeto_id), b = p.briefing, site = t.escopo.startsWith('site-');
  const doLote = () => l.leads(p.id).filter((x) => x.lote === t.escopo && !x.duplicata_de);
  switch (t.tipo) {
    case 'inventario': {
      const obj = site ? 'site' : b.objetivo, cx = amb.conexao(), con = amb.conectores(), todas = l.modo === 'demo' ? [{ nome: 'claudinho-estudio', descricao: 'Abrir o escritório e cuidar da fila', origem: 'Pasta deste projeto' }] : skillsLocais(amb.raiz);
      const itens: any[] = [];
      for (const s of todas) { const u = UTEIS.find(([r, , o]) => o.includes(obj) && r.test(`${s.nome} ${s.descricao}`)); if (u || /claudinho-estudio$/.test(s.nome)) itens.push({ nome: s.nome, tipo: 'skill', origem: s.origem, uso: u?.[1] ?? 'Abrir o escritório e cuidar da fila', disponivel: true, alternativa: '' }); if (itens.length >= 24) break; }
      const lig = l.modo === 'demo' ? false : cx.situacao === 'conectado';
      itens.push({ nome: 'Claude Code', tipo: 'ferramenta', origem: l.modo === 'demo' ? 'Desligado na demonstração' : cx.versao ? `Versão ${cx.versao}` : 'Não encontrado', uso: 'Executar os especialistas que pesquisam e escrevem', disponivel: lig, alternativa: l.modo === 'demo' ? 'Entregas de exemplo, já escritas' : 'Fila manual: exportar o pedido e importar o resultado' });
      itens.push({ nome: 'Pesquisa pública', tipo: 'ferramenta', origem: 'Claude Code', uso: 'Conferir empresas em canais oficiais', disponivel: lig, alternativa: l.modo === 'demo' ? 'Fontes fictícias incluídas' : 'Importar uma lista sua' });
      itens.push({ nome: 'Prévia local', tipo: 'ferramenta', origem: 'Este aplicativo', uso: 'Abrir e testar a página em celular e desktop', disponivel: true, alternativa: '' });
      if (['site', 'completo'].includes(obj) && l.modo === 'real' && existsSync(pastaDeNotas(amb.raiz))) itens.push({ nome: 'Suas notas de design', tipo: 'ferramenta', origem: 'Pasta estudo/regras', uso: 'Guiar estrutura, visual, código e movimento', disponivel: true, alternativa: '' });
      const msg = con.filter((c) => c.tipo === 'mensagem'), pub = con.filter((c) => c.tipo === 'publicacao');
      itens.push({ nome: msg[0]?.nome ?? 'Conector de mensagens', tipo: 'conector', origem: msg.length ? 'Pasta conectores' : 'Nenhum instalado', uso: 'Entregar a mensagem que você aprovou', disponivel: msg.length > 0, alternativa: msg.length ? '' : 'Copiar o texto e enviar você mesmo' });
      itens.push({ nome: pub[0]?.nome ?? 'Conector de publicação', tipo: 'conector', origem: pub.length ? 'Pasta conectores' : 'Nenhum instalado', uso: 'Publicar a versão que você aprovou', disponivel: pub.length > 0, alternativa: pub.length ? '' : 'Baixar o site em ZIP' });
      const lac: any[] = [];
      if (!lig && l.modo !== 'demo') lac.push({ falta: 'Claude Code conectado', impacto: 'Quem pesquisa e escreve fica na fila. Contas, notas e testes seguem.', alternativa: 'Conectar em Ajustes ou usar a fila manual' });
      if (!msg.length && obj !== 'site') lac.push({ falta: 'Conector de mensagens', impacto: 'Nada é enviado daqui.', alternativa: 'O texto aprovado fica pronto para copiar' });
      if (!pub.length && (obj === 'site' || obj === 'completo')) lac.push({ falta: 'Conector de publicação', impacto: 'O site não vai ao ar daqui.', alternativa: 'Baixar o ZIP da versão aprovada' });
      const nsk = itens.filter((i) => i.tipo === 'skill').length;
      return ok(`Conferi ${plural(todas.length, 'skill', 'skills')} e separei ${nsk} para este projeto.`, { itens, lacunas: lac }, lac.length ? `Falta: ${lac.map((x) => x.falta.toLowerCase()).join(', ')}.` : '', lac.length ? 'Há alternativa para cada item' : '');
    }
    case 'plano': {
      const et = etapasDoPlano(site ? { objetivo: 'site', tem_lista: false } : b).filter((e) => !(site && e.tipo === 'inventario'));
      const etapas = et.map((e, i) => ({ ordem: i + 1, tipo: e.tipo, titulo: e.titulo, agente_id: e.agente, depende_de: e.depende.filter((d) => et.some((x) => x.tipo === d)), criterio: POR_ID[e.agente].criterio, por_codigo: porCodigo(e, b.tem_lista && !site) }));
      const alvo = t.lead_id ? l.lead(t.lead_id).empresa : '', loc = etapas.filter((x) => x.por_codigo).length;
      const nomes = { leads: 'Encontrar e validar empresas', abordagens: 'Preparar abordagens para as suas empresas', site: `Criar o site${b.site?.cliente ? ` de ${b.site.cliente}` : ''}`, completo: 'Da pesquisa à conversa, com site sob pedido' } as const;
      return ok(`Plano com ${etapas.length} etapas. ${loc} rodam aqui, sem chamada ao Claude.`, {
        objetivo: site ? `Demonstração de site para ${alvo}` : `${nomes[b.objetivo]}. ${b.nicho}${b.online ? ', atuação online' : `, ${b.cidade}/${b.uf}`}.`, etapas,
        limites: [`Até ${b.limites.paralelo} tarefas ao mesmo tempo.`, `No máximo ${b.limites.max_chamadas} chamadas ao Claude neste projeto.`, ...(b.limites.max_usd ? [`Parar se passar de US$ ${b.limites.max_usd}.`] : []), 'Nenhuma mensagem sai sem a sua aprovação.'],
        fora: site ? ['Publicar sem a sua decisão.'] : b.objetivo === 'completo' ? ['Fazer site para quem não foi escolhido por você.', 'Disparo em massa.'] : ['Disparo em massa.'],
      });
    }
    case 'candidatos': { const lista = (t.entrada.lista ?? []) as any[]; const dup = lista.length; return ok(`Importei ${plural(dup, 'ficha', 'fichas')} da sua lista.`, { candidatos: lista }); }
    case 'nota': {
      const fichas = doLote().map((x) => {
        const nota = pontuar(x, b), falta = !x.sinal?.confirmado || !x.rota?.verificado;
        const etapa: Lead['etapa'] = nota.prevalece ? (x.etapa === 'fora_do_filtro' ? 'fora_do_filtro' : 'arquivado') : nota.faixa === 'priorizar' ? 'priorizar' : falta && nota.faixa !== 'revisar' ? 'incompleto' : nota.faixa === 'revisar' ? (falta ? 'incompleto' : 'revisar') : 'arquivado';
        return { lead_id: x.id, empresa: x.empresa, nota, etapa, proxima_acao: ({ priorizar: 'Preparar mensagem', revisar: 'Você decide se avança', incompleto: !x.sinal?.confirmado ? 'Achar um sinal confirmado' : 'Verificar o canal', arquivado: 'Nenhuma', fora_do_filtro: 'Nenhuma: já tem site' } as any)[etapa] };
      });
      const n = fichas.filter((f) => f.etapa === 'priorizar').length, inc = fichas.filter((f) => f.etapa === 'incompleto').length;
      return ok(`Pontuei ${plural(fichas.length, 'empresa', 'empresas')}. ${n ? `${plural(n, 'avança', 'avançam')}.` : 'Nenhuma avança ainda.'}`, { fichas }, inc ? `${plural(inc, 'empresa tem', 'empresas têm')} dados insuficientes.` : '', inc ? 'Novas fontes' : '');
    }
    case 'segmentos': {
      const vivos = l.leads(p.id).filter((x) => !x.duplicata_de && !['arquivado', 'fora_do_filtro', 'recusou', 'candidato'].includes(x.etapa)), g = new Map<string, Lead[]>();
      for (const x of vivos) { const pr = ['priorizar', 'em_abordagem', 'contatado', 'respondeu', 'demonstracao'].includes(x.etapa) ? 'Prontas para conversar' : x.etapa === 'revisar' ? 'Para você decidir' : 'Faltam dados'; const k = `${pr}${x.bairro ? `, ${x.bairro}` : ''}`; g.set(k, [...(g.get(k) ?? []), x]); }
      const grupos = [...g].map(([nome, xs]) => ({ nome, criterio: `Prioridade pela nota${xs[0].bairro ? ' e bairro da ficha' : ''}.`, leads: xs.map((x) => x.id), empresas: xs.map((x) => x.empresa) }));
      return ok(grupos.length ? `Separei ${plural(vivos.length, 'empresa', 'empresas')} em ${plural(grupos.length, 'grupo', 'grupos')}.` : 'Nenhuma empresa para agrupar.', { grupos });
    }
    case 'crm': {
      const xs = l.leads(p.id), dup = xs.filter((x) => x.duplicata_de);
      return ok(`Organizei ${plural(xs.length - dup.length, 'ficha', 'fichas')}${dup.length ? ` e guardei ${plural(dup.length, 'duplicata', 'duplicatas')} no histórico` : ''}.`, { registros: xs.filter((x) => !x.duplicata_de).map((x) => ({ lead_id: x.id, empresa: x.empresa, etapa: x.etapa, proxima_acao: x.proxima_acao, fontes: x.fontes.length, historico: x.historico.length })), unidas: dup.map((x) => ({ empresa: x.empresa, com: l.lead(x.duplicata_de!).empresa })) });
    }
    case 'resumo': {
      const xs = l.leads(p.id), c = (...e: string[]) => xs.filter((x) => !x.duplicata_de && e.includes(x.etapa)).length;
      const n = { encontradas: xs.length, duplicadas: xs.filter((x) => x.duplicata_de).length, aprovadas: c('priorizar', 'em_abordagem', 'contatado', 'respondeu', 'demonstracao'), revisar: c('revisar'), sem_dados: c('incompleto', 'verificado'), fora_do_filtro: c('fora_do_filtro'), arquivadas: c('arquivado', 'recusou'), pendentes: c('candidato') };
      const soma = n.duplicadas + n.aprovadas + n.revisar + n.sem_dados + n.fora_do_filtro + n.arquivadas + n.pendentes, val = xs.filter((x) => !x.duplicata_de && x.confirmado).length, meta = b.tem_lista ? 0 : b.meta_leads;
      const falta = meta && n.aprovadas < meta ? `A meta era ${meta} e cheguei a ${n.aprovadas}. Não completei com dado incerto.` : n.sem_dados ? `${plural(n.sem_dados, 'empresa ainda precisa', 'empresas ainda precisam')} de dados.` : '';
      return ok(`Validei ${plural(val, 'empresa', 'empresas')}. ${plural(n.aprovadas, 'avança', 'avançam')} para conversa.`, { quantidades: n, fecha: soma === n.encontradas, meta, recomendacoes: [n.aprovadas ? `Começar por ${xs.filter((x) => ['priorizar', 'em_abordagem'].includes(x.etapa)).sort((a, z) => (z.nota?.total ?? 0) - (a.nota?.total ?? 0))[0]?.empresa ?? 'quem tem a maior nota'}.` : 'Ampliar a busca ou rever o filtro.', ...(n.revisar ? [`Decidir sobre ${plural(n.revisar, 'empresa', 'empresas')} em revisão.`] : []), ...(n.sem_dados ? ['Procurar um sinal confirmado para quem ficou sem dados.'] : [])] }, falta, falta ? 'Novas fontes' : '');
    }
    case 'conformidade': {
      const x = l.lead(t.lead_id!), a = l.ultimo(p.id, `msg:${t.escopo}`)!, resp = t.escopo.startsWith('resp-');
      const env = !!l.b.um(`SELECT 1 FROM entregas e JOIN decisoes d ON d.id = e.decisao_id WHERE d.lead_id = ? AND e.estado IN ('confirmada', 'informada', 'incerta')`, x.id), respondeu = l.respostas(p.id).some((r) => r.lead_id === x.id);
      const r = conformidade(x, a.conteudo.texto, b, { canal: a.conteudo.canal, temPrevia: !!l.ultimo(p.id, `site:site-${x.id}`), jaEnviado: env && !respondeu, ehResposta: resp });
      return ok(r.liberado ? `Conferi ${r.itens.length} condições. Liberado para a sua revisão.` : `Bloqueei: ${r.motivo}`, { ...r, versao: a.versao, artefato_id: a.id }, r.liberado ? 'Sua aprovação.' : r.motivo, r.liberado ? 'Você' : 'Quem escreveu');
    }
    case 'aprovacao': return ok('A mensagem está pronta para você decidir.', {}, 'Sua decisão.', 'Você');
    case 'qa': { const s = l.ultimo(p.id, `site:${t.escopo}`)!, v = testarSite(s.conteudo.arquivos), r = v.filter((x) => !x.ok).length; return ok(r ? `${plural(r, 'teste falhou', 'testes falharam')} na leitura dos arquivos.` : `${v.length} testes de arquivo passaram. Falta abrir no navegador.`, { verificacoes: v, navegador: null }, 'Abrir em celular e desktop.', 'Prévia no navegador'); }
  }
  throw new Error(`Etapa sem código local: ${t.tipo}`);
}
