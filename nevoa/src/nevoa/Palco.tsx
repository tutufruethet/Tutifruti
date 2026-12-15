import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import LiquidEther from '@/components/reactbits/LiquidEther/LiquidEther'
import TextPressure from '@/components/reactbits/TextPressure/TextPressure'
import CircularText from '@/components/reactbits/CircularText/CircularText'
import Magnet from '@/components/reactbits/Magnet/Magnet'
import { LightRays } from '@/components/magicui/light-rays'
import { InteractiveHoverButton } from '@/components/magicui/interactive-hover-button'
import { TextMorph } from '@/components/motion-primitives/text-morph'
import { SlidingNumber } from '@/components/motion-primitives/sliding-number'
import { TextEffect } from '@/components/motion-primitives/text-effect'
import { Announcement, AnnouncementTag, AnnouncementTitle } from '@/components/kibo-ui/announcement'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { FRAGRANCIAS } from './dados'
import type { Origem } from './Frasco3D'

// three.js só carrega depois do HTML: o palco funciona sem ele
const Frasco3D = lazy(() => import('./Frasco3D').then(m => ({ default: m.Frasco3D })))
import { Borrifo } from './Borrifo'
import { irPara, useEstado, useHover, useReducedMotion } from './estado'

const EXPO = [0.16, 1, 0.3, 1] as const

/** Sem WebGL o canvas falha: o palco continua de pé, só sem o frasco 3D. */
class SemWebGL extends Component<{ children: ReactNode }, { erro: boolean }> {
  state = { erro: false }
  static getDerivedStateFromError() { return { erro: true } }
  render() { return this.state.erro ? null : this.props.children }
}
const PASSOS = 4

