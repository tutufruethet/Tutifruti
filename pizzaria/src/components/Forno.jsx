import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useInView, animate, useReducedMotion } from 'motion/react'
import { Lines, Fade } from './ui.jsx'
import Embers from './Embers.jsx'
import { FORNO } from '../data.js'

function Ticker({ valor, sufixo }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      ref.current.textContent = valor
      return
    }
    const c = animate(0, valor, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => ref.current && (ref.current.textContent = Math.round(v)),
    })
    return () => c.stop()
  }, [inView])
  return (
    <span className="stat__num">
      <span ref={ref}>0</span>
      <small>{sufixo}</small>
    </span>
  )
}

/** Seção escura que abre numa máscara circular conforme o scroll. */
export default function Forno() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.1'] })
  const r = useTransform(scrollYProgress, [0, 1], [reduce ? 150 : 8, 150])
  const clipPath = useTransform(r, (v) => `circle(${v}% at 50% 40%)`)

  return (
    <section id="forno" className="forno-wrap" ref={ref}>
      <motion.div className="forno" style={{ clipPath }}>
        <Embers />
        <div className="forno__inner section">
          <div className="meta meta--light">
            <span>(04)</span> O forno
          </div>
          <Lines as="h2" className="h2 h2--light" lines={['O forno faz', <span key="m"><em>metade</em> do</span>, 'trabalho.']} />
          <Fade as="p" className="lead lead--light" delay={0.2}>
            A outra metade é paciência. A massa descansa, a lenha esquenta o lastro e cada pizza entra sozinha, para
            sair com a borda pintada e o miolo leve.
          </Fade>
          <ul className="stats">
            {FORNO.map((s, i) => (
              <Fade as="li" key={s.rotulo} className="stat" delay={0.1 + i * 0.08}>
                <Ticker valor={s.valor} sufixo={s.sufixo} />
                <span className="stat__label">{s.rotulo}</span>
              </Fade>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  )
}
