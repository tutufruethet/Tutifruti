import { useEffect, useRef } from 'react'
import { motion, useInView, animate, useReducedMotion } from 'motion/react'
import { Lines, Fade, WaIcon, SPRING } from './ui.jsx'
import { BAIRROS, waLink, img } from '../data.js'

/** Visual 1: a pizza balança como quem acabou de pousar. */
function WobblePizza() {
  return (
    <motion.img
      className="step__pizza"
      {...img('pepperoni')}
      sizes="(max-width: 800px) 60vw, 22vw"
      alt=""
      loading="lazy"
      whileHover={{ rotate: [0, -6, 5, -3, 0], scale: 1.05, transition: { duration: 0.6 } }}
    />
  )
}

/** Visual 2: conversa do WhatsApp, balões estourando com mola. */
function Chat() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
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
          style={{ originX: who === 'me' ? 1 : 0, originY: 1 }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ ...SPRING, delay: 0.3 + i * 0.6 }}
        >
          {t}
        </motion.p>
      ))}
    </div>
  )
}

/** Visual 3: contador do tempo de entrega, desce com mola. */
function Timer() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      ref.current.textContent = '40'
      return
    }
    const c = animate(90, 40, {
      type: 'spring',
      stiffness: 50,
      damping: 9,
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
  { t: 'Escolhe a pizza', p: 'No cardápio aqui em cima. Ficou em dúvida entre duas? Meio a meio também vale.', tone: 'paper', v: 'pizza', r: -3 },
  { t: 'Manda no WhatsApp', p: 'O botão já abre a conversa com o pedido escrito. Você só confirma o endereço.', tone: 'tomato', v: 'chat', r: 2 },
  { t: 'Recebe quentinha', p: `Entrega em ${BAIRROS}, na caixa que segura o calor. Ou retira no balcão.`, tone: 'ink', v: 'timer', r: -1.5 },
]

/** Três cartões que caem tortinhos, um depois do outro, e se endireitam no hover. */
export default function ComoPedir() {
  const reduce = useReducedMotion()
  return (
    <section id="pedir" className="pedir section">
      <div className="meta">
        <span>(05)</span> Como pedir
      </div>
      <Lines as="h2" className="h2" lines={['Três toques', <span key="e">e o forno <em>acende.</em></span>]} />
      <ol className="steps">
        {PASSOS.map((s, i) => (
          <motion.li
            key={s.t}
            className={`step step--${s.tone}`}
            initial={reduce ? false : { y: -260, opacity: 0, rotate: s.r * 6 }}
            whileInView={{ y: 0, opacity: 1, rotate: s.r }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: i * 0.15 }}
            whileHover={{ rotate: 0, y: -8, transition: SPRING }}
          >
            <span className="step__n">{i + 1}</span>
            <div className="step__visual">
              {s.v === 'pizza' && <WobblePizza />}
              {s.v === 'chat' && <Chat />}
              {s.v === 'timer' && <Timer />}
            </div>
            <h3 className="step__t">{s.t}</h3>
            <p className="step__p">{s.p}</p>
          </motion.li>
        ))}
      </ol>
      <Fade className="pedir__cta" delay={0.1}>
        <a className="btn btn--tomato" href={waLink()} target="_blank" rel="noopener">
          <WaIcon /> Pedir no WhatsApp
        </a>
        <p className="micro">Sem app, sem cadastro, sem taxa de aplicativo.</p>
      </Fade>
    </section>
  )
}
