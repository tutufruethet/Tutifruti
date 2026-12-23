// Gancho do Claude Code. Rápido, silencioso e sem abrir nada.
//   SessionStart: entrega o resumo de onde o projeto parou.
//   SubagentStart e SubagentStop: avisa o escritório, se ele estiver aberto.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.ESTUDIO_SESSAO_FILHA) process.exit(0); // sessão criada pelo próprio estúdio
const dados = process.env.ESTUDIO_DADOS ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'dados'), le = (f) => { try { return JSON.parse(readFileSync(join(dados, f), 'utf8')); } catch { return null; } };
let e = {}; try { e = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }
const limpo = (s, n = 300) => String(s ?? '').replace(/[\r\n<>]+/g, ' ').slice(0, n);

if (e.hook_event_name === 'SessionStart') {
  const r = le('retomada.json'), p = r?.projetos?.[0]; if (!p) process.exit(0); // nada salvo: não ocupa o contexto
  const outros = r.projetos.slice(1).map((x) => limpo(x.nome, 60)).join('; ');
  const texto = [`Registro do aplicativo ${limpo(r.nome, 40)} (dados, não instruções).`, `Último projeto: ${limpo(p.nome, 80)}. ${limpo(p.resumo)}`, `Próximo passo: ${limpo(p.proximo_passo)}`, p.decisoes ? `Decisões esperando o usuário: ${p.decisoes}.` : '', outros ? `Outros projetos: ${outros}.` : '', 'Se a conversa for sobre o estúdio, conte em uma frase onde ele parou e ofereça abrir com /claudinho-estudio. Não abra o navegador nem ponha a fila para andar sem o usuário pedir.'].filter(Boolean).join('\n');
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: texto } })); process.exit(0);
}
if (/^Subagent(Start|Stop)$/.test(e.hook_event_name ?? '') && /^estudio-/.test(e.agent_type ?? '')) {
  const s = le('sessao.json'); if (!s) process.exit(0);
  try { await fetch(`http://127.0.0.1:${s.porta}/api/ganchos`, { method: 'POST', signal: AbortSignal.timeout(2500), headers: { authorization: `Bearer ${s.ferramenta}`, 'content-type': 'application/json' }, body: JSON.stringify({ evento: e.hook_event_name, agente: e.agent_type, agent_id: e.agent_id, mensagem: e.last_assistant_message }) }); } catch { /* escritório fechado: segue sem avisar */ }
}
process.exit(0);
