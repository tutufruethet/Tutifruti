import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { AGENTES } from '../compartilhado/catalogo.ts';
import type { Conexao, Conector, Estado } from '../compartilhado/tipos.ts';
import type { Loja } from './loja.ts';

export interface Posicao { id: string; configurado: boolean; problema: string; disponivel: boolean; motivo: string; falta: { o_que: string; alternativa: string }[]; ferramentas: { nome: string; ok: boolean }[]; testado: { quando: string; modelo: string | null } | null; estado: Estado; tarefa: string | null }
/** Lê o cabeçalho YAML simples dos arquivos de agente. */
export function cabecalho(txt: string): Record<string, string> | null {
  const m = txt.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/); if (!m) return null;
  const o: Record<string, string> = { corpo: m[2] };
  for (const s of m[1].split(/\r?\n/)) { const x = s.match(/^([A-Za-z-]+):\s*(.*)$/); if (x) o[x[1]] = x[2].replace(/^"(.*)"$/, (_, v) => v.replace(/\\"/g, '"')); }
  return o;
}
/** Checagem local das 30 posições. Zero chamadas ao modelo. */
export function conferirEquipe(raiz: string, cx: Conexao, conectores: Conector[], l: Loja, pid: string | null) {
  const dir = join(raiz, '.claude', 'agents'), inst = pid && l.temProjeto(pid) ? l.instantaneo(pid) : null, test = new Map(l.b.todos('SELECT * FROM testados').map((x) => [x.agente_id, x]));
  const arquivos = existsSync(dir) ? readdirSync(dir).filter((f) => f.startsWith('estudio-') && f.endsWith('.md')) : [], ligado = cx.situacao === 'conectado', demo = l.modo === 'demo';
  const posicoes: Posicao[] = AGENTES.map((a) => {
    const f = join(dir, `${a.tecnico}.md`); let problema = '';
    if (!existsSync(f)) problema = `Falta o arquivo ${a.tecnico}.md em .claude/agents.`; else { const c = cabecalho(readFileSync(f, 'utf8')); problema = !c ? 'O cabeçalho do arquivo não abre.' : c.name !== a.tecnico ? `O nome no arquivo é "${c.name}".` : !c.description ? 'Falta a descrição.' : c.corpo.trim().length < 200 ? 'As instruções estão vazias.' : ''; }
    const falta: Posicao['falta'] = [];
    if (a.executor === 'claude' && !ligado && !demo) falta.push({ o_que: 'Claude Code conectado', alternativa: 'Usar a fila manual ou conectar em Ajustes' });
    if (a.requisitos.includes('entrega') && !conectores.some((c) => c.tipo === 'mensagem')) falta.push({ o_que: 'Conector de mensagens', alternativa: 'O texto aprovado fica pronto para copiar' });
    if (a.requisitos.includes('publicacao') && !conectores.some((c) => c.tipo === 'publicacao')) falta.push({ o_que: 'Conector de publicação', alternativa: 'Baixar o site em ZIP' });
    const configurado = !problema, disponivel = configurado && (a.executor === 'codigo' || ligado || demo), t = test.get(a.id), e = inst?.agentes[a.id];
    const fer = [...a.ferramentas_claude.filter((x) => a.executor === 'claude' && x.startsWith('Web')).map((x) => ({ nome: x === 'WebSearch' ? 'Pesquisa na internet' : 'Leitura de páginas', ok: ligado && !demo })), { nome: a.executor === 'codigo' ? 'Regras locais, sem chamada' : 'Claude Code', ok: a.executor === 'codigo' || ligado }, ...(a.requisitos.includes('entrega') ? [{ nome: 'Conector de mensagens', ok: conectores.some((c) => c.tipo === 'mensagem') }] : []), ...(a.requisitos.includes('publicacao') ? [{ nome: 'Prévia no navegador', ok: true }, { nome: 'Conector de publicação', ok: conectores.some((c) => c.tipo === 'publicacao') }] : [])];
    return { id: a.id, configurado, problema, disponivel, motivo: problema || (disponivel ? '' : 'Espera o Claude Code'), falta, ferramentas: fer, testado: t ? { quando: t.quando, modelo: t.modelo } : null, estado: e?.estado ?? 'Disponível', tarefa: e?.tarefa ?? null };
  });
  const n = (f: (p: Posicao) => boolean) => posicoes.filter(f).length;
  return { posicoes, arquivos: arquivos.length, totais: { configurados: n((p) => p.configurado), disponiveis: n((p) => p.disponivel), executando: n((p) => ['Executando', 'Pausa solicitada'].includes(p.estado)), bloqueados: n((p) => ['Bloqueado', 'Falhou'].includes(p.estado) || !p.configurado), aguardando: n((p) => p.estado === 'Aguardando aprovação'), testados: n((p) => !!p.testado) } };
}
