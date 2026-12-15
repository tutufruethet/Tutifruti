import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { EstadoProvider, lenisRef } from '@/nevoa/estado'
import { Palco } from '@/nevoa/Palco'
import { Efeitos, Loader, Menu, Sacola } from '@/nevoa/Globais'

// seções de baixo em pedaços separados (carregam enquanto o loader roda)
const Abaixo = lazy(() => import('@/nevoa/Abaixo'))

gsap.registerPlugin(ScrollTrigger)

function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenisRef.current = null }
  }, [])
}

export default function App() {
  const [carregando, setCarregando] = useState(true)
  const fim = useCallback(() => setCarregando(false), [])
  useLenis()
  useEffect(() => { document.documentElement.style.overflow = carregando ? 'hidden' : '' }, [carregando])
  return (
    <EstadoProvider>
      <TooltipProvider delayDuration={150}>
        {carregando && <Loader onFim={fim} />}
        <a href="#palco" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded focus:bg-mist focus:px-4 focus:py-2 focus:text-ink">Pular para o conteúdo</a>
        <Menu />
        <main>
          <Palco />
          <Suspense fallback={<div className="h-[200svh]" />}>
            <Abaixo />
          </Suspense>
        </main>
        <Sacola />
        <Efeitos />
        <Toaster position="bottom-center" />
      </TooltipProvider>
    </EstadoProvider>
  )
}
