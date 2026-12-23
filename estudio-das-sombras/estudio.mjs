#!/usr/bin/env node
// Linha de comando do Estúdio das Sombras. Sem dependências. Use: node estudio.mjs ajuda
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = dirname(fileURLToPath(import.meta.url)), dados = process.env.ESTUDIO_DADOS ?? join(app, 'dados'), [cmd = 'abrir', ...args] = process.argv.slice(2), filha = !!process.env.ESTUDIO_SESSAO_FILHA;
const sai = (m, c = 1) => { console.error(m); process.exit(c); }, js = args.includes('--json'), arg = args.filter((a) => !a.startsWith('--'));
const [maior, menor] = process.versions.node.split('.').map(Number); if (maior < 22 || (maior === 22 && menor < 13)) sai(`O estúdio precisa do Node.js 22.13 ou mais novo. Aqui está o ${process.versions.node}. Baixe em https://nodejs.org`);
const sessao = () => { try { return JSON.parse(readFileSync(join(dados, 'sessao.json'), 'utf8')); } catch { return null; } };
async function vivo() { const s = sessao(); if (!s) return null; try { const r = await fetch(`http://127.0.0.1:${s.porta}/api/saude`, { signal: AbortSignal.timeout(1500) }), j = await r.json(); return j.nome === 'estudio-das-sombras' ? { ...s, abas: j.abas, url: `http://127.0.0.1:${s.porta}` } : null; } catch { return null; } }
async function pede(m, c, d) { const s = await vivo(); if (!s) sai('O estúdio está fechado. Abra com: node estudio.mjs abrir'); const r = await fetch(`${s.url}/api/${c}`, { method: m, headers: { authorization: `Bearer ${s.ferramenta}`, ...(m === 'GET' ? {} : { 'content-type': 'application/json' }) }, body: m === 'GET' ? undefined : JSON.stringify(d ?? {}) }), j = await r.json().catch(() => null); if (!r.ok) sai(j?.erro ?? `Erro ${r.status}`); return j; }
const mostra = (o, f) => console.log(js ? JSON.stringify(o, null, 2) : f(o));
const ultimo = async () => arg[0] && !arg[0].startsWith('tar-') ? arg[0] : ((await pede('GET', 'inicio')).projetos[0]?.id ?? sai('Nenhum projeto salvo ainda.'));
function navegador(u) { if (filha || args.includes('--sem-navegador') || process.env.CI) return; const [c, a] = process.platform === 'win32' ? ['cmd', ['/d', '/s', '/c', 'start', '""', u]] : process.platform === 'darwin' ? ['open', [u]] : ['xdg-open', [u]]; const p = spawn(c, a, { detached: true, stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: process.platform === 'win32' }); p.on('error', () => {}); p.unref(); }
function prepara() {
  if (existsSync(join(app, 'dist', 'servidor.mjs')) && existsSync(join(app, 'dist', 'cliente', 'index.html'))) return;
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm', roda = (a) => { const r = spawnSync(npm, a, { cwd: app, stdio: 'inherit', shell: process.platform === 'win32' }); if (r.status) sai('Não consegui preparar o aplicativo. Veja a mensagem acima.'); };
  console.log('Primeira vez nesta pasta. Preparando o aplicativo.'); if (!existsSync(join(app, 'node_modules'))) roda(['ci', '--no-audit', '--no-fund']); roda(['run', 'compilar']);
}

