import { useEffect, useMemo, useRef, useState } from 'react';
import { AGENTES, SALAS } from '../../compartilhado/catalogo';
import { chaveTexto, plural } from '../../compartilhado/texto';
import { abre, base, executa, fala, foca, irPara, lado, muda, mudaRota, seleciona, tenta, useEstado, volta, type Foto, type Painel } from './estado';
import { manda } from './api';
import { Acao, Botao, Icone, Retrato, Situacao } from './comum';
import { Palco } from './Palco';
import { Organograma } from './Organograma';
import { Ficha } from './Ficha';
import { Entrega } from './Entrega';
import { Decisoes } from './Decisao';
import { Conexoes, Conversa, FichaLead, Fichas, Fila, Fontes, Importar, Limites, Preferencias, Respostas, Turno } from './Paineis';

function Busca({ foto }: { foto: Foto }) {
  const [q, setQ] = useState(''), [i, setI] = useState(0), [on, setOn] = useState(false), r = useRef<HTMLInputElement>(null), k = chaveTexto(q);
  const achados = useMemo(() => (!k ? [] : AGENTES.filter((a) => chaveTexto(`${a.nome} ${a.cargo} ${a.missao} ${SALAS.find((s) => s.id === a.sala)!.nome} ${foto.agentes[a.id].tarefa ?? ''}`).includes(k)).sort((a, b) => Number(chaveTexto(b.nome).startsWith(k)) - Number(chaveTexto(a.nome).startsWith(k))).slice(0, 7)), [k, foto]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select')) { e.preventDefault(); r.current?.focus(); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const vai = (id: string) => { seleciona(id); setQ(''); setOn(false); r.current?.blur(); };
  return <div className="busca" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOn(false); }}><Icone n="busca" t={18} /><input ref={r} value={q} role="combobox" aria-expanded={on && !!achados.length} aria-controls="achados" aria-label="Buscar por nome, função ou tarefa" placeholder="Buscar na equipe" onFocus={() => setOn(true)} onChange={(e) => { setQ(e.target.value); setI(0); setOn(true); }} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(achados.length - 1, x + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); } if (e.key === 'Enter' && achados[i]) vai(achados[i].id); if (e.key === 'Escape') { e.stopPropagation(); setQ(''); r.current?.blur(); } }} />
    {on && k && <ul id="achados" role="listbox">{achados.map((a, n) => <li key={a.id} role="option" aria-selected={n === i}><button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => vai(a.id)}><Retrato id={a.id} t={38} /><span><strong>{a.nome}</strong><small>{a.cargo}</small></span><Situacao e={foto.agentes[a.id].estado} curto /></button></li>)}{!achados.length && <li className="nada">Ninguém com "{q}".</li>}</ul>}</div>;
}

