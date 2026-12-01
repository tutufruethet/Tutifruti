import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type PanInfo } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { EASE, ITEMS, brl } from '@/data'
import { useCart } from '@/cart'
import { Letters } from './Reveal'
import { Embers } from './Embers'
import Magnet from './reactbits/Magnet'

const N = ITEMS.length

// partículas da explosão (gergelim e brasa), sorteadas uma vez
const PARTS = Array.from({ length: 26 }, (_, k) => {
  const a = (k / 26) * Math.PI * 2 + Math.random() * 0.4
  const d = 22 + Math.random() * 26
  return { x: `${Math.cos(a) * d}vmin`, y: `${Math.sin(a) * d * 0.8}vmin`, r: Math.random() * 540 - 270, t: 1.1 + Math.random() * 0.8, seed: k % 4 !== 0 }
})

/** Faixa com a palavra em contorno correndo sem parar. */
function OutlineRow({ word, reverse, className }: { word: string; reverse?: boolean; className: string }) {
  const text = Array.from({ length: 8 }, () => `${word} ✦ `).join('')
  return (
    <motion.div
      className={`pointer-events-none absolute inset-x-0 overflow-hidden whitespace-nowrap ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.22 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="display inline-block text-[11vw] [-webkit-text-fill-color:transparent] [-webkit-text-stroke:1.5px_currentColor]"
        animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration: 26, ease: 'linear', repeat: Infinity }}
      >
        {text}{text}
      </motion.div>
    </motion.div>
  )
}

/**
 * Palco: a página fixa e cada trecho de scroll (ou clique) troca o item.
 * Palavra gigante atrás, produto no centro, cor de fundo que muda. Pouco texto.
 */
export function Stage({ started }: { started: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const [[i, dir], set] = useState<[number, number]>([0, 1])
  const item = ITEMS[i]
  const [base, setBase] = useState(ITEMS[0].bg)
  const imgRef = useRef<HTMLDivElement>(null)
  const { add } = useCart()

  const iRef = useRef(i)
  iRef.current = i
  const bar = (i + 1) / N
  const goTo = (n: number) => {
    const n2 = (n + N) % N
    const cur = iRef.current
    if (n2 === cur) return
    setBase(ITEMS[cur].bg)
    set([n2, n2 > cur ? 1 : -1])
    iRef.current = n2
  }

  // Um gesto = um item. O palco ocupa uma tela; enquanto ele está no topo,
  // roda/trackpad/dedo trocam o item na hora (sem esperar rolagem).
  // No último item (pra baixo) ou no primeiro (pra cima) o gesto passa e a página rola normal.
  const goRef = useRef(goTo)
  goRef.current = goTo
  useEffect(() => {
    let lock = false, lockAt = 0, last = 0, acc = 0, ty = 0, tracking = false, fired = false
    const atStage = () => {
      const el = ref.current
      return !!el && Math.abs(el.getBoundingClientRect().top) <= 2
    }
    const passThrough = (d: number) => (d < 0 && iRef.current === 0) || (d > 0 && iRef.current === N - 1)
    const step = (d: number) => { lock = true; lockAt = performance.now(); acc = 0; goRef.current(iRef.current + d) }
    // destrava depois da animação E de a roda parar (a inércia do trackpad é o mesmo gesto)
    const onWheel = (e: WheelEvent) => {
      if (!atStage()) return
      const d = Math.sign(e.deltaY)
      const now = performance.now()
      const gap = now - last
      last = now
      if (lock && now - lockAt > 450 && gap > 180) lock = false
      if (!d || (!lock && passThrough(d))) return
      e.preventDefault(); e.stopImmediatePropagation()
      if (lock) return
      if (gap > 180) acc = 0
      acc += e.deltaY
      if (Math.abs(acc) > 25) step(Math.sign(acc))
    }
    const onStart = (e: TouchEvent) => { ty = e.touches[0].clientY; tracking = atStage(); fired = false }
    const onMove = (e: TouchEvent) => {
      if (!tracking) return
      const dy = ty - e.touches[0].clientY
      const d = Math.sign(dy)
      if (fired) { e.preventDefault(); return } // um passo por toque; o resto do arrasto não rola a página
      if (!d || Math.abs(dy) < 24) return
      fired = true
      e.preventDefault()
      if (d < 0 && iRef.current === 0) return
      if (d > 0 && iRef.current === N - 1) { exit(); return } // último item: um gesto sai do palco
      step(d)
    }
    // sai do palco rolando até a próxima seção
    const exit = () => {
      const el = ref.current
      if (!el) return
      const y = el.getBoundingClientRect().bottom + scrollY
      el.style.touchAction = ''
      window.scrollTo({ top: y, behavior: 'smooth' }) // nativo: o Lenis ignora rolagem por código durante o toque
    }
    // no topo, o toque não rola a página nativamente (quem decide é o gesto)
    const syncTouch = () => { const el = ref.current; if (el) el.style.touchAction = atStage() ? 'none' : '' }
    syncTouch()
    window.addEventListener('scroll', syncTouch, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false, capture: true })
    window.addEventListener('touchstart', onStart, { passive: true, capture: true })
    window.addEventListener('touchmove', onMove, { passive: false, capture: true })
    return () => {
      window.removeEventListener('scroll', syncTouch)
      window.removeEventListener('wheel', onWheel, { capture: true })
      window.removeEventListener('touchstart', onStart, { capture: true })
      window.removeEventListener('touchmove', onMove, { capture: true })
    }
  }, [])

  // tilt com mola seguindo o mouse
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 110, damping: 14 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), { stiffness: 110, damping: 14 })
  const wx = useSpring(useTransform(mx, [-0.5, 0.5], [30, -30]), { stiffness: 50, damping: 20 })

  // luz que segue o cursor
  const lx = useSpring(useTransform(mx, [-0.5, 0.5], [0, 100]), { stiffness: 60, damping: 20 })
  const ly = useSpring(useTransform(my, [-0.5, 0.5], [0, 100]), { stiffness: 60, damping: 20 })
  const light = useMotionTemplate`radial-gradient(38vmax 38vmax at ${lx}% ${ly}%, rgba(255,255,255,.14), transparent 70%)`

  // a palavra entorta com a velocidade do scroll
  const { scrollY: pageY } = useScroll()
  const vel = useVelocity(pageY)
  const skew = useSpring(useTransform(vel, [-3000, 0, 3000], [14, 0, -14]), { stiffness: 220, damping: 30 })

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const sw = info.offset.x + info.velocity.x * 0.2
    if (sw < -90) goTo(i + 1)
    else if (sw > 90) goTo(i - 1)
  }

  const fit = Math.min(30, 96 / (item.word.length * 0.52))
  const dark = item.fg !== '#f3ece1'

  return (
    <section ref={ref} id="top" className="relative h-[100svh] min-h-[600px]">
      <motion.div
        className="relative h-full overflow-hidden"
        style={{ backgroundColor: base }}
        animate={{ color: item.fg }}
        transition={{ duration: 0.9, ease: EASE }}
        onPointerMove={e => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5) }}
      >
        {/* a cor nova invade em círculo a partir do produto */}
        <motion.div
          key={'wipe-' + item.id}
          aria-hidden
          className="absolute inset-0"
          style={{ backgroundColor: item.bg }}
          initial={{ clipPath: 'circle(0% at 50% 55%)' }}
          animate={{ clipPath: 'circle(150% at 50% 55%)' }}
          transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => setBase(item.bg)}
        />
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: light }} />

        {/* faixas com a palavra em contorno */}
        <AnimatePresence>
          <OutlineRow key={'r1-' + item.id} word={item.word.toUpperCase()} className="top-[9%] max-md:top-[13%]" />
          <OutlineRow key={'r2-' + item.id} word={item.word.toUpperCase()} reverse className="bottom-[13%] max-md:bottom-[18%]" />
        </AnimatePresence>

        {/* luz e vinheta */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_55%,rgba(255,255,255,.16),transparent_70%),radial-gradient(120%_90%_at_50%_50%,transparent_55%,rgba(0,0,0,.45))]" />
        <Embers density={0.6} />

        {/* palavra gigante */}
        <motion.div className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 text-center max-md:top-[27%]" style={{ x: wx }}>
          <motion.h1 className="display whitespace-nowrap" style={{ fontSize: `${fit}vw`, skewX: skew }}>
            {started && (
              <AnimatePresence mode="popLayout" initial>
                <Letters key={item.id} text={item.word.toUpperCase()} stagger={0.05} delay={0.12} />
              </AnimatePresence>
            )}
          </motion.h1>
        </motion.div>

        {/* onda de choque + explosão de partículas a cada troca */}
        {started && (
          <div key={'fx-' + item.id} aria-hidden className="pointer-events-none absolute left-1/2 top-[54%] max-md:top-[57%]">
            <motion.span
              className="absolute -left-[22vmin] -top-[22vmin] h-[44vmin] w-[44vmin] rounded-full border-2 border-current"
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{ duration: 1.3, ease: EASE, delay: 0.25 }}
            />
            <motion.span
              className="absolute -left-[22vmin] -top-[22vmin] h-[44vmin] w-[44vmin] rounded-full border border-current"
              initial={{ scale: 0.2, opacity: 0.6 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.4 }}
            />
            {PARTS.map((q, k) => (
              <motion.span
                key={k}
                className={`absolute rounded-full ${q.seed ? 'h-[6px] w-[13px] bg-[#f6e7c8]' : 'h-[7px] w-[7px] bg-ember shadow-[0_0_10px_#ff4d1f]'}`}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.3 }}
                animate={{ x: q.x, y: q.y, rotate: q.r, opacity: [1, 1, 0], scale: 1 }}
                transition={{ duration: q.t, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              />
            ))}
          </div>
        )}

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
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={onDragEnd}
                whileTap={{ scale: 0.95, cursor: 'grabbing' }}
                data-cursor="Arraste"
              >
                {/* sombra que respira com a flutuação */}
                <motion.div
                  aria-hidden
                  className="absolute bottom-[2%] left-[22%] h-[9%] w-[56%] rounded-[50%] bg-black/40 blur-xl"
                  animate={{ scaleX: [1, 0.82, 1], opacity: [0.7, 0.4, 0.7] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div className="h-full w-full" style={{ rotateX: rx, rotateY: ry }}>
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
              <span className="relative h-px w-20 bg-current/25"><motion.span className="absolute inset-0 origin-left bg-current" animate={{ scaleX: bar }} transition={{ duration: 0.6, ease: EASE }} /></span>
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
          Role, arraste ou clique
        </motion.div>
      </motion.div>
    </section>
  )
}
