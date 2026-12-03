import React from 'react';
import { EMBLEM, emblemSvgPath } from '../brand/emblem';
import { WORDMARK } from '../brand/wordmark';

// Emblema em SVG com gradiente metálico (mesma geometria do cartão 3D).
export const Emblem = ({ height = 80, id = 'e' }) => {
  const w = ((EMBLEM.x2 - EMBLEM.x1) / 100) * height;
  return (
    <svg width={w} height={height} viewBox={`${EMBLEM.x1} 0 ${EMBLEM.x2 - EMBLEM.x1} 100`} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c3c7cd" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9aa0a7" />
          <stop offset="1" stopColor="#5d6168" />
        </linearGradient>
      </defs>
      <path d={emblemSvgPath(EMBLEM.upper)} fill={`url(#${id}u)`} />
      <path d={emblemSvgPath(EMBLEM.lower)} fill={`url(#${id}l)`} />
    </svg>
  );
};

// Wordmark POWER em SVG (path vetorial idêntico ao do cartão).
export const Wordmark = ({ height = 40, fill = '#eceef1' }) => {
  const w = WORDMARK.x2 - WORDMARK.x1;
  const h = WORDMARK.y2 - WORDMARK.y1;
  return (
    <svg width={(w / h) * height} height={height} viewBox={`${WORDMARK.x1} ${WORDMARK.y1} ${w} ${h}`} style={{ display: 'block' }}>
      <path d={WORDMARK.d} fill={fill} />
    </svg>
  );
};
