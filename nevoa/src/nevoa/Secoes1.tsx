import { useEffect, useRef, useState } from 'react'
import ScrollVelocity from '@/components/reactbits/ScrollVelocity/ScrollVelocity'
import ScrollReveal from '@/components/reactbits/ScrollReveal/ScrollReveal'
import SplitText from '@/components/reactbits/SplitText/SplitText'
import ShinyText from '@/components/reactbits/ShinyText/ShinyText'
import { Highlighter } from '@/components/magicui/highlighter'
import { BlurFade } from '@/components/magicui/blur-fade'
import { LayoutTextFlip } from '@/components/aceternity/layout-text-flip'
import { StickyScroll } from '@/components/aceternity/sticky-scroll-reveal'
import { Pill } from '@/components/kibo-ui/pill'
import { Meter, MeterIndicator, MeterLabel, MeterTrack } from '@/components/origin/meter'
import { FRAGRANCIAS, type Fragrancia } from './dados'
import { irPara, useEstado, useFrag, useReducedMotion } from './estado'

function Rotulo({ n, children }: { n: string; children: string }) {
  return <p className="rotulo">({n}) — {children}</p>
}

/* ───────── Faixa que acelera com a rolagem ───────── */
export function Faixa() {
  return (
    <section aria-hidden className="overflow-hidden border-y border-[color:var(--border)] py-6">
      <ScrollVelocity
        texts={[
          <span key="a" className="voz">mar de inverno · figueira ao meio-dia · </span>,
          <span key="b">capela fechada · pele às seis da tarde · </span>,
        ]}
        velocity={42} numCopies={4} fontSize="clamp(2.4rem, 7vw, 6.5rem)" fontWeight={400} gap={0}
        className="tracking-[-.03em] text-mist" fadeEdges skewWithVelocity={4}
      />
    </section>
  )
}

