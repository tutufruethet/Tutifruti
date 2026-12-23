import type { Briefing } from './tipos';
import { POR_ID } from './catalogo';

export interface Etapa { tipo: string; agente: string; titulo: string; depende: string[]; grupo: 'base' | 'leads' | 'abordagem' | 'resposta' | 'site'; revisor?: string }
const E = (tipo: string, agente: string, titulo: string, grupo: Etapa['grupo'], depende: string[], revisor?: string): Etapa => ({ tipo, agente, titulo, grupo, depende, revisor });

/** Ordem de trabalho. `revisor` é a etapa que libera a entrega que ficou "Em revisão". */
export const ETAPAS: Etapa[] = [
  E('inventario', 'S02', 'Verificar skills e ferramentas', 'base', []),
  E('plano', 'S01', 'Traçar o plano', 'base', ['inventario']),
  E('perfil', 'L01', 'Definir quem procurar', 'leads', ['plano']),
  E('candidatos', 'L02', 'Buscar empresas', 'leads', ['perfil']),
  E('contexto', 'L08', 'Comparar o nicho', 'leads', ['perfil']),
  E('verificacao', 'L05', 'Conferir cada empresa', 'leads', ['candidatos']),
  E('dores', 'L04', 'Procurar o sinal', 'leads', ['verificacao']),
  E('rota', 'L06', 'Achar o canal certo', 'leads', ['verificacao']),
  E('nota', 'L03', 'Dar a nota', 'leads', ['dores', 'rota']),
  E('segmentos', 'L07', 'Separar em grupos', 'leads', ['nota']),
  E('crm', 'L09', 'Organizar as fichas', 'leads', ['segmentos']),
  E('resumo', 'L10', 'Fechar o relatório', 'leads', ['crm']),
  E('estrategia', 'A01', 'Escolher a abordagem', 'abordagem', ['nota']),
  E('mensagem', 'A02', 'Escrever a mensagem', 'abordagem', ['estrategia'], 'tom'),
  E('personalizacao', 'A03', 'Usar um detalhe confirmado', 'abordagem', ['mensagem'], 'tom'),
  E('tom', 'A05', 'Revisar o tom', 'abordagem', ['personalizacao']),
  E('conformidade', 'A09', 'Conferir as condições de contato', 'abordagem', ['tom']),
  E('aprovacao', 'A10', 'Levar para sua aprovação', 'abordagem', ['conformidade']),
  E('followup', 'A04', 'Preparar o lembrete', 'resposta', ['aprovacao']),
  E('classificacao', 'A07', 'Entender a resposta', 'resposta', ['aprovacao']),
  E('objecao', 'A06', 'Responder à objeção', 'resposta', ['classificacao'], 'tom'),
  E('roteiro', 'A08', 'Roteirizar a demonstração', 'resposta', ['classificacao'], 'tom'),
  E('estrutura', 'S03', 'Desenhar a estrutura', 'site', ['plano']),
  E('textos', 'S04', 'Escrever os textos', 'site', ['estrutura'], 'humanizacao'),
  E('humanizacao', 'S05', 'Humanizar os textos', 'site', ['textos']),
  E('visual', 'S06', 'Criar o visual', 'site', ['estrutura'], 'marca'),
  E('acabamento', 'S06', 'Ajustar o visual ao texto final', 'site', ['visual', 'humanizacao'], 'marca'),
  E('codigo', 'S07', 'Construir a página', 'site', ['acabamento'], 'qa'),
  E('animacao', 'S08', 'Dar movimento', 'site', ['codigo'], 'qa'),
  E('marca', 'S09', 'Conferir a marca', 'site', ['animacao']),
  E('qa', 'S10', 'Testar a página', 'site', ['marca']),
];
export const ETAPA: Record<string, Etapa> = Object.fromEntries(ETAPAS.map((x) => [x.tipo, x]));

/** Etapas que entram no plano, conforme o objetivo e o que o usuário já trouxe. */
export function etapasDoPlano(b: Pick<Briefing, 'objetivo' | 'tem_lista'>, comSite = b.objetivo === 'site'): Etapa[] {
  const pula = new Set<string>();
  if (b.tem_lista || b.objetivo === 'abordagens') ['perfil', 'contexto'].forEach((x) => pula.add(x));
  return ETAPAS.filter((x) => {
    if (x.grupo === 'base') return true;
    if (pula.has(x.tipo)) return false;
    if (x.grupo === 'leads') return b.objetivo !== 'site';
    if (x.grupo === 'abordagem' || x.grupo === 'resposta') return b.objetivo === 'abordagens' || b.objetivo === 'completo';
    return comSite;
  }).map((x) => (x.tipo === 'candidatos' && b.tem_lista ? { ...x, titulo: 'Importar a sua lista', depende: ['plano'] } : x));
}
export const porCodigo = (e: Etapa, temLista = false) => POR_ID[e.agente].executor === 'codigo' || (e.tipo === 'candidatos' && temLista);

/** Etapas refeitas quando você pede um ajuste. Só o trabalho afetado volta para a fila. */
export const AFETADAS: Record<string, string[]> = {
  mensagem: ['tom', 'conformidade', 'aprovacao'], personalizacao: ['tom', 'conformidade', 'aprovacao'], tom: ['conformidade', 'aprovacao'],
  objecao: ['tom', 'conformidade', 'aprovacao'], roteiro: ['tom', 'conformidade', 'aprovacao'],
  textos: ['humanizacao', 'acabamento', 'codigo', 'animacao', 'marca', 'qa'], humanizacao: ['acabamento', 'codigo', 'animacao', 'marca', 'qa'], visual: ['acabamento', 'codigo', 'animacao', 'marca', 'qa'], acabamento: ['codigo', 'animacao', 'marca', 'qa'],
  estrutura: ['textos', 'humanizacao', 'acabamento', 'codigo', 'animacao', 'marca', 'qa'], codigo: ['animacao', 'marca', 'qa'], animacao: ['marca', 'qa'], marca: ['qa'],
};
