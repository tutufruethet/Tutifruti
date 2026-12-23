import type { Estado, EstadoAgente, EstadoTarefa, Tarefa } from './tipos';

/** Transições permitidas. Qualquer outra é recusada pelo servidor. */
const T: Record<EstadoTarefa, EstadoTarefa[]> = {
  'Na fila': ['Executando', 'Pausado', 'Bloqueado', 'Cancelado'],
  Executando: ['Em revisão', 'Aguardando aprovação', 'Concluído', 'Bloqueado', 'Pausa solicitada', 'Pausado', 'Falhou', 'Na fila', 'Cancelado'],
  'Em revisão': ['Concluído', 'Aguardando aprovação', 'Bloqueado', 'Falhou', 'Na fila', 'Cancelado'],
  'Aguardando aprovação': ['Concluído', 'Bloqueado', 'Cancelado'],
  Bloqueado: ['Na fila', 'Aguardando aprovação', 'Concluído', 'Cancelado'],
  'Pausa solicitada': ['Pausado', 'Em revisão', 'Concluído', 'Falhou', 'Cancelado'],
  Pausado: ['Na fila', 'Cancelado'],
  'Concluído': [],
  Falhou: ['Na fila', 'Cancelado'],
  Cancelado: [],
};
export const podeIr = (de: EstadoTarefa, para: EstadoTarefa) => T[de].includes(para);
export const ABERTOS: EstadoTarefa[] = ['Na fila', 'Executando', 'Em revisão', 'Aguardando aprovação', 'Bloqueado', 'Pausa solicitada', 'Pausado', 'Falhou'];

/** O que o agente mostra na mesa: a tarefa aberta que mais precisa de atenção. */
const PESO: Estado[] = ['Pausa solicitada', 'Executando', 'Aguardando aprovação', 'Falhou', 'Bloqueado', 'Em revisão', 'Pausado', 'Na fila', 'Concluído', 'Cancelado', 'Disponível'];

export function estadoDoAgente(id: string, tarefas: Tarefa[]): EstadoAgente {
  const minhas = tarefas.filter((t) => t.agente_id === id && t.estado !== 'Cancelado');
  const t = [...minhas].sort((a, b) => PESO.indexOf(a.estado) - PESO.indexOf(b.estado) || (a.atualizada_em < b.atualizada_em ? 1 : -1))[0];
  const base = { id, na_fila: minhas.filter((x) => x.estado === 'Na fila').length };
  if (!t) return { ...base, estado: 'Disponível', tarefa_id: null, tarefa: null, motivo: null, inicio: null, atualizado: null, artefato_id: null, proximo_agente_id: null, relato: null };
  const entregue = [...minhas].filter((x) => x.artefato_id).sort((a, b) => (a.atualizada_em < b.atualizada_em ? 1 : -1))[0];
  return {
    ...base, estado: t.estado, tarefa_id: t.id, tarefa: t.titulo, motivo: t.motivo, inicio: t.iniciada_em, atualizado: t.atualizada_em,
    artefato_id: t.artefato_id ?? entregue?.artefato_id ?? null, proximo_agente_id: t.proximo_agente_id, relato: t.relato ?? entregue?.relato ?? null,
  };
}
