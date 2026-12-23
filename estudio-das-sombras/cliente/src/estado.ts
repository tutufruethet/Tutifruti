import { useSyncExternalStore } from 'react';
import type { AcaoChat, Conector, Conexao, DemoEstado, Evento, Instantaneo, Modo } from '../../compartilhado/tipos';
import { api, Falha, manda, pega } from './api';

export type Rota = { tela: 'menu' | 'equipe' | 'novo' | 'ajustes' } | { tela: 'escritorio'; modo: Modo; pid: string; visao: 'mapa' | 'organograma'; agente: string | null };
export type Painel =
  | { tipo: 'entrega'; id: string; largura?: 'celular' | 'desktop' } | { tipo: 'serie'; serie: string } | { tipo: 'decisoes'; id?: string } | { tipo: 'fila'; sala: string } | { tipo: 'fichas' } | { tipo: 'lead'; id: string }
  | { tipo: 'fontes' } | { tipo: 'respostas' } | { tipo: 'conversa' } | { tipo: 'turno' } | { tipo: 'limites' } | { tipo: 'preferencias' } | { tipo: 'importar' } | { tipo: 'conexao' };
export interface Ajustes { nome: string; marca: string; remetente: string; modelo: string | null; movimento: 'sistema' | 'completo' | 'reduzido'; ritmo_demo: number; paralelo: number; max_chamadas: number; max_usd: number | null; tour: boolean }
export interface Inicio { ajustes: Ajustes; conexao: Conexao; versao: string; projetos: { id: string; nome: string; objetivo: string; resumo: string; proximo_passo: string; aberto_em: string | null; atualizado_em: string }[]; demo: ({ id: string; resumo: string; aberto_em: string | null } & DemoEstado) | null; interrompidas: number }
export type Foto = Instantaneo & { conexao: Conexao; conectores: Conector[] };
interface Estado { rota: Rota; inicio: Inicio | null; foto: Foto | null; paineis: Painel[]; avisos: { id: number; texto: string; ruim?: boolean }[]; voos: { id: number; de: string; para: string }[]; fora: boolean; fala: { texto: string; acoes: AcaoChat[]; de: string } | null; pensando: boolean; foco: { alvo: string; n: number } | null }

let e: Estado = { rota: lerRota(), inicio: null, foto: null, paineis: [], avisos: [], voos: [], fora: false, fala: null, pensando: false, foco: null };
const ouvintes = new Set<() => void>(); let n = 0;
export const muda = (m: Partial<Estado> | ((x: Estado) => Partial<Estado>)) => { e = { ...e, ...(typeof m === 'function' ? m(e) : m) }; ouvintes.forEach((f) => f()); };
export const agora = () => e;
export const useEstado = <T,>(f: (x: Estado) => T): T => useSyncExternalStore((c) => { ouvintes.add(c); return () => ouvintes.delete(c); }, () => f(e));

// ---------- rotas ----------
function lerRota(): Rota {
  const [t, modo, pid, visao, agente] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (t === 'escritorio' && pid) return { tela: 'escritorio', modo: modo === 'demo' ? 'demo' : 'real', pid, visao: visao === 'organograma' ? 'organograma' : 'mapa', agente: agente || null };
  return { tela: t === 'equipe' || t === 'novo' || t === 'ajustes' ? t : 'menu' };
}
export const irPara = (c: string) => { location.hash = `/${c}`; };
export const escreveRota = (r: Extract<Rota, { tela: 'escritorio' }>) => history.replaceState(null, '', `#/escritorio/${r.modo}/${r.pid}/${r.visao}${r.agente ? `/${r.agente}` : ''}`);
export function mudaRota(m: Partial<Extract<Rota, { tela: 'escritorio' }>>) { if (e.rota.tela !== 'escritorio') return; const r = { ...e.rota, ...m }; escreveRota(r); muda({ rota: r }); }
addEventListener('hashchange', () => { const r = lerRota(), a = e.rota; const troca = r.tela !== a.tela || (r.tela === 'escritorio' && a.tela === 'escritorio' && (r.pid !== a.pid || r.modo !== a.modo)); muda({ rota: r, ...(troca ? { paineis: [], fala: null } : {}) }); if (troca) entrar(r); });

// ---------- avisos ----------
export function avisa(texto: string, ruim = false) { const id = ++n; muda((x) => ({ avisos: [...x.avisos.filter((a) => a.ruim).slice(-1), { id, texto, ruim }] })); setTimeout(() => muda((x) => ({ avisos: x.avisos.filter((a) => a.id !== id) })), ruim ? 7000 : 3800); }
/** Executa uma ação e mostra a falha em linguagem simples. */
export async function tenta<T>(f: () => Promise<T>, ok?: string): Promise<T | null> { try { const r = await f(); if (ok) avisa(ok); return r; } catch (x) { avisa(x instanceof Falha ? x.message : 'Não deu certo. Tente de novo.', true); return null; } }

