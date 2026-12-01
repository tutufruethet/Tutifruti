import { Label } from './Extras'
import { AnimatePresence, motion } from 'motion/react'
import AnimatedList from './reactbits/AnimatedList'
import DishOrbitCarousel, { type Dish } from './21st/dish-orbit-carousel'
import { BURGERS, brl } from '@/data'
import { useCart } from '@/cart'
import { scrollToId } from './Nav'
import { Line } from './Reveal'

const EXTRA: Record<string, { sub: string; rating: number; chef: string; likes: number; accent: string }> = {
  duplo: { sub: 'Smash', rating: 4.9, chef: 'Chapeiro Dudu', likes: 812, accent: '#ff4d1f' },
  classico: { sub: 'Raiz', rating: 4.8, chef: 'Chapeira Lia', likes: 604, accent: '#ff8a3d' },
  bacon: { sub: 'Bacon', rating: 4.9, chef: 'Chapeiro Dudu', likes: 731, accent: '#d9381e' },
  inferno: { sub: 'Picante', rating: 4.7, chef: 'Chapeira Lia', likes: 455, accent: '#ffb27a' },
}

/** Os burgers em órbita: o scroll fixa a seção e cada trecho troca o burger (Food Menu Scroll Carousel, 21st.dev). */
export function Orbit() {
  const { add } = useCart()
  const dishes: Dish[] = BURGERS.map(b => {
    const e = EXTRA[b.id]
    return {
      title: b.id === 'bacon' ? 'Triplo' : b.name,
      subtitle: e.sub,
      label: b.name,
      image: b.img.replace('-cut', '-sq'),
      alt: b.desc,
      eyebrow: b.tag,
      rating: e.rating,
      chef: e.chef,
      kitchen: 'Brasa · Rua do Carvão',
      description: b.desc,
      likes: e.likes,
      ingredients: b.ings,
      accent: e.accent,
    }
  })
  return (
    <section id="burgers" className="relative">
      <div className="px-site pt-[clamp(6rem,12vw,10rem)] pb-10">
        <Label n="01">Os burgers</Label>
        <h2 className="display text-[clamp(3.6rem,12vw,13rem)]">
          <Line>Quatro jeitos</Line>
          <Line delay={0.08}>de <span className="ital text-ember">perder</span> o sono</Line>
        </h2>
        <motion.p className="label mt-8 text-ash" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>Role pra girar a chapa ↓</motion.p>
      </div>
      <div
        className="[--color-background:#0a0807] [--color-foreground:#f3ece1] [--color-muted-foreground:#8c857c] [--color-primary:#ff4d1f]"
      >
        <DishOrbitCarousel
          dishes={dishes}
          height="100svh"
          backdrop="./img/madrugada.webp"
          loop={false}
          onOrder={(d, i) => add(BURGERS[i], document.querySelectorAll<HTMLElement>('.dsh-orbit img')[i] ?? null) ?? void d}
          onPlay={() => scrollToId('chapa')}
          renderPanel={(_, i) => {
            const b = BURGERS[i]
            return (
              <div className="flex flex-col gap-3 font-display">
                <div className="flex items-end justify-between">
                  <span className="label text-[10px] text-ash">Preço</span>
                  <span className="relative block h-[1em] overflow-hidden text-[44px] font-black leading-none">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span key={b.id} className="block" initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '-100%' }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
                        {brl(b.price)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>
                <span className="label text-[10px] text-ash">Vai dentro</span>
                <AnimatedList
                  key={b.id}
                  items={b.ings}
                  theme="dark"
                  accentColor="#ff4d1f"
                  animation="pop"
                  stagger={0.09}
                  showGradients={false}
                  displayScrollbar={false}
                  gap={6}
                  radius={12}
                  width="100%"
                  maxHeight="none"
                  className="!text-[15px]"
                />
                <motion.button
                  onClick={e => add(b, e.currentTarget)}
                  className="label mt-1 rounded-full bg-ember py-3 text-[11px] text-ink"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.92 }}
                  data-hover
                >
                  + Adicionar ao pedido
                </motion.button>
              </div>
            )
          }}
        />
      </div>
    </section>
  )
}
