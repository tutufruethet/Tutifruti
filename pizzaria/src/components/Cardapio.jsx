import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { EASE, Lines, Fade } from './ui.jsx'
import { PIZZAS, waLink, img } from '../data.js'

const brl = (v) => `R$ ${v}`

export default function Cardapio() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const rows = useRef([])

  // A linha no meio da tela vira a ativa (scroll conduz a prévia).
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    rows.current.forEach((r) => r && io.observe(r))
    return () => io.disconnect()
  }, [])

  const p = PIZZAS[active]

  return (
    <section id="cardapio" className="cardapio section">
      <div className="cardapio__head">
        <div className="meta">
          <span>(03)</span> Cardápio
        </div>
        <Lines as="h2" className="h2" lines={['Cinco pizzas.', <em key="e">Nenhuma pressa.</em>]} />
        <Fade as="p" className="lead" delay={0.2}>
          Todas na massa da casa, tamanho grande, oito pedaços. Toca em “pedir esta” e o WhatsApp já abre com o
          pedido escrito.
        </Fade>
      </div>

      <div className="cardapio__grid">
        <ol className="menu-list">
          {PIZZAS.map((pz, i) => (
            <li
              key={pz.slug}
              ref={(el) => (rows.current[i] = el)}
              data-i={i}
              className={`row ${i === active ? 'is-active' : ''}`}
              onPointerEnter={() => setActive(i)}
            >
              <Fade className="row__inner" delay={i * 0.06}>
                <img
                  className="row__img"
                  {...img(pz.slug)}
                  sizes="90vw"
                  alt=""
                  loading="lazy"
                  width="1200"
                  height="820"
                />
                <span className="row__num">{String(i + 1).padStart(2, '0')}</span>
                <div className="row__main">
                  <h3 className="row__name">{pz.nome}</h3>
                  <p className="row__ing">{pz.ingredientes}</p>
                </div>
                <div className="row__side">
                  <span className="row__price">{brl(pz.preco)}</span>
                  <a
                    className="row__cta"
                    href={waLink(`Oi, Nonna! Quero uma ${pz.nome} grande.`)}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Pedir ${pz.nome} no WhatsApp`}
                  >
                    Pedir esta <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </Fade>
            </li>
          ))}
        </ol>

        <div className="preview" aria-hidden="true">
          <div className="preview__sticky">
            <div className="preview__disc" />
            <AnimatePresence initial={false}>
              <motion.img
                key={p.slug}
                {...img(p.slug)}
                sizes="45vw"
                alt=""
                className="preview__img"
                loading="lazy"
                initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -25, scale: 0.85, y: 40 }}
                animate={{ opacity: 1, rotate: 0, scale: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 20, scale: 1.05, y: -40 }}
                transition={{ duration: 0.9, ease: EASE }}
              />
            </AnimatePresence>
            <div className="preview__label">
              <span>{p.nota}</span>
              <span>{brl(p.preco)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
