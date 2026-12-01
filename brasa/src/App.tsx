import { AnimatePresence, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import { CartProvider } from './cart'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { Cursor } from './components/Cursor'
import { Hero } from './components/Hero'
import { Orbit } from './components/Orbit'
import { Chapa, Cheese, Manifesto } from './components/Story'
import { Menu } from './components/Menu'
import { CartDrawer, Cta, Footer, Hours, Velocity } from './components/Closing'
import { Loop, Night, Process, Sides, Toss } from './components/Extras'
import ClickSpark from './components/reactbits/ClickSpark'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [started, setStarted] = useState(false)
  const done = useCallback(() => setLoading(false), [])

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09 })
    ;(window as unknown as { __lenis: Lenis }).__lenis = lenis
    let raf = 0
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy() }
  }, [])

  useEffect(() => { document.body.style.overflow = loading ? 'hidden' : '' }, [loading])

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <ClickSpark sparkColor={['#ff4d1f', '#ffb27a']} sparkCount={10} sparkRadius={28} sparkSize={12} duration={500} shape="streak" glow={0.6}>
          <div className="grain" aria-hidden />
          <Cursor />
          <AnimatePresence onExitComplete={() => setStarted(true)}>
            {loading && <Loader key="loader" onDone={done} />}
          </AnimatePresence>
          <Nav />
          <main>
            <Hero started={started || !loading} />
            <Orbit />
            <Loop />
            <Manifesto />
            <Menu />
            <Process />
            <Sides />
            <Toss />
            <Chapa />
            <Velocity />
            <Cheese />
            <Night />
            <Hours />
            <Cta />
          </main>
          <Footer />
          <CartDrawer />
        </ClickSpark>
      </CartProvider>
    </MotionConfig>
  )
}
