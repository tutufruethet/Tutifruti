import { spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import type { Conexao } from '../compartilhado/tipos.ts';

export type Comando = string[];

/** Acha o Claude Code sem usar shell. No Windows, resolve o atalho .cmd do npm para o programa de verdade. */
export function acharClaude(env = process.env, so: string = process.platform): Comando | null {
  if (env.ESTUDIO_CLAUDE_BIN) { try { const v = JSON.parse(env.ESTUDIO_CLAUDE_BIN); if (Array.isArray(v)) return v.map(String); } catch { /* não é JSON: trata como caminho */ } return existsSync(env.ESTUDIO_CLAUDE_BIN) ? [env.ESTUDIO_CLAUDE_BIN] : null; }
  const casa = homedir(), dirs = [...(env.PATH ?? env.Path ?? '').split(delimiter), join(casa, '.local', 'bin'), join(casa, '.claude', 'local'), env.APPDATA ? join(env.APPDATA, 'npm') : '', '/usr/local/bin', '/opt/homebrew/bin'].filter(Boolean);
  for (const d of dirs) for (const n of so === 'win32' ? ['claude.exe', 'claude.cmd'] : ['claude']) {
    const f = join(d, n); try { if (!existsSync(f) || !statSync(f).isFile()) continue; } catch { continue; }
    if (!n.endsWith('.cmd')) return [f];
    // O atalho cita o node.exe antes do programa: vale o primeiro alvo que não é o Node e que existe.
    for (const m of readFileSync(f, 'utf8').matchAll(/"%(?:~dp0|dp0%)\\?([^"]+?\.(?:js|mjs|cjs|exe))"/gi)) { const r = m[1].replace(/\\/g, '/').replace(/^\/+/, ''); if (/(^|\/)node\.exe$/i.test(r)) continue; const c = resolve(dirname(f), r); if (existsSync(c)) return /\.exe$/i.test(c) ? [c] : [process.execPath, c]; }
  }
  return null;
}
export function rodar(cmd: Comando, args: string[], ms = 10_000, env = process.env): Promise<{ codigo: number | null; saida: string; erro: string }> {
  return new Promise((ok) => {
    let s = '', e = '', fim = false; const p = spawn(cmd[0], [...cmd.slice(1), ...args], { env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const r = (c: number | null) => { if (!fim) { fim = true; clearTimeout(t); ok({ codigo: c, saida: s, erro: e }); } }, t = setTimeout(() => { p.kill(); r(null); }, ms);
    p.stdout.on('data', (d) => (s += d)); p.stderr.on('data', (d) => (e += d)); p.on('error', (x) => { e += x.message; r(-1); }); p.on('close', r);
  });
}
const RECURSOS = { agente: '--agent ', esquema: '--json-schema', sem_sessao: '--no-session-persistence', sem_pergunta: '--permission-prompts', mcp_fechado: '--strict-mcp-config', sem_comandos: '--disable-slash-commands', ajustes: '--settings', orcamento: '--max-budget-usd', ferramentas: '--tools', prompt: '--system-prompt ' };

export class Ligacao {
  comando: Comando | null = null;
  atual: Conexao = { situacao: 'verificando', motivo: 'Procurando o Claude Code neste computador.', versao: null, caminho: null, autenticado: null, recursos: {}, modelo: null, testada_em: null, verificada_em: null };
  aoMudar: () => void = () => {};
  private correndo: Promise<Conexao> | null = null;
  /** Checagem local: versão, opções da CLI e login. Não chama o modelo. */
  verificar(): Promise<Conexao> { return (this.correndo ??= this.faz().finally(() => { this.correndo = null; })); }
  private async faz(): Promise<Conexao> {
    const poe = (m: Partial<Conexao>) => { this.atual = { ...this.atual, ...m, verificada_em: new Date().toISOString() }; this.aoMudar(); return this.atual; };
    this.comando = acharClaude(); if (!this.comando) return poe({ situacao: 'desconectado', motivo: 'Não encontrei o Claude Code neste computador.', versao: null, caminho: null, autenticado: null });
    const [v, h, a] = await Promise.all([rodar(this.comando, ['--version']), rodar(this.comando, ['--help']), rodar(this.comando, ['auth', 'status'], 12_000)]);
    const versao = v.saida.match(/\d+\.\d+\.\d+/)?.[0] ?? null, caminho = this.comando.at(-1)!;
    if (!versao) return poe({ situacao: 'desconectado', motivo: `O Claude Code não respondeu. ${v.erro.slice(0, 120)}`.trim(), versao: null, caminho });
    const ajuda = `${h.saida} `, recursos = Object.fromEntries(Object.entries(RECURSOS).map(([k, f]) => [k, ajuda.includes(f)]));
    let autenticado: boolean | null = null; try { const j = JSON.parse(a.saida); autenticado = typeof j.loggedIn === 'boolean' ? j.loggedIn : null; } catch { /* versão sem esse comando: só a execução dirá */ }
    if (!recursos.agente) return poe({ situacao: 'desconectado', motivo: `A versão ${versao} é antiga. Rode "claude update".`, versao, caminho, recursos, autenticado });
    if (autenticado === false) return poe({ situacao: 'desconectado', motivo: 'O Claude Code está instalado, mas sem login. Abra um terminal e rode "claude".', versao, caminho, recursos, autenticado });
    return poe({ situacao: 'conectado', motivo: autenticado ? 'Instalado e com login.' : 'Instalado. O login será confirmado na primeira tarefa.', versao, caminho, recursos, autenticado });
  }
  marca(m: Partial<Conexao>) { this.atual = { ...this.atual, ...m }; this.aoMudar(); }
}
