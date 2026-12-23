// Instala o estúdio em uma pasta de projeto que já existe. Não apaga nem troca arquivo que não seja do estúdio.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..'), raiz = resolve(app, '..');
const roda = (matcher) => ({ matcher, hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PROJECT_DIR}/estudio-das-sombras/ferramentas/gancho.mjs'], timeout: 5 }] });
export const GANCHOS = { SessionStart: [roda('startup|resume|clear')], SubagentStart: [roda('^estudio-')], SubagentStop: [roda('^estudio-')] };
/** Junta os ganchos aos que já existem, sem repetir. */
export function juntar(cfg) { const c = structuredClone(cfg ?? {}); c.hooks ??= {}; for (const [ev, novos] of Object.entries(GANCHOS)) { const l = (c.hooks[ev] ??= []); for (const n of novos) if (!l.some((x) => JSON.stringify(x).includes('estudio-das-sombras/ferramentas/gancho.mjs'))) l.push(n); } return c; }
export function gravarConfig(pasta) {
  const f = join(pasta, '.claude', 'settings.json'); mkdirSync(dirname(f), { recursive: true }); let atual = {};
  if (existsSync(f)) { try { atual = JSON.parse(readFileSync(f, 'utf8')); } catch { return 'O arquivo .claude/settings.json tem um erro de formato. Não mexi nele: os ganchos ficaram de fora.'; } }
  const novo = juntar(atual); if (JSON.stringify(novo) === JSON.stringify(atual)) return 'Ganchos já estavam instalados.'; if (existsSync(f)) copyFileSync(f, `${f}.antes-do-estudio`); writeFileSync(f, `${JSON.stringify(novo, null, 2)}\n`); return existsSync(`${f}.antes-do-estudio`) ? 'Ganchos acrescentados. A configuração anterior está em settings.json.antes-do-estudio.' : 'Ganchos instalados.';
}
export function instalar(destino) {
  if (!existsSync(destino)) return `A pasta não existe: ${destino}`; if (resolve(destino) === raiz) return 'O estúdio já está nesta pasta.'; const msg = [];
  cpSync(app, join(destino, 'estudio-das-sombras'), { recursive: true, force: true, filter: (o) => !['node_modules', 'dados', '.git'].includes(basename(o)) });
  const de = join(raiz, '.claude'), para = join(destino, '.claude'); mkdirSync(join(para, 'agents'), { recursive: true }); let n = 0; for (const f of readdirSync(join(de, 'agents')).filter((x) => /^estudio-[las]\d\d-.*\.md$/.test(x))) { copyFileSync(join(de, 'agents', f), join(para, 'agents', f)); n++; }
  cpSync(join(de, 'skills', 'claudinho-estudio'), join(para, 'skills', 'claudinho-estudio'), { recursive: true }); msg.push(`${n} especialistas e a skill instalados em ${para}.`, gravarConfig(destino), `Para abrir: node "${join(destino, 'estudio-das-sombras', 'estudio.mjs')}" abrir`); return msg.join('\n');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(process.argv[2] ? instalar(resolve(process.argv[2])) : gravarConfig(raiz));
