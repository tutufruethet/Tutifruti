/** A maquete. Câmera própria, mesas como botões de verdade e pastas que seguem a trilha. */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import cena from './cena.json';
import { AGENTES, POR_ID, SALAS } from '../../compartilhado/catalogo';
import type { EstadoAgente } from '../../compartilhado/tipos';
import { abre, agora, calmo, fimDoVoo, foca, seleciona, useEstado, volta, type Foto, type Painel } from './estado';
import { Botao, Icone, VISTA } from './comum';

const U = 100, Q = cena.quadro, MESA = Object.fromEntries(cena.mesas.map((m) => [m.id, m])), DIR = cena.diretor;
export interface Margem { t: number; r: number; b: number; l: number }
const OBJETOS: Record<string, { nome: string; faz: () => Painel }> = {
  mapa: { nome: 'Mapa: fichas por região', faz: () => ({ tipo: 'fichas' }) }, fontes: { nome: 'Mural de fontes', faz: () => ({ tipo: 'fontes' }) }, fones: { nome: 'Fones: conversas', faz: () => ({ tipo: 'respostas' }) }, caixa: { nome: 'Caixa de entrada: decisões', faz: () => ({ tipo: 'decisoes' }) },
  respostas: { nome: 'Quadro de respostas', faz: () => ({ tipo: 'respostas' }) }, ideias: { nome: 'Quadro de ideias: o plano', faz: () => ({ tipo: 'serie', serie: 'plano:' }) }, cores: { nome: 'Amostras de cor: o visual', faz: () => ({ tipo: 'serie', serie: 'visual:' }) }, previa: { nome: 'Monitor de prévia', faz: () => ({ tipo: 'serie', serie: 'site:' }) },
};

// ---------- mesas ----------
const Mesa = memo(function Mesa({ id, e, sel, foco, acende }: { id: string; e: EstadoAgente; sel: boolean; foco: boolean; acende: boolean }) {
  const a = POR_ID[id], m = MESA[id], v = VISTA[e.estado], q = e.estado === 'Executando' || e.estado === 'Pausa solicitada' ? 'digita' : e.estado === 'Em revisão' ? 'revisa' : e.estado === 'Aguardando aprovação' ? 'pasta' : 'parado';
  const forte = ['Executando', 'Aguardando aprovação', 'Bloqueado', 'Falhou', 'Pausa solicitada'].includes(e.estado), sobe = m.fila ? 0.44 : 0.69; // atrás há parede livre: a etiqueta fica acima do chapéu
  return <div className={`mesa ${q} ${sel ? 'sel' : ''} ${acende ? 'chegou' : ''}`} style={{ left: m.x * U, top: m.y * U, width: Q.l * U, height: Q.a * U, zIndex: m.fila ? (forte ? 45 : 20) : 10, '--ritmo': `${3.4 + ((a.mesa * 37) % 29) / 10}s` } as React.CSSProperties}>
    <div className="boneco" style={{ backgroundImage: `url(/arte/mesa-${id}.webp)` }} />
    <button type="button" className="alvo" data-mesa={id} tabIndex={foco ? 0 : -1} aria-pressed={sel} aria-label={`${a.nome}, ${a.cargo}. ${e.estado}${e.tarefa && e.estado !== 'Disponível' ? `: ${e.tarefa}` : ''}`} onClick={() => seleciona(id, false)} />
    <span className="placa" style={{ left: (Q.l / 2) * U, top: (m.tampo - m.y + 0.004) * U }}><i>{a.nome}</i></span>
    {e.estado !== 'Disponível' && e.estado !== 'Cancelado' && <span className={`balao-estado ${v.tom} ${forte ? 'forte' : 'leve'}`} style={{ left: (Q.l / 2) * U, top: (forte && m.fila ? m.tampo - m.y + 0.28 : m.cabeca - m.y - sobe) * U, '--dx': `${-0.44 * U}px`, '--dy': `${(m.tampo - m.cabeca + sobe) * U}px` } as React.CSSProperties}><i><Icone n={v.icone} t={13} /><b>{q === 'digita' ? `${a.nome}, ${v.curto.toLowerCase()}` : v.curto}</b></i></span>}
  </div>;
});

