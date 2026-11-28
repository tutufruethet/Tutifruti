import { motion, useReducedMotion } from 'motion/react'
import { SLAP } from './ui.jsx'

/** Selo redondo que "cola" na tela com um tapa e balança no hover. */
export default function Sticker({ text, center = 'N', tone = 'ink', rotate = -10, delay = 0, className = '' }) {
  const reduce = useReducedMotion()
  const id = `st-${text.length}-${center}`
  return (
    <motion.div
      className={`sticker sticker--${tone} ${className}`}
      initial={reduce ? false : { scale: 2.2, rotate: rotate - 30, opacity: 0 }}
      whileInView={{ scale: 1, rotate, opacity: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ ...SLAP, delay }}
      whileHover={{ rotate: [rotate, rotate + 12, rotate - 8, rotate], transition: { duration: 0.6 } }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 200 200" className="sticker__ring">
        <defs>
          <path id={id} d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
        </defs>
        <text>
          <textPath href={`#${id}`} textLength="448">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <span className="sticker__c">{center}</span>
    </motion.div>
  )
}
