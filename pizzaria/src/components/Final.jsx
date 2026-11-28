import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, animate, useReducedMotion } from 'motion/react'
import { Lines, Magnetic, WaIcon, Fade } from './ui.jsx'
import Marquee from './Marquee.jsx'
import SlicePizza from './SlicePizza.jsx'
import { CIDADE, ENDERECO, HORARIO, INSTAGRAM, waLink, img } from '../data.js'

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

/** A pizza cai na mesa com quique e, assentada, solta uma fatia que estica o queijo (dá pra puxar). */
const GEO_NONNA = { cx: 49.5, cy: 42, rx: 47.5, ry: 41.5 }
function RisingPizza() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const pull = useMotionValue(reduce ? 1 : 0)
  useEffect(() => {
    if (!inView || reduce) return
    const c = animate(pull, 1, { delay: 0.9, duration: 1.2, ease: 'easeOut' })
    return () => c.stop()
  }, [inView])
  return (
    <motion.div
      ref={ref}
      className="final__pizza"
      initial={reduce ? false : { y: -300, opacity: 0, scaleY: 1.1, scaleX: 0.92 }}
      animate={inView ? { y: 0, opacity: 1, scaleY: 1, scaleX: 1 } : {}}
      transition={{ type: 'spring', stiffness: 260, damping: 11 }}
    >
      <SlicePizza slug="nonna" geo={GEO_NONNA} a0={136} a1={180} progress={pull} rest={10} />
      <span className="final__hint" aria-hidden="true">← Puxa uma fatia</span>
    </motion.div>
  )
}

/** Wordmark do rodapé: as letras pulam no lugar quando ele aparece. */
function FooterWord() {
  return <Lines className="footer__word" lines={['Nonna']} stagger={0.07} />
}

export default function Final() {
  const sec = useRef(null)
  return (
    <>
      <section ref={sec} className="final" aria-label="Fazer pedido">
        <Marquee big items={['Bora pedir?', 'Tá saindo do forno', 'Bora pedir?', 'Massa descansada']} accent="Bora pedir?" />
        <div className="final__inner section">
          <RisingPizza />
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
        <FooterWord />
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
