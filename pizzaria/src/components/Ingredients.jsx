/** Ingredientes desenhados em estilo adesivo (contorno de tinta grosso), para caírem na pizza. */
const OUT = '#1b1511'

export const Basil = () => (
  <svg viewBox="0 0 100 70" aria-hidden="true">
    <path d="M6 40C20 8 70 -2 94 30C70 64 22 66 6 40Z" fill="#3f8a3a" stroke={OUT} strokeWidth="5" strokeLinejoin="round" />
    <path d="M12 40C40 34 66 32 92 31" stroke={OUT} strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M40 36L32 22M58 33L52 18M58 34L64 48M40 37L46 52" stroke={OUT} strokeWidth="3" strokeLinecap="round" />
  </svg>
)
export const Tomato = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#d9381e" stroke={OUT} strokeWidth="5" />
    <circle cx="50" cy="50" r="31" fill="#f0664a" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <ellipse
        key={a}
        cx={50 + 18 * Math.cos((a * Math.PI) / 180)}
        cy={50 + 18 * Math.sin((a * Math.PI) / 180)}
        rx="6"
        ry="4"
        fill="#f6d36b"
        stroke={OUT}
        strokeWidth="2"
        transform={`rotate(${a} ${50 + 18 * Math.cos((a * Math.PI) / 180)} ${50 + 18 * Math.sin((a * Math.PI) / 180)})`}
      />
    ))}
    <circle cx="50" cy="50" r="6" fill="#fff3cf" stroke={OUT} strokeWidth="2" />
  </svg>
)
export const Olive = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="42" fill="#2b2420" stroke={OUT} strokeWidth="5" />
    <circle cx="50" cy="50" r="17" fill="#f3ede3" stroke={OUT} strokeWidth="5" />
    <path d="M28 34a28 28 0 0 1 16-12" stroke="#6b5d55" strokeWidth="5" fill="none" strokeLinecap="round" />
  </svg>
)
export const Pepperoni = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#b8321c" stroke={OUT} strokeWidth="5" />
    {[
      [34, 34, 6],
      [62, 30, 4],
      [66, 60, 7],
      [38, 66, 5],
      [52, 48, 3],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#f0b48a" />
    ))}
  </svg>
)
export const Mushroom = () => (
  <svg viewBox="0 0 100 90" aria-hidden="true">
    <path d="M10 46C10 18 90 18 90 46Z" fill="#e7d3b4" stroke={OUT} strokeWidth="5" strokeLinejoin="round" />
    <path d="M38 46H62V78C62 84 38 84 38 78Z" fill="#f3e6cf" stroke={OUT} strokeWidth="5" strokeLinejoin="round" />
  </svg>
)
