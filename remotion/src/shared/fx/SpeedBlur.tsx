/**
 * Hıza bağlı yönlü hareket bulanıklığı. Çocukları hareket yönüne döndürür, yalnız o eksende SVG Gaussian blur
 * uygular, geri döndürür. Sürat ≈ 0 iken filtre hiç eklenmez (durağan kare keskin ve piksel olarak sabit).
 * Hız: `velocity` / `velocityAt` (./math) ile saf konum fonksiyonundan.
 *
 * Derived from video-shotcraft @ 28c4648da7ad101cfdce7dd0576d646dca8dc439
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/_fixtures/Polish.tsx (SpeedBlur)
 * Copyright 2026 Wei Yihao. Licensed under the Apache License, Version 2.0 (see LICENSE-video-shotcraft.txt).
 * Modified by Creator Studio, 2026-12-01: filter id sanitised via cleanId; `threshold` exposed as a prop;
 * layout props documented; no other behavioural change.
 */
import React, { useId } from 'react';
import { cleanId } from './math';

export const SpeedBlur: React.FC<{
  /** Ekran hızı, px/kare. */
  vx: number;
  vy?: number;
  /** Sürat → blur stdDeviation katsayısı. */
  amount?: number;
  /** En büyük stdDeviation (px). */
  max?: number;
  /** Bu stdDeviation'ın altında filtre eklenmez. */
  threshold?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ vx, vy = 0, amount = 0.45, max = 36, threshold = 0.35, children, style }) => {
  const id = `cs-speedblur-${cleanId(useId())}`;
  const sd = Math.min(max, Math.hypot(vx, vy) * amount);
  const fill: React.CSSProperties = { position: 'absolute', inset: 0 };
  if (sd < threshold) return <div style={{ ...fill, ...style }}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <div style={{ ...fill, transform: `rotate(${deg.toFixed(3)}deg)`, filter: `url(#${id})`, ...style }}>
      <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
        <filter id={id} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} />
        </filter>
      </svg>
      <div style={{ ...fill, transform: `rotate(${(-deg).toFixed(3)}deg)` }}>{children}</div>
    </div>
  );
};
