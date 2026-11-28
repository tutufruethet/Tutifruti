import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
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

/** Pizza que sobe girando e solta uma fatia que estica o queijo (dá pra puxar). */
const GEO_NONNA = { cx: 49.5, cy: 42, rx: 47.5, ry: 41.5 }
function RisingPizza({ target }) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end end'] })
  const k = reduce ? 0 : 1
  const y = useTransform(scrollYProgress, [0, 0.7], [`${60 * k}%`, '0%'])
  const rotate = useTransform(scrollYProgress, [0, 0.7], [-160 * k, 0])
  const scale = useTransform(scrollYProgress, [0, 0.7], [1 - 0.4 * k, 1])
  const pull = useTransform(scrollYProgress, [0.55, 1], [0, 1])
  return (
    <motion.div className="final__pizza" style={{ y, rotate, scale }}>
      <SlicePizza slug="nonna" geo={GEO_NONNA} a0={136} a1={180} progress={pull} rest={10} />
      <span className="final__hint" aria-hidden="true">← Puxa uma fatia</span>
    </motion.div>
  )
}

/** Wordmark do rodapé: cada letra sobe num ritmo. */
function FooterWord() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const letters = 'Nonna'.split('')
  return (
    <div ref={ref} className="footer__word" aria-hidden="true">
      {letters.map((l, i) => (
        <Letter key={i} l={l} i={i} p={scrollYProgress} reduce={reduce} />
      ))}
    </div>
  )
}
function Letter({ l, i, p, reduce }) {
  const y = useTransform(p, [i * 0.1, 0.55 + i * 0.1], [reduce ? '0%' : '105%', '0%'])
  const r = useTransform(p, [i * 0.1, 0.55 + i * 0.1], [reduce ? 0 : (i % 2 ? 8 : -8), 0])
  return (
    <span className="footer__l">
      <motion.span style={{ y, rotate: r }}>{l}</motion.span>
    </span>
  )
}

export default function Final() {
  const sec = useRef(null)
  return (
    <>
      <section ref={sec} className="final" aria-label="Fazer pedido">
        <Marquee big items={['Bora pedir?', 'Tá saindo do forno', 'Bora pedir?', 'Massa descansada']} accent="Bora pedir?" />
        <div className="final__inner section">
          <RisingPizza target={sec} />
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
