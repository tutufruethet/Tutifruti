import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ITEMS, type Item } from './data'

type Line = { id: string; qty: number }
type Fly = { key: number; img: string; from: DOMRect; to: DOMRect }

type Ctx = {
  lines: Line[]
  count: number
  total: number
  open: boolean
  bump: number
  setOpen: (v: boolean) => void
  add: (item: Item, fromEl?: HTMLElement | null) => void
  change: (id: string, delta: number) => void
}

const CartCtx = createContext<Ctx | null>(null)
export const useCart = () => useContext(CartCtx)!

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([])
  const [open, setOpen] = useState(false)
  const [flies, setFlies] = useState<Fly[]>([])
  const [bump, setBump] = useState(0)

  const change = useCallback((id: string, delta: number) => {
    setLines(ls => {
      const ex = ls.find(l => l.id === id)
      if (!ex) return delta > 0 ? [...ls, { id, qty: delta }] : ls
      return ls.map(l => (l.id === id ? { ...l, qty: l.qty + delta } : l)).filter(l => l.qty > 0)
    })
  }, [])

  const add = useCallback((item: Item, fromEl?: HTMLElement | null) => {
    window.dispatchEvent(new Event('brasa:add'))
    const target = document.getElementById('cart-pill')
    if (fromEl && target && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const key = Date.now() + Math.random()
      setFlies(f => [...f, { key, img: item.img, from: fromEl.getBoundingClientRect(), to: (r => (r.bottom < 0 ? new DOMRect(r.x, 24, r.width, r.height) : r))(target.getBoundingClientRect()) }])
      setTimeout(() => { change(item.id, 1); setBump(b => b + 1) }, 750)
    } else { change(item.id, 1); setBump(b => b + 1) }
  }, [change])

  const value = useMemo(() => {
    const count = lines.reduce((a, l) => a + l.qty, 0)
    const total = lines.reduce((a, l) => a + l.qty * (ITEMS.find(i => i.id === l.id)?.price ?? 0), 0)
    return { lines, count, total, open, setOpen, add, change, bump }
  }, [lines, open, add, change, bump])

  return (
    <CartCtx.Provider value={value}>
      {children}
      {/* foto voando até o pedido */}
      <div className="pointer-events-none fixed inset-0 z-[80]">
        <AnimatePresence>
          {flies.map(f => {
            const size = Math.min(f.from.width, f.from.height, 220)
            const x0 = f.from.left + f.from.width / 2 - size / 2
            const y0 = f.from.top + f.from.height / 2 - size / 2
            const x1 = f.to.left + f.to.width / 2 - size / 2
            const y1 = f.to.top + f.to.height / 2 - size / 2
            return (
              <motion.img
                key={f.key}
                src={f.img}
                alt=""
                className="absolute left-0 top-0 rounded-full object-cover"
                style={{ width: size, height: size }}
                initial={{ x: x0, y: y0, scale: 1, rotate: 0, opacity: 1 }}
                animate={{ x: [x0, (x0 + x1) / 2, x1], y: [y0, Math.min(y0, y1) - 160, y1], scale: [1, 0.7, 0.12], rotate: [0, -120, -320], opacity: [1, 1, 0.9] }}
                transition={{ duration: 0.75, ease: [0.6, 0, 0.3, 1], times: [0, 0.45, 1] }}
                onAnimationComplete={() => setFlies(fs => fs.filter(x => x.key !== f.key))}
              />
            )
          })}
        </AnimatePresence>
      </div>
    </CartCtx.Provider>
  )
}
