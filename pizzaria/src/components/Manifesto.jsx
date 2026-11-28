import { motion, useReducedMotion } from 'motion/react'
import { SPRING, Lines } from './ui.jsx'
import { Basil, Tomato, Olive, Pepperoni, Mushroom } from './Ingredients.jsx'
import { img } from '../data.js'

const TEXTO = [
  'A ',
  <em key="n">Nonna</em>,
  ' nunca teve pressa. A massa descansa até ficar leve, o forno a lenha pinta a borda e o manjericão entra fresco, no fim.',
]

// Onde cada ingrediente cai (em % da caixa da pizza), de onde vem e quanto gira.
const DROPS = [
  { C: Basil, x: 30, y: 22, w: 15, r: -24, d: 0 },
  { C: Tomato, x: 58, y: 18, w: 11, r: 10, d: 0.12 },
  { C: Pepperoni, x: 44, y: 40, w: 12, r: 0, d: 0.22 },
  { C: Olive, x: 70, y: 38, w: 8, r: 0, d: 0.3 },
  { C: Basil, x: 62, y: 52, w: 13, r: 150, d: 0.38 },
  { C: Mushroom, x: 24, y: 46, w: 10, r: -12, d: 0.46 },
  { C: Tomato, x: 38, y: 60, w: 9, r: -30, d: 0.54 },
  { C: Olive, x: 52, y: 26, w: 7, r: 0, d: 0.6 },
]

/** Os ingredientes caem do alto e quicam em cima da pizza quando ela entra na tela. */
function PizzaDrop() {
  const reduce = useReducedMotion()
  return (
    <motion.figure
      className="drop"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.45 }}
    >
      <div className="drop__box">
        <motion.img
          {...img('margherita')}
          sizes="(max-width: 800px) 90vw, 50vw"
          alt="Pizza Margherita da Nonna"
          loading="lazy"
          className="drop__pizza"
          variants={{
            hidden: reduce ? {} : { scale: 0.7, opacity: 0 },
            show: { scale: 1, opacity: 1, transition: SPRING },
          }}
        />
        {DROPS.map(({ C, x, y, w, r, d }, i) => (
          <motion.span
            key={i}
            className="drop__ing"
            style={{ left: `${x}%`, top: `${y}%`, width: `${w}%` }}
            variants={{
              hidden: reduce ? { opacity: 1, rotate: r } : { y: -420, opacity: 0, rotate: r - 90 },
              show: {
                y: 0,
                opacity: 1,
                rotate: r,
                transition: { type: 'spring', stiffness: 380, damping: 11, mass: 1, delay: 0.35 + d },
              },
            }}
          >
            <C />
          </motion.span>
        ))}
      </div>
      <figcaption className="drop__cap">
        <span>Margherita</span>
        <span>A primeira que a Nonna ensinou</span>
      </figcaption>
    </motion.figure>
  )
}

export default function Manifesto() {
  return (
    <section className="manifesto section" aria-label="Nossa história">
      <div className="meta">
        <span>(02)</span> A casa
      </div>
      <Lines as="p" className="mf__text" lines={[<span key="t">{TEXTO}</span>]} stagger={0.006} />
      <PizzaDrop />
    </section>
  )
}
