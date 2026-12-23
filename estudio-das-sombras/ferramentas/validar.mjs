// Confere as 30 posições, a skill, os ganchos e a arte. Não chama o Claude e não precisa de dependências.
//   node ferramentas/validar.mjs [pasta do projeto]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { arquivo } from './gerar-agentes.mjs';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..'), json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const cabeca = (t) => { const m = t.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/); return m ? { campos: Object.fromEntries(m[1].split(/\r?\n/).map((l) => l.match(/^([A-Za-z-]+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].replace(/^"(.*)"$/, (_, v) => v.replace(/\\"/g, '"'))])), corpo: m[2] } : null; };
const NA_SKILL = ['name', 'description', 'license', 'allowed-tools', 'metadata', 'compatibility'];

export function validar(raiz = resolve(app, '..'), casa = app) {
  const erros = [], avisos = [], ok = (c, m) => { if (!c) erros.push(m); return !!c; }, cat = json(join(casa, 'catalogo', 'agentes.json')), ag = cat.agentes, unicos = (f) => new Set(ag.map(f)).size, tem = (f) => existsSync(f) && statSync(f).size > 0;
  ok(ag.length === 30, `O catálogo tem ${ag.length} especialistas, e não 30.`); ok(!ag.some((a) => a.id === 'D00'), 'O Diretor não pode ocupar uma das 30 mesas.'); for (const [n, f] of [['código', (a) => a.id], ['nome', (a) => a.nome], ['nome técnico', (a) => a.tecnico], ['função', (a) => a.cargo]]) ok(unicos(f) === ag.length, `Há ${n} repetido no catálogo.`);
  for (const s of cat.salas) { const l = ag.filter((a) => a.sala === s.id); ok(l.length === 10 && new Set(l.map((a) => a.mesa)).size === 10 && l.every((a) => a.mesa >= 1 && a.mesa <= 10), `A sala ${s.nome} precisa de 10 pessoas em 10 mesas.`); }
  // definições
  const dir = join(raiz, '.claude', 'agents'), achados = existsSync(dir) ? readdirSync(dir).filter((f) => /^estudio-.*\.md$/.test(f)) : []; let proprios = 0;
  for (const a of ag) { const f = join(dir, `${a.tecnico}.md`); if (!ok(existsSync(f), `Falta .claude/agents/${a.tecnico}.md (${a.nome}).`)) continue; const t = readFileSync(f, 'utf8'), c = cabeca(t); if (!ok(c, `${a.tecnico}.md: o cabeçalho não abre.`)) continue; ok(c.campos.name === a.tecnico, `${a.tecnico}.md: o nome no arquivo é "${c.campos.name}".`); ok((c.campos.description ?? '').length > 20, `${a.tecnico}.md: falta a descrição.`); ok(c.corpo.trim().length > 200, `${a.tecnico}.md: as instruções estão vazias.`); if (t.replace(/\r\n/g, '\n') !== arquivo(a)) proprios++; }
  for (const f of achados) ok(ag.some((a) => `${a.tecnico}.md` === f), `Arquivo de especialista sem dono no catálogo: ${f}.`); if (proprios) avisos.push(`${proprios} definições foram editadas à mão. Continuam valendo.`);
  // mesas e arte
  const cena = join(casa, 'cliente', 'src', 'cena.json'); if (existsSync(cena)) { const ms = json(cena).mesas; ok(ms.length === 30 && new Set(ms.map((m) => `${m.x}/${m.y}`)).size === 30, 'O cenário não tem 30 mesas em lugares diferentes.'); for (const a of ag) { const m = ms.find((x) => x.id === a.id); if (ok(m, `${a.nome} não tem mesa no cenário.`)) ok(cat.salas[m.sala].id === a.sala && m.fila === Math.floor((a.mesa - 1) / 5), `${a.nome} está em uma mesa diferente da do catálogo.`); } }
  const arte = [join(casa, 'cliente', 'public', 'arte'), join(casa, 'dist', 'cliente', 'arte')].find(existsSync); if (ok(arte, 'Falta a pasta de arte.')) for (const n of [...ag.map((a) => a.id), 'D00'].flatMap((i) => [`mesa-${i}`, `retrato-${i}`]).concat('cenario', 'cenario-noite', 'capa', 'capa-celular')) ok(tem(join(arte, `${n}.webp`)), `Falta a arte ${n}.webp.`);
  // skill
  const sk = join(raiz, '.claude', 'skills', 'claudinho-estudio'), sf = join(sk, 'SKILL.md'); if (ok(existsSync(sf), 'Falta a skill claudinho-estudio.')) { const c = cabeca(readFileSync(sf, 'utf8')); if (ok(c, 'O cabeçalho da skill não abre.')) { ok(c.campos.name === 'claudinho-estudio', 'O nome da skill precisa ser igual ao da pasta.'); ok(c.campos.description?.length > 20 && c.campos.description.length <= 1024 && !/[<>]/.test(c.campos.description), 'A descrição da skill está fora do formato.'); for (const k of Object.keys(c.campos)) ok(NA_SKILL.includes(k), `Campo desconhecido na skill: ${k}.`); for (const m of c.corpo.matchAll(/\]\((referencias\/[^)]+)\)/g)) ok(existsSync(join(sk, m[1])), `A skill cita um arquivo que não existe: ${m[1]}.`); } }
  // ganchos
  const cf = join(raiz, '.claude', 'settings.json'); if (!existsSync(cf)) avisos.push('Sem .claude/settings.json: a retomada automática fica desligada.'); else { let c = null; try { c = json(cf); } catch { /* aviso abaixo */ } if (ok(c, '.claude/settings.json tem erro de formato.')) for (const ev of ['SessionStart', 'SubagentStart', 'SubagentStop']) if (!JSON.stringify(c.hooks?.[ev] ?? '').includes('ferramentas/gancho.mjs')) avisos.push(`O gancho ${ev} não está ligado. Rode: node ferramentas/instalar.mjs`); }
  ok(existsSync(join(casa, 'ferramentas', 'gancho.mjs')), 'Falta o programa dos ganchos.'); return { erros, avisos, especialistas: ag.length, definicoes: achados.length };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const r = validar(process.argv[2] ? resolve(process.argv[2]) : undefined); console.log(`${r.especialistas} especialistas, ${r.definicoes} definições.`); for (const a of r.avisos) console.log(`Aviso: ${a}`); for (const e of r.erros) console.log(`Erro: ${e}`); console.log(r.erros.length ? `${r.erros.length} erros.` : 'Tudo certo.'); process.exit(r.erros.length ? 1 : 0); }
