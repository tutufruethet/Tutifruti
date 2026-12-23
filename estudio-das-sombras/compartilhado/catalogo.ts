import bruto from '../catalogo/agentes.json';
import biblioteca from '../catalogo/nichos.json';
import type { Agente, SalaId } from './tipos';

export const DIRETOR = bruto.diretor;
export const SALAS = bruto.salas as { id: SalaId; nome: string; tecla: string; resumo: string }[];
export const AGENTES = bruto.agentes as unknown as Agente[];
export const POR_ID: Record<string, Agente> = Object.fromEntries(AGENTES.map((a) => [a.id, a]));
export const nomeDe = (id: string | null | undefined) => (!id ? '' : id === 'D00' ? DIRETOR.nome : id === 'voce' ? 'Você' : (POR_ID[id]?.nome ?? id));
export const salaDe = (id: string) => SALAS.find((s) => s.id === POR_ID[id]?.sala);

export interface Nicho {
  id: string; nome: string; termos: string[]; publico: string; oferta_padrao: string; sinal: string; abertura: string;
  ideias: Record<string, { longa: string; curta: string }>; pergunta_processo: string; sem_sinal: string; cuidado: string; origem: string;
}
export const NICHOS = biblioteca.nichos as unknown as Nicho[];
export const OFERTAS = biblioteca.ofertas;
export const CANAIS = biblioteca.canais as { id: 'whatsapp' | 'direct' | 'email'; nome: string; max: number; linhas: number }[];
export const TONS = biblioteca.tons;
