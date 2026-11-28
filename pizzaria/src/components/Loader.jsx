import { useEffect, useState } from 'react'
import { motion, animate, useReducedMotion } from 'motion/react'
import { EASE } from './ui.jsx'

/** Contador 0→100 que sobe como cortina. */
export default function Loader({ onDone }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  const [out, setOut] = useState(false)

  useEffect(() => {
    if (reduce) {
      onDone()
      return
    }
    const c = animate(0, 100, {
      duration: 1.1,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => {
        setOut(true)
        onDone()
      },
    })
    return () => c.stop()
  }, [])

  if (reduce) return null
  return (
    <motion.div
      className="loader"
      initial={{ y: 0 }}
      animate={out ? { y: '-100%' } : { y: 0 }}
      transition={{ duration: 1, ease: EASE }}
      aria-hidden="true"
    >
      <span className="loader__word">Nonna</span>
      <span className="loader__count">{String(n).padStart(3, '0')}</span>
    </motion.div>
  )
}
