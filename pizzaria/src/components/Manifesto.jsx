import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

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
    </section>
  )
}
