import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AGENTES, DIRETOR, SALAS } from '../../compartilhado/catalogo';
import { abre, calmo, fimDoVoo, seleciona, useEstado, type Foto } from './estado';
import { Botao, Icone, Retrato, Situacao } from './comum';
import { Pasta } from './Palco';

export function Organograma({ foto, margem }: { foto: Foto; margem: { t: number; r: number; b: number; l: number } }) {
  const r = useRef<HTMLDivElement>(null), rota = useEstado((e) => e.rota), sel = rota.tela === 'escritorio' ? rota.agente : null, voos = useEstado((e) => e.voos), [fechadas, setFechadas] = useState<string[]>([]), [equipe, setEquipe] = useState(AGENTES.find((a) => a.id === sel)?.sala ?? 'leads'), [linhas, setLinhas] = useState<{ d: string[]; w: number; h: number }>({ d: [], w: 0, h: 0 }), pend = foto.decisoes.filter((d) => d.estado === 'pendente').length;
  const cx = (id: string) => { const el = r.current?.querySelector<HTMLElement>(`[data-no="${id}"]`), b = r.current?.getBoundingClientRect(); if (!el || !b || !el.offsetParent) return null; const q = el.getBoundingClientRect(); return { x: q.left - b.left, y: q.top - b.top, w: q.width, h: q.height }; };
  const mede = useCallback(() => {
    const d = cx('D00'), cs = SALAS.map((s) => cx(`sala-${s.id}`)), b = r.current; if (!d || !b) return; const x0 = d.x + d.w / 2, y0 = d.y + d.h, ps: string[] = [];
    for (const c of cs) if (c) { const x = c.x + c.w / 2, m = y0 + (c.y - y0) / 2, s = Math.sign(x - x0); ps.push(Math.abs(x - x0) < 4 ? `M${x0} ${y0}V${c.y}` : `M${x0} ${y0}V${m - 14}Q${x0} ${m} ${x0 + 14 * s} ${m}H${x - 14 * s}Q${x} ${m} ${x} ${m + 14}V${c.y}`); }
    setLinhas({ d: ps, w: b.scrollWidth, h: b.scrollHeight });
  }, []);
  useLayoutEffect(() => { mede(); const o = new ResizeObserver(mede); if (r.current) o.observe(r.current); return () => o.disconnect(); }, [mede, fechadas, equipe]);
  useEffect(() => { if (sel) { setEquipe(AGENTES.find((a) => a.id === sel)!.sala); requestAnimationFrame(() => r.current?.querySelector(`[data-no="${sel}"]`)?.scrollIntoView({ block: 'nearest', behavior: calmo() ? 'auto' : 'smooth' })); } }, [sel]);
  useEffect(() => { for (const v of voos) if (calmo() || !cx(v.de) || !cx(v.para)) fimDoVoo(v.id); }, [voos]);
  /** A pasta segue a espinha da equipe; entre equipes, passa pelo Diretor. */
  const trajeto = (de: string, para: string) => { const a = cx(de), b = cx(para), d = cx('D00'); if (!a || !b || !d) return null; const ea = a.x - 9, eb = b.x - 9, ya = a.y + a.h / 2, yb = b.y + b.h / 2, x0 = d.x + d.w / 2, y0 = d.y + d.h; if (de === 'D00') return `M${x0} ${y0}V${y0 + 14}H${eb}V${yb}H${b.x + 20}`; if (para === 'D00') return `M${a.x + 20} ${ya}H${ea}V${y0 + 14}H${x0}V${y0}`; return Math.abs(ea - eb) < 4 ? `M${a.x + 20} ${ya}H${ea}V${yb}H${b.x + 20}` : `M${a.x + 20} ${ya}H${ea}V${y0 + 14}H${eb}V${yb}H${b.x + 20}`; };
  return <div className="organograma" style={{ bottom: margem.b - 20, paddingTop: margem.t, paddingBottom: 28, paddingRight: margem.r }}><div className="quadro" ref={r}>
    <svg className="ligacoes" width={linhas.w} height={linhas.h} aria-hidden="true">{linhas.d.map((d, i) => <path key={i} d={d} />)}</svg>
    <button type="button" className={`cartao-diretor${pend ? ' chama' : ''}`} data-no="D00" onClick={() => abre(pend ? { tipo: 'decisoes' } : { tipo: 'conversa' })}><span><strong>{DIRETOR.cargo}</strong><small>{pend ? <>Tudo pronto. Só falta o seu <em>ok</em>.</> : `${DIRETOR.nome} divide o trabalho`}</small></span><img src="/arte/retrato-D00.webp" alt="" draggable={false} /></button>
    <div className="abas-equipe" role="tablist" aria-label="Equipe">{SALAS.map((s) => <button key={s.id} type="button" role="tab" aria-selected={equipe === s.id} onClick={() => setEquipe(s.id)}>{s.id === 'site' ? 'Site' : s.nome}</button>)}</div>
    <div className="equipes">{SALAS.map((s) => { const gente = AGENTES.filter((a) => a.sala === s.id), fecha = fechadas.includes(s.id), es = gente.map((a) => foto.agentes[a.id]), at = es.filter((e) => ['Executando', 'Pausa solicitada'].includes(e.estado)).length, fl = es.reduce((n, e) => n + e.na_fila, 0);
      return <section key={s.id} className={`equipe${equipe === s.id ? ' mostra' : ''}${fecha ? ' fechada' : ''}`}><header data-no={`sala-${s.id}`}><button type="button" aria-expanded={!fecha} onClick={() => setFechadas((f) => (fecha ? f.filter((x) => x !== s.id) : [...f, s.id]))}><strong>{s.nome}</strong><Icone n="baixo" t={18} /></button><button type="button" className="ver-fila" onClick={() => abre({ tipo: 'fila', sala: s.id })}>{at || fl ? `${at} em ação, ${fl} na fila` : 'Ver a fila'}</button></header>
        {!fecha && <ul>{gente.map((a) => { const e = foto.agentes[a.id]; return <li key={a.id} data-no={a.id} className={`${sel === a.id ? 'sel' : ''} ${e.estado === 'Executando' ? 'ativo' : ''}`}><button type="button" aria-pressed={sel === a.id} onClick={() => seleciona(a.id, false)}><Retrato id={a.id} t={52} /><span><strong>{a.nome}</strong><small>{a.cargo}</small></span></button><Situacao e={e.estado} curto /><Botao jeito="fino" icone="mapa" aria-label={`Ver ${a.nome} no mapa`} onClick={() => { location.hash = `/escritorio/${rota.tela === 'escritorio' ? `${rota.modo}/${rota.pid}` : ''}/mapa/${a.id}`; }} /></li>; })}</ul>}</section>; })}</div>
    {!calmo() && voos.slice(0, 3).map((v) => { const d = trajeto(v.de, v.para); return d && <Pasta key={v.id} d={d} fim={() => fimDoVoo(v.id)} larg={32} />; })}
  </div></div>;
}
