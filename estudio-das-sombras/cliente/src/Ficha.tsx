import { useEffect, useState } from 'react';
import { POR_ID, SALAS } from '../../compartilhado/catalogo';
import { haQuanto, hora } from '../../compartilhado/texto';
import type { Posicao } from '../../servidor/equipe';
import { abre, avisa, base, lado, seleciona, tenta, type Foto } from './estado';
import { manda, pega } from './api';
import { Acao, Botao, Icone, Link, quem, Retrato, Situacao, useFoco } from './comum';

/** Comentário que vira versão nova, com a escolha de guardar como preferência. */
export function PedirAjuste({ artefato, nome, aoPedir, inicial = '' }: { artefato: string; nome: string; aoPedir?: () => void; inicial?: string }) {
  const [t, setT] = useState(inicial), [s, setS] = useState('');
  return <form className="pedido-curto" onSubmit={(e) => e.preventDefault()}><label htmlFor={`aj-${artefato}`}>O que {nome} deve mudar?</label><textarea id={`aj-${artefato}`} value={t} onChange={(e) => setT(e.target.value)} rows={3} maxLength={1200} placeholder="Ex.: Deixa mais curto e termina com uma pergunta" />
    <div className="linha"><label className="guarda">Guardar como preferência<select value={s} onChange={(e) => setS(e.target.value)}><option value="">Não guardar</option><option value="projeto">Neste projeto</option><option value="nicho">Neste nicho</option></select></label><Acao jeito="forte" icone="lapis" disabled={t.trim().length < 3} ao={async () => { const r = await tenta(() => manda<{ agente_id: string }>(`${lado()}/artefatos/${artefato}/ajuste`, { comentario: t, salvar: s || null })); if (r) { avisa(`${quem(r.agente_id)} já recebeu o ajuste.`); setT(''); aoPedir?.(); } }}>Pedir ajuste</Acao></div></form>;
}

