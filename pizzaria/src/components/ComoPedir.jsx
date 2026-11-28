import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useInView, animate, useReducedMotion } from 'motion/react'
import { Lines, Fade, WaIcon, EASE } from './ui.jsx'
import { BAIRROS, waLink, img } from '../data.js'

/** Visual 1: pizza que gira com o scroll. */
function SpinPizza({ progress }) {
  const reduce = useReducedMotion()
  const rotate = useTransform(progress, [0, 1], [0, reduce ? 0 : 200])
  return (
    <motion.img
      className="stack__pizza"
      style={{ rotate }}
      {...img('pepperoni')}
      sizes="(max-width: 800px) 70vw, 30vw"
      alt=""
      loading="lazy"
    />
  )
}

/** Visual 2: conversa do WhatsApp sendo escrita. */
function Chat() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const msgs = [
    ['me', 'Oi, Nonna! Quero uma Margherita grande.'],
    ['me', 'Rua das Laranjeiras, 120.'],
    ['nonna', 'Anotado! Já vai pro forno.'],
  ]
  return (
    <div ref={ref} className="chat" aria-hidden="true">
      <div className="chat__head">
        <span className="chat__av">N</span>
        <span>
          Nonna Pizzaria
          <small>online</small>
        </span>
      </div>
      {msgs.map(([who, t], i) => (
        <motion.p
          key={i}
          className={`chat__msg chat__msg--${who}`}
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.6, ease: EASE, delay: 0.3 + i * 0.7 }}
        >
          {t}
        </motion.p>
      ))}
      <motion.span
        className="chat__typing"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: [0, 1, 1, 0] } : {}}
        transition={{ duration: 1.6, times: [0, 0.1, 0.8, 1], delay: 1.2 }}
      >
        <i />
        <i />
        <i />
      </motion.span>
    </div>
  )
}

/** Visual 3: contador do tempo de entrega. */
function Timer() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      ref.current.textContent = '40'
      return
    }
    const c = animate(90, 40, {
      duration: 2.2,
      ease: EASE,
      onUpdate: (v) => ref.current && (ref.current.textContent = Math.round(v)),
    })
    return () => c.stop()
  }, [inView])
  return (
    <div className="timer" aria-hidden="true">
      <span className="timer__num">
        <span ref={ref}>90</span>
        <small>min</small>
      </span>
      <span className="timer__label">em média, do pedido à campainha</span>
    </div>
  )
}

const PASSOS = [
  {
    t: 'Escolhe a pizza',
    p: 'No cardápio aqui em cima. Ficou em dúvida entre duas? Meio a meio também vale.',
    tone: 'paper',
    v: 'pizza',
  },
  {
    t: 'Manda no WhatsApp',
    p: 'O botão já abre a conversa com o pedido escrito. Você só confirma o endereço.',
    tone: 'tomato',
    v: 'chat',
  },
  {
    t: 'Recebe quentinha',
    p: `Entrega em ${BAIRROS}, na caixa que segura o calor. Ou retira no balcão.`,
    tone: 'ink',
    v: 'timer',
  },
]

function StackCard({ s, i, n, progress }) {
  const reduce = useReducedMotion()
  const target = 1 - (n - 1 - i) * 0.06
  const scale = useTransform(progress, [i / n, 1], [1, reduce ? 1 : target])
  const dim = useTransform(progress, [i / n, 1], [0, reduce ? 0 : (n - 1 - i) * 0.18])
  return (
    <div className="stack__slot" style={{ top: `calc(6.5rem + ${i * 1.6}rem)` }}>
      <motion.article className={`stack__card stack__card--${s.tone}`} style={{ scale }}>
        <motion.span className="stack__shade" style={{ opacity: dim }} aria-hidden="true" />
        <div className="stack__text">
          <span className="stack__n">0{i + 1}</span>
          <h3 className="stack__t">{s.t}</h3>
          <p className="stack__p">{s.p}</p>
        </div>
        <div className="stack__visual">
          {s.v === 'pizza' && <SpinPizza progress={progress} />}
          {s.v === 'chat' && <Chat />}
          {s.v === 'timer' && <Timer />}
        </div>
      </motion.article>
    </div>
  )
}

/** Cartões que grudam no topo e empilham. */
export default function ComoPedir() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section id="pedir" className="pedir section">
      <div className="meta">
        <span>(05)</span> Como pedir
      </div>
      <Lines as="h2" className="h2" lines={['Três toques', <span key="e">e o forno <em>acende.</em></span>]} />
      <div ref={ref} className="stack">
        {PASSOS.map((s, i) => (
          <StackCard key={s.t} s={s} i={i} n={PASSOS.length} progress={scrollYProgress} />
        ))}
      </div>
      <Fade className="pedir__cta" delay={0.1}>
        <a className="btn btn--tomato" href={waLink()} target="_blank" rel="noopener">
          <WaIcon /> Pedir no WhatsApp
        </a>
        <p className="micro">Sem app, sem cadastro, sem taxa de aplicativo.</p>
      </Fade>
    </section>
  )
}
