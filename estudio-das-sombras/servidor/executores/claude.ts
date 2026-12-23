import { spawn, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Consumo, Tarefa } from '../../compartilhado/tipos.ts';
import type { Loja } from '../loja.ts';
import type { Envelope } from '../motor.ts';
import type { Ligacao } from '../conexao.ts';
import { montarPedido } from './pedido.ts';

export class Interrompida extends Error {}
export class SemExecutor extends Error { constructor(m: string, readonly limite = false) { super(m); } }
export interface Resultado { envelope: Envelope; consumo: Consumo | null; modelo: string | null }
export interface Executor { executar(l: Loja, t: Tarefa, passo: (resumo: string, dados?: any) => void): Promise<Resultado>; interromper(id: string): void; /** Só na demonstração: dá tempo de ver o trabalho local acontecer. */ espera?(t: Tarefa): Promise<void> }

/** Resumo operacional de uma ferramenta usada. Nunca inclui raciocínio. */
function acao(nome: string, e: any): string | null {
  if (nome === 'WebSearch') return `Pesquisou: ${String(e.query ?? '').slice(0, 120)}`;
  if (nome === 'WebFetch') { try { return `Abriu ${new URL(e.url).hostname}`; } catch { return 'Abriu uma página'; } }
  if (nome === 'StructuredOutput') return 'Montou a entrega';
  return ['Read', 'Glob', 'Grep'].includes(nome) ? 'Leu arquivos do projeto' : null;
}
export function lerResposta(r: any): Envelope {
  if (r.structured_output && typeof r.structured_output === 'object') return r.structured_output;
  const s = String(r.result ?? ''), m = s.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1] ?? s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1);
  return JSON.parse(m);
}

export class ExecutorClaude implements Executor {
  private vivos = new Map<string, { p: ChildProcess; pausa: boolean }>();
  constructor(readonly lig: Ligacao, readonly raiz: string, readonly pasta: string, readonly opcoes: () => { modelo: string | null; minutos: number }) { mkdirSync(pasta, { recursive: true }); }

  argumentos(ped: ReturnType<typeof montarPedido>, sessao: string, maxUsd: number | null): string[] {
    const r = this.lig.atual.recursos, a = ['-p', '--output-format', 'stream-json', '--verbose', '--session-id', sessao, '--max-turns', String(ped.turnos)];
    if (ped.agente) a.push('--agent', ped.agente); else if (ped.sistema && r.prompt) a.push('--system-prompt', ped.sistema);
    if (r.esquema) a.push('--json-schema', JSON.stringify(ped.esquema));
    if (r.ferramentas) a.push('--tools', ped.ferramentas.join(','));
    if (ped.ferramentas.length) a.push('--allowedTools', ...ped.ferramentas);
    if (r.sem_sessao) a.push('--no-session-persistence'); if (r.sem_pergunta) a.push('--permission-prompts', 'none'); if (r.mcp_fechado) a.push('--strict-mcp-config'); if (r.sem_comandos) a.push('--disable-slash-commands');
    if (r.ajustes) a.push('--settings', JSON.stringify({ disableAllHooks: true, claudeMdExcludes: ['**/CLAUDE.md', '**/CLAUDE.local.md'], autoMemoryEnabled: false }));
    if (maxUsd && r.orcamento) a.push('--max-budget-usd', String(maxUsd));
    const m = this.opcoes().modelo; if (m) a.push('--model', m); // sem escolha sua, vale o modelo do Claude Code
    return a;
  }

