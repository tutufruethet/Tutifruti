import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { EASE, SPRING, Lines, Magnetic, WaIcon } from './ui.jsx'
import { CIDADE, HORARIO, waLink } from '../data.js'

// Tela em pé (celular, painel estreito) recebe o corte vertical, mais leve e com keyframes mais densos.
const tall = () => typeof window !== 'undefined' && window.matchMedia('(max-aspect-ratio: 1/1)').matches
const VIDEO = () => (tall() ? 'video/hero-scrub-m.mp4' : 'video/hero-scrub.mp4')
const POSTER = () => (tall() ? 'video/hero-poster-m.jpg' : 'video/hero-poster.jpg')
const ENDING = 'video/hero-ending.jpg'

// O vídeo de scroll roda em qualquer tela; só quem pediu menos movimento recebe a foto parada.
const GATES = ['(prefers-reduced-motion: reduce)']
const gated = () => GATES.some((q) => window.matchMedia(q).matches)

function useGate() {
  const [g, setG] = useState(() => (typeof window === 'undefined' ? true : gated()))
  useEffect(() => {
    const mqs = GATES.map((q) => window.matchMedia(q))
    const on = () => setG(gated())
    mqs.forEach((m) => m.addEventListener('change', on))
    return () => mqs.forEach((m) => m.removeEventListener('change', on))
  }, [])
  return g
}

/** Uma faixa de legenda: aparece no seu trecho do scroll e as letras pulam quando ela entra. */
function Band({ p, range, first, last, className = '', children }) {
  const [a, b] = range
  const f = Math.min(0.03, (b - a) / 3)
  const opacity = useTransform(p, [a, a + f, b - f, b], [first ? 1 : 0, 1, 1, last ? 1 : 0])
  const [on, setOn] = useState(!!first)
  useMotionValueEvent(p, 'change', (v) => setOn(v >= a + (first ? 0 : f * 0.3) && v <= b - (last ? 0 : f * 0.3)))
  return (
    <motion.div className={`vband ${className}`} style={{ opacity }}>
      {children(on)}
    </motion.div>
  )
}

