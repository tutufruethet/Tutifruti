import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { EASE } from '@/data'

/** Letras que sobem com mola e leve rotação, uma por vez. */
export function Letters({ text, className = '', delay = 0, stagger = 0.035, inView = false, once = true }: {
  text: string; className?: string; delay?: number; stagger?: number; inView?: boolean; once?: boolean
}) {
  const parent: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } }, exit: { transition: { staggerChildren: stagger * 0.6 } } }
  const child: Variants = {
    hidden: { y: '110%', rotate: 8 },
    show: { y: '0%', rotate: 0, transition: { type: 'spring', stiffness: 220, damping: 22 } },
    exit: { y: '-110%', rotate: -6, transition: { duration: 0.45, ease: [0.7, 0, 0.84, 0] } },
  }
  const words = text.split(' ')
  return (
    <motion.span
      className={`inline-block ${className}`}
      variants={parent}
      initial="hidden"
      {...(inView ? { whileInView: 'show', viewport: { once, amount: 0.4 } } : { animate: 'show' })}
      exit="exit"
      aria-label={text}
    >
      {words.map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden>
          {[...w].map((c, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] pt-[0.16em] -mt-[0.16em] align-bottom">
              <motion.span className="inline-block origin-bottom-left" variants={child}>{c}</motion.span>
            </span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </motion.span>
  )
}

/** Linha revelada por máscara (sobe 110% → 0). */
export function Line({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.span
      className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] pt-[0.16em] -mt-[0.16em] ${className}`}
      initial="h"
      whileInView="s"
      viewport={{ once: true, amount: 0.2 }}
    >
      <motion.span
        className="block"
        variants={{ h: { y: '110%', rotate: 3 }, s: { y: '0%', rotate: 0 } }}
        transition={{ duration: 1.1, ease: EASE, delay }}
        style={{ transformOrigin: '0% 100%' }}
      >
        {children}
      </motion.span>
    </motion.span>
  )
}

/** Sobe e aparece quando entra na tela. */
export function Rise({ children, delay = 0, className = '', y = 40 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}