function Guia({ foto, visao }: { foto: Foto; visao: string }) {
  const d = foto.demo!, [aberto, setAberto] = useState(innerWidth >= 760 && visao === 'mapa'), msg = foto.decisoes.filter((x) => x.estado === 'pendente' && !x.serie?.includes('resp-')).at(-1), site = foto.artefatos.filter((a) => a.serie.startsWith('site:')).at(-1), [certeza, setCerteza] = useState(false);
  const B: Record<string, [string, string, () => unknown]> = { importar: ['Importar 4 fichas', 'sobe', () => tenta(() => manda('demonstracao/acao', { acao: 'importar' }))], ajustar: ['Abrir a mensagem', 'olho', () => abre({ tipo: 'decisoes', id: msg?.id })], aprovar: ['Comparar e decidir', 'mao', () => abre({ tipo: 'decisoes', id: msg?.id })], resposta: ['Simular a resposta', 'bala', () => tenta(() => manda('demonstracao/acao', { acao: 'resposta' }))], site: ['Pedir demonstração de site', 'tela', () => tenta(() => manda('demonstracao/acao', { acao: 'site' }))], previa: ['Abrir a página', 'celular', () => site && abre({ tipo: 'entrega', id: site.id, largura: 'celular' })] }, b = d.acao ? B[d.acao] : null;
  return <aside className={`guia${aberto ? '' : ' fechado'}`} aria-label="Guia da demonstração"><button type="button" className="topo-guia" aria-expanded={aberto} onClick={() => setAberto(!aberto)}><span className="passos" aria-label={`Passo ${d.passo} de 6`}>{[1, 2, 3, 4, 5, 6].map((n) => <i key={n} className={n < d.passo ? 'feito' : n === d.passo ? 'vivo' : ''} />)}</span>{!aberto && <strong>{d.titulo}</strong>}<Icone n="baixo" t={18} /></button>
    {!aberto && b && <Acao jeito="forte" ao={b[2]}>{b[0]}</Acao>}
    {aberto && <><h2>{d.titulo}</h2><p aria-live="polite">{d.texto}</p><div className="linha">{b && <Acao jeito="forte" icone={b[1]} ao={b[2]}>{b[0]}</Acao>}{d.ocupado && <Acao icone="vai" ao={() => tenta(() => manda('demonstracao/pular'))}>Pular animação</Acao>}{d.passo > 2 && !d.ocupado && (certeza ? <Acao jeito="perigo" icone="gira" ao={() => tenta(() => manda('demonstracao/reiniciar'), 'Demonstração reiniciada. Seus projetos não foram tocados.')}>Apagar e recomeçar</Acao> : <Botao icone="gira" onClick={() => setCerteza(true)}>Recomeçar</Botao>)}</div></>}</aside>;
}

function Barra({ foto }: { foto: Foto }) {
  const [t, setT] = useState(''), f = useEstado((e) => e.fala), pensa = useEstado((e) => e.pensando), c = foto.conexao, demo = foto.projeto.modo === 'demo', sit = demo ? ['demo', 'Demonstração'] : c.situacao === 'conectado' ? ['ok', 'Conectado'] : c.situacao === 'verificando' ? ['espera', 'Verificando'] : ['off', 'Desconectado'], parada = !foto.projeto.fila_ativa && (foto.contagem.na_fila > 0 || foto.tarefas.some((x) => x.estado === 'Pausado'));
  return <div className="barra-diretor">
    {(f || pensa) && <div className="fala" role="status">{pensa ? <p className="pensando" aria-label="Pensando"><i /><i /><i /></p> : <><p>{f!.de !== 'D00' && <strong>{AGENTES.find((a) => a.id === f!.de)?.nome}: </strong>}{f!.texto}</p>{!!f!.acoes.length && <div className="linha">{f!.acoes.slice(0, 4).map((a, i) => <Botao key={i} jeito={i ? 'linha' : 'forte'} onClick={() => { muda({ fala: null }); executa(a); }}>{a.rotulo}</Botao>)}</div>}<Botao jeito="fino" icone="x" aria-label="Fechar resposta" onClick={() => muda({ fala: null })} /></>}</div>}
    {parada && !f && !pensa && <div className="fala"><p>{foto.projeto.motivo_fila ? `${foto.projeto.motivo_fila} ` : ''}{foto.projeto.proximo_passo}.</p><div className="linha"><Acao jeito="forte" icone="toca" ao={() => tenta(() => manda(`${base()}/fila`, { ativa: true }))}>Retomar a fila</Acao></div></div>}
    <div className="caixa-fala"><button type="button" className="rosto" aria-label="Abrir a conversa com o Claudinho" onClick={() => abre({ tipo: 'conversa' })}><Retrato id="D00" t={46} /></button><form onSubmit={(e) => { e.preventDefault(); if (t.trim()) { fala(t.trim()); setT(''); } }}><input value={t} onChange={(e) => setT(e.target.value)} aria-label="Falar com o Claudinho" placeholder="Falar com o Claudinho" maxLength={1000} enterKeyHint="send" /><Botao type="submit" jeito="forte" icone="manda" aria-label="Enviar" disabled={!t.trim()} /></form><button type="button" className={`conexao ${sit[0]}`} aria-label={`Conexão: ${sit[1]}`} onClick={() => abre({ tipo: 'conexao' })}><i />{demo ? '' : sit[1]}</button></div></div>;
}

