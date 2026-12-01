import { Label } from './Extras'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import CountUp from './reactbits/CountUp'
import Magnet from './reactbits/Magnet'
import TiltedCard from './reactbits/TiltedCard'
import StarBorder from './reactbits/StarBorder'
import GlareHover from './reactbits/GlareHover'
import RotatingText from './reactbits/RotatingText'
import { ScrollVelocity } from './reactbits/ScrollVelocity'
import { Letters, Line, Rise } from './Reveal'
import { useCart } from '@/cart'
import { EASE, ITEMS, brl } from '@/data'
import { scrollToId } from './Nav'

const pad = (n: number) => String(n).padStart(2, '0')
const spNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }))

function useClock() {
  const [now, setNow] = useState(spNow)
  useEffect(() => { const t = setInterval(() => setNow(spNow()), 1000); return () => clearInterval(t) }, [])
  const h = now.getHours()
  const open = h >= 22 || h < 4
  const target = new Date(now)
  if (open) { if (h >= 22) target.setDate(target.getDate() + 1); target.setHours(4, 0, 0, 0) } else target.setHours(22, 0, 0, 0)
  const s = Math.max(0, ((target.getTime() - now.getTime()) / 1000) | 0)
  return { now, open, hh: pad((s / 3600) | 0), mm: pad(((s % 3600) / 60) | 0), ss: pad(s % 60) }
}

/** Dígito que rola: o antigo sai por baixo, o novo entra por cima. */
function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-block h-[.82em] w-[.52em] overflow-hidden align-top">
      <AnimatePresence initial={false}>
        <motion.span key={d} className="absolute inset-0 text-center" initial={{ y: '-100%', filter: 'blur(4px)' }} animate={{ y: '0%', filter: 'blur(0px)' }} exit={{ y: '100%', filter: 'blur(4px)' }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function Velocity() {
  return (
    <section className="overflow-hidden py-[clamp(3rem,8vw,7rem)]">
      <ScrollVelocity
        texts={[
          <span key="a" className="display">Smash de madrugada <span className="ital text-ember">—</span></span>,
          <span key="b" className="display">Brasa · 22h até acabar <span className="ital text-ember">—</span></span>,
        ]}
        velocity={60}
        fontSize="clamp(4rem, 12vw, 12rem)"
        skewWithVelocity={8}
        outlineAlternate
        fadeEdges
        gap={40}
      />
    </section>
  )
}

export function Hours() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(p, [0, 1], ['-10%', '10%'])
  const { open, hh, mm, ss } = useClock()
  return (
    <section ref={ref} id="horario" className="px-site py-sec relative isolate overflow-hidden">
      <motion.img src="./img/madrugada.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-[120%] w-full object-cover opacity-60" style={{ y }} loading="lazy" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(var(--color-ink),rgba(10,8,7,.3)_35%,rgba(10,8,7,.55)_70%,var(--color-ink))]" />
      <Label n="10">Horário</Label>
      <Rise className="label flex items-center gap-2">
        {open ? <><motion.span className="h-2 w-2 rounded-full bg-ember" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.2, repeat: Infinity }} /><span className="text-ember">Chapa acesa</span> — fecha em</> : 'A chapa acende em'}
      </Rise>
      <div className="display mt-4 whitespace-nowrap text-[clamp(4.5rem,21vw,22rem)] tabular-nums leading-[.82]">
        {[...hh].map((d, n) => <Digit key={'h' + n} d={d} />)}
        <motion.span className="text-ember" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1, repeat: Infinity }}>:</motion.span>
        {[...mm].map((d, n) => <Digit key={'m' + n} d={d} />)}
        <motion.span className="text-ember" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1, repeat: Infinity }}>:</motion.span>
        {[...ss].map((d, n) => <Digit key={'s' + n} d={d} />)}
      </div>
      <div className="mt-16 grid grid-cols-1 border-t border-paper/15 md:grid-cols-3">
        {[
          { l: 'Burgers esta semana', v: 1248, s: '' },
          { l: 'Graus na chapa', v: 180, s: '°' },
          { l: 'Segundos de pressão', v: 3, s: 's' },
        ].map((x, n) => (
          <Rise key={x.l} delay={n * 0.1} className="border-paper/15 py-8 max-md:border-b md:border-r md:px-6 md:first:pl-0 md:last:border-r-0">
            <div className="label text-ash">{x.l}</div>
            <div className="display mt-3 text-[clamp(3.4rem,7vw,7rem)]"><CountUp to={x.v} separator="." duration={2} />{x.s}</div>
          </Rise>
        ))}
      </div>
    </section>
  )
}

