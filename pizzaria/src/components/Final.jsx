import { useEffect, useState } from 'react'
import { Lines, Magnetic, WaIcon, Fade } from './ui.jsx'
import Marquee from './Marquee.jsx'
import { CIDADE, ENDERECO, HORARIO, INSTAGRAM, waLink } from '../data.js'

function Clock() {
  const fmt = () =>
    new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).format(
      new Date(),
    )
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 20000)
    return () => clearInterval(id)
  }, [])
  return <span>{t}</span>
}

export default function Final() {
  return (
    <>
      <section className="final" aria-label="Fazer pedido">
        <Marquee big items={['Bora pedir?', 'Tá saindo do forno', 'Bora pedir?', 'Massa descansada']} accent="Bora pedir?" />
        <div className="final__inner section">
          <Lines as="h2" className="h2 final__title" lines={['Tá com fome?', <em key="e">A massa já tá pronta.</em>]} />
          <Fade className="final__cta" delay={0.15}>
            <Magnetic className="btn btn--tomato btn--xl" href={waLink()} target="_blank" rel="noopener">
              <WaIcon /> Pedir no WhatsApp
            </Magnetic>
            <p className="micro">Só falta o seu pedido · {HORARIO}</p>
          </Fade>
        </div>
      </section>

      <footer className="footer">
        <div className="footer__cols">
          <div>
            <span className="meta">Onde</span>
            <p>
              {ENDERECO}
              <br />
              {CIDADE}
            </p>
          </div>
          <div>
            <span className="meta">Quando</span>
            <p>{HORARIO}</p>
          </div>
          <div>
            <span className="meta">Fala com a gente</span>
            <p>
              <a className="ulink" href={waLink()} target="_blank" rel="noopener">
                WhatsApp
              </a>
              <br />
              <a className="ulink" href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener">
                @{INSTAGRAM}
              </a>
            </p>
          </div>
          <div>
            <span className="meta">Agora em {CIDADE}</span>
            <p>
              <Clock />
            </p>
          </div>
        </div>
        <div className="footer__word" aria-hidden="true">
          Nonna
        </div>
        <div className="footer__base">
          <span>© {new Date().getFullYear()} Nonna Pizzaria</span>
          <a href="#topo" className="ulink">
            Voltar ao topo ↑
          </a>
        </div>
      </footer>
    </>
  )
}
