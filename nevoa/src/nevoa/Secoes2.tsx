import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { toast } from 'sonner'
import { BubbleBackground } from '@/components/animate-ui/components/backgrounds/bubble'
import { LiquidButton } from '@/components/animate-ui/components/buttons/liquid'
import { RollingText } from '@/components/animate-ui/primitives/texts/rolling'
import { Deck, DeckCards, DeckEmpty, DeckItem } from '@/components/kibo-ui/deck'
import { Choicebox, ChoiceboxIndicator, ChoiceboxItem, ChoiceboxItemDescription, ChoiceboxItemHeader, ChoiceboxItemTitle } from '@/components/kibo-ui/choicebox'
import { NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput } from '@/components/origin/number-field'
import { VideoText } from '@/components/magicui/video-text'
import { CardBody, CardContainer, CardItem } from '@/components/aceternity/3d-card'
import { TextMorph } from '@/components/motion-primitives/text-morph'
import { FRAGRANCIAS, PENDENTE } from './dados'
import { irPara, useEstado, useFrag, useReducedMotion } from './estado'

/* ───────── Quiz: 4 cartas, dois eixos (temperatura e hora) ───────── */
const PERGUNTAS = [
  { q: 'Frio ou calor?', esq: 'frio', dir: 'calor', eixo: 't' },
  { q: 'Manhã ou noite?', esq: 'manhã', dir: 'noite', eixo: 'h' },
  { q: 'Pedra ou madeira?', esq: 'pedra', dir: 'madeira', eixo: 't' },
  { q: 'Café ou vinho?', esq: 'café', dir: 'vinho', eixo: 'h' },
] as const

function resultado(r: ('left' | 'right')[]) {
  const t = r.filter((d, i) => PERGUNTAS[i].eixo === 't' && d === 'right').length
  const h = r.filter((d, i) => PERGUNTAS[i].eixo === 'h' && d === 'right').length
  // empate: vale a primeira resposta do eixo
  const quente = t === 1 ? r[0] === 'right' : t > 1
  const noite = h === 1 ? r[1] === 'right' : h > 1
  return quente ? (noite ? 3 : 1) : (noite ? 2 : 0)
}

