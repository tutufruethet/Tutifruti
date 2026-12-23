// Monta o pacote para outra máquina: aplicação pronta, 30 especialistas, skill, arte, exemplo, testes e instruções.
// Fica de fora: dados, dependências reinstaláveis, histórico do Git, segredos e o resto do seu projeto.
//   node ferramentas/empacotar.mjs [pasta de saída]
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validar } from './validar.mjs';
import { GANCHOS } from './instalar.mjs';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..'), raiz = resolve(app, '..'), saida = resolve(process.argv[2] ?? join(app, 'pacote')), versao = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')).version;
const para = (m) => { console.error(m); process.exit(1); }, roda = (...a) => { const r = spawnSync(process.execPath, a, { cwd: app, stdio: ['ignore', 'pipe', 'inherit'] }); if (r.status) para(`Parou em: ${a.join(' ')}`); };
const v = validar(raiz, app); if (v.erros.length) para(`O pacote não sai com erro:\n${v.erros.join('\n')}`);
roda(join(app, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--logLevel', 'error'); roda(join(app, 'ferramentas', 'compilar-servidor.mjs'));

/** O guia abre com dois cliques em qualquer computador. Converte só o que o nosso guia usa. */
function pagina(md) {
  const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), l = (s) => e(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])(https?:\/\/[^\s<),]+)/g, '$1<a href="$2">$2</a>');
  const corpo = md.replace(/\r/g, '').split(/\n{2,}/).reduce((o, b) => { const u = o.at(-1); if (u?.startsWith('```') && !u.endsWith('```')) o[o.length - 1] = `${u}\n\n${b}`; else o.push(b.trim()); return o; }, []).filter(Boolean).map((b) => { const h = b.match(/^(#+) (.*)$/), ls = b.split('\n');
    if (h) return `<h${h[1].length}>${l(h[2])}</h${h[1].length}>`; if (b.startsWith('```')) return `<pre>${e(b.replace(/^```\w*\n|\n```$/g, ''))}</pre>`; if (/^\d+\. /.test(b)) return `<ol>${ls.map((x) => `<li>${l(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`; if (b.startsWith('- ')) return `<ul>${ls.map((x) => `<li>${l(x.slice(2))}</li>`).join('')}</ul>`;
    if (b.startsWith('|')) { const r = ls.filter((x) => !/^\|[-| ]+\|$/.test(x)).map((x) => x.split('|').slice(1, -1).map((c) => l(c.trim()))); return `<table><tr>${r[0].map((c) => `<th>${c}</th>`).join('')}</tr>${r.slice(1).map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`; } return `<p>${l(b)}</p>`; }).join('\n');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Estúdio das Sombras: comece aqui</title><style>body{margin:0;background:#0e130f;color:#fcfcef;font:17px/1.6 "Segoe UI",system-ui,sans-serif}main{max-width:760px;margin:auto;padding:7vh 24px 12vh}h1{font-size:clamp(42px,8vw,76px);line-height:.95;letter-spacing:-.05em;margin:0 0 20px}h2{font-size:26px;letter-spacing:-.02em;margin:52px 0 10px}a{color:#d9fa38}code{background:#26352a;padding:2px 7px;border-radius:7px;font-size:.93em}pre{background:#1c281e;padding:16px 18px;border-radius:14px;overflow:auto;font:15px/1.5 Consolas,monospace}li{margin:7px 0}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:10px 14px 10px 0;border-top:1px solid #33432f;vertical-align:top}th{border:0;color:#d9fa38}</style></head><body><main>${corpo}</main></body></html>\n`;
}
const FORA = new Set(['node_modules', 'dados', 'pacote', '.git', '__pycache__', 'conectores']), PROIBIDO = [/\.env/i, /\.db(-wal|-shm)?$/i, /\.log$/i, /sessao\.json$/i, /retomada\.json$/i, /credential/i, /\.pem$/i, /\.key$/i];
const SEGREDO = [/sk-ant-[A-Za-z0-9_-]{8,}/, /gh[pousr]_[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[abpr]-[A-Za-z0-9-]{10,}/];
const lista = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (FORA.has(d.name) ? [] : d.isDirectory() ? lista(join(dir, d.name)) : [join(dir, d.name)])), itens = [];
const poe = (caminho, conteudo) => { if (PROIBIDO.some((r) => r.test(caminho))) para(`Arquivo que não pode ir no pacote: ${caminho}`); const c = Buffer.from(conteudo), t = /\.(webp|png|woff2?|ico)$/.test(caminho) ? '' : c.toString('utf8'); for (const r of SEGREDO) if (r.test(t)) para(`Parece haver um segredo em ${caminho}. O pacote não foi gerado.`); itens.push({ caminho: caminho.split(sep).join('/'), conteudo: c }); };
for (const f of lista(app)) poe(join('estudio-das-sombras', relative(app, f)), readFileSync(f));
for (const n of ['LEIA-ME.md', 'exemplo.mjs.txt']) { const f = join(app, 'conectores', n); if (existsSync(f)) poe(join('estudio-das-sombras', 'conectores', n), readFileSync(f)); } // os seus conectores ficam com você
for (const f of readdirSync(join(raiz, '.claude', 'agents')).filter((x) => /^estudio-[las]\d\d-.*\.md$/.test(x))) poe(join('.claude', 'agents', f), readFileSync(join(raiz, '.claude', 'agents', f)));
const sk = join(raiz, '.claude', 'skills', 'claudinho-estudio'), daSkill = lista(sk); for (const f of daSkill) poe(join('.claude', 'skills', 'claudinho-estudio', relative(sk, f)), readFileSync(f));
poe(join('.claude', 'settings.json'), `${JSON.stringify({ hooks: GANCHOS }, null, 2)}\n`); // só os ganchos do estúdio, e não a sua configuração
poe('Iniciar Estudio.cmd', readFileSync(join(app, 'Iniciar Estudio.cmd'))); poe('LEIA-ME.html', pagina(readFileSync(join(app, 'docs', 'INSTALACAO-WINDOWS.md'), 'utf8')));

const z = await build({ entryPoints: [join(app, 'servidor', 'zip.ts')], bundle: true, platform: 'node', format: 'esm', write: false }), { zip } = await import(`data:text/javascript;base64,${Buffer.from(z.outputFiles[0].contents).toString('base64')}`);
mkdirSync(saida, { recursive: true }); const mb = (f) => `${(statSync(f).size / 1048576).toFixed(1)} MB`, a = join(saida, `estudio-das-sombras-${versao}.zip`), b = join(saida, 'claudinho-estudio.skill');
writeFileSync(a, zip(itens.sort((x, y) => (x.caminho < y.caminho ? -1 : 1)))); writeFileSync(b, zip(daSkill.map((f) => ({ caminho: `claudinho-estudio/${relative(sk, f).split(sep).join('/')}`, conteudo: readFileSync(f) }))));
console.log(`${a}\n  ${itens.length} arquivos, ${mb(a)}\n${b}\n  ${daSkill.length} arquivos, ${mb(b)}`);
