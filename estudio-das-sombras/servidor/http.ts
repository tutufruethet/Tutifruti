import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { FONTES } from '../demo/fontes.ts';
import { DEMO_ID } from '../demo/dados.ts';
import { POR_ID } from '../compartilhado/catalogo.ts';
import { acharNicho, acharOferta, chaveNicho, conferirTexto, sugerir } from '../compartilhado/abordagem.ts';
import { celulaCSV, lerCSV, ROTULO_ETAPA, ROTULO_SITE } from '../compartilhado/leads.ts';
import { chaveTexto } from '../compartilhado/texto.ts';
import type { Briefing, Canal, Evento, FichaBruta } from '../compartilhado/tipos.ts';
import { agora, Recusa } from './loja.ts';
import { conferirEquipe } from './equipe.ts';
import { entender } from './diretor.ts';
import { exportarPedido } from './executores/pedido.ts';
import { importarLegado } from './legado.ts';
import { zip } from './zip.ts';
import type { Estudio, Lado } from './estudio.ts';

export const NOME = 'estudio-das-sombras';
const TIPOS: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' };
const txt = (v: unknown, max = 2000, min = 0) => { if (typeof v !== 'string') throw new Recusa('Faltou um texto no pedido.', 400); const s = v.trim(); if (s.length < min) throw new Recusa('Este campo não pode ficar vazio.', 400); if (s.length > max) throw new Recusa(`Texto longo demais. O limite é ${max} caracteres.`, 400); return s; };
const num = (v: unknown, a: number, b: number, p: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : p);

/** Confere e normaliza o briefing que vem do menu. */
export function lerBriefing(x: any): Briefing {
  const obj = ['leads', 'abordagens', 'site', 'completo'].includes(x?.objetivo) ? x.objetivo : null; if (!obj) throw new Recusa('Escolha um objetivo.', 400);
  const nicho = txt(x.nicho ?? '', 80, 2), n = acharNicho(nicho), online = !!x.online, cidade = txt(x.cidade ?? '', 80), uf = txt(x.uf ?? '', 2).toUpperCase(); if (!online && (!cidade || !/^[A-Z]{2}$/.test(uf))) throw new Recusa('Informe a cidade e a UF, ou marque atuação online.', 400);
  const oferta = txt(x.oferta ?? '', 160, 2), lista = Array.isArray(x.lista) ? limparLista(x.lista) : undefined; if (obj === 'abordagens' && !lista?.length) throw new Recusa('Para preparar abordagens, inclua ao menos uma empresa.', 400);
  const site = x.site ? { cliente: txt(x.site.cliente ?? '', 120), objetivo_pagina: txt(x.site.objetivo_pagina ?? '', 300), materiais: txt(x.site.materiais ?? '', 6000), contato: txt(x.site.contato ?? '', 160) } : null; if (obj === 'site' && !site?.cliente) throw new Recusa('Diga para qual cliente é o site.', 400);
  return {
    objetivo: obj, nicho: n && chaveTexto(n.nome) === chaveTexto(nicho) ? n.nome : nicho, nicho_id: n?.id ?? null, cidade: online ? '' : cidade, uf: online ? '' : uf, online, oferta, oferta_id: acharOferta(oferta), publico: txt(x.publico ?? '', 240), meta_leads: Math.round(num(x.meta_leads, 1, 40, 8)),
    filtros: { site_nao_localizado: !!x.filtros?.site_nao_localizado, excluir: (Array.isArray(x.filtros?.excluir) ? x.filtros.excluir : []).slice(0, 100).map((s: unknown) => txt(s, 120)).filter(Boolean) }, canal: (['whatsapp', 'direct', 'email'].includes(x.canal) ? x.canal : 'whatsapp') as Canal, tom: txt(x.tom ?? 'Direto e simpático', 80),
    remetente: { nome: txt(x.remetente?.nome ?? '', 60), marca: txt(x.remetente?.marca ?? '', 60) }, abordagem: x.abordagem?.texto ? { id: txt(x.abordagem.id ?? 'propria', 40), nome: txt(x.abordagem.nome ?? 'Minha abordagem', 80), texto: txt(x.abordagem.texto, 1200), personalizada: !!x.abordagem.personalizada } : null, site, tem_lista: !!x.tem_lista || !!lista?.length, lista,
    limites: { paralelo: Math.round(num(x.limites?.paralelo, 1, 6, 3)), max_chamadas: Math.round(num(x.limites?.max_chamadas, 1, 500, 40)), max_usd: typeof x.limites?.max_usd === 'number' && x.limites.max_usd > 0 ? Math.min(500, x.limites.max_usd) : null },
  };
}
export function limparLista(v: any[]): FichaBruta[] { return v.slice(0, 200).map((r) => { const o: any = {}; for (const [k, xs] of Object.entries({ empresa: ['empresa', 'nome', 'negocio', 'razao_social', 'lead'], cidade: ['cidade', 'municipio'], uf: ['uf', 'estado'], bairro: ['bairro'], canal: ['canal', 'instagram', 'whatsapp', 'telefone', 'email', 'e_mail', 'contato'], url: ['url', 'link', 'fonte'], dominio: ['dominio', 'site', 'website'], origem: ['origem', 'fonte'], data: ['data', 'consultada_em'], observacao: ['observacao', 'sinal', 'nota', 'obs'] })) { const f = xs.map((n) => r?.[n]).find((x) => typeof x === 'string' && x.trim()); if (f) o[k] = String(f).trim().slice(0, 400); } return o; }).filter((r) => r.empresa); }

