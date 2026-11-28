import { useEffect, useRef, useState } from 'react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react'
import { EASE, Lines, Magnetic, WaIcon } from './ui.jsx'
import { PIZZAS, CIDADE, HORARIO, BAIRROS, waLink, img } from '../data.js'

export default function Hero({ ready }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const [i, setI] = useState(0)
  const pizza = PIZZAS[i]

  // Sabor gira junto com a foto (Word Rotate).
  useEffect(() => {
    if (!ready || reduce) return
    const t = setInterval(() => setI((v) => (v + 1) % PIZZAS.length), 2800)
    return () => clearInterval(t)
  }, [ready, reduce])

  // Inclinação com o mouse.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 90, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 90, damping: 18 })
  const onMove = (e) => {
    if (reduce || !window.matchMedia('(hover: hover)').matches) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  // Parallax no scroll.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const py = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%'])
  const pr = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 18])
  const ty = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-18%'])

  return (
    <section id="topo" className="hero" ref={ref} onPointerMove={onMove}>
      <div className="hero__meta hero__meta--tl">
        <span>(01)</span> Pizzaria de forno a lenha — {CIDADE}
      </div>

      <motion.div className="hero__text" style={{ y: ty }}>
        <h1 className="hero__title">
          <span className="sr-only">Nonna, pizzaria de forno a lenha em {CIDADE}. </span>
          {ready && <Lines lines={['Hoje tem']} inView={false} />}
          <span className="line line--flavor" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {ready && (
                <motion.em
                  key={pizza.nome}
                  className="hero__flavor"
                  initial={{ y: reduce ? 0 : '105%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-105%', transition: { duration: 0.3, ease: [0.7, 0, 0.84, 0] } }}
                  transition={{ duration: 0.65, ease: EASE, delay: i === 0 ? 0.1 : 0 }}
                >
                  {pizza.nome}.
                </motion.em>
              )}
            </AnimatePresence>
          </span>
        </h1>

        <motion.div
          className="hero__body"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, ease: EASE, delay: 0.35 }}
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
      </motion.div>

      <motion.div className="hero__stage" style={{ y: py, rotate: pr }}>
        <motion.div
          className="hero__tilt"
          style={{ rotateX: rx, rotateY: ry }}
          initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -40 }}
          animate={ready ? { scale: 1, opacity: 1, rotate: 0 } : {}}
          transition={{ duration: 1.4, ease: EASE }}
        >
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
              initial={{ opacity: 0, rotate: -14, scale: 0.92, x: '8%' }}
              animate={{ opacity: 1, rotate: 0, scale: 1, x: 0 }}
              exit={{ opacity: 0, rotate: 14, scale: 1.04, x: '-8%' }}
              transition={{ duration: 0.9, ease: EASE }}
            />
          </AnimatePresence>
        </motion.div>
        <div className="hero__tag" aria-hidden="true">
          <span>{String(i + 1).padStart(2, '0')}/05</span>
          <span>{pizza.nota}</span>
        </div>
      </motion.div>

      <div className="hero__meta hero__meta--bl">Role ↓</div>
      <div className="hero__meta hero__meta--br">
        <span className="dot-live" /> {HORARIO}
      </div>
    </section>
  )
}
