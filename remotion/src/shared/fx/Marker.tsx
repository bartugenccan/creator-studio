/**
 * Keçeli kalem / kuru fırça çizgisi: değişken kalınlıklı yol (./math markerStrokePath) + kuru fırça filtresi
 * (düşük frekanslı yer değiştirme → pürüzlü kenar; yüksek frekanslı eşik → ince boşluklar), soldan sağa
 * clip ile çizilir. Konteynerinin genişliğine yayılır (viewBox, preserveAspectRatio="none").
 * Tamamen deterministik: sabit tohumlar.
 *
 * Derived from video-shotcraft @ 28c4648da7ad101cfdce7dd0576d646dca8dc439
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx
 * Copyright 2026 Wei Yihao. Licensed under the Apache License, Version 2.0 (see LICENSE-video-shotcraft.txt).
 * Modified by Creator Studio, 2026-12-01: extracted the stroke + dry-brush filter from the title demo into a
 * component with progress/colour/thickness/seed props; draw timing supplied by the caller (brand
 * underline_draw_s); title, brand line, backdrop and push-in removed.
 */
import React, { useId } from 'react';
import { cleanId, markerStrokePath } from './math';

const LEN = 252;

export const MarkerStroke: React.FC<{
  /** 0..1 çizilme oranı. */
  progress: number;
  color: string;
  /** Kutu yüksekliği (px); çizgi bunun içinde ortalanır. */
  height: number;
  /** Orta kalınlık (px). */
  thickness: number;
  opacity?: number;
  seed?: number;
  /** Boşluk yoğunluğu: 0 = boşluk yok, 1 = kaynaktaki kuru fırça. */
  dry?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  style?: React.CSSProperties;
}> = ({ progress, color, height, thickness, opacity = 0.94, seed = 77, dry = 1, blend, style }) => {
  const uid = cleanId(useId());
  const p = Math.max(0, Math.min(1, progress));
  const path = markerStrokePath(LEN, height, thickness, seed);
  // Eşik: alfa = −16·n + (11.4 + (1−dry)·16) → dry=0'da gürültü ne olursa olsun tam opak.
  const intercept = 11.4 + (1 - dry) * 16;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${LEN} ${height}`}
      preserveAspectRatio="none"
      height={height}
      style={{ position: 'absolute', overflow: 'visible', mixBlendMode: blend, pointerEvents: 'none', ...style }}
    >
      <defs>
        <clipPath id={`mk-reveal-${uid}`}>
          <rect x={0} y={-height} width={p * (LEN + 6)} height={height * 3} />
        </clipPath>
        <filter id={`mk-dry-${uid}`} x="-5%" y="-40%" width="110%" height="180%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.5" numOctaves={2} seed={7} result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale={1.8 * (thickness / 20)} xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves={2} seed={19} result="grain" />
          <feColorMatrix in="grain" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 ${intercept}`} result="holes" />
          <feComposite in="rough" in2="holes" operator="in" />
        </filter>
      </defs>
      {p > 0 ? (
        <g clipPath={`url(#mk-reveal-${uid})`}>
          <path d={path} fill={color} fillOpacity={opacity} filter={`url(#mk-dry-${uid})`} />
        </g>
      ) : null}
    </svg>
  );
};