  executar(l: Loja, t: Tarefa, passo: (resumo: string, dados?: any) => void): Promise<Resultado> {
    const cmd = this.lig.comando; if (!cmd || this.lig.atual.situacao !== 'conectado') throw new SemExecutor('O Claude Code não está conectado.');
    const ped = montarPedido(l, t, this.raiz), sessao = randomUUID(), log = join(this.pasta, `${t.id}-${t.tentativas}.jsonl`), b = l.projeto(t.projeto_id).briefing, usado = l.consumo(t.projeto_id)?.usd ?? 0;
    const resto = b.limites.max_usd ? Math.max(0.01, b.limites.max_usd - usado) : null, env = { ...process.env, ESTUDIO_SESSAO_FILHA: '1' }; delete (env as any).CLAUDECODE;
    if (!this.lig.atual.recursos.esquema) ped.texto += `\n\nResponda só com um JSON válido neste esquema:\n${JSON.stringify(ped.esquema)}`;
    return new Promise((ok, erro) => {
      const p = spawn(cmd[0], [...cmd.slice(1), ...this.argumentos(ped, sessao, resto)], { cwd: this.raiz, env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
      const v = { p, pausa: false }; this.vivos.set(t.id, v);
      let resto_ = '', err = '', res: any = null, modelo: string | null = null; const prazo = setTimeout(() => this.mata(p), this.opcoes().minutos * 60_000);
      const linha = (s: string) => {
        if (!s.trim()) return; let d: any; try { d = JSON.parse(s); } catch { return; }
        if (d.type === 'stream_event') return;
        if (d.type === 'system' && d.subtype === 'init') { modelo = d.model ?? null; if (ped.agente && Array.isArray(d.agents) && !d.agents.some((x: any) => (x?.name ?? x) === ped.agente)) err += `Subagente ${ped.agente} não carregou.`; appendFileSync(log, `${JSON.stringify({ type: 'inicio', tarefa_id: t.id, agente: ped.agente, session_id: d.session_id, model: d.model, tools: d.tools, horario: new Date().toISOString() })}\n`); passo(`Começou no Claude Code${modelo ? ` com ${modelo}` : ''}.`, { sessao, modelo }); }
        if (d.type === 'assistant') for (const c of d.message?.content ?? []) if (c.type === 'tool_use') { const x = acao(c.name, c.input ?? {}); if (x) passo(x, { ferramenta: c.name }); }
        if (d.type === 'result') { res = d; appendFileSync(log, `${JSON.stringify({ type: 'result', tarefa_id: t.id, session_id: d.session_id, is_error: d.is_error, subtype: d.subtype, structured_output: d.structured_output, result: d.structured_output ? undefined : d.result, total_cost_usd: d.total_cost_usd, usage: d.usage, duration_ms: d.duration_ms, model: modelo })}\n`); }
      };
      p.stdout.setEncoding('utf8').on('data', (d: string) => { const x = (resto_ + d).split('\n'); resto_ = x.pop()!; x.forEach(linha); });
      p.stderr.setEncoding('utf8').on('data', (d: string) => { err = (err + d).slice(-1500); });
      p.stdin.on('error', () => {}); p.stdin.end(ped.texto);
      const fim = (codigo: number | null) => {
        clearTimeout(prazo); this.vivos.delete(t.id); if (resto_) linha(resto_);
        if (v.pausa) return erro(new Interrompida('Pausada por você.'));
        const falha = `${err} ${res?.is_error ? res.result ?? '' : ''} ${(res?.errors ?? []).join?.(' ') ?? ''}`;
        if (!res || res.is_error) {
          if (/not logged in|invalid api key|authentication|unauthorized|oauth|please run \/login/i.test(falha)) { this.lig.marca({ situacao: 'desconectado', motivo: 'O login do Claude Code venceu. Abra um terminal e rode "claude".', autenticado: false }); return erro(new SemExecutor('O login do Claude Code venceu.')); }
          if (/rate.?limit|usage limit|limit reached|overloaded|hit your limit/i.test(falha)) return erro(new SemExecutor('O limite de uso do Claude foi atingido.', true));
          return erro(new Error(res ? `O Claude devolveu um erro: ${falha.trim().slice(0, 200) || res.subtype}` : `O processo terminou sem resposta (código ${codigo}). ${err.slice(0, 200)}`.trim()));
        }
        try { ok({ envelope: lerResposta(res), modelo, consumo: consumoDe(res, modelo) }); } catch { erro(new Error('A resposta veio fora do formato combinado.')); }
      };
      p.on('error', (e) => { err += e.message; }); p.on('close', fim);
    });
  }
  interromper(id: string) { const v = this.vivos.get(id); if (v) { v.pausa = true; this.mata(v.p); } }
  encerrar() { for (const id of [...this.vivos.keys()]) this.interromper(id); }
  private mata(p: ChildProcess) { if (process.platform === 'win32' && p.pid) spawn('taskkill', ['/pid', String(p.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); else { p.kill('SIGINT'); setTimeout(() => p.exitCode === null && p.kill('SIGKILL'), 3000).unref(); } }

  /** Depois de uma interrupção: o resultado chegou a ser gravado? */
  reconciliar(t: Tarefa): Resultado | null {
    const f = join(this.pasta, `${t.id}-${t.tentativas}.jsonl`); if (!existsSync(f)) return null;
    for (const s of readFileSync(f, 'utf8').trim().split('\n').reverse()) { try { const d = JSON.parse(s); if (d.type === 'result' && !d.is_error) return { envelope: lerResposta(d), modelo: d.model ?? null, consumo: consumoDe(d, d.model ?? null) }; } catch { /* linha cortada no meio */ } }
    return null;
  }
}
const consumoDe = (r: any, modelo: string | null): Consumo => ({ usd: typeof r.total_cost_usd === 'number' ? r.total_cost_usd : null, entrada: (r.usage?.input_tokens ?? 0) + (r.usage?.cache_creation_input_tokens ?? 0) + (r.usage?.cache_read_input_tokens ?? 0), saida: r.usage?.output_tokens ?? 0, ms: r.duration_ms ?? 0, modelo });
