import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { SPRING, Lines, Magnetic, WaIcon } from './ui.jsx'
import Sticker from './Sticker.jsx'
import { PIZZAS, HORARIO, BAIRROS, waLink, img } from '../data.js'

/** "Hoje tem ___": o sabor troca pulando letra a letra e a pizza nova cai do alto e quica. */
export default function Hero({ ready }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const pizza = PIZZAS[i]

  useEffect(() => {
    if (!ready || reduce) return
    const t = setInterval(() => setI((v) => (v + 1) % PIZZAS.length), 3200)
    return () => clearInterval(t)
  }, [ready, reduce])

  return (
    <section className="hero" aria-label="Sabores de hoje">
      <div className="hero__meta hero__meta--tl">
        <span>(01)</span> Os sabores de hoje
      </div>

      <div className="hero__text">
        <h2 className="hero__title">
          <Lines lines={['Hoje tem']} />
          <span className="hero__flavor-wrap" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={pizza.slug}
                className="hero__flavor"
                exit={{ y: '-0.4em', opacity: 0, transition: { duration: 0.18 } }}
              >
                <Lines lines={[`${pizza.nome}.`]} inView={false} stagger={0.03} />
              </motion.span>
            </AnimatePresence>
          </span>
        </h2>

        <motion.div
          className="hero__body"
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...SPRING, delay: 0.3 }}
        >
          <p className="hero__lead">
            Massa que descansa até ficar leve, borda que estala e molho de tomate feito aqui. Você pede no
            WhatsApp e ela chega quentinha.
          </p>
          <div className="hero__ctas">
            <Magnetic className="btn btn--tomato" href={waLink()} target="_blank" rel="noopener">
              <WaIcon /> Pedir no WhatsApp
            </Magnetic>
            <a className="btn btn--ghost" href="#cardapio">
              Ver cardápio <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="micro">Resposta na hora · Entrega em {BAIRROS}</p>
        </motion.div>
      </div>

      <div className="hero__stage" data-cursor="Pedir ↗">
        <Sticker className="hero__badge" text="Forno a lenha ✶ Feita na hora ✶ " center="N" tone="tomato" rotate={-12} delay={0.4} />
        <div className="hero__plate" />
        <AnimatePresence initial={false}>
          <motion.img
            key={pizza.slug}
            {...img(pizza.slug)}
            sizes="(max-width: 800px) 100vw, 55vw"
            alt={`Pizza ${pizza.nome}: ${pizza.ingredientes}`}
            className="hero__pizza"
            width="1200"
            height="820"
            fetchPriority={i === 0 ? 'high' : 'auto'}
            initial={reduce ? { opacity: 0 } : { y: '-60%', opacity: 0, scaleY: 1.08, scaleX: 0.94 }}
            animate={{ y: 0, opacity: 1, scaleY: 1, scaleX: 1, transition: { ...SPRING, stiffness: 300, damping: 13 } }}
            exit={reduce ? { opacity: 0 } : { y: '30%', opacity: 0, scale: 0.9, transition: { duration: 0.25 } }}
          />
        </AnimatePresence>
        <div className="hero__tag" aria-hidden="true">
          <span>{String(i + 1).padStart(2, '0')}/05</span>
          <span>{pizza.nota}</span>
        </div>
      </div>

      <div className="hero__meta hero__meta--br">
        <span className="dot-live" /> {HORARIO}
      </div>
    </section>
  )
}