export function Quiz() {
  const { setIdx } = useEstado()
  const [resp, setResp] = useState<('left' | 'right')[]>([])
  const [atual, setAtual] = useState(0)
  const [chave, setChave] = useState(0)
  const fim = resp.length >= PERGUNTAS.length
  const res = fim ? FRAGRANCIAS[resultado(resp)] : null
  const cores = FRAGRANCIAS.map(f => f.rgb)

  const responder = (i: number, d: 'left' | 'right') => {
    setResp(r => (r.length === i ? [...r, d] : r))
  }
  const botao = (d: 'left' | 'right') => {
    if (fim) return
    responder(atual, d)
    setAtual(a => a + 1)
  }
  const refazer = () => { setResp([]); setAtual(0); setChave(k => k + 1) }

  return (
    <section id="quiz" className="relative isolate overflow-hidden">
      <BubbleBackground interactive className="absolute inset-0 -z-10 bg-none bg-ink opacity-70"
        colors={{ first: cores[0], second: cores[1], third: cores[2], fourth: cores[3], fifth: cores[0], sixth: cores[2] }} />
      <div className="absolute inset-0 -z-10 bg-ink/55" />
      <div className="secao wrap grid12 items-center gap-y-12">
        <div className="col-span-12 md:col-span-5">
          <p className="rotulo !text-mist/70">(05) — Quiz</p>
          <h2 className="titulo mt-6 text-mist">Não sabe qual? <span className="voz">Quatro cartas.</span></h2>
          <p className="mt-6 max-w-sm text-mist/80">Arraste a carta para um lado ou use os botões. Leva menos de um minuto.</p>
        </div>
        <div className="col-span-12 flex flex-col items-center gap-6 md:col-span-6 md:col-start-7">
          <Deck className="h-[22rem] w-[min(21rem,86vw)]" key={chave}>
            <DeckCards currentIndex={atual} onCurrentIndexChange={setAtual} onSwipe={responder} threshold={90} stackSize={3}>
              {PERGUNTAS.map((p, i) => (
                <DeckItem key={p.q} className="flex-col gap-6 rounded-sm border-[color:var(--border)] bg-ink p-8 text-mist">
                  <span className="rotulo">carta {i + 1} de 4</span>
                  <p className="voz text-center text-5xl leading-none">{p.q}</p>
                  <div className="flex w-full justify-between text-sm text-grey"><span>← {p.esq}</span><span>{p.dir} →</span></div>
                </DeckItem>
              ))}
            </DeckCards>
            <DeckEmpty className="flex-col gap-4 rounded-sm border-[color:var(--border)] bg-ink p-8 text-center text-mist">
              {res && (
                <>
                  <span className="rotulo">seu lugar é</span>
                  <RollingText key={res.id} text={res.lugar} className="voz text-4xl" aria-hidden />
                  <span className="sr-only" aria-live="polite">{res.lugar}</span>
                  <span className="size-10 rounded-full" style={{ background: res.cores.acc, boxShadow: `0 0 40px ${res.cores.acc}` }} />
                  <button onClick={() => { setIdx(FRAGRANCIAS.indexOf(res)); irPara('#comprar') }}
                    className="rounded-full bg-mist px-6 py-3 text-sm font-medium text-ink transition-transform hover:scale-105">
                    Levar {res.nome.toLowerCase()} ↗
                  </button>
                  <button onClick={refazer} className="sublinhado text-sm text-grey">refazer</button>
                </>
              )}
            </DeckEmpty>
          </Deck>
          {!fim && (
            <div className="flex gap-3" aria-label="Responder carta">
              <button onClick={() => botao('left')} className="rounded-full border border-mist/30 px-6 py-3 text-sm text-mist hover:bg-mist/10">← {PERGUNTAS[Math.min(atual, 3)].esq}</button>
              <button onClick={() => botao('right')} className="rounded-full border border-mist/30 px-6 py-3 text-sm text-mist hover:bg-mist/10">{PERGUNTAS[Math.min(atual, 3)].dir} →</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ───────── NÉVOA gigante com fumaça dentro ───────── */
export function NevoaTexto() {
  return (
    <section aria-label="NÉVOA, feito de ar" className="relative h-[55svh] overflow-hidden md:h-[95svh]">
      <VideoText src="/media/nevoa-fumaca.mp4" fontSize={24} fontWeight={600} fontFamily="'Instrument Sans Variable', sans-serif" className="text-mist">
        NÉVOA
      </VideoText>
      <p className="rotulo wrap absolute top-8 left-0">(06) — Feito de ar</p>
      <p className="voz wrap absolute right-0 bottom-8 max-w-md text-right text-2xl text-mist/80">Cada frasco guarda um pouco de névoa. O resto fica com você.</p>
    </section>
  )
}

/* ───────── Compra: máscara circular que abre com a rolagem (NãoCodei 05) ───────── */
export function Compra() {
  const { idx, setIdx, adicionar, setSacolaAberta } = useEstado()
  const f = useFrag()
  const reduzido = useReducedMotion()
  const sec = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start end', 'start start'] })
  const raio = useTransform(scrollYProgress, [0, 1], [8, 150])
  const clip = useTransform(raio, r => `circle(${r}% at 50% 50%)`)
  const [tamanho, setTamanho] = useState(PENDENTE.tamanhos[1].id)
  const [qtd, setQtd] = useState(1)

  const levar = () => {
    adicionar({ frag: f.id, tamanho, qtd })
    toast(`${f.nome} na sacola`, { description: `${qtd}× ${PENDENTE.tamanhos.find(t => t.id === tamanho)!.titulo} · ${f.lugar}` })
    setTimeout(() => setSacolaAberta(true), 500)
  }

  return (
    <section id="comprar" ref={sec} className="relative">
      <motion.div style={{ clipPath: reduzido ? undefined : clip }} className="tema-claro secao wrap">
        <div className="grid12 items-center gap-y-12">
          <div className="col-span-12 md:col-span-6">
            <CardContainer containerClassName="py-0" className="w-full">
              <CardBody className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-black [transform-style:preserve-3d]">
                <CardItem translateZ={20} className="absolute inset-0 h-full w-full">
                  <video src="/media/borrifo.mp4" poster="/media/borrifo.webp" autoPlay muted loop playsInline className="h-full w-full object-cover" aria-hidden />
                </CardItem>
                <CardItem translateZ={60} className="absolute top-6 left-6 rounded-full px-4 py-1.5 text-xs font-medium tracking-[.08em] uppercase" style={{ background: f.cores.acc, color: '#000' }}>
                  Nº {f.n}
                </CardItem>
                <CardItem translateZ={90} className="absolute bottom-6 left-6 text-white">
                  <p className="text-[clamp(3rem,7vw,6rem)] leading-[.85] font-medium tracking-[-.04em]">{f.nome}</p>
                  <p className="voz mt-2 text-2xl text-white/80">{f.lugar}</p>
                </CardItem>
              </CardBody>
            </CardContainer>
          </div>

          <div className="col-span-12 md:col-span-5 md:col-start-8">
            <p className="rotulo">(07) — Sacola</p>
            <h2 className="titulo mt-6">Leve <TextMorph as="span" className="voz">{f.lugar}</TextMorph> com você.</h2>
            <p className="mt-5 max-w-[42ch] text-muted-foreground">{f.frase} Chegada de {f.notas.chegada[0]}, memória de {f.notas.memoria[0]}.</p>

            <fieldset className="mt-10">
              <legend className="rotulo mb-3">Fragrância</legend>
              <div className="flex flex-wrap gap-2">
                {FRAGRANCIAS.map((x, i) => (
                  <button key={x.id} onClick={() => setIdx(i)} aria-pressed={i === idx}
                    className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors duration-500"
                    style={{ borderColor: i === idx ? 'var(--n-ink)' : 'var(--border)', background: i === idx ? 'var(--n-ink)' : 'transparent', color: i === idx ? 'var(--n-mist)' : 'var(--n-ink)' }}>
                    <span className="size-3 rounded-full" style={{ background: x.cores.acc }} />{x.nome}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="rotulo mb-3">Tamanho</legend>
              <Choicebox value={tamanho} onValueChange={setTamanho} className="grid gap-2 sm:grid-cols-3">
                {PENDENTE.tamanhos.map(t => (
                  <ChoiceboxItem key={t.id} value={t.id} id={`tam-${t.id}`}>
                    <ChoiceboxItemHeader>
                      <ChoiceboxItemTitle>{t.titulo}</ChoiceboxItemTitle>
                      <ChoiceboxItemDescription>{t.ml}</ChoiceboxItemDescription>
                    </ChoiceboxItemHeader>
                    <ChoiceboxIndicator id={`tam-${t.id}`} aria-label={`${t.titulo}, ${t.ml}`} />
                  </ChoiceboxItem>
                ))}
              </Choicebox>
            </fieldset>

            <div className="mt-8 flex flex-wrap items-end gap-6">
              <NumberField value={qtd} onValueChange={v => setQtd(Math.max(1, v ?? 1))} min={1} max={9} className="w-36">
                <span className="rotulo">Quantidade</span>
                <NumberFieldGroup>
                  <NumberFieldDecrement />
                  <NumberFieldInput aria-label="Quantidade" />
                  <NumberFieldIncrement />
                </NumberFieldGroup>
              </NumberField>
              <div>
                <p className="rotulo">Preço</p>
                <p className="mt-2 text-2xl tabular-nums">{PENDENTE.preco}</p>
              </div>
            </div>

            <LiquidButton onClick={levar} size="lg" className="mt-10 h-14 w-full rounded-full border border-[color:var(--n-ink)] text-base">
              Adicionar à sacola
            </LiquidButton>
            <p className="mt-3 text-center text-sm text-muted-foreground">{PENDENTE.envio} • Pagamento combinado no WhatsApp</p>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
