import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { CursorImageTrail } from './21st/cursor-image-trail'
import { Embers } from './Embers'
import { Letters } from './Reveal'
import RotatingText from './reactbits/RotatingText'
import Magnet from './reactbits/Magnet'
import { EASE } from '@/data'
import { scrollToId } from './Nav'
import { Seal, Sticker } from './Extras'

const TRAIL = ['hero-cut', 'classico-cut', 'fritas-cut', 'bacon-cut', 'shake-cut', 'picante-cut'].map(n => `./img/${n}.webp`)

/** Hero: BRASA gigante, burger flutuando com tilt 3D e rastro de comida seguindo o cursor (21st.dev). */
export function Hero({ started }: { started: boolean }) {
  const sec = useRef<HTMLElement>(null)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 110, damping: 14 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), { stiffness: 110, damping: 14 })
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [-40, 40]), { stiffness: 60, damping: 20 })
  const wordX = useSpring(useTransform(mx, [-0.5, 0.5], [24, -24]), { stiffness: 60, damping: 20 })

  const { scrollYProgress: p } = useScroll({ target: sec, offset: ['start start', 'end start'] })
  const bScale = useTransform(p, [0, 1], [1, 1.35])
  const bY = useTransform(p, [0, 1], ['0%', '30%'])
  const bRot = useTransform(p, [0, 1], [0, -18])
  const wY = useTransform(p, [0, 1], ['0%', '-35%'])
  const fade = useTransform(p, [0, 0.7], [1, 0])

  return (
    <section
      ref={sec}
      id="top"
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink"
      onPointerMove={e => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5) }}
    >
      <CursorImageTrail
        items={TRAIL.map(src => <img key={src} src={src} alt="" className="h-full w-full object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,.6)]" draggable={false} />)}
        itemSize={170}
        trailLength={7}
        spawnDistance={110}
        rotationRange={28}
        className="absolute inset-0"
      >
        {/* brilho que respira */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[62%] h-[56vw] w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(closest-side, rgba(255,77,31,.34), transparent)', filter: 'blur(40px)' }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <Embers />

        {/* wordmark */}
        <motion.h1
          className="display pointer-events-none absolute inset-x-0 top-[13%] select-none text-center text-[37vw] leading-[.78] text-paper max-md:top-[18%] max-md:text-[39vw]"
          style={{ y: wY, x: wordX, opacity: fade }}
        >
          {started && <Letters text="BRASA" stagger={0.07} delay={0.1} />}
        </motion.h1>

        {/* burger */}
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[60%] w-[min(60vw,900px)] max-md:top-[56%] max-md:w-[112vw]"
          style={{ x: '-50%', y: '-50%', scale: bScale, translateY: bY, rotate: bRot }}
        >
          <motion.div
            style={{ perspective: 1200 }}
            initial={{ y: '40%', scale: 0.6, rotate: -20, opacity: 0, filter: 'blur(20px)' }}
            animate={started ? { y: '0%', scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)' } : {}}
            transition={{ type: 'spring', stiffness: 60, damping: 14, delay: 0.35 }}
          >
            <motion.div style={{ rotateX: rx, rotateY: ry, x: px }}>
              <motion.img
                src="./img/hero-cut.webp"
                alt="Smash burger duplo com cheddar escorrendo"
                className="aspect-[3/2] w-full object-contain drop-shadow-[0_50px_70px_rgba(0,0,0,.7)]"
                animate={{ y: [0, -16, 0], rotate: [0, 1.5, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* selo giratório + adesivo */}
        <motion.div
          className="pointer-events-auto absolute bottom-[22%] left-[7vw] z-10 hidden md:block"
          style={{ opacity: fade }}
          initial={{ scale: 0, rotate: -180 }}
          animate={started ? { scale: 1, rotate: 0 } : {}}
          transition={{ type: 'spring', stiffness: 90, damping: 12, delay: 1.1 }}
          data-hover
        >
          <Seal />
        </motion.div>
        {started && <Sticker />}

        {/* metadados */}
        <motion.div
          className="px-site pointer-events-auto absolute inset-x-0 bottom-0 grid grid-cols-12 items-end gap-5 pb-[clamp(1rem,3vw,2.5rem)]"
          style={{ opacity: fade }}
          initial="h"
          animate={started ? 's' : 'h'}
          variants={{ s: { transition: { staggerChildren: 0.1, delayChildren: 0.9 } } }}
        >
          <motion.div className="label col-span-12 text-ash md:col-span-4" variants={{ h: { opacity: 0, y: 20 }, s: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } } }}>
            (00) — Smash burger de madrugada
            <div className="mt-1 text-paper">Rua do Carvão, 22 · São Paulo</div>
          </motion.div>
          <motion.div className="col-span-12 flex justify-center md:col-span-4" variants={{ h: { opacity: 0, y: 20 }, s: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } } }}>
            <div className="display flex items-center gap-2 text-[clamp(1.6rem,2.4vw,2.4rem)]">
              <span className="text-ash">Borda de</span>
              <RotatingText
                texts={['renda', 'fogo', 'cheddar', 'madrugada']}
                mainClassName="overflow-hidden rounded-lg bg-ember px-2.5 pt-1 text-ink"
                splitLevelClassName="overflow-hidden"
                staggerFrom="last"
                staggerDuration={0.03}
                rotationInterval={2000}
                transition={{ type: 'spring', damping: 26, stiffness: 380 }}
              />
            </div>
          </motion.div>
          <motion.div className="col-span-12 flex items-center justify-between gap-4 md:col-span-4 md:justify-end" variants={{ h: { opacity: 0, y: 20 }, s: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } } }}>
            <span className="label flex items-center gap-2 text-ash">
              Role <motion.i className="not-italic" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>↓</motion.i>
            </span>
            <Magnet padding={50} magnetStrength={3}>
              <motion.button
                onClick={() => scrollToId('burgers')}
                className="fire-border label relative rounded-full bg-coal px-6 py-4 text-paper"
                whileHover={{ scale: 1.06, backgroundColor: '#ff4d1f', color: '#0a0807' }}
                whileTap={{ scale: 0.92 }}
                data-hover
              >
                Ver os burgers ↘
              </motion.button>
            </Magnet>
          </motion.div>
        </motion.div>
      </CursorImageTrail>
    </section>
  )
}
