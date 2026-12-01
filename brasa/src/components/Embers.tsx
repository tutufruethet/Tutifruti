import { useEffect, useRef } from 'react'

/** Brasas subindo que fogem do mouse (canvas, DPR ≤ 1.5, pausa fora da tela). */
export function Embers({ className = '', density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, x = c.getContext('2d')!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    const N = Math.round((innerWidth < 900 ? 45 : 110) * density)
    let W = 0, H = 0, run = true, raf = 0
    const mouse = { x: -999, y: -999 }
    type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; ph: number }
    const ps: P[] = []
    const size = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0) }
    const spawn = (p: Partial<P> = {}) => Object.assign(p, {
      x: Math.random() * W, y: H + Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 0.3, vy: -(0.35 + Math.random() * 1.1),
      r: 0.6 + Math.random() * 2.2, life: 0, max: 220 + Math.random() * 360, ph: Math.random() * 6.28,
    }) as P
    size()
    for (let i = 0; i < N; i++) { const p = spawn(); p.y = Math.random() * H; ps.push(p) }
    const host = c.parentElement!
    const onMove = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    const onLeave = () => { mouse.x = mouse.y = -999 }
    host.addEventListener('pointermove', onMove); host.addEventListener('pointerleave', onLeave)
    addEventListener('resize', size)
    const draw = () => {
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'
      for (const p of ps) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy)
        if (d < 150 && d > 0) { const f = (150 - d) / 150; p.vx += (dx / d) * f; p.vy += (dy / d) * f * 0.6 }
        p.vx *= 0.95; p.vy = p.vy * 0.97 - 0.02
        p.x += p.vx + Math.sin(p.life * 0.02 + p.ph) * 0.35; p.y += p.vy; p.life++
        const a = Math.sin(Math.min(p.life / p.max, 1) * Math.PI) * (0.55 + Math.sin(p.life * 0.3 + p.ph) * 0.45)
        x.beginPath(); x.arc(p.x, p.y, p.r * 3, 0, 6.283); x.fillStyle = `rgba(255,77,31,${a * 0.18})`; x.fill()
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fillStyle = `rgba(255,${(150 + p.r * 30) | 0},90,${a})`; x.fill()
        if (p.life > p.max || p.y < -20) spawn(p)
      }
    }
    const loop = () => { if (!run) return; draw(); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run && !reduce) { cancelAnimationFrame(raf); loop() } })
    io.observe(c)
    if (reduce) { for (let i = 0; i < 140; i++) ps.forEach(p => { p.y += p.vy; p.life++ }); draw() }
    return () => { run = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave) }
  }, [density])
  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
