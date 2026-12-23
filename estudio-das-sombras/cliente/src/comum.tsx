import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Estado } from '../../compartilhado/tipos';
import { nomeDe } from '../../compartilhado/catalogo';
import { diferenca } from '../../compartilhado/texto';
import { agora, muda, volta } from './estado';

const D: Record<string, string> = {
  toca: 'M7 4.500v15l12-7.500z', pausa: 'M8 5v14M16 5v14', certo: 'm4.500 12.500 5 5 10-11', x: 'M6 6l12 12M18 6 6 18', cadeado: 'M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13z', busca: 'M11 4.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM16 16l4.500 4.500', pasta: 'M3.500 6h6l2 2.500h9V19h-17z',
  relogio: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 7.500V12l3 2', olho: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', lapis: 'm4 20 1-4.500L16.500 4 20 7.500 8.500 19z', manda: 'M4 12 20 4l-5 16-3.500-6.500z', celular: 'M7.500 3h9v18h-9zM11 18h2', tela: 'M3 5h18v11H3zM9 20h6M12 16v4',
  lua: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z', engrenagem: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100', gente: 'M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14a6.500 6.500 0 0 1 3.500 6',
  mapa: 'm3 6 6-2.500 6 2.500 6-2.500V18l-6 2.500L9 18l-6 2.500zM9 3.500V18M15 6v14.500', lista: 'M8 6.500h12M8 12h12M8 17.500h12M4 6.500h.01M4 12h.01M4 17.500h.01', alerta: 'M12 3.500 22 20.500H2zM12 10v4.500M12 17.500h.01', mais: 'M12 5v14M5 12h14', copia: 'M8.500 8.500h11v11h-11zM15.500 8.500v-4h-11v11h4', baixa: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4.500 19.500h15', sobe: 'M12 20V9M7.500 13 12 8.500l4.500 4.500M4.500 4.500h15',
  volta: 'M19.500 12h-15M11 5.500 4.500 12l6.500 6.500', vai: 'M4.500 12h15M13 5.500l6.500 6.500-6.500 6.500', baixo: 'm6 9.500 6 6 6-6', gira: 'M20 11a8 8 0 0 0-14.500-3.500M4 4v4h4M4 13a8 8 0 0 0 14.500 3.500M20 20v-4h-4', bala: 'M4 5h16v11H10l-5 4v-4H4z', no: 'M9 4.500h6v4H9zM3 15.500h6v4H3zM15 15.500h6v4h-6zM12 8.500V12M6 15.500V12h12v3.500', pontos: 'M5 12h.01M12 12h.01M19 12h.01', tudo: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', mao: 'M12 21c-4.500 0-6.500-3-7.500-6.500L3.500 11c.8-1 2.200-.7 2.700.5L7.500 14V5.500a1.500 1.500 0 0 1 3 0V11V4a1.500 1.500 0 0 1 3 0v7V5.500a1.500 1.500 0 0 1 3 0V12V8a1.500 1.500 0 0 1 3 0v6c0 4-3 7-7.500 7z', raio: 'M13 2.500 5 13.500h6l-1 8 8-11h-6z',
};
export function Icone({ n, t = 20 }: { n: keyof typeof D | string; t?: number }) { return <svg className="icone" width={t} height={t} viewBox="0 0 24 24" fill={n === 'toca' || n === 'raio' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={n === 'pontos' ? 3.2 : 2.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={D[n]} /></svg>; }

export const VISTA: Record<Estado, { icone: string; curto: string; tom: string }> = {
  'Disponível': { icone: 'certo', curto: 'Disponível', tom: 'livre' }, 'Na fila': { icone: 'relogio', curto: 'Na fila', tom: 'fila' }, Executando: { icone: 'raio', curto: 'Executando', tom: 'ativo' }, 'Em revisão': { icone: 'olho', curto: 'Em revisão', tom: 'revisao' },
  'Aguardando aprovação': { icone: 'mao', curto: 'Sua vez', tom: 'pendente' }, Bloqueado: { icone: 'cadeado', curto: 'Bloqueado', tom: 'falha' }, 'Pausa solicitada': { icone: 'pausa', curto: 'Parando', tom: 'pausa' }, Pausado: { icone: 'pausa', curto: 'Pausado', tom: 'pausa' },
  'Concluído': { icone: 'certo', curto: 'Concluído', tom: 'feito' }, Falhou: { icone: 'alerta', curto: 'Falhou', tom: 'falha' }, Cancelado: { icone: 'x', curto: 'Cancelado', tom: 'pausa' },
};
export function Situacao({ e, curto = false }: { e: Estado; curto?: boolean }) { const v = VISTA[e]; return <span className={`situacao ${v.tom}`}><Icone n={v.icone} t={14} />{curto ? v.curto : e}</span>; }

export function Retrato({ id, t = 56, anel = false }: { id: string; t?: number; anel?: boolean }) { return id === 'voce' ? <span className="retrato voce" style={{ width: t, height: t }} aria-hidden="true"><Icone n="gente" t={t * 0.5} /></span> : <span className={`retrato${anel ? ' anel' : ''}`} style={{ width: t, height: t }} aria-hidden="true"><img src={`/arte/retrato-${id}.webp`} alt="" loading="lazy" draggable={false} /></span>; }

type B = ButtonHTMLAttributes<HTMLButtonElement> & { icone?: string; jeito?: 'forte' | 'linha' | 'fino' | 'perigo'; ocupado?: boolean };
export function Botao({ icone, jeito = 'linha', ocupado, children, className = '', ...r }: B) { return <button type="button" {...r} disabled={r.disabled || ocupado} className={`botao ${jeito} ${children ? '' : 'so'} ${className}`}>{icone && <Icone n={icone} />}{children && <span>{children}</span>}</button>; }

/** Botão que trava enquanto a ação corre. Evita clique duplo já na tela; o servidor também confere. */
export function Acao({ ao, ...r }: B & { ao: () => Promise<unknown> | unknown }) { const [o, m] = useState(false), vivo = useRef(true); useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []); return <Botao {...r} ocupado={o} onClick={async () => { if (o) return; m(true); const dita = agora().fala; try { await ao(); if (dita && agora().fala === dita) muda({ fala: null }); } finally { if (vivo.current) m(false); } }} />; }

export function Campo({ rotulo, dica, erro, children }: { rotulo: string; dica?: string; erro?: string; children: (p: { id: string; 'aria-describedby'?: string }) => ReactNode }) { const id = useId(), d = dica || erro ? `${id}d` : undefined; return <div className={`campo${erro ? ' erro' : ''}`}><label htmlFor={id}>{rotulo}</label>{children({ id, 'aria-describedby': d })}{(erro || dica) && <small id={d}>{erro || dica}</small>}</div>; }

export function Diferenca({ antes, depois }: { antes: string; depois: string }) { return <p className="diferenca">{diferenca(antes, depois).map((t, i) => t.tipo === 'igual' ? <span key={i}>{t.texto}</span> : t.tipo === 'sai' ? <del key={i}>{t.texto}</del> : <ins key={i}>{t.texto}</ins>)}</p>; }

/** Segura o foco dentro do painel aberto e devolve ao fechar. */
export function useFoco<T extends HTMLElement>(prende = false) {
  const r = useRef<T>(null);
  useEffect(() => {
    const el = r.current, antes = document.activeElement as HTMLElement | null; if (!el) return; el.focus({ preventScroll: true });
    const tab = (k: KeyboardEvent) => { if (!prende || k.key !== 'Tab') return; const f = [...el.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input,textarea,select,summary,iframe,[tabindex="0"]')].filter((x) => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (k.shiftKey && (document.activeElement === a || document.activeElement === el)) { k.preventDefault(); z.focus(); } else if (!k.shiftKey && document.activeElement === z) { k.preventDefault(); a.focus(); } };
    el.addEventListener('keydown', tab); return () => { el.removeEventListener('keydown', tab); if (antes?.isConnected) antes.focus({ preventScroll: true }); };
  }, [prende]);
  return r;
}
export function Folha({ titulo, sub, largo, children, rodape, retrato }: { titulo: string; sub?: ReactNode; largo?: boolean; children: ReactNode; rodape?: ReactNode; retrato?: string }) {
  const r = useFoco<HTMLElement>(), id = useId();
  return <section ref={r} tabIndex={-1} role="dialog" aria-labelledby={id} className={`folha${largo ? ' largo' : ''}`}><header>{retrato && <Retrato id={retrato} t={52} anel />}<div><h2 id={id}>{titulo}</h2>{sub && <p>{sub}</p>}</div><Botao jeito="fino" icone="x" aria-label="Fechar painel" onClick={() => volta()} /></header><div className="corpo">{children}</div>{rodape && <footer>{rodape}</footer>}</section>;
}
export const Vazio = ({ titulo, children }: { titulo: string; children?: ReactNode }) => <div className="vazio"><h3>{titulo}</h3>{children}</div>;
export const quem = (id: string | null | undefined) => (id ? nomeDe(id) : '');
export const copia = async (t: string) => { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } };
export const Link = ({ url, children }: { url: string; children: ReactNode }) => (/^(https?:\/\/|\/demo\/)/.test(url) ? <a href={url} target="_blank" rel="noreferrer noopener">{children}</a> : <span>{children}</span>);
