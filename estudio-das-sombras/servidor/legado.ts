/** Importa a campanha do jogo antigo (artefato em pixel art). O original não é tocado. */
import { acharNicho, acharOferta, sugerir } from '../compartilhado/abordagem.ts';
import type { Briefing } from '../compartilhado/tipos.ts';
import { Recusa, type Loja } from './loja.ts';
import type { Motor } from './motor.ts';

/** Papel antigo -> especialista novo com a mesma função. */
export const DE_PARA: Record<string, string> = { pesquisa_mercado: 'L01', caca_leads: 'L02', qualificador: 'L03', dores: 'L04', verificador: 'L05', decisores: 'L06', segmentador: 'L07', concorrentes_lead: 'L08', crm: 'L09', relatorio_leads: 'L10', estrat_abord: 'A01', copy_abord: 'A02', personaliza: 'A03', sequencia: 'A04', rev_tom: 'A05', objecoes: 'A06', comercial_abord: 'A07', pitch: 'A08', compliance: 'A09', fila_aprov: 'A10', planejador: 'S01', caca_skills: 'S02', arquiteto: 'S03', copy_humana: 'S04', rev_humaniza: 'S05', designer_ui: 'S06', dev_front: 'S07', dev_anim: 'S08', rev_marca: 'S09', qa_pub: 'S10' };

export function importarLegado(l: Loja, m: Motor, d: any) {
  const c = d?.progresso?.camp; if (d?.formato !== 'estudio-das-sombras/jogo-antigo@1' || !c?.nicho || typeof d.entregas !== 'object') throw new Recusa('Este arquivo não é uma cópia do jogo antigo.', 400);
  const id = `antigo-${String(c.id ?? 'campanha').replace(/[^a-z0-9]/gi, '').slice(0, 24)}`; if (l.temProjeto(id)) throw new Recusa('Esta campanha já foi importada.');
  const n = acharNicho(String(c.nicho)), rem = { nome: '', marca: l.ajuste('marca', 'Heaven') }, s = sugerir({ nicho: String(c.nicho), oferta: String(c.oferta ?? ''), canal: 'whatsapp', remetente: rem });
  const b: Briefing = { objetivo: 'completo', nicho: n?.nome ?? String(c.nicho), nicho_id: n?.id ?? null, cidade: String(c.cidade ?? ''), uf: '', online: false, oferta: String(c.oferta ?? ''), oferta_id: acharOferta(String(c.oferta ?? '')), publico: n?.publico ?? '', meta_leads: 10, filtros: { site_nao_localizado: true, excluir: [] }, canal: 'whatsapp', tom: 'Direto e simpático', remetente: rem, abordagem: Array.isArray(c.ab) ? { id: 'propria', nome: String(c.ab[0]), texto: String(c.ab[2]), personalizada: true } : { id: s.recomendada.id, nome: s.recomendada.nome, texto: s.recomendada.texto, personalizada: false }, site: null, tem_lista: false, limites: { paralelo: 3, max_chamadas: 40, max_usd: null } };
  return l.b.transacao(() => {
    const p = m.criar(`${b.nicho} em ${b.cidade || 'sua cidade'}`, b, id); let k = 0;
    for (const [velho, e] of Object.entries(d.entregas as Record<string, any>)) { const ag = DE_PARA[velho]; if (!ag || !e?.txt) continue; k++; l.criaArtefato({ projeto_id: p.id, agente_id: ag, serie: `antigo:${velho}`, tipo: 'antigo', titulo: 'Entrega do jogo antigo', resumo: 'Importada como estava, sem alteração.', conteudo: { texto: String(e.txt) }, fontes: [], simulado: false }); }
    l.evento({ tipo: 'projeto', projeto_id: p.id, resumo: `Campanha do jogo antigo importada com ${k} entregas.` }); return { projeto_id: p.id, entregas: k };
  });
}
