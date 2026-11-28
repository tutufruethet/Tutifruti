import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { EASE, Lines } from './ui.jsx'
import { FAQ } from '../data.js'

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="duvidas" className="faq section">
      <div className="faq__head">
        <div className="meta">
          <span>(06)</span> Dúvidas
        </div>
        <Lines as="h2" className="h2" lines={['Antes de', <em key="e">pedir.</em>]} />
      </div>
      <ul className="faq__list">
        {FAQ.map((f, i) => {
          const isOpen = open === i
          return (
            <li key={f.p} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
              <h3>
                <button
                  className="faq__q"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  {f.p}
                  <span className="faq__plus" aria-hidden="true" />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-${i}`}
                    className="faq__a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    <p>{f.r}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