/* ───────── Manifesto: texto que acende com a rolagem ───────── */
export function Manifesto() {
  const f = useFrag()
  const dores = [
    'Pagou caro num importado e ouviu "nossa, eu uso o mesmo".',
    'Ama um cheiro na loja e não sabe dizer por quê.',
    'Não sabe descrever o que gosta, só o que não gosta.',
    'Já comprou às cegas pela internet e errou.',
    'Sente que o seu perfume não diz nada sobre você.',
  ]
  return (
    <section id="manifesto" className="secao wrap">
      <div className="grid12 gap-y-10">
        <div className="col-span-12 md:col-span-3"><Rotulo n="02">Manifesto</Rotulo></div>
        <div className="col-span-12 md:col-span-9">
          <ScrollReveal baseOpacity={0.2} enableBlur blurStrength={6} baseRotation={1.5} splitBy="words" effect="rise" mode="scrub"
            textClassName="titulo text-mist" containerClassName="m-0">
            Perfume de vitrine é feito pra agradar todo mundo. Por isso cheira igual em todo mundo.
          </ScrollReveal>
          <p className="titulo voz mt-6 text-mist">
            A NÉVOA começa do outro lado:{' '}
            <Highlighter key={f.id} action="underline" color={f.cores.acc} strokeWidth={3} animationDuration={1200} isView>por um lugar.</Highlighter>
          </p>
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-6 md:mt-16">
          <p className="mb-4 text-grey">Você conhece a cena:</p>
          <ul>
            {dores.map((d, i) => (
              <li key={d} className="linha-fina">
                <BlurFade delay={0.08 * i} inView className="flex gap-6 py-4 text-lg text-mist">
                  <span className="rotulo pt-1.5 tabular-nums">0{i + 1}</span>{d}
                </BlurFade>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ───────── Lugares: painéis que expandem (NãoCodei 23) ───────── */
export function Lugares() {
  const { idx, setIdx } = useEstado()
  const [aberto, setAberto] = useState(idx)
  const sec = useRef<HTMLElement>(null)
  const vids = useRef<(HTMLVideoElement | null)[]>([])
  const reduzido = useReducedMotion()

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      vids.current.forEach(v => { if (!v) return; if (e.isIntersecting && !reduzido) v.play().catch(() => {}); else v.pause() })
    }, { rootMargin: '80px' })
    if (sec.current) io.observe(sec.current)
    return () => io.disconnect()
  }, [reduzido])

  return (
    <section id="lugares" ref={sec} className="secao">
      <div className="wrap grid12 mb-12 gap-y-6">
        <div className="col-span-12 md:col-span-3"><Rotulo n="03">Os lugares</Rotulo></div>
        <div className="col-span-12 md:col-span-9">
          <LayoutTextFlip text="Hoje eu quero estar" words={FRAGRANCIAS.map(f => f.lugar)} duration={2600} />
        </div>
      </div>
      <div className="wrap flex h-auto flex-col gap-2 md:h-[78svh] md:flex-row" role="list">
        {FRAGRANCIAS.map((f, i) => {
          const on = aberto === i
          return (
            <div
              key={f.id} role="listitem" tabIndex={0}
              onMouseEnter={() => setAberto(i)} onFocus={() => setAberto(i)} onClick={() => setAberto(i)}
              className="group relative overflow-hidden rounded-sm outline-none md:min-h-0 md:basis-0 transition-[flex-grow,height] duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] focus-visible:ring-2 focus-visible:ring-acc"
              style={{ flexGrow: on ? 4.2 : 1 }}
              data-aberto={on}
            >
              <div className={`relative h-[18svh] md:h-full ${on ? 'max-md:h-[58svh]' : ''} transition-[height] duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)]`}>
                <video ref={el => { vids.current[i] = el }} src={`${f.close}.mp4`} poster={`${f.close}.webp`} muted loop playsInline preload="metadata"
                  className="absolute inset-0 h-full w-full object-cover transition-[filter,transform] duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)]"
                  style={{ filter: on ? 'saturate(1) brightness(.8)' : 'saturate(.3) brightness(.45)', transform: on ? 'scale(1)' : 'scale(1.15)' }} aria-hidden />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${f.cores.ink} 0%, transparent 60%)` }} />
                {/* fechado: nome na vertical (Ikira) */}
                <p className={`absolute bottom-5 left-5 text-xl font-medium tracking-[-.02em] text-white transition-opacity duration-500 md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:[writing-mode:vertical-rl] md:rotate-180 ${on ? 'opacity-0' : 'opacity-100'}`}>
                  {f.nome} <span className="voz text-white/70">Nº {f.n}</span>
                </p>
                {/* aberto */}
                <div className={`absolute inset-x-0 bottom-0 p-6 text-white transition-all duration-700 md:p-8 ${on ? 'translate-y-0 opacity-100 delay-200' : 'pointer-events-none translate-y-6 opacity-0'}`}>
                  <p className="rotulo !text-white/70">Nº {f.n} · {f.hora}</p>
                  <h3 className="mt-2 text-[clamp(3rem,7vw,6.5rem)] leading-[.9] font-medium tracking-[-.04em]">{f.nome}</h3>
                  <p className="voz mt-2 text-2xl text-white/90">{f.lugar}</p>
                  <p className="mt-3 max-w-[34ch] text-sm text-white/75">{f.frase}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {f.notas.memoria.map(n => <Pill key={n} variant="outline" className="border-white/30 bg-black/20 text-white backdrop-blur">{n}</Pill>)}
                  </div>
                  <button onClick={e => { e.stopPropagation(); setIdx(i); irPara('#comprar') }}
                    className="mt-6 rounded-full px-5 py-2.5 text-sm font-medium text-black transition-transform duration-500 hover:scale-105" style={{ background: f.cores.acc }}>
                    Levar {f.nome.toLowerCase()} ↗
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ───────── As três horas de um lugar (sticky) ───────── */
function PainelHora({ f, tipo, perfil }: { f: Fragrancia; tipo: 'chegada' | 'permanencia' | 'memoria'; perfil: number }) {
  const p = f.perfil[perfil]
  const video = tipo === 'chegada' ? f.video : f.close
  return (
    <div className="relative flex h-[60svh] flex-col justify-between overflow-hidden rounded-sm p-6 lg:h-full lg:p-8">
      <video src={`${video}.mp4`} poster={`${video}.webp`} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" style={{ filter: 'brightness(.5) saturate(.8)' }} aria-hidden />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 30%, var(--n-ink))' }} />
      <div className="relative flex items-start justify-between">
        <ShinyText text={`NÉVOA ${f.nome.toUpperCase()} · Nº ${f.n}`} speed={4} color="rgba(255,255,255,.7)" shineColor="#ffffff" className="rotulo" />
        <span className="voz text-5xl text-white/90">{tipo === 'chegada' ? 'i' : tipo === 'permanencia' ? 'ii' : 'iii'}</span>
      </div>
      <div className="relative">
        <div className="mb-8 flex flex-wrap gap-2">
          {f.notas[tipo].map(n => (
            <Pill key={n} variant="outline" className="border-white/25 bg-white/10 px-4 py-1.5 text-base text-white backdrop-blur">{n}</Pill>
          ))}
        </div>
        <Meter value={p.valor} aria-label={`${p.esq} ou ${p.dir}`}>
          <div className="flex justify-between">
            <MeterLabel className="text-white/80">{p.esq}</MeterLabel>
            <span className="rotulo !text-white/60">perfil</span>
            <span className="text-sm font-medium text-white/80">{p.dir}</span>
          </div>
          <MeterTrack className="h-[3px] rounded-full bg-white/20">
            <MeterIndicator className="rounded-full bg-acc" />
          </MeterTrack>
        </Meter>
      </div>
    </div>
  )
}

export function TresHoras() {
  const f = useFrag()
  return (
    <section id="tres-horas" className="secao wrap">
      <div className="grid12 mb-6 gap-y-6">
        <div className="col-span-12 md:col-span-3"><Rotulo n="04">As três horas</Rotulo></div>
        <div className="col-span-12 md:col-span-9">
          <SplitText text={`Todo perfume NÉVOA é escrito como uma visita.`} tag="h2" splitType="words" delay={60} duration={1}
            className="titulo text-left text-mist" textAlign="left" />
          <p className="voz mt-4 text-2xl text-grey">Agora: {f.nome}, {f.lugar}.</p>
        </div>
      </div>
      <StickyScroll
        titleClassName="text-mist"
        content={[
          { eyebrow: 'Topo · os primeiros minutos', title: 'Chegada', description: 'O que você sente ao entrar. É a primeira impressão, rápida e clara.', content: <PainelHora f={f} tipo="chegada" perfil={0} /> },
          { eyebrow: 'Coração · as horas do meio', title: 'Permanência', description: 'O que fica enquanto você está lá. É o cheiro que as pessoas vão lembrar de você.', content: <PainelHora f={f} tipo="permanencia" perfil={1} /> },
          { eyebrow: 'Fundo · o que fica na pele', title: 'Memória', description: 'O que sobra quando você vai embora. Madeiras e resinas, que seguram na pele.', content: <PainelHora f={f} tipo="memoria" perfil={2} /> },
        ]}
      />
    </section>
  )
}
