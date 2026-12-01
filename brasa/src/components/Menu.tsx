import { Label } from './Extras'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { useOutsideClick } from '@/hooks/use-outside-click'
import { ITEMS, brl, type Item } from '@/data'
import { useCart } from '@/cart'
import { Line } from './Reveal'
import TextType from './reactbits/TextType'

/**
 * Cardápio em cards que expandem em tela cheia (Aceternity "Expandable Card"),
 * com transição de elemento compartilhado via layoutId do Motion.
 */
export function Menu() {
  const [active, setActive] = useState<Item | null>(null)
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLDivElement>(null)
  const { add } = useCart()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    if (active) { document.body.style.overflow = 'hidden'; lenis?.stop() } else { document.body.style.overflow = ''; lenis?.start() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [active])
  useOutsideClick(ref, () => setActive(null))

  return (
    <section id="cardapio" className="px-site py-sec relative">
      <Label n="03">Cardápio</Label>
      <div className="grid grid-cols-12 items-end gap-5">
        <h2 className="display col-span-12 text-[clamp(3.6rem,12vw,13rem)] md:col-span-8">
          <Line>O que sai</Line>
          <Line delay={0.08}>da <span className="ital text-ember">chapa</span></Line>
        </h2>
        <p className="col-span-12 min-h-[3em] min-w-0 max-w-[30ch] text-paper/70 md:col-span-4">
          <TextType
            text={['Toque num item pra abrir.', 'Tudo sai na hora.', 'Nada fica esperando no balcão.']}
            typingSpeed={45}
            deletingSpeed={25}
            pauseDuration={1800}
            cursorCharacter="▍"
            cursorColor="#ff4d1f"
            typeEffect="rise"
            startOnVisible
            loop
          />
        </p>
      </div>

      {/* modal expandido */}
      <AnimatePresence>
        {active && (
          <motion.div className="fixed inset-0 z-[60] bg-ink/80 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-[70] grid place-items-center p-3 md:p-8">
            <motion.div
              layoutId={`card-${active.id}-${id}`}
              ref={ref}
              className="relative grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-paper/10 bg-coal md:grid-cols-2"
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            >
              <motion.div layoutId={`image-${active.id}-${id}`} ref={imgRef} className="relative aspect-square bg-ink md:aspect-auto md:h-[min(78vh,640px)]">
                <img src={active.img} alt={active.name} className="h-full w-full object-contain p-6" />
              </motion.div>
              <div className="flex flex-col justify-between gap-8 p-6 md:p-10">
                <div>
                  <motion.div layoutId={`tag-${active.id}-${id}`} className="label text-ember">{active.tag}</motion.div>
                  <motion.h3 layoutId={`title-${active.id}-${id}`} className="display mt-3 text-[clamp(3rem,6vw,5.5rem)]">{active.name}</motion.h3>
                  <motion.p className="mt-5 max-w-[34ch] text-paper/80" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>{active.desc}</motion.p>
                  <motion.ul className="mt-6 border-t border-paper/10" initial="h" animate="s" exit="h" variants={{ s: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } } }}>
                    {active.ings.map(g => (
                      <motion.li key={g} className="label flex justify-between border-b border-paper/10 py-3 text-paper/80" variants={{ h: { opacity: 0, x: -20 }, s: { opacity: 1, x: 0 } }}>
                        {g}<span className="text-ember">●</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <motion.span layoutId={`price-${active.id}-${id}`} className="display text-5xl">{brl(active.price)}</motion.span>
                  <motion.button
                    onClick={() => { add(active, imgRef.current); setTimeout(() => setActive(null), 250) }}
                    className="label rounded-full bg-ember px-6 py-4 text-ink"
                    whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} data-hover
                  >
                    Adicionar ao pedido
                  </motion.button>
                </div>
              </div>
              <motion.button
                onClick={() => setActive(null)}
                className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-paper text-ink"
                initial={{ opacity: 0, scale: 0.5, rotate: -90 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.5 }}
                aria-label="Fechar" data-hover
              >
                ✕
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* grade */}
      <ul className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map((item, n) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 80, rotate: n % 2 ? 2 : -2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: (n % 3) * 0.08 }}
          >
            <motion.div
              layoutId={`card-${item.id}-${id}`}
              onClick={() => setActive(item)}
              className="group relative cursor-pointer overflow-hidden rounded-[24px] border border-paper/10 bg-coal"
              whileHover="hover"
              data-cursor="Abrir"
            >
              <motion.div layoutId={`image-${item.id}-${id}`} className="relative aspect-[4/3] overflow-hidden bg-ink">
                <motion.div aria-hidden className="absolute inset-x-10 bottom-0 h-1/2 rounded-full bg-ember/25 blur-3xl" variants={{ hover: { opacity: 1, scale: 1.2 } }} initial={{ opacity: 0.4 }} />
                <motion.img
                  src={item.img}
                  alt={item.name}
                  className="relative h-full w-full object-contain p-4"
                  variants={{ hover: { scale: 1.1, rotate: -4, y: -8 } }}
                  transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                  loading="lazy"
                />
              </motion.div>
              <div className="flex items-end justify-between gap-4 p-5">
                <div className="min-w-0">
                  <motion.div layoutId={`tag-${item.id}-${id}`} className="label text-ash">{item.tag}</motion.div>
                  <motion.h3 layoutId={`title-${item.id}-${id}`} className="display mt-2 text-[clamp(2.2rem,3.4vw,3.4rem)]">{item.name}</motion.h3>
                </div>
                <motion.span layoutId={`price-${item.id}-${id}`} className="display shrink-0 text-2xl text-paper/80">{brl(item.price)}</motion.span>
              </div>
              <motion.span
                className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-paper text-xl text-ink"
                initial={{ scale: 0, rotate: -90 }}
                variants={{ hover: { scale: 1, rotate: 0 } }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                ↗
              </motion.span>
            </motion.div>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