const SONDA = `<script>(()=>{const e=[];addEventListener('error',x=>e.push(String(x.message||'recurso não carregou').slice(0,140)),true);addEventListener('load',()=>setTimeout(()=>{const d=document.documentElement,p=[...document.querySelectorAll('a,button,input,select,summary')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&r.height&&r.height<24&&getComputedStyle(x).display!=='inline'}).length;parent.postMessage({sonda:1,largura:innerWidth,estouro:Math.max(0,d.scrollWidth-innerWidth),erros:e,pequenos:p},'*')},900))})()</script>`;

export class Porta {
  readonly navegador = randomBytes(24).toString('hex'); readonly ferramenta = randomBytes(24).toString('hex');
  servidor: Server; porta = 0; private assinantes = new Set<{ r: ServerResponse; modo: string; pid: string | null }>();
  constructor(readonly s: Estudio, readonly publico: string, readonly versao: string, readonly aoSair: () => void = () => {}) {
    this.servidor = createServer((q, r) => { this.atende(q, r).catch((e) => this.erro(r, e)); });
    this.ligar(s.real); this.ligar(s.demoLado); s.aoReabrirDemo = () => { this.ligar(s.demoLado); this.avisa('demo', { reiniciada: true }); }; s.aoConexao = () => this.avisa(null, { conexao: s.lig.atual });
  }
  abrir(porta: number): Promise<number> { return new Promise((ok, no) => { this.servidor.once('error', no); this.servidor.listen(porta, '127.0.0.1', () => { this.servidor.off('error', no); this.porta = (this.servidor.address() as any).port; ok(this.porta); }); }); }
  fechar() { for (const a of this.assinantes) a.r.end(); this.assinantes.clear(); return new Promise<void>((ok) => { this.servidor.close(() => ok()); this.servidor.closeAllConnections(); }); }
  private ligar(x: Lado) { x.l.sinal.on('evento', (e: Evento) => { for (const a of this.assinantes) if (a.modo === x.l.modo && (!a.pid || a.pid === e.projeto_id)) a.r.write(`id: ${e.seq}\nevent: evento\ndata: ${JSON.stringify(e)}\n\n`); }); }
  private avisa(modo: string | null, d: any) { for (const a of this.assinantes) if (!modo || a.modo === modo) a.r.write(`event: aviso\ndata: ${JSON.stringify(d)}\n\n`); }

