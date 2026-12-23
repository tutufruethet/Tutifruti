import { describe, expect, it } from 'vitest';
import { conferirTexto, paraCanal, sugerir } from '../compartilhado/abordagem.ts';
import { AGENTES, NICHOS, SALAS } from '../compartilhado/catalogo.ts';
import { canalNormal, celulaCSV, compara, dominio, lerCSV, pontuar } from '../compartilhado/leads.ts';
import { podeIr } from '../compartilhado/maquina.ts';
import { camposVazios, diferenca } from '../compartilhado/texto.ts';
import { CONTRATOS, envelope, validar } from '../compartilhado/contratos.ts';
import { ETAPAS, etapasDoPlano } from '../compartilhado/fluxo.ts';
import type { Lead } from '../compartilhado/tipos.ts';
import { briefing } from './auxiliares/ajuda.ts';

const r = { nome: 'Duda', marca: 'Heaven' }, hoje = new Date().toISOString().slice(0, 10);
const lead = (m: Partial<Lead> = {}): Lead => ({ id: 'l1', projeto_id: 'p', empresa: 'Forno', cidade: 'Recife', uf: 'PE', bairro: '', nicho: 'Pizzarias', canal: '@forno', dominio: '', fontes: [{ titulo: 'a', url: '/a', data: hoje }, { titulo: 'b', url: '/b', data: hoje }], origem: '', site: 'nao_localizado', site_url: '', atividade: 'confirmada', confirmado: true, incertezas: [], sinal: { texto: 's', evidencia: 'e', fonte: '/a', confirmado: true }, hipotese: '', rota: { funcao: 'f', canal: 'WhatsApp', verificado: true, fonte: '/a' }, nota: null, segmento: '', restricoes: [], historico: [], etapa: 'verificado', proxima_acao: '', duplicata_de: null, ambigua_com: null, lote: 'lote-1', ...m });