// ---------- dados ----------
export const carregaInicio = async () => { const i = await tenta(() => pega<Inicio>('inicio')); if (i) { muda({ inicio: i, fora: false }); document.title = i.ajustes.nome; } return i; };
export const base = () => { const r = e.rota; if (r.tela !== 'escritorio') throw new Error('fora do escritório'); return `${r.modo}/projetos/${r.pid}`; };
export const lado = () => (e.rota.tela === 'escritorio' ? e.rota.modo : 'real');
let buscando = false, denovo = false;
export async function atualiza() {
  if (e.rota.tela !== 'escritorio') return; if (buscando) { denovo = true; return; } buscando = true; const pid = e.rota.pid;
  try { const f = await pega<Foto>(base()); if (e.rota.tela === 'escritorio' && e.rota.pid === pid) muda({ foto: f, fora: false }); } catch (x) { if (x instanceof Falha && x.codigo === 404) { avisa('Este projeto não existe mais.', true); irPara(''); } else if (x instanceof Falha && x.codigo === 0) muda({ fora: true }); } finally { buscando = false; if (denovo) { denovo = false; atualiza(); } }
}
let fonte: EventSource | null = null, espera = 0;
const marca = () => { if (!espera) espera = window.setTimeout(() => { espera = 0; atualiza(); }, 45); };
function chegou(v: Evento) {
  const para = v.proximo_agente_id;
  if (v.tipo === 'estado' && v.dados.pasta && para && v.agente_id && para !== v.agente_id && document.visibilityState === 'visible') { const id = ++n; muda((x) => ({ voos: [...x.voos.slice(-5), { id, de: v.agente_id!, para }] })); }
  if (v.tipo === 'conversa' && v.dados.para === 'voce' && v.agente_id !== 'D00') atualiza().then(() => { const r = e.rota, m = e.foto?.mensagens.filter((x) => x.de === v.agente_id).at(-1); if (!m || (r.tela === 'escritorio' && r.agente === v.agente_id && !e.paineis.length)) return; const t = m.texto; muda({ fala: { texto: t.length > 190 ? `${t.slice(0, 180).replace(/\s+\S*$/, '')}…` : t, acoes: [{ rotulo: 'Ver a resposta', tipo: 'focar', alvo: m.de }], de: m.de }, pensando: false }); });
  if (v.tipo === 'conversa' && v.agente_id === 'D00') { if (e.pensando) muda({ pensando: false }); atualiza().then(() => { const m = e.foto?.mensagens.filter((x) => x.de === 'D00').at(-1); if (m) muda({ fala: { texto: m.texto, acoes: m.acoes, de: 'D00' } }); }); }
  marca();
}
export const fimDoVoo = (id: number) => muda((x) => ({ voos: x.voos.filter((v) => v.id !== id) }));
function ouve(modo: Modo, pid: string, desde: number) {
  fonte?.close(); fonte = new EventSource(`/api/eventos?modo=${modo}&projeto=${encodeURIComponent(pid)}&desde=${desde}`);
  fonte.addEventListener('evento', (m) => chegou(JSON.parse(m.data)));
  fonte.addEventListener('aviso', (m) => { const d = JSON.parse(m.data); if (d.reiniciada) recomeca(); if (d.conexao) { muda((x) => ({ foto: x.foto && { ...x.foto, conexao: d.conexao }, inicio: x.inicio && { ...x.inicio, conexao: d.conexao } })); } });
  fonte.onerror = () => { fetch('/api/saude').then(() => { if (fonte?.readyState === 2) pega('inicio').catch(() => {}); }).catch(() => muda({ fora: true })); }; fonte.onopen = () => { if (e.fora) { muda({ fora: false }); atualiza(); } };
}
/** A demonstração foi apagada: começa outra no mesmo lugar, sem passar pelo menu. */
async function recomeca() {
  if (e.rota.tela !== 'escritorio' || e.rota.modo !== 'demo') return; const r = await tenta(() => manda<{ id: string }>('demonstracao/iniciar')); if (!r) return irPara('');
  muda({ paineis: [], fala: null, voos: [] }); mudaRota({ pid: r.id, visao: 'mapa', agente: null }); await entrar(e.rota);
}
export async function entrar(r: Rota) {
  if (r.tela !== 'escritorio') {
    muda({ foto: null, voos: [] }); carregaInicio();
    // No menu só interessa a conexão. Também é assim que o iniciador sabe que já há uma aba aberta.
    if (fonte && !fonte.url.includes('projeto=')) return; fonte?.close(); fonte = new EventSource('/api/eventos?modo=real'); fonte.addEventListener('aviso', (m) => { const d = JSON.parse(m.data); if (d.conexao) muda((x) => ({ inicio: x.inicio && { ...x.inicio, conexao: d.conexao } })); });
    fonte.onerror = () => { fetch('/api/saude').catch(() => muda({ fora: true })); }; fonte.onopen = () => { if (e.fora) carregaInicio(); }; return;
  }
  if (!e.inicio) carregaInicio(); muda({ foto: null, voos: [] }); await tenta(() => manda(`${r.modo}/projetos/${r.pid}/abrir`)); await atualiza();
  const f = agora().foto; if (f) { ouve(r.modo, r.pid, f.seq); const m = f.mensagens.filter((x) => x.para === 'voce').at(-1); if (m && f.decisoes.some((d) => d.estado === 'pendente')) muda({ fala: { texto: m.texto, acoes: m.acoes, de: m.de } }); }
}

