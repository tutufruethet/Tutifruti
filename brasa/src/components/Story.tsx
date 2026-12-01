import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import CountUp from './reactbits/CountUp'
import { Line, Rise } from './Reveal'
import { Spotlight } from './aceternity/spotlight-new'

/** Palavra que acende conforme o scroll avança. */
function Word({ children, range, progress, accent }: { children: string; range: [number, number]; progress: MotionValue<number>; accent?: boolean }) {
  const o = useTransform(progress, range, [0.12, 1])
  const y = useTransform(progress, range, [12, 0])
  const blur = useTransform(progress, range, ['blur(6px)', 'blur(0px)'])
  return (
    <motion.span style={{ opacity: o, y, filter: blur }} className={`mr-[0.25em] inline-block ${accent ? 'ital text-ember' : ''}`}>
      {children}
    </motion.span>
  )
}

const TEXT = 'A gente não grelha. A gente *esmaga.* Bola de carne na chapa a 180 graus, três segundos de pressão e a borda vira renda. Sem pressa no preparo, sem pressa pra fechar. A chapa só apaga quando acaba a carne.'

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = TEXT.split(' ')
  return (
    <section className="px-site py-sec">
      <div className="label mb-12 flex items-center gap-4 text-ash">(02) — Manifesto<span className="hair h-px flex-1 border-t" /></div>
      <div ref={ref} className="display max-w-[18ch] text-[clamp(2.6rem,7.4vw,8.4rem)] leading-[.92] md:ml-[8.33%]">
        {words.map((w, n) => {
          const accent = w.startsWith('*')
          const start = n / words.length
          return <Word key={n} progress={scrollYProgress} range={[start, start + 1 / words.length]} accent={accent}>{w.replaceAll('*', '')}</Word>
        })}
      </div>
    </section>
  )
}

/** A chapa: máscara circular que abre com o scroll (seção fixa), 180 °C contando. */
export function Chapa() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const clip = useTransform(p, [0, 0.55], ['circle(7% at 50% 50%)', 'circle(80% at 50% 50%)'])
  const scale = useTransform(p, [0, 1], [1.35, 1])
  const rot = useTransform(p, [0, 0.55], [-8, 0])
  const txtO = useTransform(p, [0.45, 0.6], [0, 1])
  const txtY = useTransform(p, [0.45, 0.6], [60, 0])
  const ringScale = useTransform(p, [0, 0.55], [1, 9])
  const ringO = useTransform(p, [0, 0.3, 0.55], [1, 0.6, 0])
  return (
    <section ref={ref} id="chapa" className="relative h-[260vh] bg-ink">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute left-1/2 top-1/2 h-[14vmin] w-[14vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ember" style={{ scale: ringScale, opacity: ringO }} />
        <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
          <motion.img src="./img/chapa.webp" alt="Espátula esmagando a carne na chapa quente" className="h-full w-full object-cover" style={{ scale, rotate: rot }} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,8,7,.8)_100%),linear-gradient(transparent_45%,rgba(10,8,7,.85))]" />
        </motion.div>
        <div className="label absolute left-1/2 top-[calc(50%+11vmin)] -translate-x-1/2 text-ash">(04) — A chapa</div>
        <motion.div className="px-site absolute inset-x-0 bottom-0 grid grid-cols-12 items-end gap-5 pb-[clamp(1.5rem,4vw,3rem)]" style={{ opacity: txtO, y: txtY }}>
          <div className="display col-span-12 text-[clamp(6rem,24vw,24rem)] leading-[.78] md:col-span-8">
            <CountUp to={180} from={0} duration={1.6} />
            <span className="ital align-top text-[.3em] text-ember">°C</span>
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="label text-ember">Reação de Maillard</div>
            <p className="mt-3 max-w-[30ch] text-paper/85">Três segundos de pressão, contato total com o ferro. É isso que deixa a casca crocante e o meio suculento.</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/** Close do queijo com spotlight de cursor e parallax. */
export function Cheese() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(p, [0, 1], ['-12%', '12%'])
  const sc = useTransform(p, [0, 0.5, 1], [1.25, 1.05, 1.15])
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <section ref={ref} onPointerMove={onMove} className="relative h-[120svh] min-h-[700px] overflow-hidden bg-ink [--mx:65%] [--my:45%]">
      <motion.img src="./img/queijo.webp" alt="Cheddar derretido escorrendo pela borda crocante da carne" className="absolute inset-0 h-full w-full object-cover" style={{ y, scale: sc }} loading="lazy" />
      <div className="pointer-events-none absolute inset-0 transition-[background] duration-300 [background:radial-gradient(circle_34vw_at_var(--mx)_var(--my),transparent_0%,rgba(10,8,7,.55)_55%,rgba(10,8,7,.92)_100%)]" />
      <Spotlight
        gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(14, 100%, 70%, .16) 0, hsla(14, 100%, 55%, .05) 50%, hsla(14, 100%, 45%, 0) 80%)"
        gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(20, 100%, 75%, .1) 0, hsla(20, 100%, 55%, .03) 80%, transparent 100%)"
        gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(20, 100%, 75%, .07) 0, hsla(20, 100%, 45%, .02) 80%, transparent 100%)"
      />
      <div className="label px-site absolute inset-x-0 top-[clamp(6rem,14vw,12rem)] flex items-center gap-4 text-ash">(05) — Detalhe<span className="hair h-px flex-1 border-t" /></div>
      <div className="px-site absolute inset-x-0 bottom-[clamp(6rem,14vw,12rem)]">
        <h2 className="display text-[clamp(3.6rem,13vw,14rem)]">
          <Line>O queijo não</Line>
          <Line delay={0.08}>cobre. Ele <span className="ital text-[1.1em] text-ember">escorre.</span></Line>
        </h2>
        <Rise delay={0.3} className="mt-8 max-w-[34ch] text-paper/80 md:ml-[58.33%]">Cheddar inglês curado, derretido em cima da carne ainda na chapa. Sem tampa, sem vapor. Só calor.</Rise>
      </div>
    </section>
  )
}
