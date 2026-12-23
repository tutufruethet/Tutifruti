/** Serviço de entrega. Separado da fila: só age depois de conferir de novo uma decisão humana. */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Conector } from '../compartilhado/tipos.ts';
import { agora, novoId, Recusa, type Loja } from './loja.ts';
import type { Motor } from './motor.ts';
import { impressao } from './regras.ts';

export interface ConectorVivo extends Conector { entregar(p: { chave: string; canal: string; destino: string; remetente: string; texto: string; arquivos?: any[] }): Promise<{ id: string; [k: string]: unknown }> }

/** Só na demonstração: grava um recibo de mentira e não fala com nada fora daqui. */
export const SIMULADO: ConectorVivo = { id: 'simulado', nome: 'Envio simulado', tipo: 'mensagem', canais: ['whatsapp', 'direct', 'email'], simulado: true, entregar: async (p) => ({ id: `SIMULADO-${p.chave.slice(0, 8)}`, simulado: true, quando: agora() }) };

export async function carregarConectores(pasta: string): Promise<ConectorVivo[]> {
  if (!existsSync(pasta)) return [];
  const out: ConectorVivo[] = [];
  for (const f of readdirSync(pasta).filter((x) => x.endsWith('.mjs'))) { try { const c = (await import(pathToFileURL(join(pasta, f)).href)).default; if (c?.id && c.nome && ['mensagem', 'publicacao'].includes(c.tipo) && typeof c.entregar === 'function') out.push({ canais: [], simulado: false, ...c, entregar: c.entregar }); } catch (e) { console.error(`Conector ${f} não carregou:`, (e as Error).message); } }
  return out;
}

