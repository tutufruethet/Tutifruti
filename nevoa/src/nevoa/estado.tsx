import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type Lenis from 'lenis'
import { FRAGRANCIAS, type FragId } from './dados'

type Item = { frag: FragId; tamanho: string; qtd: number }

type Estado = {
  idx: number
  setIdx: (i: number) => void
  sacola: Item[]
  adicionar: (item: Item) => void
  remover: (i: number) => void
  sacolaAberta: boolean
  setSacolaAberta: (v: boolean) => void
}

const Ctx = createContext<Estado | null>(null)

/** Instância do Lenis compartilhada (null com movimento reduzido). */
export const lenisRef: { current: Lenis | null } = { current: null }

export function irPara(alvo: string | number, offset = 0) {
  const el = typeof alvo === 'string' ? document.querySelector<HTMLElement>(alvo) : null
  const top = typeof alvo === 'number' ? alvo : el ? el.getBoundingClientRect().top + window.scrollY + offset : 0
  if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.4 })
  else window.scrollTo({ top, behavior: 'smooth' })
}

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [idx, setIdxRaw] = useState(0)
  const [sacola, setSacola] = useState<Item[]>([])
  const [sacolaAberta, setSacolaAberta] = useState(false)
  const primeira = useRef(true)

  const setIdx = useCallback((i: number) => setIdxRaw(((i % 4) + 4) % 4), [])

  // aplica o tema na raiz: a transição vem do @property no CSS
  useEffect(() => {
    const c = FRAGRANCIAS[idx].cores
    const r = document.documentElement
    if (primeira.current) { r.style.transition = 'none'; primeira.current = false; requestAnimationFrame(() => (r.style.transition = '')) }
    r.style.setProperty('--n-ink', c.ink)
    r.style.setProperty('--n-mist', c.mist)
    r.style.setProperty('--n-grey', c.grey)
    r.style.setProperty('--n-acc', c.acc)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.ink)
  }, [idx])

  const adicionar = useCallback((item: Item) => {
    setSacola(s => {
      const j = s.findIndex(x => x.frag === item.frag && x.tamanho === item.tamanho)
      if (j < 0) return [...s, item]
      const c = [...s]; c[j] = { ...c[j], qtd: c[j].qtd + item.qtd }; return c
    })
  }, [])
  const remover = useCallback((i: number) => setSacola(s => s.filter((_, k) => k !== i)), [])

  const v = useMemo(() => ({ idx, setIdx, sacola, adicionar, remover, sacolaAberta, setSacolaAberta }), [idx, setIdx, sacola, adicionar, remover, sacolaAberta])
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}

export function useEstado() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useEstado fora do EstadoProvider')
  return v
}

export function useFrag() {
  const { idx } = useEstado()
  return FRAGRANCIAS[idx]
}

export function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => setR(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [])
  return r
}

export function useHover() {
  const [h, setH] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  useEffect(() => {
    const m = window.matchMedia('(hover: hover) and (pointer: fine)')
    const f = () => setH(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [])
  return h
}
