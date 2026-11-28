import { useState } from 'react'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react'
import { EASE, WaIcon } from './ui.jsx'
import { waLink } from '../data.js'

/** CTA sempre à mão depois do hero; some perto do CTA final. */
export default function FloatingCta() {
  const { scrollY, scrollYProgress } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => {
    const vh = document.querySelector('.vhero')
    const start = vh ? vh.offsetHeight - window.innerHeight * 0.4 : window.innerHeight * 0.85
    setShow(y > start && scrollYProgress.get() < 0.9)
  })
  return (
    <>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <AnimatePresence>
        {show && (
          <motion.a
            className="float-cta"
            href={waLink()}
            target="_blank"
            rel="noopener"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <WaIcon /> <span>Pedir no WhatsApp</span>
          </motion.a>
        )}
      </AnimatePresence>
    </>
  )
}
