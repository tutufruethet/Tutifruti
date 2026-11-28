import { useMemo, useRef } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from 'motion/react'
import { img } from '../data.js'

const rad = (a) => (a * Math.PI) / 180
const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

/**
 * Pizza com uma fatia que sai e estica o queijo.
 * Técnica: a fatia é a mesma foto recortada por clip-path em cunha; o buraco mostra a tábua;
 * fios de queijo são curvas SVG ligando a borda do corte à fatia, com "gravidade".
 * `geo` é a elipse da pizza na foto (em % da imagem), porque as fotos são em perspectiva.
 */
export default function SlicePizza({ slug, geo, a0, a1, progress, rest = 14, className = '' }) {
  const reduce = useReducedMotion()
  const box = useRef(null)
  const lift = useRef(null)
  const svg = useRef(null)
  const visible = useInView(box)
  const dragging = useRef(null)
  const { cx, cy, rx, ry } = geo

  const pt = (a, k = 1) => {
    const front = 1 + 0.07 * Math.max(0, Math.sin(rad(a)))
    return [cx + rx * k * Math.cos(rad(a)), cy + ry * k * front * Math.sin(rad(a))]
  }

  const { wedge, u, strands } = useMemo(() => {
    const w = [`${cx}% ${cy}%`]
    for (let a = a0; a <= a1 + 0.01; a += (a1 - a0) / 10) {
      const [x, y] = pt(a, 1.005)
      w.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`)
    }
    const am = rad((a0 + a1) / 2)
    const vx = rx * Math.cos(am)
    const vy = ry * Math.sin(am)
    const n = Math.hypot(vx, vy)
    const r = rnd(11)
    const st = []
    ;[a0, a1].forEach((edge) => {
      for (let i = 0; i < 5; i++) st.push({ a: edge, k: 0.14 + i * 0.17 + r() * 0.05, w: 2 + r() * 2.5, sag: 1.4 + r() * 2.6, ph: r() * 6 })
    })
    for (let i = 0; i < 4; i++) st.push({ a: a0 + ((a1 - a0) * (i + 0.5)) / 4, k: 0.05 + r() * 0.08, w: 3 + r() * 2, sag: 2 + r() * 2.5, ph: r() * 6 })
    return { wedge: `polygon(${w.join(',')})`, u: [vx / n, vy / n], strands: st }
  }, [slug, a0, a1])

  const target = useMotionValue(reduce ? rest : 0)
  const d = useSpring(target, { stiffness: 140, damping: 7, mass: 0.7 })
  const t = useRef(0)

  useMotionValueEvent(progress, 'change', (p) => {
    if (dragging.current || reduce) return
    target.set(Math.min(1, Math.max(0, p * 1.25)) * rest)
  })

  const render = () => {
    const el = lift.current
    const g = svg.current
    if (!el || !g) return
    const dv = d.get()
    const sc = 1 + dv * 0.004
    const dx = dv * u[0]
    const dy = dv * u[1]
    el.style.transform = `translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) scale(${sc.toFixed(4)})`
    const grow = Math.min(1, dv / 4)
    const snap = dv > 26 ? Math.max(0, 1 - (dv - 26) / 6) : 1
    const paths = g.children
    strands.forEach((s, i) => {
      const P = pt(s.a, s.k)
      const Q = [cx + (P[0] - cx) * sc + dx, cy + (P[1] - cy) * sc + dy]
      const len = Math.hypot(Q[0] - P[0], Q[1] - P[1])
      const wob = reduce ? 0 : Math.sin(t.current * 2.4 + s.ph) * 0.4
      const sag = (s.sag + wob) * Math.min(1, len / 7)
      const mx = (P[0] + Q[0]) / 2 - u[1] * sag * 0.3
      const my = (P[1] + Q[1]) / 2 + sag
      const c = `M${P[0].toFixed(2)} ${P[1].toFixed(2)}Q${mx.toFixed(2)} ${my.toFixed(2)} ${Q[0].toFixed(2)} ${Q[1].toFixed(2)}`
      const w = Math.max(0.6, s.w * (1.25 - len / 30)) * grow
      const o = (grow * snap).toFixed(2)
      const a = paths[i * 2]
      const b = paths[i * 2 + 1]
      a.setAttribute('d', c)
      a.setAttribute('stroke-width', w.toFixed(2))
      a.setAttribute('opacity', o)
      b.setAttribute('d', c)
      b.setAttribute('stroke-width', (w * 0.45).toFixed(2))
      b.setAttribute('opacity', o)
    })
  }

  useMotionValueEvent(d, 'change', render)
  useAnimationFrame((time) => {
    if (!visible || reduce) return
    t.current = time / 1000
    render()
  })

  // Puxar a fatia: projeta o arraste na direção da fatia.
  const down = (e) => {
    e.preventDefault()
    const r = box.current.getBoundingClientRect()
    const ux = u[0] * r.width
    const uy = u[1] * r.height
    const n = Math.hypot(ux, uy)
    dragging.current = { x: e.clientX, y: e.clientY, d: target.get(), dir: [ux / n, uy / n], w: r.width }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const g = dragging.current
    if (!g) return
    const proj = ((e.clientX - g.x) * g.dir[0] + (e.clientY - g.y) * g.dir[1]) / g.w * 100
    target.set(Math.max(1, Math.min(34, g.d + proj * 1.2)))
  }
  const up = () => {
    if (!dragging.current) return
    dragging.current = null
    const p = progress.get()
    target.set(reduce ? rest : Math.min(1, Math.max(0, p * 1.25)) * rest)
  }

  const src = img(slug)
  return (
    <div ref={box} className={`slice ${className}`}>
      <img {...src} sizes="(max-width: 800px) 90vw, 50vw" alt="" className="slice__base" loading="lazy" draggable="false" />
      <span className="slice__hole" style={{ clipPath: wedge }} />
      <svg ref={svg} className="slice__cheese" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {strands.flatMap((_, i) => [
          <path key={`a${i}`} stroke="#f2c766" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />,
          <path key={`b${i}`} stroke="#fff3cf" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />,
        ])}
      </svg>
      <div
        ref={lift}
        className="slice__lift"
        style={{ transformOrigin: `${cx}% ${cy}%`, clipPath: wedge }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        data-cursor="Puxe ←"
      >
        <img {...src} sizes="(max-width: 800px) 90vw, 50vw" alt="" loading="lazy" draggable="false" />
      </div>
    </div>
  )
}