/** Hero de vídeo controlado pelo scroll: a pizza sai do forno conforme a página desce. */
export default function VideoHero({ ready }) {
  const off = useGate()
  const reduce = useReducedMotion()
  const sec = useRef(null)
  const video = useRef(null)
  const ring = useRef(null)
  const [state, setState] = useState('idle') // idle | loading | ready | failed

  const { scrollYProgress: p } = useScroll({ target: sec, offset: ['start start', 'end end'] })

  // Carrega o vídeo como Blob (funciona até em hospedagem sem Range), com anel honesto.
  useEffect(() => {
    if (off) return
    let cancel = false
    let url
    const ctrl = new AbortController()
    const start = async () => {
      setState('loading')
      try {
        let watchdog = setTimeout(() => ctrl.abort(), 20000)
        const res = await fetch(VIDEO(), { signal: ctrl.signal, priority: 'low' })
        if (!res.ok) throw new Error('video')
        const total = Number(res.headers.get('Content-Length')) || 6e6
        const reader = res.body.getReader()
        const chunks = []
        let got = 0
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          clearTimeout(watchdog)
          watchdog = setTimeout(() => ctrl.abort(), 20000)
          chunks.push(value)
          got += value.length
          ring.current?.style.setProperty('--ld', Math.round(126 * (1 - Math.min(1, got / total))))
        }
        clearTimeout(watchdog)
        if (cancel) return
        url = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }))
        const v = video.current
        v.src = url
        v.load()
        // iOS só decodifica quadros depois de um play; vídeo mudo pode tocar sem toque.
        v.play()
          .then(() => v.pause())
          .catch(() => {})
        v.addEventListener(
          'canplay',
          () => {
            seekTo(p.get() * v.duration)
            setState('ready')
          },
          { once: true },
        )
      } catch {
        if (!cancel) setState('failed')
      }
    }
    // O pôster ganha a corrida de banda: o vídeo só começa depois dele.
    const img = new Image()
    img.onload = img.onerror = start
    img.src = POSTER()
    return () => {
      cancel = true
      ctrl.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [off])

  // Seek com trava: nunca dois seeks no ar, guarda só o mais novo.
  const busy = useRef(false)
  const pending = useRef(null)
  const seekTo = (t) => {
    const v = video.current
    if (!v || !v.duration || Number.isNaN(t)) return
    if (busy.current) {
      pending.current = t
      return
    }
    busy.current = true
    v.currentTime = Math.min(v.duration - 0.05, Math.max(0, t))
  }
  useEffect(() => {
    const v = video.current
    if (!v) return
    const seeked = () => {
      busy.current = false
      if (pending.current !== null) {
        const t = pending.current
        pending.current = null
        seekTo(t)
      }
    }
    const err = () => {
      busy.current = false
      pending.current = null
    }
    v.addEventListener('seeked', seeked)
    v.addEventListener('error', err)
    return () => {
      v.removeEventListener('seeked', seeked)
      v.removeEventListener('error', err)
    }
  }, [off])

  // Tempo exibido segue o scroll com suavização independente da taxa de quadros; o loop descansa.
  const target = useRef(0)
  const shown = useRef(0)
  const raf = useRef(null)
  const last = useRef(0)
  const tick = (now) => {
    const dt = Math.min(100, now - (last.current || now))
    last.current = now
    shown.current += (target.current - shown.current) * (1 - Math.pow(1 - 0.16, dt / 16.667))
    if (Math.abs(target.current - shown.current) < 0.0005) {
      shown.current = target.current
      raf.current = null
      last.current = 0
    } else raf.current = requestAnimationFrame(tick)
    const v = video.current
    if (v?.duration) seekTo(shown.current * v.duration)
  }
  useMotionValueEvent(p, 'change', (v) => {
    if (off || state !== 'ready') return
    target.current = v
    if (raf.current === null) raf.current = requestAnimationFrame(tick)
  })
  useEffect(() => () => raf.current && cancelAnimationFrame(raf.current), [])

  // Zoom leve e respiro do palco, independentes do vídeo.
  const glow = useTransform(p, [0, 0.5, 1], [0.35, 0.6, 0.9])

  if (off) {
    return (
      <section id="topo" className="vhero vhero--static" aria-label="Nonna, pizzaria de forno a lenha">
        <img className="vhero__still" src={ENDING} alt="Pizza Della Nonna saindo do forno a lenha" fetchPriority="high" />
        <div className="vhero__scrim" />
        <div className="vhero__static-in">
          <span className="vhero__eyebrow">Pizzaria de forno a lenha · {CIDADE}</span>
          <Lines as="h1" className="vhero__title" lines={['Saiu do forno.', <em key="e">Agora é com você.</em>]} show={ready} />
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease: EASE, delay: 0.2 }}
            className="vhero__ctas"
          >
            <a className="btn btn--tomato" href={waLink()} target="_blank" rel="noopener">
              <WaIcon /> Pedir no WhatsApp
            </a>
            <span className="vhero__hours">{HORARIO}</span>
          </motion.div>
        </div>
      </section>
    )
  }

  return (
    <section id="topo" ref={sec} className="vhero" aria-label="Nonna, pizzaria de forno a lenha">
      <div className="vhero__stage">
        <div className="vhero__media">
          <div className="vhero__poster" style={{ backgroundImage: `url(${POSTER()})` }} />
          <video
            ref={video}
            className={`vhero__video ${state === 'ready' ? 'is-ready' : ''}`}
            muted
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
        <div className="vhero__scrim" />
        <motion.div className="vhero__glow" style={{ opacity: glow }} aria-hidden="true" />

        <h1 className="sr-only">Nonna, pizzaria de forno a lenha em {CIDADE}. Peça pelo WhatsApp.</h1>

        <Band p={p} range={[0, 0.3]} first className="vband--1">
          {(on) => (
            <>
              <span className="vhero__eyebrow">Pizzaria de forno a lenha · {CIDADE}</span>
              <Lines as="p" className="vhero__word" lines={['Nonna']} show={on && ready} stagger={0.06} />
            </>
          )}
        </Band>
        <Band p={p} range={[0.33, 0.64]} className="vband--2">
          {(on) => (
            <Lines as="p" className="vhero__big" lines={['A massa descansa.', <em key="e">O forno faz o resto.</em>]} show={on} />
          )}
        </Band>
        <Band p={p} range={[0.68, 1]} last className="vband--3">
          {(on) => (
            <>
              <Lines as="p" className="vhero__big" lines={['Saiu do forno.', <em key="e">Agora é com você.</em>]} show={on} />
              <motion.div
                className="vhero__ctas"
                animate={on ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 30, scale: 0.9 }}
                transition={{ ...SPRING, delay: on ? 0.35 : 0 }}
              >
                <Magnetic className="btn btn--tomato" href={waLink()} target="_blank" rel="noopener">
                  <WaIcon /> Pedir no WhatsApp
                </Magnetic>
                <a className="btn btn--line" href="#cardapio">
                  Ver cardápio <span aria-hidden="true">↓</span>
                </a>
              </motion.div>
            </>
          )}
        </Band>

        <div className="vhero__foot" aria-hidden="true">
          {state === 'loading' ? (
            <svg className="vring" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
              <circle
                ref={ring}
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="126"
                style={{ strokeDashoffset: 'var(--ld, 126)' }}
                transform="rotate(-90 24 24)"
              />
            </svg>
          ) : (
            <span className="vhero__scroll">Role ↓</span>
          )}
          <span>{HORARIO}</span>
        </div>
      </div>
    </section>
  )
}
