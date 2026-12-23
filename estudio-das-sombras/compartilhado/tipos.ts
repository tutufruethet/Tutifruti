/** Tipos usados pelo servidor e pela interface. Os estados usam o mesmo texto que aparece na tela. */
export type Modo = 'real' | 'demo';

export const ESTADOS = [
  'Disponível', 'Na fila', 'Executando', 'Em revisão', 'Aguardando aprovação', 'Bloqueado',
  'Pausa solicitada', 'Pausado', 'Concluído', 'Falhou', 'Cancelado',
] as const;
export type Estado = (typeof ESTADOS)[number];
export type EstadoTarefa = Exclude<Estado, 'Disponível'>;

export type SalaId = 'leads' | 'abordagem' | 'site';
export type Objetivo = 'leads' | 'abordagens' | 'site' | 'completo';
export type Canal = 'whatsapp' | 'direct' | 'email';
export type SituacaoSite = 'encontrado' | 'nao_localizado' | 'ausencia_confirmada' | 'inconclusivo';

export interface Agente {
  id: string; nome: string; cargo: string; sala: SalaId; mesa: number; tecnico: string; artigo: 'a' | 'o';
  acessorio: string; missao: string; ferramentas: string; entrega: string; regra: string; entradas: string;
  criterio: string; contrato: string; executor: 'claude' | 'codigo'; ferramentas_claude: string[]; requisitos: string[];
}

export interface Remetente { nome: string; marca: string }
export interface Limites { paralelo: number; max_chamadas: number; max_usd: number | null }

export interface Briefing {
  objetivo: Objetivo;
  nicho: string; nicho_id: string | null;
  cidade: string; uf: string; online: boolean;
  oferta: string; oferta_id: string | null;
  publico: string;
  meta_leads: number;
  filtros: { site_nao_localizado: boolean; excluir: string[] };
  canal: Canal; tom: string; remetente: Remetente;
  abordagem: { id: string; nome: string; texto: string; personalizada: boolean } | null;
  site: { cliente: string; objetivo_pagina: string; materiais: string; contato: string } | null;
  tem_lista: boolean;
  lista?: FichaBruta[];
  limites: Limites;
}
export interface FichaBruta { empresa: string; cidade?: string; uf?: string; bairro?: string; canal?: string; url?: string; dominio?: string; origem?: string; data?: string; observacao?: string }

export interface Projeto {
  id: string; modo: Modo; nome: string; objetivo: Objetivo; briefing: Briefing;
  fila_ativa: boolean; motivo_fila: string | null; resumo: string; proximo_passo: string;
  criado_em: string; atualizado_em: string; aberto_em: string | null; arquivado: boolean;
}

export interface Relato { fiz: string; falta: string; depende_de: string }
export interface Fonte { titulo: string; url: string; data: string }

export interface Tarefa {
  id: string; projeto_id: string; execucao_id: string | null; chave: string; tipo: string; escopo: string; rodada: number;
  agente_id: string; titulo: string; estado: EstadoTarefa; motivo: string | null; entrada: Record<string, unknown>;
  depende_de: string[]; proximo_agente_id: string | null; artefato_id: string | null; lead_id: string | null;
  relato: Relato | null; criterio: string; tentativas: number; criada_em: string; iniciada_em: string | null;
  atualizada_em: string; concluida_em: string | null; consumo: Consumo | null;
}
export interface Consumo { usd: number | null; entrada: number; saida: number; ms: number; modelo: string | null }

export interface Artefato {
  id: string; projeto_id: string; tarefa_id: string | null; agente_id: string; lead_id: string | null; serie: string; versao: number;
  tipo: string; titulo: string; resumo: string; conteudo: any; fontes: Fonte[]; criado_em: string; simulado: boolean;
}
export type ArtefatoResumo = Omit<Artefato, 'conteudo'>;

export interface Comentario { id: string; artefato_id: string; projeto_id: string; texto: string; criado_em: string; tarefa_id: string | null; resolvido_em: string | null }

export type EtapaLead =
  | 'candidato' | 'verificado' | 'incompleto' | 'fora_do_filtro' | 'duplicado' | 'priorizar' | 'revisar' | 'arquivado'
  | 'em_abordagem' | 'contatado' | 'respondeu' | 'demonstracao' | 'recusou';

