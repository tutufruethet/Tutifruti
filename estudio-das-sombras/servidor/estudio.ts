/** Junta as peças. Cada modo tem banco, motor, fila e serviço de entrega próprios. */
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Banco } from './banco.ts';
import { Loja } from './loja.ts';
import { Motor } from './motor.ts';
import { Coordenador } from './coordenador.ts';
import { Entregador, SIMULADO, carregarConectores, type ConectorVivo } from './entrega.ts';
import { ExecutorClaude } from './executores/claude.ts';
import { Ligacao } from './conexao.ts';
import { Demo, ExecutorDemo } from './demo.ts';
import type { Modo } from '../compartilhado/tipos.ts';

export interface Opcoes { raiz: string; dados: string; conectores?: ConectorVivo[]; ritmo?: number }
export interface Lado { l: Loja; m: Motor; c: Coordenador; e: Entregador }

export class Estudio {
  lig = new Ligacao(); real!: Lado; demoLado!: Lado; demo!: Demo; exReal!: ExecutorClaude; exDemo!: ExecutorDemo; interrompidas = 0;
  private constructor(readonly o: Opcoes) {}
  static async abrir(o: Opcoes) {
    const s = new Estudio(o); mkdirSync(o.dados, { recursive: true });
    const con = o.conectores ?? (await carregarConectores(join(o.raiz, 'estudio-das-sombras', 'conectores')));
    const l = new Loja(new Banco(join(o.dados, 'estudio.db')), 'real'), m = new Motor(l), e = new Entregador(l, m, con);
    s.exReal = new ExecutorClaude(s.lig, o.raiz, join(o.dados, 'execucoes'), () => ({ modelo: l.ajuste<string | null>('modelo', null), minutos: 8 }));
    const c = new Coordenador(l, m, { raiz: o.raiz, conexao: () => s.lig.atual, conectores: () => con }, s.exReal, { conectado: () => s.lig.atual.situacao === 'conectado', versao: () => s.lig.atual.versao });
    s.real = { l, m, c, e }; m.temClaude = () => s.lig.atual.situacao !== 'desconectado'; let ligado = true; s.lig.aoMudar = () => { if (s.lig.atual.situacao === 'conectado') c.acordar(); if (m.temClaude() !== ligado) { ligado = m.temClaude(); for (const p of l.projetos()) m.retomada(p.id); } s.aoConexao(); };
    s.interrompidas = c.reconciliar((t) => s.exReal.reconciliar(t));
    s.abrirDemo(); l.sinal.on('evento', () => s.anotar()); s.gravarRetomada(); return s;
  }
  private relogio: NodeJS.Timeout | null = null;
  private fechado = false;
  private anotar() { if (!this.fechado) this.relogio ??= setTimeout(() => { this.relogio = null; this.gravarRetomada(); }, 250); }
  /** Resumo curto em arquivo. É só o que o gancho de início de sessão lê. */
  private gravarRetomada() {
    const l = this.real.l, f = join(this.o.dados, 'retomada.json'), ps = l.projetos().slice(0, 3).map((p) => ({ id: p.id, nome: p.nome, resumo: p.resumo, proximo_passo: p.proximo_passo, aberto_em: p.aberto_em ?? p.atualizado_em, decisoes: l.decisoes(p.id).filter((d) => d.estado === 'pendente').length, na_fila: l.tarefas(p.id).filter((t) => ['Na fila', 'Pausado'].includes(t.estado)).length }));
    writeFileSync(`${f}.novo`, JSON.stringify({ quando: new Date().toISOString(), nome: l.ajuste('nome', 'Estúdio das Sombras'), projetos: ps }, null, 1)); renameSync(`${f}.novo`, f);
  }
  aoConexao: () => void = () => {};
  private abrirDemo() {
    const l = new Loja(new Banco(join(this.o.dados, 'demo.db')), 'demo'), m = new Motor(l), e = new Entregador(l, m, [SIMULADO]);
    this.exDemo = new ExecutorDemo(() => this.o.ritmo ?? this.real.l.ajuste('ritmo_demo', 1));
    const c = new Coordenador(l, m, { raiz: this.o.raiz, conexao: () => this.lig.atual, conectores: () => [SIMULADO] }, this.exDemo, { conectado: () => true });
    c.reconciliar(); this.demoLado = { l, m, c, e };
    l.sinal.on('evento', () => { if (!c.ocupado()) this.exDemo.parou(); });
    this.demo = new Demo(l, m, this.exDemo, { ativar: (p) => c.ativarFila(p), ocupado: () => c.ocupado() });
  }
  /** Apaga só o banco da demonstração. Os projetos reais ficam em outro arquivo. */
  reiniciarDemo() {
    const antes = this.demoLado.l.sinal.listeners('evento') as any[]; this.demoLado.c.fechar(); this.demoLado.l.b.fecha();
    for (const f of ['demo.db', 'demo.db-wal', 'demo.db-shm']) { const x = join(this.o.dados, f); if (existsSync(x)) rmSync(x); }
    this.abrirDemo(); this.aoReabrirDemo(antes.length);
  }
  aoReabrirDemo: (n: number) => void = () => {};
  lado(modo: Modo | string): Lado { return modo === 'demo' ? this.demoLado : this.real; }
  fechar() { this.fechado = true; this.lig.aoMudar = () => {}; if (this.relogio) clearTimeout(this.relogio); this.gravarRetomada(); this.real.c.fechar(); this.demoLado.c.fechar(); this.exReal.encerrar(); this.real.l.b.fecha(); this.demoLado.l.b.fecha(); }
}
