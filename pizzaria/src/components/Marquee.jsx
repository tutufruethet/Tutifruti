import { useRef } from 'react'
import {
  motion,
  useScroll,
  useVelocity,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
} from 'motion/react'

const wrap = (min, max, v) => {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}

/** Linha que anda sozinha e reage à velocidade do scroll (acelera, inverte, inclina). */
function Row({ items, accent, speed = 2, className = '' }) {
  const reduce = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [0, 1000], [0, 4], { clamp: false })
  const skewX = useTransform(vel, [-3000, 0, 3000], [reduce ? 0 : 10, 0, reduce ? 0 : -10])
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`)
  const dir = useRef(speed > 0 ? 1 : -1)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    let move = dir.current * Math.abs(speed) * (delta / 1000)
    const f = factor.get()
    if (f < 0) dir.current = speed > 0 ? 1 : -1
    else if (f > 0) dir.current = speed > 0 ? -1 : 1
    move += dir.current * Math.abs(move) * Math.abs(f)
    baseX.set(baseX.get() + move)
  })

  const copy = (k) => (
    <div className="marquee__row" key={k} aria-hidden="true">
      {items.map((t, i) => (
        <span key={i} className={t === accent ? 'is-accent' : ''}>
          {t} <i>✶</i>
        </span>
      ))}
    </div>
  )
  return (
    <motion.div className={`marquee__track ${className}`} style={{ x, skewX }}>
      {[0, 1, 2, 3].map(copy)}
    </motion.div>
  )
}

const ITENS = ['Massa leve', 'Borda que estala', 'Molho da casa', 'Manjericão fresco', 'Forno a lenha', 'Mussarela de verdade']
const ITENS2 = ['Nonna', 'Pizza de vó', 'Nonna', 'Feita sem pressa']

export default function Marquee({ items = ITENS, items2 = ITENS2, big = false, accent, double = false }) {
  return (
    <div className={`marquee ${big ? 'marquee--big' : ''}`}>
      <span className="sr-only">{items.join(', ')}</span>
      <Row items={items} accent={accent} speed={big ? 3 : 2.2} />
      {double && <Row items={items2} accent="Nonna" speed={-1.8} className="marquee__track--alt" />}
    </div>
  )
}