export interface Parcelas { aderencia: number; oportunidade: number; evidencias: number; canal: number }
export interface Nota { parcelas: Parcelas; total: number; faixa: 'priorizar' | 'revisar' | 'arquivar'; motivos: Record<keyof Parcelas, string>; prevalece: string | null }

export interface Lead {
  id: string; projeto_id: string; empresa: string; cidade: string; uf: string; bairro: string; nicho: string;
  canal: string; dominio: string; fontes: Fonte[]; origem: string;
  site: SituacaoSite; site_url: string; atividade: 'confirmada' | 'incerta' | 'inativa'; confirmado: boolean; incertezas: string[];
  sinal: { texto: string; evidencia: string; fonte: string; confirmado: boolean } | null; hipotese: string;
  rota: { funcao: string; canal: string; verificado: boolean; fonte: string } | null;
  nota: Nota | null; segmento: string; restricoes: string[]; historico: { quando: string; texto: string }[];
  etapa: EtapaLead; proxima_acao: string; duplicata_de: string | null; ambigua_com: string | null; lote: string;
}

export interface Decisao {
  id: string; projeto_id: string; tipo: 'mensagem' | 'publicacao' | 'duplicata' | 'pergunta'; serie: string | null; artefato_id: string | null;
  versao: number | null; lead_id: string | null; canal: string; destino: string; remetente: string; hash: string;
  titulo: string; motivo: string; estado: 'pendente' | 'aprovada' | 'devolvida' | 'descartada' | 'invalidada';
  criado_em: string; decidido_em: string | null; dados: any;
}
export interface Conector { id: string; nome: string; tipo: 'mensagem' | 'publicacao'; canais: string[]; simulado: boolean }
export interface Entrega {
  id: string; decisao_id: string; projeto_id: string; chave: string; conector: string;
  estado: 'pendente' | 'confirmada' | 'incerta' | 'falhou' | 'informada'; comprovante: any; criado_em: string; atualizado_em: string;
}

/** Evento no formato do briefing, com identificador único e horário real. */
export interface Evento {
  seq: number; id: string; tipo: string; modo: Modo; projeto_id: string; execucao_id: string | null; tarefa_id: string | null;
  agente_id: string | null; estado: Estado | null; versao: number | null; artefato_id: string | null; resumo: string;
  proximo_agente_id: string | null; horario: string; dados: any;
}

export interface Mensagem { id: string; projeto_id: string; de: string; para: string; texto: string; acoes: AcaoChat[]; criado_em: string }
export interface AcaoChat { rotulo: string; tipo: string; alvo?: string; dados?: any }

export interface Conexao {
  situacao: 'conectado' | 'desconectado' | 'verificando'; motivo: string; versao: string | null; caminho: string | null; autenticado: boolean | null;
  recursos: Record<string, boolean>; modelo: string | null; testada_em: string | null; verificada_em: string | null;
}

export interface EstadoAgente {
  id: string; estado: Estado; tarefa_id: string | null; tarefa: string | null; motivo: string | null; inicio: string | null; atualizado: string | null;
  artefato_id: string | null; proximo_agente_id: string | null; relato: Relato | null; na_fila: number;
}

export interface Instantaneo {
  projeto: Projeto; seq: number; agentes: Record<string, EstadoAgente>; tarefas: Tarefa[]; artefatos: ArtefatoResumo[]; leads: Lead[];
  decisoes: Decisao[]; entregas: Entrega[]; mensagens: Mensagem[]; comentarios: Comentario[]; eventos: Evento[];
  contagem: { trabalhando: number; na_fila: number; bloqueadas: number; aguardando: number; concluidas: number };
  consumo: { chamadas: number; usd: number | null; tokens: number } | null; turno: Turno | null; demo: DemoEstado | null;
  respostas: Resposta[]; lembretes: Lembrete[]; preferencias: Preferencia[];
}
export interface Preferencia { id: string; escopo: 'projeto' | 'nicho'; dono: string; texto: string }
export interface Turno { id: string; ate: string; max_tarefas: number; feitas: number; iniciado_em: string; encerrado_em: string | null; motivo: string | null; escopo: string }
export interface DemoEstado { passo: number; acao: string | null; titulo: string; texto: string; ocupado: boolean }
export interface Resposta { id: string; lead_id: string; texto: string; origem: string; recebida_em: string }
export interface Lembrete { id: string; lead_id: string; quando: string; texto: string; estado: 'ativo' | 'suspenso' | 'cancelado'; motivo: string }