  private erro(r: ServerResponse, e: any) { if (r.headersSent) { r.end(); return; } const c = e instanceof Recusa ? e.codigo : 500; if (c === 500) console.error(e); this.json(r, c, { erro: c === 500 ? 'Algo deu errado aqui dentro. Veja o terminal do estúdio.' : e.message }); }
  private json(r: ServerResponse, c: number, d: unknown) { r.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); r.end(JSON.stringify(d)); }
  private async corpo(q: IncomingMessage): Promise<any> { if (!/^application\/json/.test(q.headers['content-type'] ?? '')) throw new Recusa('Formato não aceito.', 415); const b: Buffer[] = []; let n = 0; for await (const c of q) { n += c.length; if (n > 4_000_000) throw new Recusa('Pedido grande demais.', 413); b.push(c as Buffer); } try { return b.length ? JSON.parse(Buffer.concat(b).toString('utf8')) : {}; } catch { throw new Recusa('Não consegui ler o pedido.', 400); } }
  private igual(a: string, b: string) { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); }
  /** Quem está pedindo: a tela (cookie), a ferramenta de linha de comando (token) ou ninguém. */
  private quem(q: IncomingMessage): 'tela' | 'ferramenta' | null {
    const h = (q.headers.authorization ?? '').replace(/^Bearer /, ''); if (h && this.igual(h, this.ferramenta)) return 'ferramenta';
    const c = (q.headers.cookie ?? '').split(/;\s*/).find((x) => x.startsWith('estudio='))?.slice(8) ?? ''; return c && this.igual(c, this.navegador) ? 'tela' : null;
  }

  private async atende(q: IncomingMessage, r: ServerResponse) {
    const host = q.headers.host ?? '', bons = [`127.0.0.1:${this.porta}`, `localhost:${this.porta}`];
    if (!bons.includes(host)) throw new Recusa('Endereço não permitido.', 403);
    let u: URL, p: string; try { u = new URL(q.url ?? '/', `http://${host}`); p = decodeURIComponent(u.pathname); } catch { throw new Recusa('Endereço malformado.', 400); } const m = q.method ?? 'GET';
    if (p === '/api/saude') return this.json(r, 200, { ok: true, nome: NOME, versao: this.versao, abas: this.assinantes.size });
    if (p.startsWith('/previa/')) return this.previa(p, u, r, host);
    if (p.startsWith('/demo/fontes/')) { const f = FONTES[p.slice(13)]; if (!f) throw new Recusa('Fonte não encontrada.', 404); r.writeHead(200, { 'content-type': TIPOS['.html'], 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", 'cache-control': 'no-store' }); return void r.end(f); }
    if (p.includes('..') || p.includes('\\')) throw new Recusa('Caminho não permitido.', 400);
    if (!p.startsWith('/api/')) return this.arquivo(p, m, r);
    const quem = this.quem(q); if (!quem) throw new Recusa('Sessão vencida. Recarregue a página.', 401);
    if (m !== 'GET' && quem === 'tela') { const o = q.headers.origin; if (!o || !bons.some((b) => o === `http://${b}`) || (q.headers['sec-fetch-site'] && q.headers['sec-fetch-site'] !== 'same-origin')) throw new Recusa('Origem não permitida.', 403); }
    if (p === '/api/eventos') return this.eventos(u, q, r);
    const d = m === 'GET' ? {} : await this.corpo(q), res = await this.rota(m, p.slice(5).split('/'), d, u, quem, r); if (res !== undefined) this.json(r, 200, res);
  }

  private arquivo(p: string, m: string, r: ServerResponse) {
    if (m !== 'GET' && m !== 'HEAD') throw new Recusa('Método não aceito.', 405);
    let f = normalize(join(this.publico, p === '/' ? 'index.html' : p)); if (!f.startsWith(this.publico + sep) || !existsSync(f) || !statSync(f).isFile()) { if (extname(p)) throw new Recusa('Arquivo não encontrado.', 404); f = join(this.publico, 'index.html'); }
    if (!existsSync(f)) throw new Recusa('A interface não foi compilada. Rode: npm run compilar', 503);
    const ini = f.endsWith('index.html'), h: Record<string, string> = { 'content-type': TIPOS[extname(f)] ?? 'application/octet-stream', 'cache-control': ini ? 'no-store' : /[\\/]assets[\\/]/.test(f) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
    if (ini) { h['set-cookie'] = `estudio=${this.navegador}; HttpOnly; SameSite=Strict; Path=/`; h['content-security-policy'] = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"; }
    r.writeHead(200, h); if (m === 'HEAD') return void r.end(); createReadStream(f).pipe(r);
  }
  /** Página feita pela equipe. Roda isolada: sem acesso à sessão, à API ou à internet. */
  private previa(p: string, u: URL, r: ServerResponse, host: string) {
    const [, , id, ...resto] = p.split('/'); let a: any = null; for (const x of [this.s.real, this.s.demoLado]) try { a = x.l.artefato(id); break; } catch { /* tenta no outro banco */ }
    if (!a || !Array.isArray(a.conteudo?.arquivos)) throw new Recusa('Prévia não encontrada.', 404);
    const nome = resto.join('/') || 'index.html', f = a.conteudo.arquivos.find((x: any) => x.caminho === nome); if (!f) throw new Recusa('Arquivo não encontrado.', 404);
    const o = `http://${host}`; let c = String(f.conteudo); if (nome.endsWith('.html') && u.searchParams.has('sonda')) c = /<head[^>]*>/i.test(c) ? c.replace(/<head[^>]*>/i, (x) => x + SONDA) : SONDA + c;
    r.writeHead(200, { 'content-type': TIPOS[extname(nome)] ?? TIPOS['.txt'], 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'access-control-allow-origin': 'null', 'content-security-policy': `default-src 'none'; script-src 'unsafe-inline' ${o}; style-src 'unsafe-inline' ${o}; img-src ${o} data:; font-src ${o} data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'; sandbox allow-scripts allow-forms` }); r.end(c);
  }
  private eventos(u: URL, q: IncomingMessage, r: ServerResponse) {
    const modo = u.searchParams.get('modo') === 'demo' ? 'demo' : 'real', pid = u.searchParams.get('projeto'), desde = Number(q.headers['last-event-id'] ?? u.searchParams.get('desde') ?? 0) || 0;
    r.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', connection: 'keep-alive' }); r.write('retry: 1500\n\n');
    const l = this.s.lado(modo).l; if (pid && desde && l.temProjeto(pid)) for (const e of l.eventos(pid, desde)) r.write(`id: ${e.seq}\nevent: evento\ndata: ${JSON.stringify(e)}\n\n`);
    const a = { r, modo, pid }; this.assinantes.add(a); const t = setInterval(() => r.write(': vivo\n\n'), 20_000); q.on('close', () => { clearInterval(t); this.assinantes.delete(a); });
  }

  private ajustes() { const l = this.s.real.l; return { nome: l.ajuste('nome', 'Estúdio das Sombras'), marca: l.ajuste('marca', 'Heaven'), remetente: l.ajuste('remetente', ''), modelo: l.ajuste<string | null>('modelo', null), movimento: l.ajuste('movimento', 'sistema'), ritmo_demo: l.ajuste('ritmo_demo', 1), paralelo: l.ajuste('paralelo', 3), max_chamadas: l.ajuste('max_chamadas', 40), max_usd: l.ajuste<number | null>('max_usd', null), tour: l.ajuste('tour', true) }; }

  private async rota(m: string, c: string[], d: any, u: URL, quem: 'tela' | 'ferramenta', r: ServerResponse): Promise<unknown> {
    const s = this.s, rl = s.real, chave = `${m} ${c[0]}${c[1] && ['conexao', 'demonstracao'].includes(c[0]) ? `/${c[1]}` : ''}`, soTela = () => { if (quem !== 'tela') throw new Recusa('Esta ação só pode ser feita por você, na tela.', 403); };
    switch (chave) {
      case 'GET inicio': return { ajustes: this.ajustes(), conexao: s.lig.atual, versao: this.versao, projetos: rl.l.projetos().map((p) => ({ id: p.id, nome: p.nome, objetivo: p.objetivo, resumo: p.resumo, proximo_passo: p.proximo_passo, aberto_em: p.aberto_em, atualizado_em: p.atualizado_em })), demo: s.demo.existe() ? { id: DEMO_ID, ...s.demo.estado(), resumo: s.demoLado.l.projeto(DEMO_ID).resumo, aberto_em: s.demoLado.l.projeto(DEMO_ID).aberto_em } : null, interrompidas: s.interrompidas };
      case 'POST conexao/verificar': return s.lig.verificar();
      case 'POST conexao/testar': { soTela(); await s.lig.verificar(); if (s.lig.atual.situacao !== 'conectado') return s.lig.atual; return this.testarConexao(); }
      case 'GET equipe': { const x = s.lado(u.searchParams.get('modo') ?? 'real'); return conferirEquipe(s.o.raiz, s.lig.atual, x.e.conectores, x.l, u.searchParams.get('projeto')); }
      case 'POST sugestao': { const nid = chaveNicho({ nicho: String(d.nicho ?? '') }), canal = (['whatsapp', 'direct', 'email'].includes(d.canal) ? d.canal : 'whatsapp') as Canal, rem = { nome: String(d.remetente?.nome ?? '').slice(0, 60), marca: String(d.remetente?.marca ?? '').slice(0, 60) }; const g = sugerir({ nicho: String(d.nicho ?? '').slice(0, 80), oferta: String(d.oferta ?? '').slice(0, 160), canal, remetente: rem, resultados: rl.l.resultados(nid, canal), padrao: rl.l.padrao(nid, canal) }); return { ...g, conferencia: conferirTexto(g.recomendada.texto, canal, rem) }; }
      case 'PUT padrao': soTela(); rl.l.salvaPadrao(chaveNicho({ nicho: txt(d.nicho, 80, 2) }), txt(d.canal, 20, 2), { id: txt(d.id ?? 'propria', 40), nome: txt(d.nome ?? 'Minha abordagem', 80), texto: txt(d.texto, 1200, 5) }); return { ok: true };
      case 'GET ajustes': return this.ajustes();
      case 'PUT ajustes': { soTela(); const L = rl.l, ok: Record<string, (v: any) => any> = { nome: (v) => txt(v, 40, 1), marca: (v) => txt(v, 40, 1), remetente: (v) => txt(v, 60), modelo: (v) => (v ? (/^[a-z0-9.\-[\]]{2,60}$/i.test(v) ? v : (() => { throw new Recusa('Nome de modelo inválido.', 400); })()) : null), movimento: (v) => (['sistema', 'completo', 'reduzido'].includes(v) ? v : 'sistema'), ritmo_demo: (v) => num(v, 0, 2, 1), paralelo: (v) => Math.round(num(v, 1, 6, 3)), max_chamadas: (v) => Math.round(num(v, 1, 500, 40)), max_usd: (v) => (typeof v === 'number' && v > 0 ? v : null), tour: Boolean }; for (const [k, v] of Object.entries(d)) if (ok[k]) L.ajusta(k, ok[k](v)); return this.ajustes(); }
      case 'POST projetos': { soTela(); const b = lerBriefing(d.briefing), p = rl.m.criar(txt(d.nome || (b.site?.cliente ? `Site de ${b.site.cliente}` : `${b.nicho}${b.online ? '' : ` em ${b.cidade}`}`), 80, 2), b); rl.l.mudaProjeto(p.id, { aberto_em: agora() }); rl.c.ativarFila(p.id); return { id: p.id }; }
      case 'POST legado': soTela(); return importarLegado(rl.l, rl.m, d);
      case 'GET copia': { soTela(); const t = ['projetos', 'execucoes', 'tarefas', 'artefatos', 'comentarios', 'leads', 'decisoes', 'entregas', 'eventos', 'mensagens', 'respostas', 'lembretes', 'preferencias', 'padroes', 'resultados']; r.setHeader('content-disposition', `attachment; filename="estudio-copia-${agora().slice(0, 10)}.json"`); return { formato: 'estudio-das-sombras/copia@1', quando: agora(), tabelas: Object.fromEntries(t.map((x) => [x, rl.l.b.todos(`SELECT * FROM ${x}`)])) }; }
      case 'POST demonstracao/iniciar': soTela(); { const p = s.demo.iniciar(); s.demoLado.l.mudaProjeto(p.id, { aberto_em: agora() }); return { id: p.id }; }
      case 'POST demonstracao/acao': soTela(); s.demo.acao(txt(d.acao, 20, 2)); return { ok: true };
      case 'POST demonstracao/pular': soTela(); s.exDemo.pular(); return { ok: true };
      case 'POST demonstracao/reiniciar': soTela(); s.reiniciarDemo(); return { ok: true };
      case 'POST ganchos': return this.gancho(d);
      case 'POST encerrar': setTimeout(this.aoSair, 80); return { ok: true };
    }
    if ((c[0] === 'real' || c[0] === 'demo') && c[1]) return this.rotaDoLado(m, c, d, u, quem, r, s.lado(c[0]), soTela);
    throw new Recusa('Caminho não encontrado.', 404);
  }

  private rotaDoLado(m: string, c: string[], d: any, u: URL, quem: string, r: ServerResponse, x: Lado, soTela: () => void): unknown {
    const { l, m: mo, c: co, e } = x, [, tipo, id, acao] = c, k = `${m} ${tipo}${acao ? `/${acao}` : ''}`;
    const baixa = (nome: string, corpo: Buffer | string, ct: string) => { r.writeHead(200, { 'content-type': ct, 'content-disposition': `attachment; filename="${nome.normalize('NFD').replace(/[^\w.-]+/g, '-')}"`, 'cache-control': 'no-store' }); r.end(corpo); return undefined; };
    switch (k) {
      case 'GET projetos': { const i = l.instantaneo(id); if (l.modo === 'demo' && id === DEMO_ID) i.demo = this.s.demo.estado(); return { ...i, conexao: this.s.lig.atual, conectores: e.conectores.map(({ entregar, ...y }) => y) }; }
      case 'POST projetos/abrir': l.projeto(id); l.mudaProjeto(id, { aberto_em: agora() }); return { ok: true };
      case 'POST projetos/fila': l.projeto(id); if (d.ativa) co.ativarFila(id); else co.pausarFila(id); return { ok: true };
      case 'POST projetos/conversa': { const t = txt(d.texto, 1000, 1), p = l.projeto(id), con = this.s.lig.atual.situacao === 'conectado', f = entender(t, { l, m: mo, pid: id, conectado: con, fila: (a) => (a ? co.ativarFila(id) : co.pausarFila(id)) }); if (f.chamar) { mo.perguntar(id, 'D00', t); return { pensando: true, acoes: [] }; } l.diz(id, 'voce', 'D00', t); l.diz(id, 'D00', 'voce', f.texto, f.acoes); return { texto: f.texto, acoes: f.acoes }; }
      case 'POST projetos/perguntar': { const a = txt(d.agente, 4, 2); if (!POR_ID[a]) throw new Recusa('Especialista desconhecido.', 400); return { tarefa_id: mo.perguntar(id, a, txt(d.texto, 1000, 2)).id }; }
      case 'POST projetos/importar': { const ls = typeof d.csv === 'string' ? limparLista(lerCSV(d.csv)) : limparLista(Array.isArray(d.lista) ? d.lista : []); const n = mo.importarLista(id, ls); co.ativarFila(id); return { recebidas: n }; }
      case 'POST projetos/turno': soTela(); co.iniciarTurno(id, Number(d.minutos), Number(d.tarefas)); return { ok: true };
      case 'DELETE projetos/turno': soTela(); co.encerrarTurno(id, 'Você encerrou o turno.'); return { ok: true };
      case 'PUT projetos/limites': { soTela(); const p = l.projeto(id), z = p.briefing.limites; l.mudaProjeto(id, { briefing: { ...p.briefing, limites: { paralelo: Math.round(num(d.paralelo, 1, 6, z.paralelo)), max_chamadas: Math.round(num(d.max_chamadas, 1, 500, z.max_chamadas)), max_usd: d.max_usd === null ? null : typeof d.max_usd === 'number' && d.max_usd > 0 ? d.max_usd : z.max_usd } } }); l.evento({ tipo: 'projeto', projeto_id: id, resumo: 'Você mudou os limites do projeto.' }); return { ok: true }; }
      case 'POST projetos/esquecer': { soTela(); const x = l.esquece(l.projeto(id), txt(d.id, 60, 2)); l.evento({ tipo: 'projeto', projeto_id: id, resumo: `Preferência esquecida: "${x.texto.slice(0, 80)}".` }); return { ok: true }; }
      case 'POST projetos/site': { soTela(); const t = mo.pedirSite(id, txt(d.lead_id, 60, 2)); co.ativarFila(id); return { tarefa_id: t.id }; }
      case 'POST projetos/arquivar': soTela(); co.pausarFila(id, 'Projeto arquivado.'); l.mudaProjeto(id, { arquivado: true }); return { ok: true };
      case 'GET projetos/csv': { const cab = ['empresa', 'cidade', 'uf', 'bairro', 'nicho', 'canal', 'situacao_do_site', 'site', 'sinal', 'sinal_confirmado', 'nota', 'etapa', 'proxima_acao', 'restricoes', 'fontes', 'duplicata_de'], ls = l.leads(id); return baixa(`fichas-${l.projeto(id).nome}.csv`, `\uFEFF${[cab.join(','), ...ls.map((y) => [y.empresa, y.cidade, y.uf, y.bairro, y.nicho, y.rota?.canal || y.canal, ROTULO_SITE[y.site], y.site_url, y.sinal?.texto ?? '', y.sinal?.confirmado ? 'sim' : 'não', y.nota?.total ?? '', ROTULO_ETAPA[y.etapa], y.proxima_acao, y.restricoes.join(' '), y.fontes.map((f) => `${f.titulo} ${f.url} (${f.data})`).join(' | '), y.duplicata_de ? l.lead(y.duplicata_de).empresa : ''].map(celulaCSV).join(','))].join('\r\n')}`, 'text/csv; charset=utf-8'); }
      case 'GET projetos/fila': return l.tarefas(id).filter((t) => ['Na fila', 'Executando', 'Pausado', 'Bloqueado', 'Falhou'].includes(t.estado)).map((t) => ({ id: t.id, agente: t.agente_id, subagente: POR_ID[t.agente_id]?.tecnico ?? null, titulo: t.titulo, estado: t.estado, motivo: t.motivo, por_codigo: mo.ehCodigo(t, l.projeto(id).briefing) }));
      case 'GET artefatos': { const a = l.artefato(id); return { ...a, serie_completa: l.serie(a.projeto_id, a.serie), comentarios: l.comentarios(a.projeto_id).filter((y) => l.serie(a.projeto_id, a.serie).some((z) => z.id === y.artefato_id)) }; }
      case 'POST artefatos/ajuste': { soTela(); const a = l.artefato(id), y = mo.ajustar(id, txt(d.comentario, 1200, 3), ['projeto', 'nicho'].includes(d.salvar) ? d.salvar : null); co.ativarFila(a.projeto_id); return { tarefa_id: y.tarefa.id, agente_id: y.tarefa.agente_id }; }
      case 'POST artefatos/sonda': { soTela(); const ms = (Array.isArray(d.medidas) ? d.medidas : []).slice(0, 4).map((y: any) => { const est = Math.round(num(y.estouro, 0, 9999, 0)), er = (Array.isArray(y.erros) ? y.erros : []).slice(0, 5).map((z: unknown) => String(z).slice(0, 160)); return { largura: Math.round(num(y.largura, 200, 4000, 0)), estouro: est, erros: er, pequenos: Math.round(num(y.pequenos, 0, 999, 0)), ok: est <= 1 && !er.length }; }); if (ms.length < 2) throw new Recusa('Faltou medir as duas larguras.', 400); return { registrado: !!mo.sonda(id, ms) }; }
      case 'GET artefatos/zip': { const a = l.artefato(id); if (!Array.isArray(a.conteudo?.arquivos)) throw new Recusa('Esta entrega não tem arquivos.', 400); return baixa(`${a.titulo}-v${a.versao}.zip`, zip([...a.conteudo.arquivos, { caminho: 'LEIA-ME.txt', conteudo: `${a.titulo}, versão ${a.versao}\r\nGerado em ${a.criado_em}\r\n\r\nPendências:\r\n${(a.conteudo.pendencias ?? []).map((y: string) => `- ${y}`).join('\r\n') || 'Nenhuma.'}\r\n\r\nBaixar este arquivo não publica o site.\r\n` }]), 'application/zip'); }
      case 'POST tarefas/pausar': return co.pausar(id);
      case 'POST tarefas/retomar': { const t = mo.retomarTarefa(id); if (!l.projeto(t.projeto_id).fila_ativa) co.ativarFila(t.projeto_id); return t; }
      case 'POST tarefas/cancelar': return mo.cancelar(id);
      case 'GET tarefas/pedido': return exportarPedido(l, l.tarefa(id), this.s.o.raiz);
      case 'POST tarefas/assumir': { const t = l.vai(id, 'Executando', { resumo: 'O Diretor assumiu a tarefa dentro do Claude Code.', dados: { manual: true } }); this.assumidas.set(t.id, POR_ID[t.agente_id]?.tecnico ?? ''); return exportarPedido(l, t, this.s.o.raiz); }
      case 'POST tarefas/resultado': { const t = l.tarefa(id), y = d?.resposta ?? d; if (d?.tarefa_id && d.tarefa_id !== id) throw new Recusa('Este resultado é de outra tarefa.', 400); if (t.estado === 'Na fila') l.vai(id, 'Executando', { resumo: 'Resultado manual recebido. Conferindo.', dados: { manual: true } }); this.assumidas.delete(id); const f = mo.registrar(id, y); if (f.estado === 'Na fila' || f.estado === 'Falhou') throw new Recusa(`O resultado não passou na conferência. ${((f.entrada as any).problemas ?? [f.motivo]).slice(0, 4).join(' ')}`, 422); return { estado: f.estado, artefato_id: f.artefato_id }; }
      case 'GET decisoes': { const y = l.decisao(id); return { ...y, artefato: y.artefato_id ? l.artefato(y.artefato_id) : null, serie_completa: y.serie ? l.serie(y.projeto_id, y.serie) : [], lead: y.lead_id ? l.lead(y.lead_id) : null, conformidade: y.serie ? (l.ultimo(y.projeto_id, y.serie.replace(/^msg:/, 'conformidade:'))?.conteudo ?? null) : null }; }
      case 'POST decisoes/aprovar': { soTela(); const y = mo.aprovar(id, { versao: Number(d.versao), hash: String(d.hash), canal: String(d.canal), destino: String(d.destino) }); if (l.modo === 'demo') co.ativarFila(y.decisao.projeto_id); return { estado: y.decisao.estado, repetida: y.repetida }; }
      case 'POST decisoes/editar': { soTela(); const a = mo.editar(id, txt(d.texto, 1200, 5)); co.ativarFila(a.projeto_id); return { artefato_id: a.id, versao: a.versao }; }
      case 'POST decisoes/devolver': { soTela(); const y = l.decisao(id); if (!y.artefato_id) throw new Recusa('Esta decisão não tem material para devolver.'); const t = mo.ajustar(y.artefato_id, txt(d.comentario, 1200, 3), ['projeto', 'nicho'].includes(d.salvar) ? d.salvar : null); co.ativarFila(y.projeto_id); return { agente_id: t.tarefa.agente_id }; }
      case 'POST decisoes/descartar': soTela(); mo.descartar(id); return { ok: true };
      case 'POST decisoes/duplicata': soTela(); mo.resolverDuplicata(id, !!d.mesma); return { ok: true };
      case 'POST decisoes/responder': soTela(); mo.responderPergunta(id, txt(d.texto, 600, 2)); return { ok: true };
      case 'POST decisoes/informar': soTela(); return { registrado: e.informarEnvio(id) };
      case 'POST entregas/conferir': soTela(); e.reconciliar(id, !!d.saiu); return { ok: true };
      case 'POST entregas/tentar': soTela(); return Promise.resolve(e.tentarDeNovo(id)).then(() => ({ ok: true }));
      case 'GET leads': return l.lead(id);
      case 'POST leads/promover': { soTela(); mo.promover(id); co.ativarFila(l.lead(id).projeto_id); return { ok: true }; }
      case 'POST leads/resposta': { soTela(); const y = mo.responder(id, txt(d.texto, 2000, 2), 'colada'); co.ativarFila(y.projeto_id); return { id: y.id }; }
      case 'POST leads/reuniao': { soTela(); const y = l.lead(id); l.b.roda(`UPDATE resultados SET desfecho = 'reuniao', desfecho_em = ? WHERE projeto_id = ? AND lead_id = ?`, agora(), y.projeto_id, id); l.registraLead(id, 'Reunião marcada.', { proxima_acao: 'Preparar a reunião' }); return { ok: true }; }
    }
    throw new Recusa('Caminho não encontrado.', 404);
  }

  // ---------- Diretor dentro do Claude Code ----------
  private assumidas = new Map<string, string>();
  /** Eventos reais de SubagentStart e SubagentStop, ligados à tarefa que o Diretor assumiu. */
  private gancho(d: any) {
    const ev = String(d.evento ?? ''), ag = String(d.agente ?? ''); if (!['SubagentStart', 'SubagentStop'].includes(ev) || !/^estudio-[a-z0-9-]+$/.test(ag)) throw new Recusa('Evento desconhecido.', 400);
    const id = [...this.assumidas].filter(([, a]) => a === ag).map(([t]) => t)[0]; if (!id) return { ligado: false };
    const { l, m } = this.s.real, t = l.tarefa(id), ref = String(d.agent_id ?? '').slice(0, 80); if (t.estado !== 'Executando') { this.assumidas.delete(id); return { ligado: false }; }
    if (ev === 'SubagentStart') { l.anota(t, 'Subagente começou no Claude Code.', { gancho: ev, agent_id: ref }); return { ligado: true, tarefa_id: id }; }
    l.anota(t, 'Subagente terminou. Conferindo a entrega.', { gancho: ev, agent_id: ref });
    const s = String(d.mensagem ?? ''), j = s.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1] ?? s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1); try { const f = m.registrar(id, JSON.parse(j)); this.assumidas.delete(id); return { ligado: true, tarefa_id: id, estado: f.estado }; } catch { return { ligado: true, tarefa_id: id, estado: 'Executando', falta: 'Entregue o resultado com: node estudio.mjs entregar' }; }
  }
  /** Uma chamada mínima, só quando você pede. Confirma login e modelo. */
  private async testarConexao() {
    const { rodar } = await import('./conexao.ts'), s = this.s.lig, r = s.atual.recursos, a = ['-p', 'Responda só: pronto', '--output-format', 'json', '--max-turns', '1', ...(r.ferramentas ? ['--tools', ''] : []), ...(r.sem_sessao ? ['--no-session-persistence'] : []), ...(r.mcp_fechado ? ['--strict-mcp-config'] : []), ...(r.ajustes ? ['--settings', '{"disableAllHooks":true}'] : [])], mod = this.s.real.l.ajuste<string | null>('modelo', null); if (mod) a.push('--model', mod);
    const x = await rodar(s.comando!, a, 90_000, { ...process.env, ESTUDIO_SESSAO_FILHA: '1' }); let j: any = null; try { j = JSON.parse(x.saida); } catch { /* sem resposta legível */ }
    if (j && !j.is_error) s.marca({ situacao: 'conectado', autenticado: true, motivo: 'Testado com uma chamada real.', modelo: Object.keys(j.modelUsage ?? {})[0] ?? null, testada_em: agora() }); else s.marca({ situacao: 'desconectado', motivo: `O teste falhou: ${String(j?.result ?? x.erro ?? 'sem resposta').slice(0, 160)}` });
    return s.atual;
  }
}
