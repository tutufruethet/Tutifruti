import React from "react";

type P = { s?: number };
const Svg: React.FC<React.PropsWithChildren<P>> = ({ s = 24, children }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }}>{children}</svg>
);

/** Símbolo da Dashy: corpo (o D) e esfera (você). `corpo` e `esfera` de 0 a 1 para a montagem final. */
export const Simbolo: React.FC<P & { id?: string }> = ({ s = 24, id = "d" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ display: "block", overflow: "visible" }}>
    <defs>
      <linearGradient id={`${id}-corpo`} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#C7D2FE" /><stop offset="0.4" stopColor="#818CF8" /><stop offset="1" stopColor="#4338CA" />
      </linearGradient>
      <radialGradient id={`${id}-bola`} cx="10.5" cy="12" r="1.8" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#F0F4FF" /><stop offset="0.6" stopColor="#C7D2FE" /><stop offset="1" stopColor="#A5B4FC" />
      </radialGradient>
    </defs>
    <path fill={`url(#${id}-corpo)`} fillRule="evenodd" clipRule="evenodd" d={D_CORPO} />
    <circle cx="10.5" cy="12" r="1.5" fill={`url(#${id}-bola)`} />
  </svg>
);
export const D_CORPO =
  "M5 2.5H13A8.5 8.5 0 0 1 13 21.5H5C4.17 21.5 3.5 20.83 3.5 20V4C3.5 3.17 4.17 2.5 5 2.5ZM7.5 6.5V17.5H13A5.5 5.5 0 0 0 13 6.5H7.5Z";

export const YouTube: React.FC<P> = (p) => (
  <Svg {...p}>
    <path fill="#FF0033" d="M23.5 6.5a2.9 2.9 0 0 0-2-2.1C19.7 3.9 12 3.9 12 3.9s-7.7 0-9.5.5a2.9 2.9 0 0 0-2 2.1A30 30 0 0 0 0 12a30 30 0 0 0 .5 5.5 2.9 2.9 0 0 0 2 2.1c1.8.5 9.5.5 9.5.5s7.7 0 9.5-.5a2.9 2.9 0 0 0 2-2.1A30 30 0 0 0 24 12a30 30 0 0 0-.5-5.5Z" />
    <path fill="#fff" d="M9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
  </Svg>
);
export const Gmail: React.FC<P> = (p) => (
  <Svg {...p}>
    <path fill="#4285F4" d="M1.6 20H5v-8.3L0 8v10.4C0 19.3.7 20 1.6 20Z" />
    <path fill="#34A853" d="M19 20h3.4c.9 0 1.6-.7 1.6-1.6V8l-5 3.7V20Z" />
    <path fill="#FBBC04" d="M19 5.1v6.6l5-3.7V6c0-2-2.3-3.2-3.9-2L19 5.1Z" />
    <path fill="#EA4335" d="M5 11.7V5.1l7 5.2 7-5.2v6.6l-7 5.2-7-5.2Z" />
    <path fill="#C5221F" d="M0 6v2l5 3.7V5.1L3.9 4C2.3 2.8 0 4 0 6Z" />
  </Svg>
);
export const Spotify: React.FC<P> = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="11" fill="#1DB954" />
    <path d="M6.6 9.6c3.6-1.1 8.2-.8 11.4 1.3M7 12.6c3-.9 6.8-.6 9.4 1M7.5 15.4c2.4-.7 5.2-.5 7.4.8" fill="none" stroke="#0b0d14" strokeWidth="1.7" strokeLinecap="round" />
  </Svg>
);
export const Notion: React.FC<P> = (p) => (
  <Svg {...p}>
    <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#fff" />
    <path fill="#111" d="M6.5 6.2h2.9l5.7 8.4V6.2h2.4v11.6h-2.7L9 9.3v8.5H6.5V6.2Z" />
  </Svg>
);
export const Figma: React.FC<P> = (p) => (
  <Svg {...p}>
    <path fill="#F24E1E" d="M8 2h4v7H8a3.5 3.5 0 1 1 0-7Z" /><path fill="#FF7262" d="M12 2h4a3.5 3.5 0 1 1 0 7h-4V2Z" />
    <path fill="#A259FF" d="M8 9h4v7H8a3.5 3.5 0 1 1 0-7Z" /><circle cx="15.5" cy="12.5" r="3.5" fill="#1ABCFE" />
    <path fill="#0ACF83" d="M8 16h4v3.5A3.5 3.5 0 1 1 8 16Z" />
  </Svg>
);
export const Instagram: React.FC<P & { id?: string }> = ({ id = "ig", ...p }) => (
  <Svg {...p}>
    <defs>
      <radialGradient id={id} cx="30%" cy="107%" r="150%">
        <stop offset="0" stopColor="#FDF497" /><stop offset="0.1" stopColor="#FDF497" /><stop offset="0.5" stopColor="#FD5949" />
        <stop offset="0.75" stopColor="#D6249F" /><stop offset="1" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect x="1" y="1" width="22" height="22" rx="6" fill={`url(#${id})`} />
    <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3.4" fill="none" stroke="#fff" strokeWidth="1.8" /><circle cx="16.6" cy="7.4" r="1.1" fill="#fff" />
  </Svg>
);
