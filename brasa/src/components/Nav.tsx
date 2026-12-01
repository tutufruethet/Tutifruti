import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { useCart } from '@/cart'
import { EASE } from '@/data'

const LINKS = [
  { id: 'burgers', label: 'Burgers' },
  { id: 'cardapio', label: 'Cardápio' },
  { id: 'chapa', label: 'A chapa' },
  { id: 'horario', label: 'Horário' },
]

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(el, { duration: 1.6 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/** Navbar "tubelight" (padrão do 21st.dev): a lâmpada desliza entre os itens com layoutId. */
export function Nav() {
  const { count, setOpen, bump } = useCart()
  const [active, setActive] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', v => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(v > prev && v > 300)
  })

  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    LINKS.forEach(l => { const el = document.getElementById(l.id); if (el) io.observe(el) })
    const top = document.getElementById('top')
    const io2 = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { rootMargin: '-50% 0px -50% 0px' })
    if (top) io2.observe(top)
    return () => { io.disconnect(); io2.disconnect() }
  }, [])

  useEffect(() => { if (bump) setHidden(false) }, [bump])
  useEffect(() => { const f = () => setHidden(false); addEventListener('brasa:add', f); return () => removeEventListener('brasa:add', f) }, [])

  const lit = hover ?? active

  return (
    <motion.header
      className="px-site fixed inset-x-0 top-0 z-50 flex items-center justify-between py-[clamp(1rem,2.4vw,2rem)]"
      animate={{ y: hidden ? '-120%' : '0%' }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="display flex items-center gap-2 text-[26px] mix-blend-difference" data-hover>
        <motion.i className="block h-2.5 w-2.5 rounded-full bg-ember shadow-[0_0_14px_#ff4d1f]" animate={{ opacity: [1, 0.35, 1], scale: [1, 0.7, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
        Brasa
      </button>

      <nav className="label relative hidden items-center gap-1 rounded-full border border-paper/10 bg-ink/70 p-1.5 backdrop-blur-md md:flex" onMouseLeave={() => setHover(null)}>
        {LINKS.map(l => (
          <button
            key={l.id}
            onClick={() => scrollToId(l.id)}
            onMouseEnter={() => setHover(l.id)}
            className={`relative rounded-full px-5 py-2.5 transition-colors duration-500 ${lit === l.id ? 'text-paper' : 'text-ash'}`}
            data-hover
          >
            {lit === l.id && (
              <motion.span layoutId="lamp" className="absolute inset-0 -z-10 rounded-full bg-paper/[.07]" transition={{ type: 'spring', stiffness: 380, damping: 30 }}>
                <span className="absolute -top-[7px] left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-b bg-ember">
                  <span className="absolute -left-3 -top-2 h-6 w-14 rounded-full bg-ember/40 blur-md" />
                  <span className="absolute -left-1 -top-1 h-5 w-10 rounded-full bg-ember/30 blur-md" />
                </span>
              </motion.span>
            )}
            {l.label}
          </button>
        ))}
      </nav>

      <motion.button
        id="cart-pill"
        onClick={() => setOpen(true)}
        className="label flex items-center gap-3 rounded-full bg-paper py-3 pl-5 pr-3 text-ink"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        data-hover
      >
        Pedido
        <motion.span
          key={bump}
          className="relative grid h-7 min-w-7 place-items-center overflow-hidden rounded-full bg-ember px-1.5 text-[12px]"
          initial={{ scale: bump ? 1.8 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={count} initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={{ duration: 0.4, ease: EASE }}>
              {count}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </motion.button>
    </motion.header>
  )
}
