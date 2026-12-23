import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { request } from 'node:http';
import type { Estudio } from '../servidor/estudio.ts';
import { Porta } from '../servidor/http.ts';
import { DEMO_ID } from '../demo/dados.ts';
import { abrir, ate, FALSO, pasta } from './auxiliares/ajuda.ts';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

let s: Estudio, p: Porta, base = '', cookie = '';
beforeEach(async () => { const pub = join(pasta(), 'cliente'); mkdirSync(pub, { recursive: true }); writeFileSync(join(pub, 'index.html'), '<!doctype html><title>x</title>'); process.env.ESTUDIO_CLAUDE_BIN = '/nao/existe'; s = await abrir(); p = new Porta(s, pub, '1.0.0'); base = `http://127.0.0.1:${await p.abrir(0)}`; cookie = (await fetch(base)).headers.get('set-cookie')!.split(';')[0]; });
afterEach(async () => { await p.fechar(); s.fechar(); delete process.env.ESTUDIO_CLAUDE_BIN; });
const tela = async (m: string, c: string, d?: any, h: Record<string, string> = {}) => { const r = await fetch(`${base}/api/${c}`, { method: m, headers: { cookie, origin: base, 'content-type': 'application/json', ...h }, body: m === 'GET' ? undefined : JSON.stringify(d ?? {}) }); return { c: r.status, d: await r.json().catch(() => null) as any }; };
const cli = (m: string, c: string, d?: any) => tela(m, c, d, { cookie: '', origin: '', authorization: `Bearer ${p.ferramenta}` });
const cru = (h: Record<string, string>, caminho = '/api/saude') => new Promise<number>((ok) => { const u = new URL(base); request({ host: u.hostname, port: u.port, path: caminho, headers: h }, (r) => { r.resume(); ok(r.statusCode!); }).end(); });

