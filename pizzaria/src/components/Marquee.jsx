/** Duas fitas inclinadas que se cruzam, correndo em sentidos opostos (estilo faixa de cantina). */
const ITENS = ['Massa leve', 'Borda que estala', 'Molho da casa', 'Manjericão fresco', 'Forno a lenha', 'Mussarela de verdade']
const ITENS2 = ['Pede no zap', 'Chega quentinha', 'Meio a meio vale', 'Feita na hora']

function Ribbon({ items, tone, reverse }) {
  const row = (k) => (
    <div className="ribbon__row" key={k} aria-hidden="true">
      {items.map((t, i) => (
        <span key={i}>
          {t} <i>✶</i>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`ribbon ribbon--${tone}`}>
      <div className={`ribbon__track ${reverse ? 'is-rev' : ''}`}>{[0, 1, 2, 3].map(row)}</div>
    </div>
  )
}

export default function Marquee({ items = ITENS, items2 = ITENS2, double = false, big = false }) {
  return (
    <div className={`ribbons ${big ? 'ribbons--big' : ''} ${double ? '' : 'ribbons--single'}`}>
      <span className="sr-only">{items.join(', ')}</span>
      <Ribbon items={items} tone="tomato" />
      {double && <Ribbon items={items2} tone="ink" reverse />}
    </div>
  )
}
