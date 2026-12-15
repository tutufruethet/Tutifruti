import { lazy, Suspense, useEffect, useState } from 'react'
import { Marquee } from '@/components/magicui/marquee'
import { TextHoverEffect } from '@/components/aceternity/text-hover-effect'
import { InView } from '@/components/motion-primitives/in-view'
import { TextRoll } from '@/components/motion-primitives/text-roll'
import { Magnetic } from '@/components/motion-primitives/magnetic'
import { InfiniteSlider } from '@/components/motion-primitives/infinite-slider'
import Magnet from '@/components/reactbits/Magnet/Magnet'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/origin/input-group'
import { FRAGRANCIAS, PENDENTE } from './dados'
import { irPara, useFrag, useHover, useReducedMotion } from './estado'

const EXPO = [0.16, 1, 0.3, 1] as const
const SparklesCore = lazy(() => import('@/components/aceternity/sparkles').then(m => ({ default: m.SparklesCore })))

/* ───────── Prova social: só espaços honestos até ter depoimento real ───────── */
export function Prova() {
  const cards = [1, 2, 3, 4, 5]
  return (
    <section aria-labelledby="prova-titulo" className="secao">
      <div className="wrap grid12 mb-14 gap-y-6">
        <p className="rotulo col-span-12 md:col-span-3">(08) — Quem já foi</p>
        <h2 id="prova-titulo" className="titulo col-span-12 text-mist md:col-span-9">Quem usa conta <span className="voz">o lugar</span>, não a nota.</h2>
        <p className="col-span-12 text-grey md:col-span-6 md:col-start-4">[INSERIR número de clientes] · [INSERIR nota média]</p>
      </div>
      <Marquee pauseOnHover className="[--duration:46s] [--gap:1.25rem]">
        {cards.map(i => {
          const f = FRAGRANCIAS[(i - 1) % 4]
          return (
            <figure key={i} className="flex w-[min(24rem,80vw)] flex-col justify-between gap-10 rounded-sm border border-[color:var(--border)] p-7">
              <blockquote className="voz text-2xl leading-snug text-mist/80">“[INSERIR DEPOIMENTO {i}: o que a pessoa sentiu, com as palavras dela]”</blockquote>
              <figcaption className="flex items-center gap-3 text-sm text-grey">
                <span className="size-2.5 rounded-full" style={{ background: f.cores.acc }} />[INSERIR nome, cidade] · usa {f.nome}
              </figcaption>
            </figure>
          )
        })}
      </Marquee>
      <div className="wrap mt-14 flex items-center gap-6">
        <span className="rotulo shrink-0">onde encontrar</span>
        <InfiniteSlider gap={56} speed={40} speedOnHover={14} className="min-w-0 flex-1 text-grey">
          {['[INSERIR loja 1]', '[INSERIR loja 2]', '[INSERIR imprensa]', '[INSERIR loja 3]', '[INSERIR imprensa 2]'].map(t => (
            <span key={t} className="voz text-2xl whitespace-nowrap">{t}</span>
          ))}
        </InfiniteSlider>
      </div>
    </section>
  )
}

/* ───────── FAQ ───────── */
const FAQ = [
  ['Como eu escolho sem sentir o cheiro?', 'Faça o quiz de 4 cartas: ele aponta o lugar que combina com você. [INSERIR se existe kit de amostras.]'],
  ['Quanto tempo dura na pele?', 'A memória de cada perfume é feita de madeiras e resinas, que seguram na pele. Fixação testada: [INSERIR].'],
  ['Qual o prazo de entrega?', `${PENDENTE.envio}. [INSERIR regiões atendidas.]`],
  ['Como funciona o pagamento?', 'Você monta a sacola aqui e fecha o pedido no WhatsApp. Formas aceitas: [INSERIR].'],
  ['Serve pra homem ou mulher?', 'Lugar não tem gênero. Os quatro são pra quem quiser.'],
  ['E se eu não gostar?', '[INSERIR política de troca: prazo e condição do frasco.]'],
  ['É caro pra uma marca que eu não conheço?', 'Você paga pelo líquido, não por campanha com celebridade.'],
]