export function Ficha({ foto, id }: { foto: Foto; id: string }) {
  const r = useFoco<HTMLElement>(), a = POR_ID[id], e = foto.agentes[id], t = foto.tarefas.find((x) => x.id === e.tarefa_id), art = foto.artefatos.find((x) => x.id === e.artefato_id), sala = SALAS.find((s) => s.id === a.sala)!, [aba, setAba] = useState<'perguntar' | 'ajustar' | null>(null), [q, setQ] = useState(''), [pos, setPos] = useState<Posicao | null>(null);
  const dec = foto.decisoes.find((d) => d.estado === 'pendente' && d.artefato_id && foto.tarefas.some((x) => x.agente_id === id && x.id === t?.id && x.estado === 'Aguardando aprovação')), feitas = foto.artefatos.filter((x) => x.agente_id === id).slice().reverse(), ajustavel = a.executor === 'claude' && !!art;
  useEffect(() => { setAba(null); setQ(''); r.current?.scrollTo?.(0, 0); }, [id]);
  useEffect(() => { let v = true; pega<{ posicoes: Posicao[] }>(`equipe?modo=${foto.projeto.modo}&projeto=${foto.projeto.id}`).then((d) => { if (v) setPos(d.posicoes.find((p) => p.id === id) ?? null); }).catch(() => {}); return () => { v = false; }; }, [id, foto.conexao.situacao]);
  const lista = t?.estado === 'Bloqueado' && t.tipo === 'candidatos', respostas = foto.mensagens.filter((m) => m.de === id || m.para === id).slice(-4);
  return <section ref={r} tabIndex={-1} className="folha ficha" role="dialog" aria-label={`Ficha de ${a.nome}`}>
    <header className="cabeca"><Retrato id={id} t={92} anel /><div><h2>{a.nome}</h2><p>{a.cargo}</p><Situacao e={e.estado} /></div><Botao jeito="fino" icone="x" aria-label="Fechar ficha" onClick={() => seleciona(null)} /></header>
    <div className="corpo">
      <div className="acoes">
        {dec && <Botao jeito="forte" icone="mao" onClick={() => abre({ tipo: 'decisoes', id: foto.decisoes.find((d) => d.estado === 'pendente' && d.lead_id === t?.lead_id)?.id })}>Revisar</Botao>}
        {lista && <Botao jeito="forte" icone="sobe" onClick={() => abre({ tipo: 'importar' })}>Importar lista</Botao>}
        {art && <Botao jeito={dec || lista ? 'linha' : 'forte'} icone="olho" onClick={() => abre({ tipo: 'entrega', id: art.id })}>Ver entrega</Botao>}
        {t && (t.estado === 'Na fila' || t.estado === 'Executando') && <Acao icone="pausa" ao={() => tenta(() => manda(`${lado()}/tarefas/${t.id}/pausar`))}>Pausar</Acao>}
        {t && (t.estado === 'Pausado' || t.estado === 'Falhou' || (t.estado === 'Bloqueado' && !lista && t.tipo !== 'conformidade')) && <Acao icone={t.estado === 'Pausado' ? 'toca' : 'gira'} ao={() => tenta(() => manda(`${lado()}/tarefas/${t.id}/retomar`))}>{t.estado === 'Pausado' ? 'Retomar' : 'Tentar de novo'}</Acao>}
        {t && t.rodada > 1 && ['Bloqueado', 'Falhou'].includes(t.estado) && <Acao icone="x" ao={() => tenta(() => manda(`${lado()}/tarefas/${t.id}/cancelar`), 'Ajuste cancelado. A última versão boa voltou.')}>Cancelar ajuste</Acao>}
        <Botao icone="bala" aria-expanded={aba === 'perguntar'} onClick={() => setAba(aba === 'perguntar' ? null : 'perguntar')}>Perguntar</Botao>
        {ajustavel && <Botao icone="lapis" aria-expanded={aba === 'ajustar'} onClick={() => setAba(aba === 'ajustar' ? null : 'ajustar')}>Pedir ajuste</Botao>}
      </div>
      {aba === 'perguntar' && <form className="pedido-curto" onSubmit={(x) => { x.preventDefault(); if (q.trim().length > 1) tenta(() => manda(`${base()}/perguntar`, { agente: id, texto: q })).then((ok) => { if (ok) setQ(''); }); }}><label htmlFor="perg">Pergunte para {a.nome}</label><div className="linha"><input id="perg" value={q} onChange={(x) => setQ(x.target.value)} maxLength={1000} placeholder="Ex.: Por que você escolheu isso?" autoFocus /><Botao type="submit" jeito="forte" icone="manda" aria-label="Enviar pergunta" /></div>{a.executor === 'codigo' && foto.projeto.modo === 'real' && <small>{a.nome} trabalha por regra local. A resposta usa uma chamada ao Claude.</small>}</form>}
      {aba === 'ajustar' && art && <PedirAjuste artefato={art.id} nome={a.nome} aoPedir={() => setAba(null)} />}
      {respostas.length > 0 && <ul className="troca">{respostas.map((m) => <li key={m.id} className={m.de === 'voce' ? 'minha' : ''}>{m.texto}</li>)}</ul>}
      {t && <section className="agora"><h3>{e.estado === 'Concluído' ? 'Último trabalho' : 'Agora'}</h3><p className="titulo">{t.titulo}{t.lead_id && <span>{foto.leads.find((l) => l.id === t.lead_id)?.empresa}</span>}</p>
        {t.motivo && t.estado !== 'Concluído' && <p className={['Bloqueado', 'Falhou'].includes(t.estado) ? 'motivo ruim' : 'motivo'}>{t.motivo}</p>}
        {t.estado === 'Na fila' && !foto.projeto.fila_ativa && <p className="motivo">A fila está pausada.</p>}{t.estado === 'Na fila' && foto.projeto.modo === 'real' && foto.conexao.situacao !== 'conectado' && a.executor === 'claude' && <p className="motivo">Espera o Claude Code. <button type="button" className="texto" onClick={() => abre({ tipo: 'conexao' })}>Usar a fila manual</button></p>}
        {e.relato && <dl className="relato"><div><dt>Fez</dt><dd>{e.relato.fiz}</dd></div>{e.relato.falta && <div><dt>Falta</dt><dd>{e.relato.falta}</dd></div>}{e.relato.depende_de && <div><dt>Depende de</dt><dd>{e.relato.depende_de}</dd></div>}</dl>}
        <dl className="dados">{t.iniciada_em && <div><dt>Início</dt><dd>{hora(t.iniciada_em)}</dd></div>}<div><dt>Atualizado</dt><dd>{haQuanto(t.atualizada_em)}</dd></div>{t.consumo && <div><dt>Consumo medido</dt><dd>{(t.consumo.entrada + t.consumo.saida).toLocaleString('pt-BR')} tokens{t.consumo.usd !== null ? `, US$ ${t.consumo.usd.toFixed(3).replace('.', ',')}` : ''}</dd></div>}</dl>
        {t.proximo_agente_id && <button type="button" className="proximo" onClick={() => t.proximo_agente_id !== 'D00' && seleciona(t.proximo_agente_id!)}><span>Segue para</span><Retrato id={t.proximo_agente_id} t={34} /><strong>{quem(t.proximo_agente_id)}</strong></button>}
        {!!art?.fontes.length && <details className="fontes"><summary>{art.fontes.length === 1 ? '1 fonte' : `${art.fontes.length} fontes`}</summary><ul>{art.fontes.map((f, i) => <li key={i}><Link url={f.url}>{f.titulo}</Link></li>)}</ul></details>}</section>}
      <section className="bloco"><h3><b>1</b>Missão</h3><p>{a.missao}</p></section>
      <section className="bloco"><h3><b>2</b>Ferramentas</h3><p className="menor">{a.ferramentas}</p><ul className="ferramentas">{(pos?.ferramentas ?? []).map((f) => <li key={f.nome} className={f.ok ? 'ok' : 'nao'}><Icone n={f.ok ? 'certo' : 'x'} t={14} />{f.nome}</li>)}</ul>{pos?.falta.map((f) => <p key={f.o_que} className="falta"><strong>Falta: {f.o_que}.</strong> {f.alternativa}.{f.o_que.startsWith('Claude') && <button type="button" className="texto" onClick={() => abre({ tipo: 'conexao' })}>Ver conexão</button>}</p>)}</section>
      <section className="bloco regra"><h3><b>3</b>Regra<Icone n="cadeado" t={26} /></h3><p>{a.regra}</p></section>
      <p className="mesa-info">Sala {sala.nome}, mesa {a.mesa}. Entrega: {a.entrega.charAt(0).toLowerCase() + a.entrega.slice(1)}.</p>
      {feitas.length > 1 && <section className="historico"><h3>Entregas de {a.nome}</h3><ul>{feitas.slice(0, 12).map((x) => <li key={x.id}><button type="button" onClick={() => abre({ tipo: 'entrega', id: x.id })}><strong>{x.titulo}</strong><span>Versão {x.versao}, {haQuanto(x.criado_em)}</span></button></li>)}</ul></section>}
    </div></section>;
}