describe('catálogo', () => {
  it('tem 30 especialistas, 3 salas com 10 mesas, sem contar o Diretor', () => {
    expect(AGENTES).toHaveLength(30); expect(new Set(AGENTES.map((a) => a.id)).size).toBe(30); expect(new Set(AGENTES.map((a) => a.tecnico)).size).toBe(30);
    for (const s of SALAS) expect(AGENTES.filter((a) => a.sala === s.id).map((a) => a.mesa).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(AGENTES.some((a) => a.id === 'D00')).toBe(false);
  });
  it('toda etapa do fluxo tem especialista e contrato', () => { expect(new Set(ETAPAS.map((e) => e.agente)).size).toBe(30); for (const e of ETAPAS) expect(CONTRATOS[e.tipo], e.tipo).toBeDefined(); });
});
describe('nota de 0 a 10', () => {
  it('soma as quatro parcelas', () => { const n = pontuar(lead(), briefing()); expect(n.parcelas).toEqual({ aderencia: 3, oportunidade: 3, evidencias: 2, canal: 2 }); expect(n.total).toBe(10); expect(n.faixa).toBe('priorizar'); });
  it('dado desconhecido vale zero', () => { const n = pontuar(lead({ sinal: null, rota: null, canal: '', fontes: [] }), briefing()); expect(n.parcelas).toEqual({ aderencia: 3, oportunidade: 0, evidencias: 0, canal: 0 }); expect(n.faixa).toBe('arquivar'); });
  it('recusa, duplicata e filtro valem mais que a nota', () => { expect(pontuar(lead({ restricoes: ['recusou'] }), briefing()).faixa).toBe('arquivar'); expect(pontuar(lead({ duplicata_de: 'x' }), briefing()).prevalece).toMatch(/mesma empresa/); expect(pontuar(lead({ site: 'encontrado' }), briefing()).prevalece).toMatch(/site verificado/); expect(pontuar(lead({ site: 'encontrado' }), briefing({ filtros: { site_nao_localizado: false, excluir: [] } })).faixa).toBe('priorizar'); });
  it('duas citações da mesma página contam uma vez', () => { expect(pontuar(lead({ fontes: [{ titulo: 'a', url: '/a', data: hoje }, { titulo: 'b', url: '/a', data: hoje }] }), briefing()).parcelas.evidencias).toBe(1); });
});
describe('duplicatas', () => {
  const f = (empresa: string, m = {}) => ({ empresa, cidade: 'Recife', canal: '', dominio: '', ...m });
  it('normaliza domínio e canal', () => { expect(dominio('https://www.Forno.com.br/cardapio')).toBe('forno.com.br'); expect(dominio('https://instagram.com/forno')).toBe(''); expect(canalNormal('https://instagram.com/Forno/')).toBe('ig:forno'); expect(canalNormal('+55 (81) 99999-1234')).toBe(canalNormal('81 99999-1234')); });
  it('une certeza e separa dúvida', () => { expect(compara(f('Forno da Várzea'), f('Forno da Varzea Pizzaria')).resultado).toBe('duplicada'); expect(compara(f('A', { dominio: 'x.com' }), f('B', { dominio: 'www.x.com' })).resultado).toBe('duplicada'); expect(compara(f('Forno', { dominio: 'a.com' }), f('Forno', { dominio: 'b.com' })).resultado).toBe('ambigua'); expect(compara(f('Forno Central Recife'), f('Forno Central')).resultado).toBe('ambigua'); expect(compara(f('Forno'), { ...f('Forno'), cidade: 'Olinda' }).resultado).toBe('diferente'); });
});
describe('biblioteca de abordagens', () => {
  const s = (nicho: string, oferta: string, canal: any = 'whatsapp', m = {}) => sugerir({ nicho, oferta, canal, remetente: r, ...m });
  it('repete o texto recomendado do briefing para pizzaria', () => { expect(s('Pizzarias', 'Site com cardápio e pedido pelo WhatsApp').recomendada.texto).toBe('Oi, pessoal! Aqui é Duda, da Heaven. Vi o cardápio nos destaques. Já pensaram em deixar o cliente escolher os sabores numa página e mandar o pedido montado pro WhatsApp?'); });
  it('muda com nicho, oferta e canal', () => { const a = s('Pizzarias', 'pedido'), b = s('Salões de beleza', 'agenda'), c = s('Pizzarias', 'agenda'), d = s('Pizzarias', 'pedido', 'email'); expect(b.recomendada.texto).toContain('botão pra pedir horário'); expect(new Set([a, b, c, d].map((x) => x.recomendada.texto)).size).toBe(4); expect(a.motivo).not.toBe(b.motivo); expect(d.recomendada.texto).toMatch(/^Assunto:/); });
  it('dá duas alternativas com objetivos diferentes', () => { for (const n of NICHOS) { const x = s(n.nome, n.oferta_padrao); expect(x.alternativas).toHaveLength(2); expect(new Set([x.recomendada, ...x.alternativas].map((k) => k.objetivo)).size).toBe(3); } });
  it('nicho livre vira hipótese editável', () => { const x = s('Lojas de aquário', 'Loja virtual'); expect(x.nicho_id).toBeNull(); expect(x.hipotese).toBe(true); expect(x.recomendada.texto).toContain('lojas de aquário'); });
  it('só deixa de ser hipótese com amostra real', () => { const k = { variante: 'permissao', contatos: 4, positivas: 4, recusas: 0, reunioes: 0, de: '01/12/2026', ate: '05/12/2026' }; expect(s('Pizzarias', 'pedido', 'whatsapp', { resultados: [k] }).hipotese).toBe(true); const g = s('Pizzarias', 'pedido', 'whatsapp', { resultados: [{ ...k, contatos: 12, positivas: 5 }] }); expect(g.hipotese).toBe(false); expect(g.recomendada.id).toBe('permissao'); expect(g.motivo).toContain('5 de 12'); });
  it('bloqueia campo vazio, promessa e prévia que não existe', () => { const g = (t: string) => conferirTexto(t, 'whatsapp', r).filter((c) => c.grave && !c.ok).map((c) => c.id); expect(g('Oi! Aqui é Duda, da Heaven. Vi a reforma de [ambiente]. Faz sentido?')).toEqual(['campos']); expect(g('Oi! Aqui é Duda, da Heaven. Vou dobrar as suas vendas?')).toEqual(['promessa']); expect(g('Oi! Aqui é Duda, da Heaven. Já fiz um site pra vocês, quer ver?')).toEqual(['previa']); expect(g('Oi, tudo bem?')).toEqual(['identidade']); expect(camposVazios('a [x] b [y z]')).toEqual(['x', 'y z']); });
  it('adapta ao canal sem perder quem fala', () => { for (const c of ['whatsapp', 'direct', 'email'] as const) expect(paraCanal('Oi! Sou Duda, da Heaven. Vi algo. Faz sentido?', c)).toContain('Heaven'); });
});
describe('texto, estados e contratos', () => {
  it('mostra o que saiu e o que entrou', () => { const d = diferenca('oi vocês tudo bem', 'oi tudo muito bem'); expect(d.filter((x) => x.tipo !== 'entra').map((x) => x.texto).join('')).toBe('oi vocês tudo bem'); expect(d.filter((x) => x.tipo !== 'sai').map((x) => x.texto).join('')).toBe('oi tudo muito bem'); });
  it('recusa pulo de estado', () => { expect(podeIr('Na fila', 'Concluído')).toBe(false); expect(podeIr('Concluído', 'Na fila')).toBe(false); expect(podeIr('Executando', 'Pausa solicitada')).toBe(true); });
  it('confere formato da entrega', () => { const e = { situacao: 'concluido', relato: { fiz: 'Revisei.', falta: '', depende_de: '' }, fontes: [], entrega: { texto: 'Um texto com tamanho suficiente.', ajustes: [] } }; expect(validar(envelope('tom'), e)).toEqual([]); expect(validar(envelope('tom'), { ...e, entrega: { texto: 'curto' } }).join()).toMatch(/curto demais|faltando/); expect(validar(envelope('tom'), { ...e, extra: 1 }).join()).toMatch(/desconhecido/); });
  it('o plano pula pesquisa quando já há lista', () => { const t = (b: any) => etapasDoPlano(b).map((e) => e.tipo); expect(t(briefing({ tem_lista: true }))).not.toContain('perfil'); expect(t(briefing({ objetivo: 'site' }))).toEqual(['inventario', 'plano', 'estrutura', 'textos', 'humanizacao', 'visual', 'acabamento', 'codigo', 'animacao', 'marca', 'qa']); expect(t(briefing({ objetivo: 'leads' }))).not.toContain('mensagem'); });
  it('lê CSV com aspas e protege fórmula', () => { expect(lerCSV('Empresa;Cidade\n"Forno; o bom";Recife')).toEqual([{ empresa: 'Forno; o bom', cidade: 'Recife' }]); expect(celulaCSV('=1+1')).toBe("'=1+1"); expect(celulaCSV('a,b')).toBe('"a,b"'); });
});
