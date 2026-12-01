import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'

/** Anel com mola que segue o mouse; cresce e mostra um rótulo sobre itens interativos. */
export function Cursor() {
  const [fine, setFine] = useState(false)
  const [state, setState] = useState<{ big: boolean; label?: string }>({ big: false })
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 })

  useEffect(() => {
    const mq = matchMedia('(hover: hover) and (pointer: fine)')
    setFine(mq.matches)
    const move = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY) }
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-hover],[data-cursor]')
      setState(t ? { big: true, label: t.dataset.cursor } : { big: false })
    }
    addEventListener('pointermove', move)
    addEventListener('pointerover', over)
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerover', over) }
  }, [x, y])

  if (!fine) return null
  const size = state.label ? 96 : state.big ? 64 : 36
  return (
    <>
      <motion.div className="pointer-events-none fixed left-0 top-0 z-[95]" style={{ x: sx, y: sy }}>
        <motion.div
          className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border"
          animate={{
            width: size, height: size,
            backgroundColor: state.label ? 'rgba(255,77,31,1)' : state.big ? 'rgba(255,77,31,.14)' : 'rgba(0,0,0,0)',
            borderColor: state.big ? 'rgba(255,77,31,1)' : 'rgba(243,236,225,.45)',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        >
          <AnimatePresence>
            {state.label && (
              <motion.span className="label text-[11px] text-ink" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}>
                {state.label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
      <motion.div className="pointer-events-none fixed left-0 top-0 z-[96] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" style={{ x, y }} />
    </>
  )
}
