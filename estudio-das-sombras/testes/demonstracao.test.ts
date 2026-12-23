import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Estudio } from '../servidor/estudio.ts';
import { Estudio as E } from '../servidor/estudio.ts';
import { DEMO_ID } from '../demo/dados.ts';
import { diferenca } from '../compartilhado/texto.ts';
import { abrir, ate, pasta, RAIZ } from './auxiliares/ajuda.ts';

describe('demonstração de ponta a ponta', () => {
  let s: Estudio; const dados = pasta(); const l = () => s.demoLado.l, passo = (n: number, acao?: string) => ate(() => { const e = s.demo.estado(); return e.passo === n && !e.ocupado && (!acao || e.acao === acao); }, 8000, `passo ${n} ${acao}: ${JSON.stringify(s.demo.estado())}`);
  beforeAll(async () => { s = await abrir({ dados }); }); afterAll(() => s.fechar());
  const pend = () => l().decisoes(DEMO_ID).filter((d) => d.estado === 'pendente');

  it('Yara verifica as skills antes de Hugo fechar o plano, e nada roda antes disso', async () => {
    s.demo.iniciar(); await passo(2, 'importar'); const ini = l().eventos(DEMO_ID, 0, 999).filter((e) => e.estado === 'Executando' && e.tipo === 'estado').map((e) => e.agente_id); expect(ini).toEqual(['S02', 'S01']);
  });
  it('quatro fichas viram três e só uma avança', async () => {
    s.demo.acao('importar'); await passo(3, 'ajustar'); const ls = l().leads(DEMO_ID), v = ls.filter((x) => !x.duplicata_de); expect(ls).toHaveLength(4); expect(v).toHaveLength(3);
    const et = Object.fromEntries(v.map((x) => [x.empresa, x.etapa])); expect(et).toEqual({ 'Forno da Várzea': 'em_abordagem', 'Maré de Queijo': 'fora_do_filtro', 'Massa do Capibaribe': 'incompleto' });
    expect(v.find((x) => x.empresa === 'Forno da Várzea')!.nota!.total).toBe(9); const res = l().ultimo(DEMO_ID, 'resumo:geral')!.conteudo; expect(res.fecha).toBe(true); expect(res.quantidades).toMatchObject({ encontradas: 4, duplicadas: 1, aprovadas: 1, fora_do_filtro: 1, sem_dados: 1 });
  });
  it('a pasta passa por todas as mesas de Teo até Bia', () => { const f = l().eventos(DEMO_ID, 0, 999).filter((e) => e.dados.pasta).map((e) => e.agente_id); for (const a of ['L05', 'L04', 'L06', 'L03', 'A01', 'A02']) expect(f).toContain(a); expect(f.indexOf('L05')).toBeLessThan(f.indexOf('L03')); expect(f.indexOf('L03')).toBeLessThan(f.indexOf('A01')); expect(f.indexOf('A01')).toBeLessThan(f.indexOf('A02')); });
  it('o ajuste cria versão nova, derruba a aprovação antiga e só refaz o afetado', async () => {
    const d = pend()[0], antes = l().artefato(d.artefato_id!), n = l().tarefas(DEMO_ID).length; s.demoLado.m.ajustar(d.artefato_id!, 'Deixa mais curto e termina com uma pergunta'); await passo(4, 'aprovar');
    const nova = pend()[0], dep = l().artefato(nova.artefato_id!); expect(l().decisao(d.id).estado).toBe('invalidada'); expect(dep.versao).toBeGreaterThan(antes.versao); expect(dep.conteudo.texto.length).toBeLessThan(antes.conteudo.texto.length); expect(dep.conteudo.texto).toMatch(/\?$/); expect(diferenca(antes.conteudo.texto, dep.conteudo.texto).some((x) => x.tipo === 'sai')).toBe(true);
    expect(l().tarefas(DEMO_ID).slice(n).map((t) => t.tipo)).toEqual(['mensagem', 'tom', 'conformidade', 'aprovacao']); expect(l().comentarios(DEMO_ID)[0].resolvido_em).toBeTruthy(); expect(() => s.demoLado.m.aprovar(d.id, { ...d, versao: d.versao! } as any)).toThrow(/mudou/);
  });
  it('envio simulado sai uma vez só, mesmo com clique duplo', async () => {
    const d = pend()[0], c = { versao: d.versao!, hash: d.hash, canal: d.canal, destino: d.destino }; expect(s.demoLado.m.aprovar(d.id, c).repetida).toBe(false); expect(s.demoLado.m.aprovar(d.id, c).repetida).toBe(true); await passo(4, 'resposta');
    const e = l().entregas(DEMO_ID); expect(e).toHaveLength(1); expect(e[0]).toMatchObject({ estado: 'confirmada', conector: 'simulado' }); expect(e[0].comprovante.simulado).toBe(true); expect(l().lembretes(DEMO_ID)[0].estado).toBe('ativo');
  });
  it('a resposta suspende o lembrete e volta para aprovação', async () => { s.demo.acao('resposta'); await passo(5, 'site'); expect(l().lembretes(DEMO_ID)[0].estado).toBe('suspenso'); await ate(() => pend().length === 1); expect(pend()[0].titulo).toBe('Resposta para Forno da Várzea'); });
  it('monta o site e só termina depois do teste no navegador', async () => {
    s.demo.acao('site'); await passo(5, 'previa'); const x = s.demo.lead()!, site = l().ultimo(DEMO_ID, `site:site-${x.id}`)!; expect(site.conteudo.arquivos.map((a: any) => a.caminho)).toEqual(['index.html', 'estilo.css', 'script.js', 'movimento.css', 'movimento.js']); expect(site.conteudo.arquivos[0].conteudo).toContain('movimento.js');
    const qa = l().ultimo(DEMO_ID, `qa:site-${x.id}`)!.conteudo; expect(qa.verificacoes.filter((v: any) => !v.ok)).toEqual([]); s.demoLado.m.sonda(site.id, [{ largura: 390, ok: true, estouro: 0, erros: [], pequenos: 0 }, { largura: 1366, ok: true, estouro: 0, erros: [], pequenos: 0 }]); await passo(6, 'previa');
    expect(l().tarefas(DEMO_ID).filter((t) => !['Concluído', 'Cancelado', 'Aguardando aprovação'].includes(t.estado))).toEqual([]);
  });
  it('fechar e abrir mantém tudo; reiniciar apaga só a demonstração', async () => {
    const antes = l().instantaneo(DEMO_ID); s.real.l.criaProjeto({ nome: 'Real', briefing: antes.projeto.briefing }); s.fechar(); s = await E.abrir({ raiz: RAIZ, dados, conectores: [], ritmo: 0 });
    const dep = l().instantaneo(DEMO_ID); expect(dep.artefatos).toEqual(antes.artefatos); expect(dep.comentarios).toEqual(antes.comentarios); expect(dep.tarefas.length).toBe(antes.tarefas.length); expect(s.demo.estado().passo).toBe(6); expect(dep.projeto.fila_ativa).toBe(false);
    expect(s.real.l.resultados('pizzarias', 'whatsapp')).toEqual([]); expect(s.real.l.projetos()).toHaveLength(1); s.reiniciarDemo(); expect(s.demo.existe()).toBe(false); expect(s.real.l.projetos()).toHaveLength(1);
  });
});