const C = {
  async abrir() {
    let s = await vivo(); const ja = !!s;
    if (!s) {
      prepara(); mkdirSync(dados, { recursive: true }); const log = openSync(join(dados, 'estudio.log'), 'a'), antes = sessao()?.desde;
      const p = spawn(process.execPath, ['--no-warnings', join(app, 'dist', 'servidor.mjs')], { cwd: app, detached: true, stdio: ['ignore', log, log], windowsHide: true, env: process.env }); p.unref();
      for (let i = 0; i < 75 && !s; i++) { await new Promise((r) => setTimeout(r, 200)); const v = await vivo(); if (v && v.desde !== antes) s = v; } if (!s) sai(`O estúdio não respondeu. Veja ${join(dados, 'estudio.log')}`);
    }
    mostra({ url: s.url, ja_estava_aberto: ja, abas: s.abas }, () => `Estúdio das Sombras: ${s.url}${ja ? ' (já estava aberto)' : ''}`);
    if (!(ja && s.abas > 0) || args.includes('--nova-aba')) navegador(s.url); else if (!js) console.log('Já há uma aba aberta no navegador.');
  },
  async estado() { const i = await pede('GET', 'inicio'); mostra(i, () => [`Claude Code: ${i.conexao.situacao}. ${i.conexao.motivo}`, ...(i.projetos.length ? i.projetos.slice(0, 5).map((p) => `${p.nome} [${p.id}]\n  ${p.resumo}\n  Próximo passo: ${p.proximo_passo}`) : ['Nenhum projeto salvo.']), ...(i.demo ? [`Demonstração: passo ${i.demo.passo} de 6, ${i.demo.titulo}`] : [])].join('\n')); },
  async equipe() { const r = await pede('GET', 'equipe'), t = r.totais; mostra(r, () => [`${t.configurados} de 30 configurados, ${t.disponiveis} disponíveis, ${t.testados} já testados com trabalho real.`, ...r.posicoes.filter((p) => !p.configurado).map((p) => `${p.id}: ${p.problema}`)].join('\n')); },
  async fila() { const p = await ultimo(), f = await pede('GET', `real/projetos/${p}/fila`); mostra(f, () => (f.length ? f.map((t) => `${t.id}  ${t.estado}  ${t.agente}  ${t.titulo}${t.por_codigo ? ' (regra local)' : ` -> ${t.subagente}`}${t.motivo ? `  ${t.motivo}` : ''}`).join('\n') : 'Nada na fila.')); },
  async retomar() { const p = await ultimo(); await pede('POST', `real/projetos/${p}/fila`, { ativa: true }); console.log(`Fila de ${p} andando.`); },
  async pausar() { const p = await ultimo(); await pede('POST', `real/projetos/${p}/fila`, { ativa: false }); console.log(`Fila de ${p} pausada.`); },
  async pedido() { console.log(JSON.stringify(await pede('GET', `real/tarefas/${arg[0] ?? sai('Diga o código da tarefa.')}/pedido`), null, 2)); },
  async assumir() { console.log(JSON.stringify(await pede('POST', `real/tarefas/${arg[0] ?? sai('Diga o código da tarefa.')}/assumir`), null, 2)); },
  async entregar() { const [t, f] = arg; if (!t || !f) sai('Use: node estudio.mjs entregar <tarefa> <arquivo.json>'); let d; try { d = JSON.parse(readFileSync(resolve(f), 'utf8')); } catch { sai('Não consegui ler o arquivo JSON.'); } const r = await pede('POST', `real/tarefas/${t}/resultado`, d); console.log(`Entrega aceita. A tarefa está: ${r.estado}.`); },
  async instalar() { const { instalar } = await import('./ferramentas/instalar.mjs'); console.log(instalar(resolve(arg[0] ?? sai('Diga a pasta do seu projeto.')))); },
  async fechar() { await pede('POST', 'encerrar'); console.log('Estúdio fechado. Tudo ficou salvo.'); },
  ajuda() { console.log(`Estúdio das Sombras

  node estudio.mjs abrir              abre ou reutiliza o escritório e mostra o endereço
  node estudio.mjs estado             onde cada projeto parou
  node estudio.mjs equipe             confere as 30 posições, sem chamar o Claude
  node estudio.mjs fila [projeto]     tarefas abertas
  node estudio.mjs retomar [projeto]  põe a fila para andar
  node estudio.mjs pausar [projeto]   pausa a fila
  node estudio.mjs assumir <tarefa>   o Diretor assume a tarefa e recebe o pedido
  node estudio.mjs entregar <tarefa> <arquivo.json>   confere e grava o resultado
  node estudio.mjs instalar <pasta>   instala em outra pasta, sem apagar nada
  node estudio.mjs fechar             fecha o servidor

  Acrescente --json para saída em JSON e --sem-navegador para não abrir a aba.`); },
};
await (C[cmd] ?? (() => sai(`Comando desconhecido: ${cmd}. Use: node estudio.mjs ajuda`)))();
