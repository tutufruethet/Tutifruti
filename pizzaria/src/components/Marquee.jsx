const ITENS = ['Massa leve', 'Borda que estala', 'Molho da casa', 'Manjericão fresco', 'Forno a lenha', 'Mussarela de verdade']

export default function Marquee({ items = ITENS, big = false, accent }) {
  const row = (
    <div className="marquee__row" aria-hidden="true">
      {items.map((t, i) => (
        <span key={i} className={t === accent ? 'is-accent' : ''}>
          {t} <i>✶</i>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`marquee ${big ? 'marquee--big' : ''}`}>
      <span className="sr-only">{items.join(', ')}</span>
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  )
}