export function Cta() {
  const { setOpen, count, add } = useCart()
  const classico = ITEMS.find(i => i.id === 'classico')!
  return (
    <section id="pedir" className="px-site py-sec overflow-hidden">
      <Label n="11">Pedir</Label>
      <div className="grid grid-cols-12 items-center gap-10">
        <div className="col-span-12 min-w-0 lg:col-span-7">
          <h2 className="display text-[clamp(3.2rem,7.4vw,8.4rem)]">
            <Line>Fome não tem</Line>
            <Line delay={0.08}>horário. <span className="ital text-ember">A gente</span></Line>
            <Line delay={0.16}>também não.</Line>
          </h2>
          <p className="mt-10 max-w-[34ch] text-paper/75">
            Entrega até 4h num raio de 6 km, ou passa no balcão. Hoje a fome pede{' '}
            <RotatingText
              texts={['um Duplo.', 'um Inferno.', 'fritas.', 'um shake.', 'tudo.']}
              mainClassName="ital inline-flex overflow-hidden rounded-md bg-ember px-2 text-ink"
              staggerFrom="last"
              staggerDuration={0.025}
              rotationInterval={2200}
              splitLevelClassName="overflow-hidden pb-0.5"
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
            />
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Magnet padding={80} magnetStrength={3}>
              <StarBorder
                as="button"
                onClick={() => (count ? setOpen(true) : scrollToId('cardapio'))}
                color="#ff4d1f"
                trailColor="#ffd2a6"
                backgroundColor="#15110e"
                textColor="#f3ece1"
                radius={999}
                stars={3}
                glow={0.8}
                sparkle
                hover="brighten"
                clickPulse
                className="display !px-10 !py-6 text-[clamp(1.6rem,2.6vw,2.4rem)]"
                data-hover
              >
                {count ? 'Ver meu pedido ↗' : 'Montar pedido ↗'}
              </StarBorder>
            </Magnet>
            <GlareHover width="auto" height="auto" background="transparent" borderRadius="999px" borderColor="rgba(243,236,225,.2)" glareColor="#ff4d1f" glareOpacity={0.5} mode="loop" interval={2600}>
              <a href="#horario" onClick={e => { e.preventDefault(); scrollToId('horario') }} className="label block px-6 py-5" data-hover>Ver horário</a>
            </GlareHover>
          </div>
        </div>
        <div className="col-span-12 flex min-w-0 justify-center lg:col-span-5" data-cursor="Inclina">
          <TiltedCard
            imageSrc="./img/classico-sq.webp"
            altText="Clássico"
            containerHeight="min(460px, 86vw)"
            containerWidth="min(460px, 86vw)"
            imageHeight="min(460px, 86vw)"
            imageWidth="min(460px, 86vw)"
            rotateAmplitude={16}
            scaleOnHover={1.06}
            radius={32}
            glare={0.35}
            glareColor="#ffb27a"
            parallax={1}
            floating
            displayOverlayContent
            overlayDepth={60}
            overlayContent={
              <div className="flex h-full w-full flex-col justify-between p-6">
                <span className="label self-start rounded-full bg-ember px-3 py-1.5 text-ink">O original</span>
                <div className="flex items-end justify-between">
                  <span className="display text-6xl drop-shadow-[0_6px_20px_rgba(0,0,0,.8)]">Clássico</span>
                  <motion.button onClick={e => { e.stopPropagation(); add(classico, e.currentTarget) }} className="label rounded-full bg-paper px-4 py-3 text-ink" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }} data-hover>+ R$ 34</motion.button>
                </div>
              </div>
            }
          />
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const { now } = useClock()
  return (
    <footer className="px-site pb-[clamp(1rem,3vw,2.5rem)]">
      <div className="label grid grid-cols-2 gap-6 border-t border-paper/12 py-8 md:grid-cols-4">
        <div><span className="text-ash">Endereço</span><p className="mt-2">Rua do Carvão, 22<br />São Paulo</p></div>
        <div><span className="text-ash">Horário</span><p className="mt-2">Ter a Dom · 22h → acabar</p></div>
        <div><span className="text-ash">Siga</span><p className="mt-2">Instagram · TikTok</p></div>
        <div className="md:text-right"><span className="text-ash">Agora em SP</span><p className="mt-2 tabular-nums">{pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}</p></div>
      </div>
      <div className="display overflow-hidden text-center text-[34vw] leading-[.78] text-paper">
        <Letters text="BRASA" inView stagger={0.07} />
      </div>
      <p className="label mt-6 max-w-[80ch] text-[11px] text-ash">Feito com Motion, GSAP, Lenis, componentes do 21st.dev (Food Menu Scroll Carousel, Cursor Image Trail), React Bits (RotatingText, ScrollVelocity, CountUp, Magnet, ClickSpark), Aceternity (Expandable Card, Spotlight) e o padrão Tubelight Navbar do 21st.dev. Marca fictícia.</p>
    </footer>
  )
}