function Mais({ foto }: { foto: Foto }) {
  const [on, setOn] = useState(false), itens: [string, string, () => void][] = [['Fichas das empresas', 'lista', () => abre({ tipo: 'fichas' })], ['Turno da noite', 'lua', () => abre({ tipo: 'turno' })], ['Preferências guardadas', 'lapis', () => abre({ tipo: 'preferencias' })], ['Limites do projeto', 'relogio', () => abre({ tipo: 'limites' })], ['Conexão e fila manual', 'raio', () => abre({ tipo: 'conexao' })], ['Conferir equipe', 'gente', () => irPara('equipe')], ['Ajustes', 'engrenagem', () => irPara('ajustes')]];
  return <div className="mais" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOn(false); }} onKeyDown={(e) => { if (e.key === 'Escape' && on) { e.stopPropagation(); setOn(false); } }}><Botao jeito="fino" icone="pontos" aria-label="Mais opções" aria-expanded={on} onClick={() => setOn(!on)} />{on && <ul>{itens.filter(([n]) => foto.projeto.objetivo !== 'site' || n !== 'Fichas das empresas').map(([n, ic, f]) => <li key={n}><button type="button" onClick={() => { setOn(false); f(); }}><Icone n={ic} t={18} />{n}</button></li>)}</ul>}</div>;
}

/** Abre o site em duas larguras, fora da vista, e devolve o que o navegador mediu. */
function Sonda({ foto }: { foto: Foto }) {
  const qa = foto.tarefas.filter((t) => t.tipo === 'qa' && t.estado === 'Em revisão').at(-1), site = qa && foto.artefatos.filter((a) => a.serie === `site:${qa.escopo}`).at(-1), a = useRef<HTMLIFrameElement>(null), b = useRef<HTMLIFrameElement>(null);
  useEffect(() => { if (!site) return; const m = new Map<number, any>(); let foi = false; const f = (e: MessageEvent) => { const w = e.source === a.current?.contentWindow ? 390 : e.source === b.current?.contentWindow ? 1366 : 0; if (!w || !e.data?.sonda) return; m.set(w, { ...e.data, largura: w }); if (m.size === 2 && !foi) { foi = true; tenta(() => manda(`${lado()}/artefatos/${site.id}/sonda`, { medidas: [m.get(390), m.get(1366)] })); } }; addEventListener('message', f); return () => removeEventListener('message', f); }, [site?.id]);
  return site ? <div className="sonda" aria-hidden="true"><iframe ref={a} key={`a${site.id}`} src={`/previa/${site.id}/?sonda=1`} width={390} height={844} tabIndex={-1} title="" sandbox="allow-scripts allow-forms" /><iframe ref={b} key={`b${site.id}`} src={`/previa/${site.id}/?sonda=1`} width={1366} height={860} tabIndex={-1} title="" sandbox="allow-scripts allow-forms" /></div> : null;
}

const LARGOS = new Set(['entrega', 'serie', 'fichas']);
function Aberto({ foto, p }: { foto: Foto; p: Painel }) {
  switch (p.tipo) { case 'entrega': return <Entrega foto={foto} id={p.id} largura={p.largura} />; case 'serie': return <Entrega foto={foto} serie={p.serie} />; case 'decisoes': return <Decisoes foto={foto} id={p.id} />; case 'fila': return <Fila foto={foto} sala={p.sala} />; case 'fichas': return <Fichas foto={foto} />; case 'lead': return <FichaLead foto={foto} id={p.id} />; case 'fontes': return <Fontes foto={foto} />; case 'respostas': return <Respostas foto={foto} />; case 'conversa': return <Conversa foto={foto} />; case 'turno': return <Turno foto={foto} />; case 'limites': return <Limites foto={foto} />; case 'preferencias': return <Preferencias foto={foto} />; case 'importar': return <Importar foto={foto} />; case 'conexao': return <Conexoes foto={foto} />; }
}

