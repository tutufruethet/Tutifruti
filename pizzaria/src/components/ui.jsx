import { Children, cloneElement, isValidElement, useRef } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react'

/** Mola da casa: chega rápido e quica uma vez. Tudo no site usa uma destas três. */
export const SPRING = { type: 'spring', stiffness: 420, damping: 16, mass: 0.8 }
export const SOFT = { type: 'spring', stiffness: 160, damping: 18 }
export const SLAP = { type: 'spring', stiffness: 600, damping: 14, mass: 0.9 }
export const EASE = [0.22, 1, 0.36, 1]

// Pseudoaleatório com semente: os "tortos" saem iguais em todo carregamento.
const tilt = (i) => (((i * 9301 + 49297) % 233280) / 233280 - 0.5) * 24

/** Quebra um texto em letras que pulam. Preserva <em> e outros elementos simples. */
function splitLetters(node, counter, letterVariants) {
  if (typeof node === 'string') {
    return node.split(/(\s+)/).map((word, w) => {
      if (/^\s+$/.test(word)) return word
      return (
        <span className="word" key={`w${counter.i}-${w}`}>
          {[...word].map((ch) => {
            const i = counter.i++
            return (
              <motion.span key={i} className="ch" custom={i} variants={letterVariants}>
                {ch}
              </motion.span>
            )
          })}
        </span>
      )
    })
  }
  if (isValidElement(node)) {
    return cloneElement(node, {}, Children.map(node.props.children, (c) => splitLetters(c, counter, letterVariants)))
  }
  return node
}

const textOf = (node) =>
  typeof node === 'string'
    ? node
    : isValidElement(node)
      ? Children.toArray(node.props.children).map(textOf).join('')
      : Array.isArray(node)
        ? node.map(textOf).join('')
        : ''

/**
 * Título com letras que pulam no lugar, uma a uma, com quique.
 * `show` controla de fora (ex.: faixas do vídeo); sem ele, dispara ao entrar na tela.
 */
export function Lines({ lines, as: Tag = 'span', delay = 0, className = '', inView = true, show, stagger = 0.022 }) {
  const reduce = useReducedMotion()
  const M = motion[Tag] || motion.span
  const letter = {
    hidden: (i) => ({ y: '0.7em', opacity: 0, rotate: tilt(i), scale: 0.5 }),
    show: (i) => ({ y: 0, opacity: 1, rotate: 0, scale: 1, transition: { ...SPRING, delay: delay + i * stagger } }),
  }
  const counter = { i: 0 }
  const trigger =
    show !== undefined
      ? { initial: reduce ? false : 'hidden', animate: show || reduce ? 'show' : 'hidden' }
      : inView
        ? { initial: reduce ? false : 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.2 } }
        : { initial: reduce ? false : 'hidden', animate: 'show' }
  return (
    <M className={`bounce ${className}`} {...trigger}>
      <span className="sr-only">{lines.map(textOf).join(' ')}</span>
      <span aria-hidden="true">
        {lines.map((l, i) => (
          <span className="line" key={i}>
            {splitLetters(l, counter, letter)}
          </span>
        ))}
      </span>
    </M>
  )
}

/** Entrada com mola: sobe e assenta com um quique curto. */
export function Fade({ children, delay = 0, y = 36, className = '', as = 'div', ...rest }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ ...SOFT, delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

/** Botão que puxa para o cursor e afunda no clique. */
export function Magnetic({ children, strength = 0.3, className = '', ...rest }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 12 })
  const sy = useSpring(y, { stiffness: 260, damping: 12 })
  const move = (e) => {
    if (!window.matchMedia('(hover: hover)').matches) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.a
      ref={ref}
      className={className}
      style={{ x: sx, y: sy }}
      onPointerMove={move}
      onPointerLeave={leave}
      whileTap={{ scale: 0.92 }}
      transition={SPRING}
      {...rest}
    >
      {children}
    </motion.a>
  )
}

export function WaIcon() {
  return (
    <svg className="wa-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"
      />
    </svg>
  )
}
