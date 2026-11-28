import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Lines, EASE } from './ui.jsx'

/** Abertura curta: "Nonna" pula letra a letra e a cortina sobe. */
export default function Loader({ onDone }) {
  const reduce = useReducedMotion()
  const [out, setOut] = useState(false)
  useEffect(() => {
    if (reduce) {
      onDone()
      return
    }
    const t = setTimeout(() => {
      setOut(true)
      onDone()
    }, 1150)
    return () => clearTimeout(t)
  }, [])
  if (reduce) return null
  return (
    <motion.div
      className="loader"
      initial={{ y: 0 }}
      animate={out ? { y: '-100%' } : { y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      aria-hidden="true"
    >
      <Lines className="loader__word" lines={['Nonna']} inView={false} stagger={0.07} />
    </motion.div>
  )
}
