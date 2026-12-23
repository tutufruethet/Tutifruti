import React from "react";

/** Cursor grande (54 px). x, y = ponta da seta, em px do quadro. */
export const Cursor: React.FC<{ x: number; y: number; clique?: number; mao?: number; op?: number; s?: number }> = ({ x, y, clique = 0, mao = 0, op = 1, s = 54 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, zIndex: 90, opacity: op, transform: `translate(${x}px, ${y}px) scale(${1 - clique * 0.16 - mao * 0.06}) rotate(${mao * -6}deg)`, transformOrigin: "0 0", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.45))" }}>
    <svg width={s * 0.72} height={s} viewBox="0 0 18 25" style={{ display: "block", marginLeft: -s * 0.045, marginTop: -s * 0.045 }}>
      <path d="M1.2 1.2v18.6l4.5-4.2 3 7.1 3.3-1.4-3-7h6.3L1.2 1.2Z" fill="#0b0d14" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  </div>
);
