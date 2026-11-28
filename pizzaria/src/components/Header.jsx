import { useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react'
import { EASE, WaIcon } from './ui.jsx'
import { waLink } from '../data.js'

const LINKS = [
  ['#cardapio', 'Cardápio'],
  ['#forno', 'Forno'],
  ['#pedir', 'Como pedir'],
  ['#duvidas', 'Dúvidas'],
]

export default function Header() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const [dark, setDark] = useState(true)
  const [open, setOpen] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240 && !open)
    const vh = document.querySelector('.vhero')
    const isDark = !!vh && y < vh.offsetHeight - 80
    setDark(isDark)
    setSolid(y > 40 && !isDark)
  })

  const close = () => setOpen(false)

  return (
    <>
      <motion.header
        className={`header ${solid ? 'is-solid' : ''} ${dark && !open ? 'is-dark' : ''}`}
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <a href="#topo" className="brand" aria-label="Nonna, voltar ao topo">
          Nonna<span className="brand__dot" />
        </a>
        <nav className="nav" aria-label="Principal">
          {LINKS.map(([h, t]) => (
            <a key={h} href={h} className="nav__link">
              {t}
            </a>
          ))}
        </nav>
        <a className="btn btn--sm btn--ink header__cta" href={waLink()} target="_blank" rel="noopener">
          <WaIcon /> Pedir agora
        </a>
        <button
          className={`burger ${open ? 'is-open' : ''}`}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <nav aria-label="Menu">
              {LINKS.map(([h, t], i) => (
                <motion.a
                  key={h}
                  href={h}
                  onClick={close}
                  className="menu__link"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.06 }}
                >
                  <small>0{i + 1}</small>
                  {t}
                </motion.a>
              ))}
            </nav>
            <a className="btn btn--tomato btn--block" href={waLink()} target="_blank" rel="noopener" onClick={close}>
              <WaIcon /> Pedir no WhatsApp
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