describe('proteção da porta local', () => {
  it('escuta só neste computador e recusa outro nome de host', async () => { expect((p.servidor.address() as any).address).toBe('127.0.0.1'); expect(await cru({ host: 'site-malicioso.example' })).toBe(403); expect(await cru({ host: new URL(base).host })).toBe(200); });
  it('exige sessão e origem', async () => { expect((await fetch(`${base}/api/inicio`)).status).toBe(401); expect((await tela('GET', 'inicio')).c).toBe(200); expect((await tela('POST', 'demonstracao/iniciar', {}, { origin: 'http://outro.example' })).c).toBe(403); expect((await tela('POST', 'demonstracao/iniciar', {}, { 'sec-fetch-site': 'cross-site' })).c).toBe(403); expect((await fetch(`${base}/api/demonstracao/iniciar`, { method: 'POST', headers: { cookie, origin: base, 'content-type': 'text/plain' }, body: '{}' })).status).toBe(415); });
  it('o cookie não é lido por script e não vai a outro site', async () => { const c = (await fetch(base)).headers.get('set-cookie')!; expect(c).toMatch(/HttpOnly/); expect(c).toMatch(/SameSite=Strict/); });
  it('não serve arquivo fora da pasta da interface', async () => { expect(await cru({ host: new URL(base).host }, '/..%2f..%2f..%2fetc%2fpasswd')).not.toBe(200); expect((await fetch(`${base}/package.json`)).status).toBe(404); expect(await cru({ host: new URL(base).host }, '/%E0%A4%A')).toBe(400); });
  it('a ferramenta lê a fila, mas não aprova, não envia e não muda ajustes', async () => {
    await tela('POST', 'demonstracao/iniciar'); await ate(() => s.demo.estado().acao === 'importar'); await tela('POST', 'demonstracao/acao', { acao: 'importar' }); const d = await ate(() => s.demoLado.l.decisoes(DEMO_ID).find((x) => x.estado === 'pendente')); const c = { versao: d.versao, hash: d.hash, canal: d.canal, destino: d.destino };
    expect((await cli('GET', `demo/projetos/${DEMO_ID}`)).c).toBe(200); expect((await cli('GET', `demo/projetos/${DEMO_ID}/fila`)).c).toBe(200); for (const x of ['aprovar', 'editar', 'descartar', 'informar', 'devolver']) expect((await cli('POST', `demo/decisoes/${d.id}/${x}`, { ...c, texto: 'a', comentario: 'abc' })).c, x).toBe(403); expect((await cli('PUT', 'ajustes', { marca: 'X' })).c).toBe(403); expect((await cli('POST', 'projetos', {})).c).toBe(403);
    expect((await tela('POST', `demo/decisoes/${d.id}/aprovar`, { ...c, hash: 'errado' })).c).toBe(409); expect(s.demoLado.l.entregas(DEMO_ID)).toEqual([]);
  });
  it('a prévia roda isolada, sem rede e sem acesso à API', async () => {
    const a = s.demoLado.l; s.demo.iniciar(); const x = a.criaArtefato({ projeto_id: DEMO_ID, agente_id: 'S07', serie: 'site:x', tipo: 'codigo', titulo: 'Site', resumo: '', conteudo: { arquivos: [{ caminho: 'index.html', conteudo: '<html><head></head><body>oi</body></html>' }], pendencias: ['Confirmar'] } }), r = await fetch(`${base}/previa/${x.id}/index.html`), csp = r.headers.get('content-security-policy')!;
    expect(csp).toMatch(/connect-src 'none'/); expect(csp).toMatch(/sandbox allow-scripts allow-forms$/); expect(csp).not.toMatch(/allow-same-origin/); expect(await r.text()).toBe('<html><head></head><body>oi</body></html>'); expect(await (await fetch(`${base}/previa/${x.id}/?sonda=1`)).text()).toContain('postMessage'); expect((await fetch(`${base}/previa/${x.id}/../../api/inicio`)).status).not.toBe(200);
    const z = Buffer.from(await (await fetch(`${base}/api/demo/artefatos/${x.id}/zip`, { headers: { cookie } })).arrayBuffer()); expect(z.subarray(0, 4).toString('latin1')).toBe('PK\x03\x04'); expect(z.includes('LEIA-ME.txt')).toBe(true);
  });
});
describe('caminhos do menu e do Claude Code', () => {
  const novo = { nome: '', briefing: { objetivo: 'leads', nicho: 'Lojas de aquário', cidade: 'Olinda', uf: 'pe', oferta: 'Loja virtual', publico: '', meta_leads: 5, filtros: { site_nao_localizado: true }, canal: 'whatsapp', remetente: { nome: 'Duda', marca: 'Heaven' }, limites: {} } };
  it('confere o briefing e guarda a preferência no lugar certo', async () => {
    expect((await tela('POST', 'projetos', { briefing: { ...novo.briefing, cidade: '' } })).d.erro).toMatch(/cidade e a UF/); expect((await tela('POST', 'projetos', { briefing: { ...novo.briefing, objetivo: 'abordagens' } })).d.erro).toMatch(/ao menos uma empresa/); expect((await tela('POST', 'projetos', novo)).c).toBe(200); expect(s.real.l.projetos()[0]).toMatchObject({ nome: 'Lojas de aquário em Olinda', briefing: { uf: 'PE', nicho_id: null } });
    const g = async (nicho: string, canal = 'whatsapp') => (await tela('POST', 'sugestao', { nicho, oferta: 'pedido', canal, remetente: novo.briefing.remetente })).d; await tela('PUT', 'padrao', { nicho: 'Pizzarias', canal: 'whatsapp', nome: 'A minha', texto: 'Oi! Aqui é [nome], da [marca]. Posso perguntar uma coisa?' }); expect((await g('Pizzarias')).recomendada).toMatchObject({ nome: 'A minha', texto: 'Oi! Aqui é Duda, da Heaven. Posso perguntar uma coisa?' }); expect((await g('Pizzarias', 'direct')).padrao).toBe(false); expect((await g('Salões de beleza')).padrao).toBe(false);
  });
  it('liga SubagentStart e SubagentStop à tarefa assumida', async () => {
    const id = (await tela('POST', 'projetos', novo)).d.id, t = await ate(() => s.real.l.porChave(id, 'perfil:geral')); expect((await cli('POST', 'ganchos', { evento: 'SubagentStart', agente: 'estudio-l01-lia', agent_id: 'x' })).d.ligado).toBe(false);
    expect((await cli('POST', `real/tarefas/${t.id}/assumir`)).d.subagente).toBe('estudio-l01-lia'); expect((await cli('POST', 'ganchos', { evento: 'SubagentStart', agente: 'estudio-l01-lia', agent_id: 'ag-1' })).d).toMatchObject({ ligado: true, tarefa_id: t.id });
    const env = { situacao: 'concluido', relato: { fiz: 'Defini o perfil.', falta: '', depende_de: '' }, fontes: [], entrega: { perfil_ideal: 'a', territorio: 'b', sinais: ['c'], exclusoes: [], buscas: ['d'], exemplo_aceito: 'e', exemplo_recusado: 'f', fatos: [], suposicoes: [] } }; const r = (await cli('POST', 'ganchos', { evento: 'SubagentStop', agente: 'estudio-l01-lia', agent_id: 'ag-1', mensagem: `Pronto.\n\`\`\`json\n${JSON.stringify(env)}\n\`\`\`` })).d;
    expect(r).toMatchObject({ ligado: true, estado: 'Concluído' }); expect(s.real.l.eventos(id).filter((e) => e.dados.gancho).map((e) => e.dados.gancho)).toEqual(['SubagentStart', 'SubagentStop']);
  });
  it('importa o jogo antigo sem repetir', async () => { const d = { formato: 'estudio-das-sombras/jogo-antigo@1', progresso: { camp: { id: 1, nicho: 'Hamburgueria', cidade: 'Olinda', oferta: 'Site com botão de WhatsApp', ab: ['Direto', 'Canal próprio', 'Oi! Texto antigo?', '', ''] } }, entregas: { planejador: { txt: '### Plano' }, caca_skills: { txt: 'Lista' }, desconhecido: { txt: 'x' } } }; const r = (await tela('POST', 'legado', d)).d; expect(r.entregas).toBe(2); expect(s.real.l.projeto(r.projeto_id).briefing).toMatchObject({ nicho_id: 'hamburguerias', abordagem: { personalizada: true } }); expect(s.real.l.projeto(r.projeto_id).fila_ativa).toBe(false); expect((await tela('POST', 'legado', d)).c).toBe(409); expect((await tela('POST', 'legado', { a: 1 })).c).toBe(400); });
  it('conferir equipe lê as 30 posições sem chamar o modelo', async () => { const r = (await tela('GET', 'equipe')).d; expect(r.posicoes).toHaveLength(30); expect(r.totais).toMatchObject({ testados: 0, executando: 0 }); expect(r.posicoes.filter((x: any) => x.disponivel).every((x: any) => !x.motivo)).toBe(true); void FALSO; });
  it('exporta CSV protegido', async () => { await tela('POST', 'demonstracao/iniciar'); await ate(() => s.demo.estado().acao === 'importar'); await tela('POST', 'demonstracao/acao', { acao: 'importar' }); await ate(() => s.demo.estado().acao === 'ajustar'); const t = await (await fetch(`${base}/api/demo/projetos/${DEMO_ID}/csv`, { headers: { cookie } })).text(); expect(t.split('\r\n')).toHaveLength(5); expect(t).toContain("'@maredequeijo.exemplo"); });
});
