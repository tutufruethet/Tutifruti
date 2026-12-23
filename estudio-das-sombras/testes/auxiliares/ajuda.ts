import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Estudio, type Opcoes } from '../../servidor/estudio.ts';
import type { Briefing } from '../../compartilhado/tipos.ts';

export const RAIZ = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
export const FALSO = JSON.stringify([process.execPath, fileURLToPath(new URL('./claude-falso.mjs', import.meta.url))]);
export const pasta = () => mkdtempSync(join(tmpdir(), 'estudio-'));
export const abrir = (o: Partial<Opcoes> = {}) => Estudio.abrir({ raiz: RAIZ, dados: pasta(), conectores: [], ritmo: 0, ...o });
export async function ate<T>(f: () => T, ms = 8000, oque = ''): Promise<NonNullable<T>> { const t = Date.now(); for (;;) { const v = f(); if (v) return v as NonNullable<T>; if (Date.now() - t > ms) throw new Error(`Tempo esgotado: ${oque || f}`); await new Promise((r) => setTimeout(r, 8)); } }
export const briefing = (m: Partial<Briefing> = {}): Briefing => ({ objetivo: 'completo', nicho: 'Pizzarias', nicho_id: 'pizzarias', cidade: 'Recife', uf: 'PE', online: false, oferta: 'Site com cardápio e pedido pelo WhatsApp', oferta_id: 'pedido', publico: '', meta_leads: 4, filtros: { site_nao_localizado: true, excluir: [] }, canal: 'whatsapp', tom: 'Direto e simpático', remetente: { nome: 'Duda', marca: 'Heaven' }, abordagem: { id: 'oportunidade', nome: 'Mostrar uma oportunidade', texto: 'Oi! Aqui é Duda, da Heaven.', personalizada: false }, site: null, tem_lista: false, limites: { paralelo: 3, max_chamadas: 60, max_usd: null }, ...m });
