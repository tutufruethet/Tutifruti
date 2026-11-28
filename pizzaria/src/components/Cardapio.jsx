import { useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react'
import { Lines, Fade, WaIcon } from './ui.jsx'
import { PIZZAS, waLink, img } from '../data.js'

const brl = (v) => `R$ ${v}`
const clamp = (v) => Math.max(-1, Math.min(1, v))

/** Um card da vitrine: gira, cresce e acende ao passar pelo centro da tela. */
function Card({ pz, i, x, reduce }) {
  const ref = useRef(null)
  // distância normalizada do centro da tela (-1 esquerda, 0 centro, 1 direita)
  const d = useTransform(x, (v) => {
    const el = ref.current
    if (!el) return 1
    const c = el.offsetLeft + el.offsetWidth / 2 + v - window.innerWidth / 2
    return clamp(c / (window.innerWidth * 0.75))
  })
  const k = reduce ? 0 : 1
  const rotate = useTransform(d, [-1, 0, 1], [-70 * k, 0, 70 * k])
  const scale = useTransform(d, [-1, 0, 1], [1 - 0.3 * k, 1, 1 - 0.3 * k])
  const nameX = useTransform(d, [-1, 1], [`${30 * k}%`, `${-30 * k}%`])
  const info = useTransform(d, [-1, -0.35, 0, 0.35, 1], [0.25, 1, 1, 1, 0.25])

  return (
    <article ref={ref} className="vcard" aria-label={pz.nome}>
      <motion.span className="vcard__ghost" style={{ x: nameX }} aria-hidden="true">
        {pz.nome}
      </motion.span>
      <motion.div className="vcard__stage" style={{ rotate, scale }} data-cursor="Pedir ↗">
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
      </motion.div>
      <motion.div className="vcard__info" style={{ opacity: info }}>
        <span className="vcard__num">
          {String(i + 1).padStart(2, '0')} · {pz.nota}
        </span>
        <h3 className="vcard__name">{pz.nome}</h3>
        <p className="vcard__ing">{pz.ingredientes}</p>
        <div className="vcard__buy">
          <span className="vcard__price">{brl(pz.preco)}</span>
          <a
            className="btn btn--sm btn--tomato"
            href={waLink(`Oi, Nonna! Quero uma ${pz.nome} grande.`)}
            target="_blank"
            rel="noopener"
          >
            <WaIcon /> Pedir esta
          </a>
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
            <Card key={pz.slug} pz={pz} i={i} x={x} reduce={reduce} />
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