export function Palco() {
  const sec = useRef<HTMLElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const { idx, setIdx } = useEstado()
  const f = FRAGRANCIAS[idx]
  const reduzido = useReducedMotion()
  const hover = useHover()
  // no celular a palavra não estica na vertical (o acento do Â se descolava)
  const [largo, setLargo] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768)
  useEffect(() => { const f = () => setLargo(window.innerWidth >= 768); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const [ativo, setAtivo] = useState(true)
  const borrifando = useRef(false)
  const origem = useRef<Origem>({ x: 0, y: 0, ok: false })
  const mira = useRef({ x: 0, y: 0 })

  // rolar dentro do palco troca o lugar (um passo por tela)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', p => {
    if (p <= 0 || p >= 1) return
    const passo = Math.min(PASSOS - 1, Math.floor(p * PASSOS))
    if (passo !== idx) setIdx(passo)
  })

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setAtivo(e.isIntersecting), { rootMargin: '100px' })
    if (sec.current) io.observe(sec.current)
    return () => io.disconnect()
  }, [])

  // só o vídeo do lugar ativo toca
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return
      if (i === idx && ativo && !reduzido) v.play().catch(() => {})
      else v.pause()
    })
  }, [idx, ativo, reduzido])

  const irPasso = (i: number) => {
    const s = sec.current
    if (!s) return
    const top = s.offsetTop + (s.offsetHeight - window.innerHeight) * ((i + 0.5) / PASSOS)
    irPara(top)
    setIdx(i)
  }

  const pos = (e: React.PointerEvent) => {
    const r = palco.current!.getBoundingClientRect()
    mira.current = { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const comecar = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('a,button,[data-sem-borrifo]')) return
    pos(e)
    borrifando.current = true
    window.dispatchEvent(new Event('nevoa:borrifo'))
  }
  const parar = () => { borrifando.current = false }

  return (
    <section ref={sec} id="palco" aria-label="Os quatro lugares" style={{ height: `${PASSOS * 100}svh` }} className="relative">
      <div
        ref={palco}
        className="sticky top-0 h-svh w-full overflow-hidden bg-ink select-none"
        onPointerDown={comecar}
        onPointerMove={pos}
        onPointerUp={parar}
        onPointerLeave={parar}
        onPointerCancel={parar}
      >
        {/* vídeo do lugar, bem baixo, como no Nemus */}
        {FRAGRANCIAS.map((x, i) => (
          <video
            key={x.id}
            ref={el => { videos.current[i] = el }}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)]"
            style={{ opacity: i === idx ? 0.42 : 0, filter: 'saturate(.75) contrast(1.05)' }}
            src={`${x.video}.mp4`}
            poster={`${x.video}.webp`}
            muted loop playsInline preload={i === 0 ? 'auto' : 'metadata'}
            aria-hidden
          />
        ))}
        <div className="absolute inset-0" style={{ background: 'radial-gradient(70% 60% at 50% 45%, transparent 0%, color-mix(in srgb, var(--n-ink) 70%, transparent) 70%, var(--n-ink) 100%)' }} />

        {/* névoa fluida que segue o cursor */}
        {!reduzido && ativo && hover && (
          <div className="absolute inset-0 opacity-70 mix-blend-screen" aria-hidden>
            <LiquidEther colors={[f.cores.acc, f.cores.mist, f.cores.grey]} backgroundColor="transparent" mouseForce={18} cursorSize={110}
              resolution={0.42} autoDemo autoSpeed={0.35} autoIntensity={1.6} intensity={1.1} clickBurst maxDevicePixelRatio={1.25} />
          </div>
        )}
        <LightRays color={`color-mix(in srgb, ${f.cores.acc} 55%, transparent)`} count={5} blur={40} speed={16} length="80vh" className="z-[5] opacity-60" />

        {/* palavra gigante atrás do frasco (Aurélie + Kicklab) */}
        <div className="absolute inset-x-[4vw] top-[21svh] z-[15] h-[30svh] text-mist md:inset-x-[10vw] md:top-[25svh] md:h-[46svh]" style={{ opacity: 0.92 }}>
          <TextPressure key={f.id} text={f.nome.toUpperCase()} fontFamily="'Instrument Sans Variable'" fontUrl="" width weight italic={false} alpha={false}
            flex scale={largo} textColor="var(--n-mist)" minFontSize={64} radius={0.55} idle={reduzido ? 'none' : 'wave'} idleSpeed={0.5} />
        </div>

        <SemWebGL><Suspense fallback={null}>
          <Frasco3D frag={f} progresso={scrollYProgress} borrifando={borrifando} origem={origem} ativo={ativo} reduzido={reduzido} />
        </Suspense></SemWebGL>
        <Borrifo origem={origem} borrifando={borrifando} mira={mira} cor={f.cores.acc} reduzido={reduzido} />

        {/* ── interface ── */}
        <div className="wrap pointer-events-none absolute inset-0 z-40 flex flex-col pt-[5.5rem] pb-7 md:pb-10">
          <div className="flex items-start justify-between gap-6">
            <div className="pointer-events-auto max-w-[22rem]">
              <Announcement themed className="mb-4 border-[color-mix(in_srgb,var(--n-mist)_22%,transparent)] bg-[color-mix(in_srgb,var(--n-ink)_40%,transparent)] text-mist backdrop-blur-sm">
                <AnnouncementTag className="!bg-acc !text-ink">Coleção 01</AnnouncementTag>
                <AnnouncementTitle className="text-mist">quatro lugares</AnnouncementTitle>
              </Announcement>
              <TextEffect as="h1" per="word" preset="fade-in-blur" delay={0.4} className="voz text-[clamp(1.7rem,3.2vw,2.9rem)] leading-[1.02] text-mist">
                Perfumes que guardam lugares.
              </TextEffect>
            </div>
            <div className="hidden md:block" data-sem-borrifo>
              <CircularText text="segure para borrifar · névoa · " size={128} fontSize={12} letterSpacing={2} fontWeight={500} spinDuration={22} onHover="speedUp" color="var(--n-mist)" />
            </div>
          </div>

          <div className="mt-auto grid grid-cols-12 items-end gap-x-5 gap-y-6">
            {/* lugar atual */}
            <div className="col-span-12 md:col-span-4">
              <div className="rotulo mb-3 flex items-center gap-1 tabular-nums text-grey" aria-live="polite">
                (<SlidingNumber value={idx + 1} padStart />) — 04 · {f.hora}
              </div>
              <TextMorph as="p" className="voz text-[clamp(2rem,4.4vw,3.6rem)] leading-none text-mist">{f.lugar}</TextMorph>
              <AnimatePresence mode="wait">
                <motion.p key={f.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.9, ease: EXPO }}
                  className="mt-3 max-w-[26ch] text-sm leading-relaxed text-mist/75">{f.frase}</motion.p>
              </AnimatePresence>
            </div>

            {/* seletor de lugares (Evora + Kicklab) */}
            <div className="pointer-events-auto col-span-12 flex flex-col items-start gap-3 md:col-span-4 md:items-center">
              <div className="flex items-center gap-3" role="tablist" aria-label="Escolha a fragrância">
                {FRAGRANCIAS.map((x, i) => (
                  <Tooltip key={x.id}>
                    <TooltipTrigger asChild>
                      <button
                        role="tab" aria-selected={i === idx} aria-label={`${x.nome}: ${x.lugar}`}
                        onClick={() => irPasso(i)}
                        className="grid size-11 place-items-center rounded-full border transition-[border-color,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)] hover:scale-110"
                        style={{ borderColor: i === idx ? 'var(--n-mist)' : 'color-mix(in srgb, var(--n-mist) 20%, transparent)' }}
                      >
                        <span className="size-5 rounded-full" style={{ background: x.cores.acc, boxShadow: i === idx ? `0 0 18px ${x.cores.acc}` : 'none' }} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top">{x.nome} · {x.lugar}</TooltipContent>
                  </Tooltip>
                ))}
              </div>
              <p className="rotulo text-grey">role para trocar · {hover ? 'segure' : 'toque e segure'} para borrifar</p>
            </div>

            {/* notas (Aurélie) e CTA */}
            <div className="pointer-events-auto col-span-12 flex flex-col gap-5 md:col-span-4 md:items-end">
              <AnimatePresence mode="wait">
                <motion.dl key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
                  className="hidden w-full max-w-[22rem] text-sm md:block">
                  {([['Chegada', f.notas.chegada], ['Permanência', f.notas.permanencia], ['Memória', f.notas.memoria]] as const).map(([k, v]) => (
                    <div key={k} className="linha-fina flex justify-between gap-4 py-2">
                      <dt className="text-grey">{k}</dt><dd className="text-right text-mist">{v.slice(0, 2).join(', ')}</dd>
                    </div>
                  ))}
                </motion.dl>
              </AnimatePresence>
              <Magnet padding={60} magnetStrength={4} disabled={!hover}>
                <InteractiveHoverButton onClick={() => irPara('#comprar')} className="border-mist/30 bg-mist px-7 py-3 text-ink">
                  Escolher meu lugar
                </InteractiveHoverButton>
              </Magnet>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
