import { useEffect, useRef } from 'react'
import { useInView, animate, useReducedMotion } from 'motion/react'
import { Lines, Fade } from './ui.jsx'
import Embers from './Embers.jsx'
import Sticker from './Sticker.jsx'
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
      type: 'spring',
      stiffness: 60,
      damping: 9,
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

/** Seção escura do forno: brasa viva ao fundo, título pulando e números que passam do ponto e voltam. */
export default function Forno() {
  return (
    <section id="forno" className="forno-wrap">
      <div className="forno">
        <Embers />
        <div className="forno__inner section">
          <div className="meta meta--light">
            <span>(04)</span> O forno
          </div>
          <Lines as="h2" className="h2 h2--light" lines={['O forno faz', <span key="m"><em>metade</em> do trabalho.</span>]} />
          <Fade as="p" className="lead lead--light" delay={0.2}>
            A outra metade é paciência. A massa descansa, a lenha esquenta o lastro e cada pizza entra sozinha, para
            sair com a borda pintada e o miolo leve.
          </Fade>
          <ul className="stats">
            {FORNO.map((s, i) => (
              <Fade as="li" key={s.rotulo} className="stat" delay={0.1 + i * 0.1}>
                <Ticker valor={s.valor} sufixo={s.sufixo} />
                <span className="stat__label">{s.rotulo}</span>
              </Fade>
            ))}
          </ul>
        </div>
        <Sticker className="forno__sticker" text="Lenha de verdade ✶ Fogo de verdade ✶ " center="°" tone="paper" rotate={8} delay={0.2} />
      </div>
    </section>
  )
}