export function Faq() {
  return (
    <section id="faq" className="secao wrap">
      <div className="grid12 gap-y-10">
        <div className="col-span-12 md:col-span-4">
          <p className="rotulo">(09) — Dúvidas</p>
          <h2 className="titulo mt-6 text-mist">Antes de <span className="voz">borrifar.</span></h2>
        </div>
        <Accordion type="single" collapsible className="col-span-12 md:col-span-7 md:col-start-6">
          {FAQ.map(([q, a]) => (
            <AccordionItem key={q} value={q} className="border-[color:var(--border)]">
              <AccordionTrigger className="py-6 text-left text-lg font-normal text-mist hover:no-underline">{q}</AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-grey">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

/* ───────── CTA final ───────── */
export function Final() {
  const f = useFrag()
  const reduzido = useReducedMotion()
  const hover = useHover()
  return (
    <section aria-labelledby="final-titulo" className="relative isolate overflow-hidden">
      {!reduzido && (
        <Suspense fallback={null}><SparklesCore key={f.id} id="sparkles-final" background="transparent" minSize={0.4} maxSize={1.4} particleDensity={70} speed={0.6}
          particleColor={f.cores.acc} className="absolute inset-0 -z-10 h-full w-full" /></Suspense>
      )}
      <div className="secao wrap text-center">
        <InView once viewOptions={{ margin: '0px 0px -15% 0px' }} transition={{ duration: 1.1, ease: EXPO }}
          variants={{ hidden: { opacity: 0, y: 40, filter: 'blur(10px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)' } }}>
          <h2 id="final-titulo" className="display mx-auto max-w-[14ch] text-mist">Escolha o lugar que você quer <span className="voz">levar.</span></h2>
        </InView>
        <div className="mt-12 flex justify-center">
          <Magnet padding={80} magnetStrength={3} disabled={!hover}>
            <button onClick={() => irPara('#comprar')} className="rounded-full bg-acc px-9 py-4 text-base font-medium text-ink transition-transform duration-500 hover:scale-105">
              Montar minha sacola
            </button>
          </Magnet>
        </div>
        <p className="mx-auto mt-10 max-w-md text-grey">PS: não sabe qual? <button onClick={() => irPara('#quiz')} className="sublinhado text-mist">Faça o quiz de 4 cartas</button>. Leva menos de um minuto.</p>
      </div>
    </section>
  )
}

/* ───────── Rodapé: newsletter, relógio local e wordmark gigante ───────── */
function Relogio() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setAgora(new Date()), 15000); return () => clearInterval(t) }, [])
  return <span className="tabular-nums">{agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
}

function LinkRodape({ href, children }: { href: string; children: string }) {
  const [k, setK] = useState(0)
  return (
    <Magnetic intensity={0.25} range={60}>
      <a href={href} onMouseEnter={() => setK(x => x + 1)} className="inline-flex text-mist" target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
        <TextRoll key={k} duration={0.35}>{children}</TextRoll>
      </a>
    </Magnetic>
  )
}

export function Rodape() {
  const [ok, setOk] = useState(false)
  const [aceite, setAceite] = useState(false)
  return (
    <footer className="wrap border-t border-[color:var(--border)] pt-16 pb-8">
      <div className="grid12 gap-y-12">
        <form className="col-span-12 md:col-span-5" onSubmit={e => { e.preventDefault(); if (aceite) setOk(true) }}>
          <p className="rotulo mb-4">Cartas da NÉVOA</p>
          <p className="voz mb-6 text-3xl text-mist">Um lugar novo por estação, direto no seu e-mail.</p>
          <InputGroup className="h-12 rounded-full border-[color:var(--input)] bg-transparent">
            <InputGroupInput type="email" required placeholder="seu@email.com" aria-label="Seu e-mail" className="text-mist placeholder:text-grey" />
            <InputGroupAddon align="inline-end">
              <button type="submit" className="rounded-full bg-mist px-4 py-1.5 text-sm font-medium text-ink">{ok ? 'Inscrito ✓' : 'Assinar'}</button>
            </InputGroupAddon>
          </InputGroup>
          <label className="mt-4 flex items-start gap-3 text-sm text-grey">
            <input type="checkbox" required checked={aceite} onChange={e => setAceite(e.target.checked)} className="mt-1 accent-[var(--n-acc)]" />
            <span>Aceito receber e-mails e li a <a href="#" className="sublinhado text-mist">[INSERIR política de privacidade]</a>.</span>
          </label>
        </form>
        <nav aria-label="Contato" className="col-span-6 md:col-span-3 md:col-start-8">
          <p className="rotulo mb-4">Contato</p>
          <ul className="space-y-2">
            <li><LinkRodape href="https://wa.me/">WhatsApp ↗</LinkRodape></li>
            <li><LinkRodape href="#">Instagram [INSERIR]</LinkRodape></li>
            <li><LinkRodape href="#">E-mail [INSERIR]</LinkRodape></li>
          </ul>
        </nav>
        <div className="col-span-6 md:col-span-2">
          <p className="rotulo mb-4">Agora, aqui</p>
          <p className="text-mist"><Relogio /></p>
          <p className="mt-2 text-sm text-grey">a névoa baixa às 18h</p>
        </div>
      </div>
      <div className="mt-10 -mb-[4vw] h-[clamp(8rem,26vw,24rem)]" aria-hidden>
        <TextHoverEffect text="NÉVOA" duration={0.2} />
      </div>
      <div className="flex flex-wrap justify-between gap-4 text-xs text-grey">
        <span>© 2026 NÉVOA · marca de demonstração</span>
        <span>Vídeos: Mixkit · 3D, código e copy: NÉVOA</span>
      </div>
    </footer>
  )
}