export class Entregador {
  constructor(readonly l: Loja, readonly m: Motor, readonly conectores: ConectorVivo[]) {
    m.temConector = (tipo, canal) => { const c = this.para(tipo, canal); return c ? { id: c.id, nome: c.nome, simulado: c.simulado } : null; };
    m.aoAprovar = (id) => { this.enfileirar(id); };
  }
  para(tipo: Conector['tipo'], canal: string) { return this.conectores.find((c) => c.tipo === tipo && (tipo === 'publicacao' || c.canais.includes(canal))) ?? null; }
  /** Chave única por decisão, versão e destino. Clique repetido encontra a mesma linha. */
  private enfileirar(id: string) {
    const d = this.l.decisao(id), c = this.para(d.tipo === 'publicacao' ? 'publicacao' : 'mensagem', d.canal); if (!c) return;
    const t = agora(), n = this.l.b.roda(`INSERT OR IGNORE INTO entregas (id, decisao_id, projeto_id, chave, conector, estado, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?, 'pendente', ?, ?)`, novoId('ent'), id, d.projeto_id, d.hash, c.id, t, t);
    if (n) this.processar(d.hash).catch((e) => console.error('entrega', e.message));
  }
  async processar(chave: string) {
    const l = this.l, e = l.b.um('SELECT * FROM entregas WHERE chave = ?', chave); if (!e || e.estado !== 'pendente') return;
    const d = l.decisao(e.decisao_id), lead = d.lead_id ? l.lead(d.lead_id) : null, c = this.conectores.find((x) => x.id === e.conector);
    const x = this.m.alvo(d.projeto_id, d.serie!, lead), atual = impressao({ artefato_id: x.a.id, versao: x.a.versao, texto: x.texto, canal: x.canal, destino: x.destino, remetente: x.remetente });
    if (d.estado !== 'aprovada' || atual !== d.hash || !c || lead?.restricoes.length) { this.muda(chave, 'pendente', 'falhou', { erro: 'A aprovação não vale mais para este conteúdo.' }); return; }
    // Marca como incerta antes de chamar. Se cair no meio, ninguém reenvia sem conferir.
    if (!this.muda(chave, 'pendente', 'incerta', null)) return;
    try {
      const r = await c.entregar({ chave, canal: d.canal, destino: d.destino, remetente: d.remetente, texto: x.texto, arquivos: d.tipo === 'publicacao' ? x.a.conteudo.arquivos : undefined });
      if (!r?.id) throw new Error('O conector não devolveu comprovante.');
      this.muda(chave, 'incerta', 'confirmada', { ...r, simulado: c.simulado }); this.depois(d.id, c.simulado ? 'Envio simulado registrado. Nada saiu deste computador.' : `Entrega confirmada por ${c.nome}.`);
    } catch (err: any) {
      if (err?.nao_enviado) this.muda(chave, 'incerta', 'falhou', { erro: String(err.message).slice(0, 200) }); else l.b.roda('UPDATE entregas SET comprovante = ? WHERE chave = ?', { erro: String(err?.message).slice(0, 200) }, chave);
      l.evento({ tipo: 'entrega', projeto_id: d.projeto_id, agente_id: 'A10', resumo: err?.nao_enviado ? `Não foi enviado: ${err.message}` : 'Não sei se a mensagem saiu. Confira no canal antes de tentar de novo.', dados: { decisao_id: d.id } });
      l.diz(d.projeto_id, 'D00', 'voce', err?.nao_enviado ? `${d.titulo}: não foi enviada. ${err.message}` : `${d.titulo}: não sei se saiu. Confira no canal e me diga.`, [{ rotulo: 'Resolver', tipo: 'decisao', alvo: d.id }]);
    }
  }
  private muda(chave: string, de: string, para: string, comp: any) { return this.l.b.roda('UPDATE entregas SET estado = ?, comprovante = COALESCE(?, comprovante), atualizado_em = ? WHERE chave = ? AND estado = ?', para, comp, agora(), chave, de); }
  private depois(decisaoId: string, resumo: string) {
    const l = this.l, d = l.decisao(decisaoId), p = l.projeto(d.projeto_id);
    l.evento({ tipo: 'entrega', projeto_id: p.id, agente_id: 'A10', artefato_id: d.artefato_id, versao: d.versao, resumo, dados: { decisao_id: d.id } });
    if (d.tipo !== 'mensagem' || !d.lead_id) return;
    l.registraLead(d.lead_id, resumo, { etapa: d.dados.resposta ? l.lead(d.lead_id).etapa : 'contatado', proxima_acao: 'Esperar resposta' });
    if (l.modo === 'real' && !d.dados.resposta) l.b.roda('INSERT OR IGNORE INTO resultados (id, projeto_id, lead_id, nicho, canal, variante, enviado_em) VALUES (?, ?, ?, ?, ?, ?, ?)', novoId('res'), p.id, d.lead_id, this.m.nichoId(p.briefing), d.canal, p.briefing.abordagem?.id ?? 'oportunidade', agora());
    if (!d.dados.resposta) { l.criaTarefa({ projeto_id: p.id, chave: `followup:${d.lead_id}`, tipo: 'followup', escopo: d.lead_id, agente_id: 'A04', titulo: 'Preparar o lembrete', lead_id: d.lead_id, de: 'A10', criterio: 'Data, novidade e condição de parada definidas.' }); this.m.aoMudar(p.id); }
    this.m.retomada(p.id);
  }
  /** Sem conector: você enviou por conta própria e está registrando. Não é comprovante do provedor. */
  informarEnvio(decisaoId: string) {
    const l = this.l, d = l.decisao(decisaoId); if (d.estado !== 'aprovada') throw new Recusa('Aprove o texto antes de registrar o envio.');
    const t = agora(), n = l.b.roda(`INSERT OR IGNORE INTO entregas (id, decisao_id, projeto_id, chave, conector, estado, comprovante, criado_em, atualizado_em) VALUES (?, ?, ?, ?, 'voce', 'informada', ?, ?, ?)`, novoId('ent'), d.id, d.projeto_id, d.hash, { informado_por: 'você', quando: t }, t, t);
    if (n) this.depois(d.id, 'Você informou que enviou. Não há comprovante do canal.'); return !!n;
  }
  /** Resultado incerto: só você pode dizer o que aconteceu. */
  reconciliar(entregaId: string, saiu: boolean) {
    const e = this.l.b.um('SELECT * FROM entregas WHERE id = ?', entregaId); if (!e || e.estado !== 'incerta') throw new Recusa('Esta entrega não precisa de conferência.');
    this.muda(e.chave, 'incerta', saiu ? 'informada' : 'falhou', { conferido_por: 'você', saiu, quando: agora() });
    if (saiu) this.depois(e.decisao_id, 'Você conferiu no canal: a mensagem saiu.'); else this.l.evento({ tipo: 'entrega', projeto_id: e.projeto_id, agente_id: 'A10', resumo: 'Você conferiu no canal: a mensagem não saiu.', dados: { decisao_id: e.decisao_id } });
  }
  /** Nova tentativa só depois de saber que a anterior não saiu. */
  tentarDeNovo(entregaId: string) { const e = this.l.b.um('SELECT * FROM entregas WHERE id = ?', entregaId); if (!e || e.estado !== 'falhou') throw new Recusa('Só dá para tentar de novo quando se sabe que não saiu.'); this.muda(e.chave, 'falhou', 'pendente', null); return this.processar(e.chave); }
}
