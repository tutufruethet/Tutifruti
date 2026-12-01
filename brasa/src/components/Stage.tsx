import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { EASE, ITEMS, brl } from '@/data'
import { useCart } from '@/cart'
import { Letters } from './Reveal'
import { Embers } from './Embers'
import Magnet from './reactbits/Magnet'

const N = ITEMS.length
const STEP = 75 // svh de scroll por item

/**
 * Palco: a página fixa e cada trecho de scroll (ou clique) troca o item.
 * Palavra gigante atrás, produto no centro, cor de fundo que muda. Pouco texto.
 */
export function Stage({ started }: { started: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const [[i, dir], set] = useState<[number, number]>([0, 1])
  const item = ITEMS[i]
  const imgRef = useRef<HTMLDivElement>(null)
  const { add } = useCart()

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(p, 'change', v => {
    const n = Math.min(N - 1, Math.max(0, Math.floor(v * N * 0.999)))
    if (n !== i) set([n, n > i ? 1 : -1])
  })
  const bar = useTransform(p, [0, 1], [0, 1])
  const spin = useTransform(p, v => Math.sin(v * N * Math.PI * 2) * 6)

  const goTo = (n: number) => {
    const el = ref.current
    if (!el) return
    const n2 = (n + N) % N
    const top = el.getBoundingClientRect().top + scrollY
    const y = top + ((n2 + 0.5) / N) * (el.offsetHeight - innerHeight)
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else scrollTo({ top: y, behavior: 'smooth' })
  }

  // tilt com mola seguindo o mouse
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 110, damping: 14 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), { stiffness: 110, damping: 14 })
  const wx = useSpring(useTransform(mx, [-0.5, 0.5], [30, -30]), { stiffness: 50, damping: 20 })

  const fit = Math.min(30, 96 / (item.word.length * 0.52))
  const dark = item.fg !== '#f3ece1'

  return (
    <section ref={ref} id="top" style={{ height: `calc(${N * STEP}svh + 100svh)` }} className="relative">
      <motion.div
        className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden"
        animate={{ backgroundColor: item.bg, color: item.fg }}
        transition={{ duration: 0.9, ease: EASE }}
        onPointerMove={e => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5) }}
      >
        {/* luz e vinheta */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_55%,rgba(255,255,255,.16),transparent_70%),radial-gradient(120%_90%_at_50%_50%,transparent_55%,rgba(0,0,0,.45))]" />
        <Embers density={0.6} />

        {/* palavra gigante */}
        <motion.div className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 text-center max-md:top-[27%]" style={{ x: wx }}>
          <h1 className="display whitespace-nowrap" style={{ fontSize: `${fit}vw` }}>
            {started && (
              <AnimatePresence mode="popLayout" initial>
                <Letters key={item.id} text={item.word.toUpperCase()} stagger={0.05} delay={0.12} />
              </AnimatePresence>
            )}
          </h1>
        </motion.div>

        {/* produto */}
        <div className="absolute left-1/2 top-[54%] h-[66svh] w-[min(64vw,960px)] -translate-x-1/2 -translate-y-1/2 max-md:top-[57%] max-md:h-[44svh] max-md:w-[104vw]" style={{ perspective: 1200 }}>
          <AnimatePresence mode="popLayout" custom={dir} initial={false}>
            {started && (
              <motion.div
                key={item.id}
                ref={imgRef}
                custom={dir}
                className="absolute inset-0"
                variants={{
                  enter: (d: number) => ({ x: `${d * 60}%`, y: '18%', rotate: d * 50, scale: 0.35, opacity: 0, filter: 'blur(14px)' }),
                  center: { x: '0%', y: '0%', rotate: 0, scale: 1, opacity: 1, filter: 'blur(0px)' },
                  exit: (d: number) => ({ x: `${d * -60}%`, y: '-12%', rotate: d * -50, scale: 0.35, opacity: 0, filter: 'blur(14px)' }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'spring', stiffness: 80, damping: 15, mass: 0.9, opacity: { duration: 0.45 } }}
              >
                <motion.div className="h-full w-full" style={{ rotateX: rx, rotateY: ry, rotate: spin }}>
                  <motion.img
                    src={item.img}
                    alt={`${item.name}: ${item.desc}`}
                    className="h-full w-full object-contain drop-shadow-[0_50px_60px_rgba(0,0,0,.55)]"
                    animate={{ y: [0, -16, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    draggable={false}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* especificações nas laterais (estilo vitrine) */}
        <AnimatePresence mode="wait">
          <motion.div key={item.id} className="pointer-events-none absolute inset-x-0 top-[30%] hidden justify-between px-site md:flex" initial="h" animate="s" exit="x"
            variants={{ s: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } } }}>
            {item.specs.map(([a, b], n) => (
              <motion.div key={a} className={n ? 'text-right' : ''}
                variants={{ h: { opacity: 0, x: n ? 30 : -30 }, s: { opacity: 1, x: 0, transition: { duration: 0.8, ease: EASE } }, x: { opacity: 0, transition: { duration: 0.2 } } }}>
                <div className="display text-[clamp(1.4rem,2vw,2rem)]">{a}</div>
                <div className="label mt-1 opacity-70">{b}</div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* base: índice, preço, pedir, setas */}
        <motion.div
          className="px-site absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 pb-[clamp(1rem,3vw,2.5rem)]"
          initial={{ opacity: 0, y: 30 }}
          animate={started ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, ease: EASE, delay: 0.6 }}
        >
          <div className="min-w-0">
            <div className="label flex items-center gap-3 opacity-80">
              <span className="relative inline-block h-[1.2em] w-[1.4em] overflow-hidden tabular-nums">
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.span key={i} className="absolute inset-0" custom={dir}
                    initial={{ y: dir > 0 ? '100%' : '-100%' }} animate={{ y: '0%' }} exit={{ y: dir > 0 ? '-100%' : '100%' }} transition={{ duration: 0.5, ease: EASE }}>
                    0{i + 1}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="relative h-px w-20 bg-current/25"><motion.span className="absolute inset-0 origin-left bg-current" style={{ scaleX: bar }} /></span>
              <span className="tabular-nums">0{N}</span>
            </div>
            <div className="mt-3 flex gap-1.5">
              {ITEMS.map((it, n) => (
                <button key={it.id} onClick={() => goTo(n)} aria-label={it.name} className="relative h-2.5 w-6 rounded-full" data-hover>
                  <span className="absolute inset-0 rounded-full bg-current opacity-25" />
                  {n === i && <motion.span layoutId="stage-dot" className="absolute inset-0 rounded-full bg-current" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="display relative h-[1em] overflow-hidden whitespace-nowrap text-right text-[clamp(2.2rem,3.6vw,3.6rem)] leading-none">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={item.price} className="block" initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={{ type: 'spring', stiffness: 220, damping: 24 }}>
                  {brl(item.price)}
                </motion.span>
              </AnimatePresence>
            </div>
            <Magnet padding={40} magnetStrength={4}>
              <motion.button
                onClick={() => add(item, imgRef.current)}
                className="label rounded-full px-6 py-4"
                animate={{ backgroundColor: item.fg, color: item.bg }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                data-hover
              >
                Pedir
              </motion.button>
            </Magnet>
          </div>
        </motion.div>

        {/* setas */}
        {[-1, 1].map(d => (
          <motion.button
            key={d}
            onClick={() => goTo(i + d)}
            aria-label={d < 0 ? 'Anterior' : 'Próximo'}
            className={`absolute top-1/2 grid h-14 w-14 -translate-y-1/2 place-items-center rounded-full border text-xl max-md:hidden ${d < 0 ? 'left-[clamp(1rem,3vw,2.5rem)]' : 'right-[clamp(1rem,3vw,2.5rem)]'} ${dark ? 'border-black/20' : 'border-white/25'}`}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.88 }}
            data-hover
          >
            {d < 0 ? '←' : '→'}
          </motion.button>
        ))}

        <motion.div className="label pointer-events-none absolute left-1/2 top-[calc(clamp(1rem,2.4vw,2rem)+3.6rem)] -translate-x-1/2 opacity-70"
          initial={{ opacity: 0 }} animate={started ? { opacity: 0.7 } : {}} transition={{ delay: 1 }}>
          Role ou clique ↓
        </motion.div>
      </motion.div>
    </section>
  )
}
