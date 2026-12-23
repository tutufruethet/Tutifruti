/** Contratos de entrega: o formato que cada especialista precisa devolver. O servidor confere antes de aceitar. */
type S = Record<string, any>;
const s = (min = 1, max = 2000): S => ({ type: 'string', minLength: min, maxLength: max });
const t0 = (max = 2000): S => ({ type: 'string', maxLength: max });
const a = (items: S, min = 0, max = 60): S => ({ type: 'array', items, minItems: min, maxItems: max });
const o = (properties: Record<string, S>, opc: string[] = []): S => ({ type: 'object', additionalProperties: false, required: Object.keys(properties).filter((k) => !opc.includes(k)), properties });
const e = (...v: string[]): S => ({ type: 'string', enum: v });
const b: S = { type: 'boolean' };
const n = (min: number, max: number): S => ({ type: 'number', minimum: min, maximum: max });

const troca = o({ antes: t0(600), depois: t0(600), motivo: s(1, 400) });
const secao = o({ id: s(1, 40), titulo: s(1, 160), texto: t0(1600), botao: t0(60) });

export const CONTRATOS: Record<string, S> = {
  perfil: o({ perfil_ideal: s(), territorio: s(), sinais: a(s(1, 300), 1, 10), exclusoes: a(s(1, 300), 0, 10), buscas: a(s(1, 200), 1, 8), exemplo_aceito: s(), exemplo_recusado: s(), fatos: a(s(1, 300)), suposicoes: a(s(1, 300)) }),
  candidatos: o({ candidatos: a(o({ empresa: s(1, 160), cidade: s(1, 80), uf: s(2, 2), bairro: t0(80), canal: t0(200), url: t0(400), dominio: t0(200), origem: s(1, 400), data: s(8, 30), observacao: t0(400) }), 0, 40), motivo_da_quantidade: t0(400) }),
  contexto: o({ colunas: a(s(1, 60), 2, 6), linhas: a(o({ nome: s(1, 160), celulas: a(t0(240), 1, 6), fonte: s(1, 400) }), 0, 12), oportunidades: a(o({ texto: s(1, 400), fonte: s(1, 400) }), 0, 6) }),
  verificacao: o({ fichas: a(o({ lead_id: s(1, 60), confirmado: b, atividade: e('confirmada', 'incerta', 'inativa'), site: e('encontrado', 'nao_localizado', 'ausencia_confirmada', 'inconclusivo'), site_url: t0(400), evidencias: a(o({ fato: s(1, 300), fonte: s(1, 400), data: s(8, 30) }), 0, 8), incertezas: a(s(1, 300), 0, 6) }), 1, 12) }),
  dores: o({ fichas: a(o({ lead_id: s(1, 60), sinal: t0(300), evidencia: t0(400), fonte: t0(400), confirmado: b, hipotese: t0(400) }), 1, 12) }),
  rota: o({ fichas: a(o({ lead_id: s(1, 60), funcao: t0(120), canal: t0(200), verificado: b, fonte: t0(400) }), 1, 12) }),
  estrategia: o({ recomendada: o({ nome: s(1, 80), objetivo: s(1, 200), texto_base: s(1, 900) }), alternativas: a(o({ nome: s(1, 80), objetivo: s(1, 200), texto_base: s(1, 900) }), 2, 2), motivo: s(1, 500), hipotese: b }),
  mensagem: o({ texto: s(20, 1200), pergunta: s(3, 300), justificativa: s(1, 400) }),
  personalizacao: o({ texto: s(20, 1200), detalhe: t0(300), fonte_do_detalhe: t0(400) }),
  tom: o({ texto: s(20, 1200), ajustes: a(troca, 0, 8) }),
  followup: o({ dias: n(1, 60), novidade: s(1, 300), texto: s(10, 900), condicao_parada: s(1, 300) }),
  classificacao: o({ intencao: e('interesse', 'demonstracao', 'objecao', 'duvida', 'recusa', 'incerto'), trecho: s(1, 400), resposta_sugerida: t0(900), proximo: e('A06', 'A08', 'D00', 'encerrar'), atualizacao_crm: s(1, 300) }),
  objecao: o({ objecao: s(1, 200), resposta: t0(900), duvida_para_diretor: t0(300) }),
  roteiro: o({ necessidade: s(1, 300), cenas: a(o({ mostrar: s(1, 200), falar: s(1, 300), existe: b }), 1, 6), pedido_para_site: s(1, 500), resposta: s(10, 900) }),
  estrutura: o({ acao_principal: s(1, 120), secoes: a(o({ id: s(1, 40), titulo: s(1, 120), duvida: s(1, 200), conteudo: s(1, 400) }), 3, 10) }),
  textos: o({ secoes: a(secao, 3, 12), perguntas: a(o({ p: s(1, 200), r: s(1, 500) }), 0, 8), pendencias: a(s(1, 240), 0, 12) }),
  humanizacao: o({ secoes: a(secao, 3, 12), trocas: a(troca, 0, 12), confirmar: a(s(1, 240), 0, 12) }),
  visual: o({ cores: a(o({ nome: s(1, 40), hex: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' }, uso: s(1, 160) }), 3, 8), tipografia: o({ titulos: s(1, 80), textos: s(1, 80) }), elemento_marcante: s(1, 300), desenho: s(20, 700), componentes: a(s(1, 160), 2, 10), estados: a(s(1, 160), 1, 8) }),
  codigo: o({ arquivos: a(o({ caminho: { type: 'string', pattern: '^[a-z0-9][a-z0-9._/-]{0,60}\\.(html|css|js|svg|json|txt)$' }, conteudo: s(1, 200000) }), 1, 12), pendencias: a(s(1, 240), 0, 12) }),
  animacao: o({ css: s(1, 40000), js: t0(40000), interacoes: a(o({ o_que: s(1, 200), quando: s(1, 200), reduzido: s(1, 200) }), 1, 10) }),
  marca: o({ itens: a(o({ criterio: s(1, 200), ok: b, ajuste: t0(300), responsavel: e('S04', 'S05', 'S06', 'S07', 'S08', '') }), 2, 14), aceite: b }),
  pergunta: o({ resposta: s(1, 1500) }),
  diretor: o({ resposta: s(1, 900), acao: e('nenhuma', 'focar', 'ajuste', 'abrir_decisoes', 'abrir_previa', 'pausar_fila', 'retomar_fila'), agente: t0(4), instrucao: t0(500) }),
  // Entregas feitas por código local. Ficam aqui para a mesma conferência valer para todos.
  inventario: o({ itens: a(o({ nome: s(1, 160), tipo: e('skill', 'ferramenta', 'conector'), origem: s(1, 300), uso: s(1, 300), disponivel: b, alternativa: t0(300) }), 1, 200), lacunas: a(o({ falta: s(1, 200), impacto: s(1, 300), alternativa: s(1, 300) }), 0, 12) }),
  plano: o({ objetivo: s(1, 400), etapas: a(o({ ordem: n(1, 60), tipo: s(1, 40), titulo: s(1, 160), agente_id: s(1, 4), depende_de: a(s(1, 40)), criterio: s(1, 400), por_codigo: b }), 1, 60), limites: a(s(1, 240), 0, 10), fora: a(s(1, 240), 0, 10) }),
  nota: { type: 'object' }, segmentos: { type: 'object' }, crm: { type: 'object' }, resumo: { type: 'object' }, conformidade: { type: 'object' }, aprovacao: { type: 'object' }, qa: { type: 'object' }, importacao: { type: 'object' },
};

CONTRATOS.acabamento = CONTRATOS.visual; // mesmo visual, conferido com o texto final
const RELATO = o({ fiz: s(3, 300), falta: t0(300), depende_de: t0(200) });
/** Envelope comum: situação, relato em uma frase por campo, fontes e a entrega. */
export const envelope = (contrato: string): S => o({
  situacao: e('concluido', 'bloqueado'), relato: RELATO,
  fontes: a(o({ titulo: s(1, 200), url: t0(500), data: s(8, 30) }), 0, 30), entrega: CONTRATOS[contrato] ?? { type: 'object' },
});

/** Validador do subconjunto de JSON Schema usado acima. Devolve a lista de problemas. */
export function validar(esq: S, v: any, onde = 'entrega'): string[] {
  const p: string[] = [];
  const tipo = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
  if (esq.type && esq.type !== tipo) return [`${onde}: esperado ${esq.type}, veio ${tipo}`];
  if (esq.enum && !esq.enum.includes(v)) p.push(`${onde}: valor fora das opções`);
  if (tipo === 'string') {
    if (esq.minLength && v.trim().length < esq.minLength) p.push(`${onde}: vazio ou curto demais`);
    if (esq.maxLength && v.length > esq.maxLength) p.push(`${onde}: passa de ${esq.maxLength} caracteres`);
    if (esq.pattern && !new RegExp(esq.pattern).test(v)) p.push(`${onde}: formato inválido`);
  }
  if (tipo === 'number') { if (!Number.isFinite(v) || (esq.minimum !== undefined && v < esq.minimum) || (esq.maximum !== undefined && v > esq.maximum)) p.push(`${onde}: fora do intervalo`); }
  if (tipo === 'array') {
    if (esq.minItems && v.length < esq.minItems) p.push(`${onde}: precisa de ao menos ${esq.minItems}`);
    if (esq.maxItems !== undefined && v.length > esq.maxItems) p.push(`${onde}: no máximo ${esq.maxItems}`);
    if (esq.items) v.forEach((x: any, i: number) => p.push(...validar(esq.items, x, `${onde}[${i}]`)));
  }
  if (tipo === 'object' && esq.properties) {
    for (const k of esq.required ?? []) if (!(k in v)) p.push(`${onde}.${k}: faltando`);
    for (const [k, x] of Object.entries(v)) { if (esq.properties[k]) p.push(...validar(esq.properties[k], x, `${onde}.${k}`)); else if (esq.additionalProperties === false) p.push(`${onde}.${k}: campo desconhecido`); }
  }
  return p.slice(0, 20);
}
