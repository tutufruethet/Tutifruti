import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'

/** Selo circular que gira com o scroll. */
export default function Badge({ text = 'Forno a lenha ✶ Massa de longa fermentação ✶ ', className = '' }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const rotate = useTransform(scrollY, [0, 1600], [0, reduce ? 0 : 360], { clamp: false })
  return (
    <motion.div className={`badge ${className}`} style={{ rotate }} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="badge__ring">
        <defs>
          <path id="badge-c" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <text>
          <textPath href="#badge-c" textLength="462">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      <span className="badge__n">N</span>
    </motion.div>
  )
}
