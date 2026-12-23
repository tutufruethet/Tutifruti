import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Estudio } from '../servidor/estudio.ts';
import { chaveNicho } from '../compartilhado/abordagem.ts';
import { montarPedido } from '../servidor/executores/pedido.ts';
import { abrir, briefing, pasta } from './auxiliares/ajuda.ts';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

let s: Estudio; beforeEach(async () => { process.env.ESTUDIO_CLAUDE_BIN = '/nao/existe'; s = await abrir(); }); afterEach(() => { s.fechar(); delete process.env.ESTUDIO_CLAUDE_BIN; });
const pedidoDoPerfil = (pid: string) => montarPedido(s.real.l, s.real.l.porChave(pid, 'perfil:geral')!).texto;
const novo = (nome: string, nicho: string, nicho_id: string | null) => { const p = s.real.m.criar(nome, briefing({ nicho, nicho_id })); s.real.c.ativarFila(p.id); return p; };

describe('preferências salvas', () => {
  it('valem nas próximas tarefas do lugar certo, e só nele', async () => {
    const a = novo('A', 'Pizzarias', 'pizzarias'), b = novo('B', 'Pizzarias', 'pizzarias'), c = novo('C', 'Salões de beleza', 'saloes'), l = s.real.l;
    for (const p of [a, b, c]) for (let i = 0; i < 200 && !l.porChave(p.id, 'perfil:geral'); i++) await new Promise((r) => setTimeout(r, 10));
    l.prefere('projeto', a.id, 'Sem emoji'); l.prefere('nicho', chaveNicho(a.briefing), 'Diga cardápio, e não catálogo'); l.prefere('projeto', a.id, 'Sem emoji');
    expect(pedidoDoPerfil(a.id)).toMatch(/Preferências que o dono do estúdio salvou: "Sem emoji"; "Diga cardápio, e não catálogo"/); expect(pedidoDoPerfil(b.id)).toMatch(/salvou: "Diga cardápio, e não catálogo"/); expect(pedidoDoPerfil(b.id)).not.toMatch(/Sem emoji/); expect(pedidoDoPerfil(c.id)).not.toMatch(/Preferências que o dono/);
    const dados = pedidoDoPerfil(a.id).match(/<(DADOS-\w+)>\n([\s\S]*)\n<\/\1>/)![2]; expect(dados).not.toMatch(/Sem emoji/); // é pedido seu, e não material de trabalho
  });
  it('aparecem no projeto e podem ser esquecidas, sem mexer nas dos outros', () => {
    const a = novo('A', 'Pizzarias', 'pizzarias'), c = novo('C', 'Salões de beleza', 'saloes'), l = s.real.l; l.prefere('projeto', a.id, 'Sem emoji'); l.prefere('projeto', c.id, 'Mais formal'); const x = l.instantaneo(a.id).preferencias; expect(x.map((y) => y.texto)).toEqual(['Sem emoji']);
    expect(() => l.esquece(a, l.instantaneo(c.id).preferencias[0].id)).toThrow(/não encontrada/); l.esquece(a, x[0].id); expect(l.instantaneo(a.id).preferencias).toEqual([]); expect(l.instantaneo(c.id).preferencias).toHaveLength(1);
  });
  it('nicho livre usa a mesma chave para salvar e para ler', () => {
    const l = s.real.l, b = briefing({ nicho: 'Lojas de aquário', nicho_id: null }), k = chaveNicho(b); expect(k).toBe(chaveNicho({ nicho: '  lojas de AQUARIO ' })); l.salvaPadrao(k, 'whatsapp', { id: 'propria', nome: 'A minha', texto: 'Oi! Aqui é [nome].' }); expect(l.padrao(chaveNicho(b), 'whatsapp')?.nome).toBe('A minha'); expect(chaveNicho({ nicho: 'Pizzarias' })).toBe('pizzarias');
  });
});

describe('notas de design do projeto', () => {
  it('acompanham só os pedidos de site, como guia, e a marca do cliente vem antes', async () => {
    const raiz = pasta(), dir = join(raiz, 'estudo', 'regras'); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'cor-e-paleta.md'), '---\ntitle: Cor\n---\n\n# Cor\n\nTrês neutros e um acento.\n\nRelated: [x](y.md)\n'); writeFileSync(join(dir, 'movimento.md'), 'Um easing só.');
    const p = s.real.m.criar('Site', briefing({ objetivo: 'site', site: { cliente: 'Ateliê', objetivo_pagina: '', materiais: 'Verde', contato: '' } })), t = (tipo: string) => ({ ...s.real.l.tarefas(p.id)[0], tipo, escopo: 'geral', agente_id: 'S06', entrada: {} }) as any, texto = (tipo: string, r?: string) => montarPedido(s.real.l, t(tipo), r).texto;
    expect(texto('visual', raiz)).toMatch(/Três neutros e um acento/); expect(texto('visual', raiz)).not.toMatch(/Related|title: Cor|Um easing só/); expect(texto('visual', raiz)).toMatch(/A marca do cliente e os limites técnicos desta tarefa vêm antes/); expect(texto('animacao', raiz)).toMatch(/Um easing só/); expect(texto('textos', raiz)).not.toMatch(/notas_de_design/); expect(texto('visual', pasta())).not.toMatch(/notas_de_design/); expect(texto('visual')).not.toMatch(/notas_de_design/);
  });
});
