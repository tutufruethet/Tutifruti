import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react'

export const EASE = [0.16, 1, 0.3, 1]

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

/** Texto revelado por linha com máscara. O bloco inteiro dispara o reveal (a máscara esconderia cada linha do observer). */
export function Lines({ lines, as: Tag = 'span', delay = 0, className = '', inView = true }) {
  const reduce = useReducedMotion()
  const M = motion[Tag] || motion.span
  const trigger = inView
    ? { initial: reduce ? false : 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.15 } }
    : { initial: reduce ? false : 'hidden', animate: 'show' }
  return (
    <M className={className} {...trigger}>
      {lines.map((l, i) => (
        <span className="line" key={i}>
          <motion.span
            className="line__in"
            variants={{
              hidden: { y: '110%' },
              show: { y: 0, transition: { duration: 1.1, ease: EASE, delay: delay + i * 0.08 } },
            }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </M>
  )
}

/** Entrada suave (blur fade). */
export function Fade({ children, delay = 0, y = 24, className = '', as = 'div', ...rest }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </M>
  )
}

/** Botão magnético: puxa para o cursor com mola (só com mouse). */
export function Magnetic({ children, strength = 0.35, className = '', ...rest }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 180, damping: 14, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 180, damping: 14, mass: 0.4 })
  const move = (e) => {
    if (!canHover()) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.a ref={ref} className={className} style={{ x: sx, y: sy }} onPointerMove={move} onPointerLeave={leave} {...rest}>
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