export function Escritorio() {
  const foto = useEstado((e) => e.foto), rota = useEstado((e) => e.rota), paineis = useEstado((e) => e.paineis), [larg, setLarg] = useState(innerWidth); const p = paineis.at(-1), agente = rota.tela === 'escritorio' ? rota.agente : null, visao = rota.tela === 'escritorio' ? rota.visao : 'mapa';
  useEffect(() => { const f = () => setLarg(innerWidth), t = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) { if ((e.target as HTMLElement).closest('input,textarea,select')) (e.target as HTMLElement).blur(); else if (!volta()) foca('tudo'); } }; addEventListener('resize', f); addEventListener('keydown', t); return () => { removeEventListener('resize', f); removeEventListener('keydown', t); }; }, []);
  if (!foto) return <div className="carregando"><div className="espera" /><p>Abrindo o escritório</p></div>;
  const est = larg < 760, lado_ = p || agente, demo_ = foto.projeto.modo === 'demo', largo = !!p && LARGOS.has(p.tipo), margem = est ? { t: 116, r: 0, b: lado_ ? Math.round(innerHeight * 0.56) : visao === 'organograma' ? (demo_ ? 162 : 96) : demo_ ? 206 : 138, l: 0 } : { t: 78, r: lado_ ? (largo ? Math.min(820, larg * 0.6) : 424) + 12 : 0, b: 104, l: 0 }, pend = foto.decisoes.filter((d) => d.estado === 'pendente').length, c = foto.contagem, demo = foto.projeto.modo === 'demo', noite = foto.turno && !foto.turno.encerrado_em;
  return <div className={`escritorio v-${visao}${lado_ ? ' com-folha' : ''}`}>
    {visao === 'mapa' ? <Palco foto={foto} margem={margem} guia={demo && !est && !lado_ ? 326 : 0} /> : <Organograma foto={foto} margem={margem} />}
    <header className="topo"><Botao jeito="fino" icone="volta" aria-label="Voltar ao menu" onClick={() => irPara('')} /><div className="projeto"><h1>{foto.projeto.nome}</h1>{demo && <span className="fita"><span>Demonstração</span></span>}{noite && <button type="button" className="fita noturna" aria-label="Turno da noite em andamento. Ver" onClick={() => abre({ tipo: 'turno' })}><Icone n="lua" t={14} />Noite</button>}</div>
      <div className="visoes" role="group" aria-label="Visão"><button type="button" aria-label="Escritório" aria-pressed={visao === 'mapa'} onClick={() => mudaRota({ visao: 'mapa' })}><Icone n="mapa" t={18} /><span>Escritório</span></button><button type="button" aria-label="Organograma" aria-pressed={visao === 'organograma'} onClick={() => mudaRota({ visao: 'organograma' })}><Icone n="no" t={18} /><span>Organograma</span></button></div>
      <Busca foto={foto} />
      <div className="placar"><span aria-live="polite">{c.trabalhando ? `${c.trabalhando} em ação` : c.na_fila ? 'Parada' : 'Em dia'}{c.na_fila ? `, ${c.na_fila} na fila` : ''}{c.bloqueadas ? `, ${plural(c.bloqueadas, 'travada', 'travadas')}` : ''}</span><Acao jeito="fino" icone={foto.projeto.fila_ativa ? 'pausa' : 'toca'} aria-label={foto.projeto.fila_ativa ? 'Pausar a fila' : 'Retomar a fila'} ao={() => tenta(() => manda(`${base()}/fila`, { ativa: !foto.projeto.fila_ativa }))} /></div>
      <button type="button" className={`decisoes${pend ? ' tem' : ''}`} onClick={() => abre({ tipo: 'decisoes' })}><Icone n="mao" t={18} /><span>Decisões</span>{pend > 0 && <b>{pend}</b>}</button><Mais foto={foto} /></header>
    {demo && foto.demo && !(est && lado_) && <Guia key={visao} foto={foto} visao={visao} />}
    <Barra foto={foto} />
    {p ? <Aberto key={JSON.stringify(p)} foto={foto} p={p} /> : agente && <Ficha foto={foto} id={agente} />}
    <Sonda foto={foto} />
  </div>;
}