// ---------- caminho da pasta ----------
const ponto = (id: string) => (id === 'D00' || !MESA[id] ? { x: DIR.x + Q.l / 2, y: DIR.pe - 0.62, s: -1 } : { x: MESA[id].x + Q.l / 2, y: MESA[id].tampo - 0.16, s: MESA[id].sala });
export function caminho(de: string, para: string): string {
  const a = ponto(de), b = ponto(para), t = cena.trilha.y, k = (n: number) => (n * U).toFixed(1), p = (x: number, y: number) => `${k(x)} ${k(y)}`;
  if (a.s === b.s) return `M${p(a.x, a.y)}Q${p((a.x + b.x) / 2, Math.min(a.y, b.y) - 1.25)} ${p(b.x, b.y)}`;
  const xa = a.s < 0 ? a.x : cena.trilha.xs[a.s], xb = b.s < 0 ? b.x : cena.trilha.xs[b.s], d = Math.sign(xb - xa) * 0.4;
  const sai = a.s < 0 ? `M${p(a.x, a.y)}L${p(xa, t)}` : `M${p(a.x, a.y)}C${p(a.x, a.y + 1.1)} ${p(xa, t - 1.5)} ${p(xa, t - 0.4)}Q${p(xa, t)} ${p(xa + d, t)}`;
  const vem = b.s < 0 ? `L${p(xb, t)}L${p(b.x, b.y)}` : `L${p(xb - d, t)}Q${p(xb, t)} ${p(xb, t - 0.4)}C${p(xb, t - 1.5)} ${p(b.x, b.y + 1.1)} ${p(b.x, b.y)}`;
  return sai + vem;
}
export function Pasta({ d, fim, larg = 46 }: { d: string; fim: () => void; larg?: number }) {
  const r = useRef<HTMLDivElement>(null), l = useRef<SVGPathElement>(null);
  useEffect(() => {
    const total = l.current?.getTotalLength() ?? 600, ms = Math.min(1900, 620 + total * 0.72), a = r.current!.animate([{ offsetDistance: '0%', scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, offset: 0.12 }, { scale: 1, opacity: 1, offset: 0.88 }, { offsetDistance: '100%', scale: 0.8, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.55,0,.25,1)' });
    l.current?.animate([{ strokeDashoffset: total, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.75 }, { strokeDashoffset: 0, opacity: 0 }], { duration: ms + 300, easing: 'cubic-bezier(.55,0,.25,1)' }); if (l.current) l.current.style.strokeDasharray = String(total);
    a.onfinish = fim; const g = setTimeout(fim, ms + 900); return () => { clearTimeout(g); a.cancel(); };
  }, []);
  return <><svg className="rastro" aria-hidden="true"><path ref={l} d={d} /></svg><div ref={r} className="pasta" style={{ offsetPath: `path("${d}")`, width: larg }} aria-hidden="true"><svg viewBox="0 0 46 36"><path d="M3 8a4 4 0 0 1 4-4h10l4 5h18a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#A9C520" /><path d="M8 7h28v14H8z" fill="#FCFCEF" /><path d="M3 15h40v15a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#D9FA38" /><path d="M27.500 29.300a6 6 0 1 1-2.800-10.100 7.400 7.400 0 0 0 2.800 10.100z" fill="#0E130F" /></svg></div></>;
}

export function Palco({ foto, margem, guia = 0 }: { foto: Foto; margem: Margem; guia?: number }) {
  const area = useRef<HTMLDivElement>(null), mundo = useRef<HTMLDivElement>(null), cam = useRef({ x: cena.largura / 2, y: cena.altura / 2, z: 60 }), alvo = useRef({ ...cam.current }), quadro = useRef(0), primeira = useRef(true), mg = useRef(margem), lado = useRef(guia); lado.current = guia; mg.current = margem;
  const [perto, setPerto] = useState(false), rota = useEstado((e) => e.rota), sel = rota.tela === 'escritorio' ? rota.agente : null, foco = useEstado((e) => e.foco), voos = useEstado((e) => e.voos), fala = useEstado((e) => e.fala), [mira, setMira] = useState(sel ?? 'L01'), [chegada, setChegada] = useState<string | null>(null);
  const pend = foto.decisoes.filter((d) => d.estado === 'pendente').length, noite = !!foto.turno && !foto.turno.encerrado_em, site = foto.artefatos.filter((a) => a.serie.startsWith('site:')).at(-1), leads = foto.leads.filter((l) => !l.duplicata_de);

  // ---------- câmera ----------
  const vista = () => { const r = area.current!.getBoundingClientRect(), m = mg.current; return { w: r.width, h: r.height, iw: Math.max(200, r.width - m.l - m.r), ih: Math.max(180, r.height - m.t - m.b), cx: m.l + (r.width - m.l - m.r) / 2, cy: m.t + (r.height - m.t - m.b) / 2 }; };
  const pinta = useCallback(() => { const c = cam.current, v = vista(), el = mundo.current!; el.style.transform = `translate(${v.cx - c.x * c.z}px, ${v.cy - c.y * c.z}px) scale(${c.z / U})`; el.style.setProperty('--inv', String(U / c.z)); setPerto(c.z > 92); }, []);
  const passo = useCallback(() => { const c = cam.current, a = alvo.current; let vivo = false; for (const k of ['x', 'y', 'z'] as const) { const d = a[k] - c[k]; if (Math.abs(d) > (k === 'z' ? 0.05 : 0.0008)) { c[k] += d * 0.17; vivo = true; } else c[k] = a[k]; } pinta(); quadro.current = vivo ? requestAnimationFrame(passo) : 0; }, [pinta]);
  const segura = (a: { x: number; y: number; z: number }) => { const v = vista(), min = Math.min(v.iw / cena.largura, v.ih / cena.altura) * 0.86, z = Math.min(280, Math.max(min, a.z)); return { x: Math.min(cena.largura, Math.max(0, a.x)), y: Math.min(cena.altura, Math.max(0, a.y)), z }; };
  const vai = useCallback((a: { x: number; y: number; z: number }, ja = false) => { alvo.current = segura(a); if (ja || calmo()) { cancelAnimationFrame(quadro.current); quadro.current = 0; cam.current = { ...alvo.current }; pinta(); } else if (!quadro.current) quadro.current = requestAnimationFrame(passo); }, [pinta, passo]);
  const enquadra = useCallback((q: string, ja = false) => {
    const v = vista(), est = v.w < 760;
    if (q === 'tudo') return vai({ x: cena.largura / 2, y: cena.altura / 2, z: Math.min(v.iw / cena.largura, v.ih / cena.altura) }, ja);
    if (q.startsWith('sala:')) { const s = cena.salas[SALAS.findIndex((x) => x.id === q.slice(5))]; if (s) { const z = Math.min((v.iw - lado.current) / (s.l + 0.35), v.ih / (s.a + 1.5)); vai({ x: s.x + s.l / 2 + lado.current / 2 / z, y: s.y + s.a / 2 + 0.45, z }, ja); } return; }
    const p = q === 'D00' ? { x: DIR.x + Q.l / 2, y: DIR.y + DIR.a * 0.5 } : MESA[q] ? { x: MESA[q].x + Q.l / 2, y: MESA[q].y + Q.a * 0.56 } : null; if (p) vai({ ...p, z: est ? 108 : Math.min(152, v.ih / 3.6) }, ja);
  }, [vai]);
  useLayoutEffect(() => {
    const est = area.current!.clientWidth < 760; if (primeira.current) { primeira.current = false; enquadra(sel ?? (est ? `sala:${POR_ID[Object.values(foto.agentes).find((a) => ['Executando', 'Aguardando aprovação'].includes(a.estado))?.id ?? 'L01'].sala}` : 'tudo'), true); }
    const o = new ResizeObserver(() => { pinta(); }); o.observe(area.current!); return () => { o.disconnect(); cancelAnimationFrame(quadro.current); quadro.current = 0; };
  }, []);
  useEffect(() => { if (foco?.alvo) { enquadra(foco.alvo); if (MESA[foco.alvo]) setMira(foco.alvo); } }, [foco?.n]);
  useEffect(() => { pinta(); if (sel) enquadra(sel); }, [margem.r, margem.b]);

  // ---------- ponteiro: arrastar, roda e pinça ----------
  useEffect(() => {
    const el = area.current!, ps = new Map<number, { x: number; y: number }>(); let andou = 0, dist = 0;
    const local = (e: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const zoom = (fator: number, p: { x: number; y: number }, ja: boolean) => { const v = vista(), a = alvo.current, z = segura({ ...a, z: a.z * fator }).z, wx = a.x + (p.x - v.cx) / a.z, wy = a.y + (p.y - v.cy) / a.z; vai({ x: wx - (p.x - v.cx) / z, y: wy - (p.y - v.cy) / z, z }, ja); };
    const baixo = (e: PointerEvent) => { if (!ps.size) andou = 0; if ((e.target as HTMLElement).closest('[data-solto]')) return; if (e.button) return; ps.set(e.pointerId, local(e)); andou = ps.size > 1 ? 99 : 0; if (ps.size === 2) { const [a, b] = [...ps.values()]; dist = Math.hypot(a.x - b.x, a.y - b.y); } };
    const move = (e: PointerEvent) => {
      const a = ps.get(e.pointerId); if (!a) return; const n = local(e), dx = n.x - a.x, dy = n.y - a.y;
      if (ps.size === 1) { andou += Math.abs(dx) + Math.abs(dy); if (andou < 7) return; if (!el.hasPointerCapture(e.pointerId)) { el.setPointerCapture(e.pointerId); el.classList.add('arrasta'); } ps.set(e.pointerId, n); vai({ ...alvo.current, x: alvo.current.x - dx / alvo.current.z, y: alvo.current.y - dy / alvo.current.z }, true); } else { ps.set(e.pointerId, n); const [p, q] = [...ps.values()], d = Math.hypot(p.x - q.x, p.y - q.y); if (dist) zoom(d / dist, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, true); vai({ ...alvo.current, x: alvo.current.x - dx / 2 / alvo.current.z, y: alvo.current.y - dy / 2 / alvo.current.z }, true); dist = d; }
    };
    const cima = (e: PointerEvent) => { ps.delete(e.pointerId); dist = 0; el.classList.remove('arrasta'); }; const clique = (e: MouseEvent) => { if (andou >= 7) { e.stopPropagation(); e.preventDefault(); andou = 0; } };
    const roda = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : e.deltaMode ? 0.05 : 0.0016)), local(e), false); };
    el.addEventListener('pointerdown', baixo); el.addEventListener('pointermove', move); el.addEventListener('pointerup', cima); el.addEventListener('pointercancel', cima); el.addEventListener('click', clique, true); el.addEventListener('wheel', roda, { passive: false });
    const tecla = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input,textarea,select,[contenteditable]')) return;
      const s = SALAS.find((x) => x.tecla === e.key); if (s) { enquadra(`sala:${s.id}`); setMira(AGENTES.find((a) => a.sala === s.id)!.id); return; }
      if (e.key === '0') enquadra('tudo'); else if (e.key === '+' || e.key === '=') zoom(1.25, { x: vista().cx, y: vista().cy }, false); else if (e.key === '-') zoom(0.8, { x: vista().cx, y: vista().cy }, false);
      const m = t.dataset?.mesa; if (m && e.key.startsWith('Arrow')) { e.preventDefault(); const a = MESA[m], dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; const p = cena.mesas.filter((b) => b.id !== m && (dx ? b.fila === a.fila && (b.x - a.x) * dx > 0 : (b.y - a.y) * dy > 0.3)).sort((b, c) => Math.hypot(b.x - a.x, b.y - a.y) - Math.hypot(c.x - a.x, c.y - a.y))[0]; if (p) { setMira(p.id); const b = el.querySelector<HTMLElement>(`[data-mesa="${p.id}"]`); b?.focus({ preventScroll: true }); if (alvo.current.z > 92) enquadra(p.id); } }
    };
    addEventListener('keydown', tecla); return () => { removeEventListener('keydown', tecla); el.removeEventListener('pointerdown', baixo); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', cima); el.removeEventListener('pointercancel', cima); el.removeEventListener('click', clique, true); el.removeEventListener('wheel', roda); };
  }, [enquadra, vai]);

  const chega = useCallback((id: number, para: string) => { fimDoVoo(id); setChegada(para); setTimeout(() => setChegada((c) => (c === para ? null : c)), 700); }, []);
  useEffect(() => { if (calmo()) for (const v of voos) chega(v.id, v.para); }, [voos]);
  const numeros: Record<string, number> = { mapa: leads.length, fontes: new Set(leads.flatMap((l) => l.fontes.map((f) => f.url))).size, caixa: pend, respostas: foto.respostas.length };
  const pinos = useMemo(() => leads.slice(0, 24).map((l, i) => ({ id: l.id, x: 18 + ((i * 37 + l.empresa.length * 7) % 64), y: 34 + ((i * 23 + l.empresa.length * 11) % 36), bom: ['priorizar', 'em_abordagem', 'contatado', 'respondeu', 'demonstracao'].includes(l.etapa) })), [foto.leads]);
  const trabalhando = foto.contagem.trabalhando > 0, chama = pend > 0;

  return <div ref={area} className={`palco${perto ? ' perto' : ''}${noite ? ' noite' : ''}`} role="application" aria-label="Escritório. Setas mudam de mesa, 1, 2 e 3 vão para as salas, 0 mostra tudo.">
    <div ref={mundo} className="mundo" style={{ width: cena.largura * U, height: cena.altura * U }}>
      <img className="chao" src="/arte/cenario.webp" alt="" draggable={false} /><img className="chao noturno" src={noite ? '/arte/cenario-noite.webp' : undefined} alt="" draggable={false} />
      {SALAS.map((s, i) => { const c = cena.salas[i], n = Object.values(foto.agentes).filter((a) => POR_ID[a.id].sala === s.id && ['Executando', 'Pausa solicitada'].includes(a.estado)).length; return <button key={s.id} type="button" className="letreiro" style={{ left: (c.x + c.l / 2) * U, top: (c.y + 0.02) * U }} onClick={() => foca(`sala:${s.id}`)}><i><kbd>{s.tecla}</kbd>{s.nome}{n > 0 && <b>{n} em ação</b>}</i></button>; })}
      {cena.objetos.map((o) => <button key={o.id} type="button" className={`objeto ${o.id}`} style={{ left: o.x * U, top: o.y * U, width: o.l * U, height: o.a * U }} aria-label={OBJETOS[o.id].nome} onClick={() => abre(OBJETOS[o.id].faz())}>
        {o.id === 'mapa' && pinos.map((p) => <span key={p.id} className={`pino${p.bom ? ' bom' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} />)}
        {o.id === 'previa' && site && <span className="telinha"><iframe key={site.id} src={`/previa/${site.id}/`} title="" tabIndex={-1} aria-hidden="true" loading="lazy" scrolling="no" /></span>}
        <span className="dica"><i>{OBJETOS[o.id].nome}</i></span>{numeros[o.id] > 0 && <span className={`conta${o.id === 'caixa' ? ' quente' : ''}`}><i>{numeros[o.id]}</i></span>}
      </button>)}
      {AGENTES.map((a) => <Mesa key={a.id} id={a.id} e={foto.agentes[a.id]} sel={sel === a.id} foco={mira === a.id} acende={chegada === a.id} />)}
      <div className={`mesa diretor ${chama ? 'chama' : trabalhando ? 'escreve' : 'parado'}${chegada === 'D00' ? ' chegou' : ''}`} style={{ left: DIR.x * U, top: DIR.y * U, width: DIR.l * U, height: DIR.a * U, zIndex: 40 }}>
        <div className="boneco" style={{ backgroundImage: 'url(/arte/mesa-D00.webp)' }} /><button type="button" className="alvo" aria-label="Claudinho, Diretor. Abrir a conversa" onClick={() => abre(chama ? { tipo: 'decisoes' } : { tipo: 'conversa' })} />
        {chama && fala?.de === 'D00' ? null : chama && <span className="balao-diretor" style={{ left: (DIR.l / 2 + 0.95) * U, top: DIR.a * 0.72 * U }}><i data-solto><b>Claudinho</b>{pend === 1 ? 'Tudo pronto. Só falta o seu ' : `${pend} decisões esperam pelo seu `}<em>ok</em>.</i></span>}
      </div>
      {!calmo() && voos.slice(0, 3).map((v) => <Pasta key={v.id} d={caminho(v.de, v.para)} fim={() => chega(v.id, v.para)} />)}
    </div>
    <nav className="salas" data-solto aria-label="Câmera">{SALAS.map((s) => <button key={s.id} type="button" onClick={() => foca(`sala:${s.id}`)}><kbd>{s.tecla}</kbd>{s.id === 'site' ? 'Site' : s.nome}</button>)}<Botao jeito="fino" icone="tudo" onClick={() => { foca('tudo'); }}>Ver tudo</Botao></nav>
  </div>;
}
export { volta, agora };
