import { createRoot } from 'react-dom/client';
import { useEffect } from 'react';
import '@fontsource-variable/schibsted-grotesk';
import './estilo.css';
import { agora, calmo, entrar, useEstado } from './estado';
import { Icone } from './comum';
import { Menu } from './Menu';
import { Equipe } from './Equipe';
import { Novo } from './Novo';
import { Ajustes } from './Ajustes';
import { Escritorio } from './Escritorio';

function App() {
  const tela = useEstado((e) => e.rota.tela), avisos = useEstado((e) => e.avisos), fora = useEstado((e) => e.fora), mov = useEstado((e) => e.inicio?.ajustes.movimento);
  useEffect(() => { document.documentElement.classList.toggle('calmo', calmo()); }, [mov]);
  return <>{tela === 'menu' ? <Menu /> : tela === 'equipe' ? <Equipe /> : tela === 'novo' ? <Novo /> : tela === 'ajustes' ? <Ajustes /> : <Escritorio />}
    {fora && <div className="fora" role="alert"><Icone n="alerta" /><p><strong>O estúdio foi fechado.</strong> Abra de novo pelo iniciador. Esta tela volta sozinha.</p></div>}
    <div className="avisos" role="status" aria-live="polite">{avisos.map((a) => <p key={a.id} className={a.ruim ? 'ruim' : ''}><Icone n={a.ruim ? 'alerta' : 'certo'} t={18} />{a.texto}</p>)}</div></>;
}
entrar(agora().rota);
createRoot(document.getElementById('raiz')!).render(<App />);
