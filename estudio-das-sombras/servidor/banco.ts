import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS projetos (id TEXT PRIMARY KEY, modo TEXT NOT NULL, nome TEXT NOT NULL, objetivo TEXT NOT NULL, briefing TEXT NOT NULL, fila_ativa INTEGER NOT NULL DEFAULT 0, motivo_fila TEXT, resumo TEXT NOT NULL DEFAULT '', proximo_passo TEXT NOT NULL DEFAULT '', criado_em TEXT NOT NULL, atualizado_em TEXT NOT NULL, aberto_em TEXT, arquivado INTEGER NOT NULL DEFAULT 0, demo TEXT);
CREATE TABLE IF NOT EXISTS execucoes (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, tipo TEXT NOT NULL, escopo TEXT NOT NULL DEFAULT '', ate TEXT, max_tarefas INTEGER, feitas INTEGER NOT NULL DEFAULT 0, iniciado_em TEXT NOT NULL, encerrado_em TEXT, motivo TEXT);
CREATE TABLE IF NOT EXISTS tarefas (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, execucao_id TEXT, chave TEXT NOT NULL, tipo TEXT NOT NULL, escopo TEXT NOT NULL, rodada INTEGER NOT NULL DEFAULT 1, agente_id TEXT NOT NULL, titulo TEXT NOT NULL, estado TEXT NOT NULL, motivo TEXT, entrada TEXT NOT NULL DEFAULT '{}', depende_de TEXT NOT NULL DEFAULT '[]', proximo_agente_id TEXT, artefato_id TEXT, lead_id TEXT, relato TEXT, criterio TEXT NOT NULL DEFAULT '', tentativas INTEGER NOT NULL DEFAULT 0, criada_em TEXT NOT NULL, iniciada_em TEXT, atualizada_em TEXT NOT NULL, concluida_em TEXT, consumo TEXT, UNIQUE (projeto_id, chave));
CREATE INDEX IF NOT EXISTS i_tarefas ON tarefas (projeto_id, estado);
CREATE TABLE IF NOT EXISTS artefatos (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, tarefa_id TEXT, agente_id TEXT NOT NULL, lead_id TEXT, serie TEXT NOT NULL, versao INTEGER NOT NULL, tipo TEXT NOT NULL, titulo TEXT NOT NULL, resumo TEXT NOT NULL, conteudo TEXT NOT NULL, fontes TEXT NOT NULL DEFAULT '[]', criado_em TEXT NOT NULL, simulado INTEGER NOT NULL DEFAULT 0, UNIQUE (projeto_id, serie, versao));
CREATE TABLE IF NOT EXISTS comentarios (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, artefato_id TEXT NOT NULL, texto TEXT NOT NULL, criado_em TEXT NOT NULL, tarefa_id TEXT, resolvido_em TEXT);
CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, dados TEXT NOT NULL, etapa TEXT NOT NULL, criado_em TEXT NOT NULL, atualizado_em TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS i_leads ON leads (projeto_id);
CREATE TABLE IF NOT EXISTS decisoes (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, tipo TEXT NOT NULL, serie TEXT, artefato_id TEXT, versao INTEGER, lead_id TEXT, canal TEXT NOT NULL DEFAULT '', destino TEXT NOT NULL DEFAULT '', remetente TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', titulo TEXT NOT NULL, motivo TEXT NOT NULL DEFAULT '', estado TEXT NOT NULL, criado_em TEXT NOT NULL, decidido_em TEXT, dados TEXT NOT NULL DEFAULT '{}', tarefa_id TEXT);
CREATE TABLE IF NOT EXISTS entregas (id TEXT PRIMARY KEY, decisao_id TEXT NOT NULL, projeto_id TEXT NOT NULL, chave TEXT NOT NULL UNIQUE, conector TEXT NOT NULL, estado TEXT NOT NULL, comprovante TEXT, criado_em TEXT NOT NULL, atualizado_em TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS eventos (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL UNIQUE, tipo TEXT NOT NULL, modo TEXT NOT NULL, projeto_id TEXT NOT NULL, execucao_id TEXT, tarefa_id TEXT, agente_id TEXT, estado TEXT, versao INTEGER, artefato_id TEXT, resumo TEXT NOT NULL, proximo_agente_id TEXT, horario TEXT NOT NULL, dados TEXT NOT NULL DEFAULT '{}');
CREATE INDEX IF NOT EXISTS i_eventos ON eventos (projeto_id, seq);
CREATE TABLE IF NOT EXISTS mensagens (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, de TEXT NOT NULL, para TEXT NOT NULL, texto TEXT NOT NULL, acoes TEXT NOT NULL DEFAULT '[]', criado_em TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS respostas (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, lead_id TEXT NOT NULL, texto TEXT NOT NULL, origem TEXT NOT NULL, recebida_em TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lembretes (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, lead_id TEXT NOT NULL, quando TEXT NOT NULL, texto TEXT NOT NULL, estado TEXT NOT NULL, motivo TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS preferencias (id TEXT PRIMARY KEY, escopo TEXT NOT NULL, dono TEXT NOT NULL, texto TEXT NOT NULL, criado_em TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS padroes (nicho TEXT NOT NULL, canal TEXT NOT NULL, id TEXT NOT NULL, nome TEXT NOT NULL, texto TEXT NOT NULL, criado_em TEXT NOT NULL, PRIMARY KEY (nicho, canal));
CREATE TABLE IF NOT EXISTS resultados (id TEXT PRIMARY KEY, projeto_id TEXT NOT NULL, lead_id TEXT NOT NULL, nicho TEXT NOT NULL, canal TEXT NOT NULL, variante TEXT NOT NULL, enviado_em TEXT NOT NULL, desfecho TEXT, desfecho_em TEXT, UNIQUE (projeto_id, lead_id, canal));
CREATE TABLE IF NOT EXISTS testados (agente_id TEXT PRIMARY KEY, tarefa_id TEXT NOT NULL, quando TEXT NOT NULL, modelo TEXT, versao TEXT);
CREATE TABLE IF NOT EXISTS ajustes (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
`;

export type Linha = Record<string, any>;

export class Banco {
  readonly db: DatabaseSync;
  private cache = new Map<string, ReturnType<DatabaseSync['prepare']>>();
  constructor(readonly caminho: string) {
    if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
    this.db = new DatabaseSync(caminho);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;');
    this.db.exec(ESQUEMA);
  }
  private st(sql: string) {
    let s = this.cache.get(sql);
    if (!s) { s = this.db.prepare(sql); this.cache.set(sql, s); }
    return s;
  }
  roda(sql: string, ...p: any[]) { return Number(this.st(sql).run(...p.map(paraSql)).changes); }
  um(sql: string, ...p: any[]): Linha | undefined { return this.st(sql).get(...p.map(paraSql)) as Linha | undefined; }
  todos(sql: string, ...p: any[]): Linha[] { return this.st(sql).all(...p.map(paraSql)) as Linha[]; }
  insere(tabela: string, o: Linha) {
    const k = Object.keys(o);
    return this.roda(`INSERT INTO ${tabela} (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`, ...k.map((c) => o[c]));
  }
  private nivel = 0;
  transacao<T>(f: () => T): T {
    if (this.nivel) return f();
    this.db.exec('BEGIN IMMEDIATE'); this.nivel++;
    try { const r = f(); this.db.exec('COMMIT'); return r; } catch (e) { this.db.exec('ROLLBACK'); throw e; } finally { this.nivel--; }
  }
  fecha() { this.cache.clear(); this.db.close(); }
}
const paraSql = (v: any) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v !== null && typeof v === 'object' ? JSON.stringify(v) : v);
export const json = <T>(v: any, padrao: T): T => { if (v === null || v === undefined) return padrao; try { return JSON.parse(v); } catch { return padrao; } };
