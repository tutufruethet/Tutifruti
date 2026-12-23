/** Notas de design do dono do estúdio. Se o projeto tem `estudo/regras`, elas acompanham os pedidos de site. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PARA: Record<string, RegExp> = { estrutura: /grid|espaco|naveg|erros/, visual: /cor|paleta|tipograf|grid|espaco|acabamento|fundo|erros/, acabamento: /tipograf|grid|espaco|erros/, codigo: /grid|tipograf|movimento|performance|acabamento|erros/, animacao: /movimento|performance/, marca: /cor|paleta|tipograf|grid|erros/ };
export const pastaDeNotas = (raiz: string) => join(raiz, 'estudo', 'regras');
export function notasDeDesign(raiz: string, tipo: string, teto = 12_000): { nota: string; texto: string }[] {
  const r = PARA[tipo], dir = pastaDeNotas(raiz), out: { nota: string; texto: string }[] = []; if (!r || !existsSync(dir)) return out;
  let n = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md') && r.test(x)).sort()) {
    const texto = readFileSync(join(dir, f), 'utf8').replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n/, '').replace(/^Related:.*$/gm, '').trim(); if (!texto || (n += texto.length) > teto) break;
    out.push({ nota: f.slice(0, -3), texto });
  }
  return out;
}
