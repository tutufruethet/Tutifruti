import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { NumberTicker } from '@/components/magicui/number-ticker'
import { ScrollProgress } from '@/components/magicui/scroll-progress'
import { TextScramble } from '@/components/motion-primitives/text-scramble'
import { TextRoll } from '@/components/motion-primitives/text-roll'
import { SlidingNumber } from '@/components/motion-primitives/sliding-number'
import { Magnetic } from '@/components/motion-primitives/magnetic'
import { Cursor } from '@/components/motion-primitives/cursor'
import Noise from '@/components/reactbits/Noise/Noise'
import GradualBlur from '@/components/reactbits/GradualBlur/GradualBlur'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { FRAGRANCIAS, PENDENTE, TAMANHO_NOME } from './dados'
import { irPara, useEstado, useHover, useReducedMotion } from './estado'

const EXPO = [0.16, 1, 0.3, 1] as const

/* ───────── Loader: gotas que se fundem (NãoCodei 36) + contador ───────── */
function Gotas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    cv.width = cv.clientWidth; cv.height = cv.clientHeight
    const bolhas = Array.from({ length: 8 }, () => ({
      x: Math.random() * cv.width, y: Math.random() * cv.height,
      vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6, r: 14 + Math.random() * 22,
    }))
    let raf = 0
    const cor = getComputedStyle(document.documentElement).getPropertyValue('--n-mist').trim() || '#d5dfe3'
    const laco = () => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      ctx.fillStyle = cor
      for (const b of bolhas) {
        b.x += b.vx; b.y += b.vy
        if (b.x < b.r || b.x > cv.width - b.r) b.vx *= -1
        if (b.y < b.r || b.y > cv.height - b.r) b.vy *= -1
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill()
      }
      raf = requestAnimationFrame(laco)
    }
    laco()
    return () => cancelAnimationFrame(raf)
  }, [])
  // o truque do metaball: desfoque + muito contraste por cima do canvas
  return <canvas ref={ref} aria-hidden className="h-40 w-72 bg-ink [filter:blur(9px)_contrast(22)]" />
}

export function Loader({ onFim }: { onFim: () => void }) {
  const reduzido = useReducedMotion()
  const [saindo, setSaindo] = useState(false)
  useEffect(() => { document.getElementById('pre')?.remove() }, [])
  useEffect(() => {
    const t1 = setTimeout(() => setSaindo(true), reduzido ? 200 : 2300)
    const t2 = setTimeout(onFim, reduzido ? 400 : 3400)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onFim, reduzido])
  return (
    <motion.div
      role="status" aria-label="Carregando"
      className="wrap fixed inset-0 z-[100] flex flex-col justify-between bg-ink py-8 text-mist"
      animate={{ y: saindo ? '-100%' : '0%' }}
      transition={{ duration: 1.1, ease: EXPO }}
    >
      <div className="flex justify-between">
        <TextScramble as="span" className="text-sm font-semibold tracking-[.35em]" duration={1.4}>NÉVOA</TextScramble>
        <span className="rotulo">perfumaria de autor</span>
      </div>
      <div className="grid place-items-center"><Gotas /></div>
      <div className="flex items-end justify-between">
        <span className="voz text-xl text-mist/70">preparando a névoa</span>
        <span className="display tabular-nums"><NumberTicker value={100} startValue={0} className="text-mist" />%</span>
      </div>
    </motion.div>
  )
}

/* ───────── Menu: some ao descer, volta ao subir ───────── */
function LinkRoll({ href, children }: { href: string; children: string }) {
  const [k, setK] = useState(0)
  return (
    <a href={href} onClick={e => { e.preventDefault(); irPara(href) }} onMouseEnter={() => setK(x => x + 1)} className="inline-flex">
      <TextRoll key={k} duration={0.35}>{children}</TextRoll>
    </a>
  )
}

