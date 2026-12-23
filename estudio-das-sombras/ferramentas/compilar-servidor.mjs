import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** Lê arquivos com ?raw como texto, igual ao Vite. */
export const cru = { name: 'cru', setup(b) { b.onResolve({ filter: /\?raw$/ }, (a) => ({ path: resolve(a.resolveDir, a.path.slice(0, -4)), namespace: 'cru' })); b.onLoad({ filter: /.*/, namespace: 'cru' }, async (a) => ({ contents: await readFile(a.path, 'utf8'), loader: 'text' })); } };
await build({ entryPoints: [resolve(raiz, 'servidor/principal.ts')], outfile: resolve(raiz, 'dist/servidor.mjs'), bundle: true, platform: 'node', target: 'node22.13', format: 'esm', plugins: [cru], legalComments: 'none', logLevel: 'warning' });
console.log('servidor compilado');
