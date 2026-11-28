import { useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react'
import { Lines, Fade, WaIcon, Magnetic } from './ui.jsx'
import { PIZZAS, waLink, img } from '../data.js'

const brl = (v) => `R$ ${v}`

/** Um card da vitrine: o ativo cresce com quique e a etiqueta de preço balança. */
function Card({ pz, i, active, reduce }) {
  const on = active === i
  return (
    <article className={`vcard ${on ? 'is-on' : ''}`} aria-label={pz.nome}>
      <span className="vcard__ghost" aria-hidden="true">
        {pz.nome}
      </span>
      <motion.div
        className="vcard__stage"
        data-cursor="Pedir ↗"
        animate={reduce ? {} : { scale: on ? 1 : 0.82, y: on ? 0 : 24 }}
        transition={{ type: 'spring', stiffness: 320, damping: 12 }}
      >
        <a href={waLink(`Oi, Nonna! Quero uma ${pz.nome} grande.`)} target="_blank" rel="noopener" tabIndex={-1}>
          <img
            {...img(pz.slug)}
            sizes="(max-width: 800px) 80vw, 40vw"
            alt={`Pizza ${pz.nome}`}
            loading="lazy"
            width="1200"
            height="820"
          />
        </a>
        <motion.span
          className="vcard__tag"
          aria-hidden="true"
          animate={reduce ? {} : { rotate: on ? [18, -10, 6, -3, 0] : 8 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        >
          {brl(pz.preco)}
        </motion.span>
      </motion.div>
      <motion.div className="vcard__info" animate={{ opacity: on ? 1 : 0.4 }} transition={{ duration: 0.3 }}>
        <span className="vcard__num">
          {String(i + 1).padStart(2, '0')} · {pz.nota}
        </span>
        <h3 className="vcard__name">{pz.nome}</h3>
        <p className="vcard__ing">{pz.ingredientes}</p>
        <div className="vcard__buy">
          <span className="vcard__price">{brl(pz.preco)}</span>
          <Magnetic
            className="btn btn--sm btn--tomato"
            href={waLink(`Oi, Nonna! Quero uma ${pz.nome} grande.`)}
            target="_blank"
            rel="noopener"
          >
            <WaIcon /> Pedir esta
          </Magnetic>
        </div>
      </motion.div>
    </article>
  )
}

/** Vitrine horizontal fixa: o scroll vertical leva as pizzas para o lado. */
export default function Cardapio() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const measure = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const raw = useTransform(scrollYProgress, [0, 1], [0, -dist])
  const x = useSpring(raw, { stiffness: 220, damping: 34, mass: 0.4 })
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setActive(Math.min(PIZZAS.length - 1, Math.max(0, Math.round(p * (PIZZAS.length + 0.6) - 0.6))))
  })

  return (
    <section id="cardapio" ref={ref} className="vitrine" style={{ height: `calc(100svh + ${dist}px)` }}>
      <div className="vitrine__sticky">
        <div className="vitrine__top">
          <div className="meta">
            <span>(03)</span> Cardápio
          </div>
          <div className="vitrine__count" aria-hidden="true">
            <span>{String(active + 1).padStart(2, '0')}</span> / {String(PIZZAS.length).padStart(2, '0')}
          </div>
        </div>

        <motion.div ref={track} className="vitrine__track" style={{ x }}>
          <div className="vitrine__intro">
            <Lines as="h2" className="h2" lines={['Cinco pizzas.', <em key="e">Nenhuma pressa.</em>]} />
            <Fade as="p" className="lead" delay={0.2}>
              Todas na massa da casa, tamanho grande, oito pedaços. Toca em “pedir esta” e o WhatsApp já abre com o
              pedido escrito.
            </Fade>
            <span className="vitrine__hint" aria-hidden="true">
              Role para ver <span>→</span>
            </span>
          </div>
          {PIZZAS.map((pz, i) => (
            <Card key={pz.slug} pz={pz} i={i} active={active} reduce={reduce} />
          ))}
          <div className="vitrine__end">
            <p className="vitrine__end-t">
              Ficou em dúvida? <em>Pede meio a meio.</em>
            </p>
            <a className="btn btn--ink" href={waLink('Oi, Nonna! Quero uma meio a meio.')} target="_blank" rel="noopener">
              <WaIcon /> Montar meio a meio
            </a>
          </div>
        </motion.div>

        <div className="vitrine__bar" aria-hidden="true">
          <motion.span style={{ scaleX: bar }} />
        </div>
      </div>
    </section>
  )
}