export function Menu() {
  const { sacola, setSacolaAberta } = useEstado()
  const [oculto, setOculto] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', y => {
    const ant = scrollY.getPrevious() ?? 0
    setOculto(y > ant && y > 200)
    document.documentElement.style.setProperty('--dir', y > ant ? '1' : '-1')
  })
  const total = sacola.reduce((a, i) => a + i.qtd, 0)
  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 text-white mix-blend-difference"
      animate={{ y: oculto ? '-110%' : '0%' }} transition={{ duration: 0.8, ease: EXPO }}
    >
      <nav aria-label="Principal" className="wrap flex h-[4.5rem] items-center justify-between text-sm">
        <LinkRoll href="#palco">NÉVOA</LinkRoll>
        <ul className="hidden items-center gap-8 md:flex">
          <li><LinkRoll href="#lugares">Lugares</LinkRoll></li>
          <li><LinkRoll href="#tres-horas">Três horas</LinkRoll></li>
          <li><LinkRoll href="#quiz">Quiz</LinkRoll></li>
          <li><LinkRoll href="#comprar">Comprar</LinkRoll></li>
          <li><LinkRoll href="#faq">Dúvidas</LinkRoll></li>
        </ul>
        <Magnetic intensity={0.4} range={80}>
          <button onClick={() => setSacolaAberta(true)} className="flex items-center gap-2 rounded-full border border-white/40 px-4 py-2">
            Sacola <span className="inline-flex min-w-4 justify-center tabular-nums">(<SlidingNumber value={total} />)</span>
          </button>
        </Magnetic>
      </nav>
    </motion.header>
  )
}

/* ───────── Efeitos que valem para a página toda ───────── */
export function Efeitos() {
  const hover = useHover()
  const reduzido = useReducedMotion()
  return (
    <>
      <ScrollProgress className="z-[60] h-[2px] bg-none bg-acc" />
      {!reduzido && hover && <Noise opacity={0.05} fps={12} blendMode="overlay" fixed zIndex={55} />}
      <GradualBlur target="page" position="top" height="4.5rem" strength={1} layers={5} curve="bezier" exponential opacity={1} zIndex={45} />
      {hover && !reduzido && (
        <Cursor
          springConfig={{ stiffness: 260, damping: 28, mass: 0.6 }}
          className="pointer-events-none z-[70] mix-blend-difference"
        >
          <div className="size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
        </Cursor>
      )}
    </>
  )
}

/* ───────── Sacola (sheet lateral) → WhatsApp ───────── */
export function Sacola() {
  const { sacola, remover, sacolaAberta, setSacolaAberta } = useEstado()
  const linhas = sacola.map(i => {
    const f = FRAGRANCIAS.find(x => x.id === i.frag)!
    return `• ${i.qtd}× NÉVOA ${f.nome} (${f.lugar}) · ${TAMANHO_NOME[i.tamanho]}`
  })
  const msg = encodeURIComponent(`Olá! Quero fechar este pedido:\n${linhas.join('\n')}`)
  // [INSERIR número] — sem número, o wa.me abre a escolha de contato
  const wa = `https://wa.me/?text=${msg}&utm_source=site&utm_medium=sacola`
  return (
    <Sheet open={sacolaAberta} onOpenChange={setSacolaAberta}>
      <SheetContent className="w-full gap-0 border-l-[color:var(--border)] bg-ink text-mist sm:max-w-md">
        <SheetHeader className="p-6">
          <SheetTitle className="voz text-4xl font-normal text-mist">Sacola</SheetTitle>
          <SheetDescription className="text-grey">Você fecha o pedido no WhatsApp. {PENDENTE.envio}.</SheetDescription>
        </SheetHeader>
        <Separator />
        <div className="flex-1 overflow-y-auto px-6">
          {sacola.length === 0 && <p className="py-10 text-grey">Ainda vazia. Escolha um lugar.</p>}
          <ul>
            {sacola.map((i, k) => {
              const f = FRAGRANCIAS.find(x => x.id === i.frag)!
              return (
                <li key={k} className="linha-fina flex items-center gap-4 py-5">
                  <span className="size-9 shrink-0 rounded-full" style={{ background: f.cores.acc }} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{f.nome} <span className="voz text-grey">· {f.lugar}</span></p>
                    <p className="text-sm text-grey">{TAMANHO_NOME[i.tamanho]} · {i.qtd}×</p>
                  </div>
                  <button onClick={() => remover(k)} className="sublinhado text-sm text-grey hover:text-mist" aria-label={`Remover ${f.nome}`}>remover</button>
                </li>
              )
            })}
          </ul>
        </div>
        <SheetFooter className="border-t border-[color:var(--border)] p-6">
          <div className="mb-3 flex justify-between text-sm"><span className="text-grey">Total</span><span>{PENDENTE.preco}</span></div>
          <Button asChild size="lg" className="h-12 rounded-full bg-acc text-ink hover:bg-mist" disabled={!sacola.length}>
            <a href={sacola.length ? wa : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!sacola.length}>Fechar pedido no WhatsApp ↗</a>
          </Button>
          <button onClick={() => { setSacolaAberta(false); irPara('#comprar') }} className="sublinhado mx-auto mt-2 text-sm text-grey">continuar escolhendo</button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
