import { Lines, Fade, WaIcon } from './ui.jsx'
import { BAIRROS, waLink } from '../data.js'

const PASSOS = [
  ['Escolhe a pizza', 'Aqui no cardápio. Ficou em dúvida entre duas? Meio a meio também vale.'],
  ['Manda no WhatsApp', 'O botão já abre a conversa com o pedido escrito. Você só confirma o endereço.'],
  ['Recebe quentinha', `Entrega em ${BAIRROS}, na caixa que segura o calor. Ou retira no balcão.`],
]

/** Card com luz que segue o mouse (spotlight). */
function Card({ n, title, text, delay }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <Fade as="li" className="step" delay={delay} onPointerMove={move}>
      <span className="step__n">0{n}</span>
      <h3 className="step__t">{title}</h3>
      <p className="step__p">{text}</p>
    </Fade>
  )
}

export default function ComoPedir() {
  return (
    <section id="pedir" className="pedir section">
      <div className="meta">
        <span>(05)</span> Como pedir
      </div>
      <Lines as="h2" className="h2" lines={['Três toques', <span key="e">e o forno <em>acende.</em></span>]} />
      <ol className="steps">
        {PASSOS.map(([t, p], i) => (
          <Card key={t} n={i + 1} title={t} text={p} delay={i * 0.08} />
        ))}
      </ol>
      <Fade className="pedir__cta" delay={0.2}>
        <a className="btn btn--tomato" href={waLink()} target="_blank" rel="noopener">
          <WaIcon /> Pedir no WhatsApp
        </a>
        <p className="micro">Sem app, sem cadastro, sem taxa de aplicativo.</p>
      </Fade>
    </section>
  )
}