// ---------- painéis e foco ----------
export const abre = (p: Painel) => muda((x) => ({ paineis: [...x.paineis.slice(-6), p], fala: null }));
export const troca = (p: Painel) => muda((x) => ({ paineis: [...x.paineis.slice(0, -1), p] }));
/** Volta um passo: painel aberto, depois a pessoa selecionada. */
export function volta(): boolean { if (e.paineis.length) { muda((x) => ({ paineis: x.paineis.slice(0, -1) })); return true; } if (e.rota.tela === 'escritorio' && e.rota.agente) { mudaRota({ agente: null }); return true; } if (e.fala) { muda({ fala: null }); return true; } return false; }
export function seleciona(id: string | null, camera = true) { mudaRota({ agente: id }); muda({ paineis: [], ...(id ? { fala: null } : {}) }); if (id && camera) foca(id); }
export const foca = (alvo: string) => muda((x) => ({ foco: { alvo, n: (x.foco?.n ?? 0) + 1 } }));

export async function executa(a: AcaoChat) {
  const d = a.dados ?? {};
  switch (a.tipo) {
    case 'focar': return seleciona(a.alvo!);
    case 'artefato': return abre({ tipo: 'entrega', id: a.alvo! });
    case 'serie': return abre({ tipo: 'serie', serie: a.alvo! });
    case 'previa': return abre({ tipo: 'entrega', id: a.alvo!, largura: d.largura });
    case 'decisao': return abre({ tipo: 'decisoes', id: a.alvo });
    case 'decisoes': return abre({ tipo: 'decisoes' });
    case 'fichas': case 'importar': case 'turno': case 'limites': case 'conexao': return abre({ tipo: a.tipo });
    case 'visao': return mudaRota({ visao: d.visao });
    case 'fila': return void tenta(() => manda(`${base()}/fila`, { ativa: d.ativa }));
    case 'site': return void tenta(() => manda(`${base()}/site`, { lead_id: a.alvo }), 'Pedido entregue. Yara começa conferindo as ferramentas.');
    case 'ajuste': return void tenta(() => manda(`${lado()}/artefatos/${a.alvo}/ajuste`, { comentario: d.texto }), 'Ajuste pedido.');
  }
}
export async function fala(texto: string) {
  muda({ pensando: true, fala: null }); const r = await tenta(() => manda<{ texto?: string; acoes: AcaoChat[]; pensando?: boolean }>(`${base()}/conversa`, { texto }));
  if (!r) return muda({ pensando: false }); if (r.pensando) return; muda({ pensando: false, fala: { texto: r.texto!, acoes: r.acoes, de: 'D00' } });
  const ja = r.acoes.find((a) => a.dados?.abrir || a.tipo === 'turno' || (a.tipo === 'focar' && r.acoes.length === 1)); if (ja) executa(ja);
}
export const salvaAjustes = async (m: Partial<Ajustes>, ok = 'Ajustes salvos.') => { const a = await tenta(() => api<Ajustes>('PUT', 'ajustes', m), ok); if (a) { muda((x) => ({ inicio: x.inicio && { ...x.inicio, ajustes: a } })); document.title = a.nome; } return a; };
/** Movimento reduzido: vale o ajuste do app ou o do sistema. */
export function calmo() { const a = e.inicio?.ajustes.movimento ?? 'sistema'; return a === 'reduzido' || (a === 'sistema' && matchMedia('(prefers-reduced-motion: reduce)').matches); }
