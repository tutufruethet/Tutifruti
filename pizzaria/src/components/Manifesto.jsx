import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { img } from '../data.js'

const STRIP_BG = `url(${img('margherita').src})`

const TEXTO =
  'A Nonna nunca teve pressa. A massa descansa até ficar leve, o forno a lenha pinta a borda e o manjericão entra fresco, no fim. É assim que a pizza sai daqui. É assim que ela chega na sua mesa.'

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <motion.span className="mf__word" style={{ opacity }}>
      {children}{' '}
    </motion.span>
  )
}

const N = 7
function Strip({ i, progress, reduce }) {
  const from = (i % 2 ? -1 : 1) * (140 + i * 24)
  const y = useTransform(progress, [0, 1], [reduce ? 0 : from, 0])
  const opacity = useTransform(progress, [0, 0.6], [reduce ? 1 : 0, 1])
  return (
    <motion.span
      className="strips__s"
      style={{
        y,
        opacity,
        left: `${(i * 100) / N}%`,
        backgroundImage: STRIP_BG,
        backgroundPosition: `${(i / (N - 1)) * 100}% 50%`,
      }}
    />
  )
}

/** Pizza que se monta em faixas conforme o scroll. */
function StripPizza() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 0.55'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -12, 0])
  return (
    <motion.figure ref={ref} className="strips" style={{ rotate }}>
      <div className="strips__box" role="img" aria-label="Pizza Margherita da Nonna">
        {Array.from({ length: N }, (_, i) => (
          <Strip key={i} i={i} progress={scrollYProgress} reduce={reduce} />
        ))}
      </div>
      <figcaption className="strips__cap">
        <span>Margherita</span>
        <span>A primeira que a Nonna ensinou</span>
      </figcaption>
    </motion.figure>
  )
}

/** Texto que acende conforme o scroll. */
export default function Manifesto() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = TEXTO.split(' ')
  return (
    <section className="manifesto section" aria-label="Nossa história">
      <div className="meta">
        <span>(02)</span> A casa
      </div>
      <p ref={ref} className="mf__text">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w === 'Nonna' ? <em>{w}</em> : w}
          </Word>
        ))}
      </p>
      <StripPizza />
    </section>
  )
}
