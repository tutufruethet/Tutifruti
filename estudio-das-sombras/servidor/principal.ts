import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Estudio } from './estudio.ts';
import { Porta } from './http.ts';
import pacote from '../package.json';

const aqui = dirname(fileURLToPath(import.meta.url)), app = existsSync(join(aqui, '..', 'package.json')) ? resolve(aqui, '..') : resolve(aqui, '..', '..');
const raiz = process.env.ESTUDIO_RAIZ ?? resolve(app, '..'), dados = process.env.ESTUDIO_DADOS ?? join(app, 'dados'), pedida = Number(process.env.ESTUDIO_PORTA ?? 4830);
const ritmo = process.env.ESTUDIO_RITMO_DEMO ? Number(process.env.ESTUDIO_RITMO_DEMO) : undefined;

const s = await Estudio.abrir({ raiz, dados, ritmo });
let fechando = false; const sair = async () => { if (fechando) return; fechando = true; await porta.fechar(); s.fechar(); process.exit(0); };
const porta = new Porta(s, join(app, 'dist', 'cliente'), pacote.version, sair);
let p = 0; for (let i = 0; i < 12 && !p; i++) try { p = await porta.abrir(pedida + i); } catch (e: any) { if (e.code !== 'EADDRINUSE') throw e; }
if (!p) { console.error('Nenhuma porta livre entre', pedida, 'e', pedida + 11); process.exit(1); }
mkdirSync(dados, { recursive: true });
writeFileSync(join(dados, 'sessao.json'), JSON.stringify({ porta: p, pid: process.pid, ferramenta: porta.ferramenta, desde: new Date().toISOString() }), { mode: 0o600 });
console.log(`Estúdio das Sombras aberto em http://127.0.0.1:${p}`);
s.lig.verificar();
for (const x of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(x, sair);
