import { useEffect, useRef } from 'react'
import type { Origem } from './Frasco3D'

type P = { x: number; y: number; vx: number; vy: number; r: number; vida: number; max: number; nuvem: boolean }

type Props = {
  origem: React.RefObject<Origem>
  borrifando: React.RefObject<boolean>
  mira: React.RefObject<{ x: number; y: number }>
  cor: string
  reduzido: boolean
}

/**
 * Interação assinatura (inspirada no Perfume Spray Easter Egg da Le Labo):
 * enquanto o clique fica pressionado, gotículas e nuvens de névoa saem do bico
 * do frasco em direção ao cursor. Canvas 2D, para sozinho quando não há partícula.
 */
export function Borrifo({ origem, borrifando, mira, cor, reduzido }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const corRef = useRef(cor)
  corRef.current = cor

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const ps: P[] = []
    let raf = 0
    let rodando = false
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const medir = () => {
      cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    medir()
    const ro = new ResizeObserver(medir); ro.observe(cv)

    const emitir = () => {
      const o = origem.current
      if (!o.ok) return
      const alvo = mira.current
      let ang = Math.atan2(alvo.y - o.y, alvo.x - o.x)
      if (!isFinite(ang) || Math.hypot(alvo.x - o.x, alvo.y - o.y) < 30) ang = -Math.PI / 2 + 0.6
      const n = reduzido ? 2 : 9
      for (let i = 0; i < n; i++) {
        const nuvem = i % 3 === 0
        const a = ang + (Math.random() - 0.5) * (nuvem ? 0.9 : 0.5)
        const v = nuvem ? 1.2 + Math.random() * 1.6 : 4 + Math.random() * 6
        ps.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: nuvem ? 20 + Math.random() * 26 : 0.8 + Math.random() * 1.8, vida: 0, max: nuvem ? 90 + Math.random() * 60 : 34 + Math.random() * 26, nuvem })
      }
      if (ps.length > 900) ps.splice(0, ps.length - 900)
    }

    const laco = () => {
      ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight)
      if (borrifando.current) emitir()
      ctx.globalCompositeOperation = 'lighter'
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]
        p.vida++
        p.x += p.vx; p.y += p.vy
        p.vx *= p.nuvem ? 0.975 : 0.94; p.vy = p.vy * (p.nuvem ? 0.975 : 0.94) + (p.nuvem ? -0.01 : 0.03)
        if (p.nuvem) p.r += 0.8
        const t = p.vida / p.max
        if (t >= 1) { ps.splice(i, 1); continue }
        const alfa = (p.nuvem ? 0.26 : 0.8) * (1 - t) * Math.min(1, t * 6)
        ctx.globalAlpha = alfa
        if (p.nuvem) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
          g.addColorStop(0, corRef.current); g.addColorStop(1, 'transparent')
          ctx.fillStyle = g
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
        } else {
          ctx.fillStyle = '#ffffff'
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      if (ps.length || borrifando.current) raf = requestAnimationFrame(laco)
      else rodando = false
    }

    const acordar = () => { if (!rodando) { rodando = true; raf = requestAnimationFrame(laco) } }
    window.addEventListener('nevoa:borrifo', acordar)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('nevoa:borrifo', acordar) }
  }, [origem, borrifando, mira, reduzido])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-30 h-full w-full" />
}