/** Gaveta do pedido com itens animados por layout. */
export function CartDrawer() {
  const { open, setOpen, lines, total, change } = useCart()
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[85] bg-ink/70 backdrop-blur-sm" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className="fixed bottom-0 right-0 top-0 z-[86] flex w-full max-w-md flex-col bg-paper text-ink"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            aria-label="Seu pedido"
          >
            <div className="flex items-center justify-between p-6">
              <h3 className="display text-5xl">Seu pedido</h3>
              <motion.button onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-paper" whileHover={{ rotate: 90 }} aria-label="Fechar" data-hover>✕</motion.button>
            </div>
            <motion.ul layout className="flex-1 overflow-auto px-6">
              <AnimatePresence initial={false}>
                {lines.length === 0 && (
                  <motion.li key="empty" className="py-10 text-ink/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Nada na chapa ainda. Escolhe um burger lá em cima.</motion.li>
                )}
                {lines.map(l => {
                  const it = ITEMS.find(i => i.id === l.id)!
                  return (
                    <motion.li key={l.id} layout initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex items-center gap-4 border-b border-ink/10 py-4">
                      <img src={it.img} alt="" className="h-16 w-16 rounded-xl bg-ink object-contain p-1" />
                      <div className="min-w-0 flex-1">
                        <div className="display text-2xl">{it.name}</div>
                        <div className="label text-ink/50">{brl(it.price)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <motion.button whileTap={{ scale: 0.8 }} onClick={() => change(l.id, -1)} className="grid h-8 w-8 place-items-center rounded-full border border-ink/20" aria-label="Menos">−</motion.button>
                        <span className="display w-6 text-center text-xl tabular-nums">{l.qty}</span>
                        <motion.button whileTap={{ scale: 0.8 }} onClick={() => change(l.id, 1)} className="grid h-8 w-8 place-items-center rounded-full border border-ink/20" aria-label="Mais">+</motion.button>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </motion.ul>
            <div className="border-t border-ink/10 p-6">
              <div className="flex items-end justify-between">
                <span className="label text-ink/60">Total</span>
                <motion.span key={total} className="display text-5xl" initial={{ scale: 1.2, color: '#ff4d1f' }} animate={{ scale: 1, color: '#0a0807' }} transition={{ duration: 0.6, ease: EASE }}>{brl(total)}</motion.span>
              </div>
              <motion.button className="label mt-5 w-full rounded-full bg-ember py-5 text-ink disabled:opacity-40" disabled={!lines.length} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} data-hover>
                Finalizar pedido
              </motion.button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
