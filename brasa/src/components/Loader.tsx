import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect } from 'react'
import { Letters } from './Reveal'

/** Contador 0→100 numa tela laranja que sobe como cortina ao terminar. */
export function Loader({ onDone }: { onDone: () => void }) {
  const p = useMotionValue(0)
  const label = useTransform(p, v => String(Math.round(v)).padStart(3, '0'))
  const bar = useTransform(p, v => v / 100)

  useEffect(() => {
    const imgs = ['./img/hero-cut.webp', './img/hero-sq.webp'].map(src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src }))
    const ready = Promise.all([...imgs, document.fonts?.ready])
    const a = animate(p, 86, { duration: 1.4, ease: [0.3, 0, 0.2, 1] })
    let alive = true
    ready.then(() => a.then(() => alive && animate(p, 100, { duration: 0.5, ease: [0.16, 1, 0.3, 1] }).then(() => alive && onDone())))
    return () => { alive = false; a.stop() }
  }, [p, onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-ember p-[clamp(1rem,3vw,2.5rem)] text-ink"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 1.1, ease: [0.76, 0, 0.24, 1] } }}
    >
      <div className="label flex justify-between">
        <span>Brasa®</span><span>Acendendo a chapa</span><span>180 °C</span>
      </div>
      <div>
        <div className="display text-[clamp(3rem,10vw,9rem)] leading-none">
          <Letters text="Smash de madrugada" stagger={0.025} />
        </div>
        <div className="mt-6 flex items-end justify-between">
          <motion.span className="display text-[clamp(5rem,22vw,22rem)] leading-[.75] tabular-nums">{label}</motion.span>
          <span className="label pb-3">%</span>
        </div>
        <div className="mt-4 h-[2px] bg-ink/20">
          <motion.div className="h-full origin-left bg-ink" style={{ scaleX: bar }} />
        </div>
      </div>
    </motion.div>
  )
}
