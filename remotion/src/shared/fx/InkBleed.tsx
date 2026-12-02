/**
 * Mürekkep sızması açılışı: çocukları (gelen sahne) büyüyen, kenarı sabit tohumlu feTurbulence +
 * feDisplacementMap ile pürüzlenmiş bir maskeyle açar. Üç katman: ıslak hale → mürekkep kenarı (yarı saydam +
 * yoğun çekirdek) → içerik. Filtre yalnız maske şeklini bozar, içeriği değil. Altında ne varsa (giden sahne,
 * zemin) görünür. Zamanlama dışarıdan: `progress` 0..1 (doğrusal); `progress >= 1` iken maske tamamen kalkar
 * → son kareler piksel olarak sabit.
 *
 * Derived from video-shotcraft @ 28c4648da7ad101cfdce7dd0576d646dca8dc439
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/transition/print-texture-transitions/InkBleedReveal.tsx
 * Copyright 2026 Wei Yihao. Licensed under the Apache License, Version 2.0 (see LICENSE-video-shotcraft.txt).
 * Modified by Creator Studio, 2026-12-01: turned from a fixed demo (paper page → FakeDashboard, 130 frames,
 * fixed origin) into a reusable wrapper with progress/origin/colour/ease props; frame size from the composition;
 * radius schedule moved to ./math (inkBleedRadii); overshoot ink drop removed (no-bounce rule); demo content,
 * fonts and colours removed.
 */
import React, { useId } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { cleanId, coverRadius, inkBleedRadii } from './math';

export const InkBleed: React.FC<{
  /** 0..1 doğrusal ilerleme. */
  progress: number;
  /** Damla noktası, kadraja göre 0..1. */
  origin?: readonly [number, number];
  /** Mürekkep kenarının rengi (token). */
  inkColor: string;
  /** Islak halenin rengi (token); varsayılan inkColor. */
  haloColor?: string;
  /** Yarıçap eğrisi (kit: marka `arrive` rolü). */
  ease?: (t: number) => number;
  children: React.ReactNode;
}> = ({ progress, origin = [0.5, 0.45], inkColor, haloColor, ease, children }) => {
  const { width, height } = useVideoConfig();
  const uid = cleanId(useId());
  const R = inkBleedRadii(progress, coverRadius(width, height, origin), ease);
  if (R.settled) return <AbsoluteFill>{children}</AbsoluteFill>;

  const cx = origin[0] * width;
  const cy = origin[1] * height;
  const id = (s: string) => `ink-${s}-${uid}`;
  const noise = (scale: number, freq = 0.02, octaves = 3) => (
    <>
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={octaves} seed={7} result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale={R.disp * scale} xChannelSelector="R" yChannelSelector="G" result="d" />
    </>
  );
  const mask = (name: string, r: number, filter: string) => (
    <mask id={id(name)} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
      <rect x={0} y={0} width={width} height={height} fill="black" />
      {r > 0 ? <circle cx={cx} cy={cy} r={r} fill="white" filter={`url(#${id(filter)})`} /> : null}
    </mask>
  );
  const region = { x: '-40%', y: '-40%', width: '180%', height: '180%' };

  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <defs>
          <filter id={id('bleed')} {...region}>{noise(1)}</filter>
          <filter id={id('edge')} {...region}>
            {noise(1.08)}
            <feGaussianBlur in="d" stdDeviation={3.2} />
          </filter>
          <filter id={id('core')} {...region}>
            {noise(1.03)}
            <feGaussianBlur in="d" stdDeviation={1} />
          </filter>
          <filter id={id('halo')} {...region}>
            {noise(1.3, 0.012, 2)}
            <feGaussianBlur in="d" stdDeviation={34} />
          </filter>
          {mask('mhalo', R.rHalo, 'halo')}
          {mask('medge', R.rInk, 'edge')}
          {mask('mcore', R.rCore, 'core')}
          {mask('mnew', R.r, 'bleed')}
        </defs>
        <rect x={0} y={0} width={width} height={height} fill={haloColor ?? inkColor} opacity={0.12} mask={`url(#${id('mhalo')})`} />
        <rect x={0} y={0} width={width} height={height} fill={inkColor} opacity={0.42} mask={`url(#${id('medge')})`} />
        <rect x={0} y={0} width={width} height={height} fill={inkColor} opacity={0.86} mask={`url(#${id('mcore')})`} />
        <g mask={`url(#${id('mnew')})`}>
          <foreignObject x={0} y={0} width={width} height={height}>
            <div style={{ position: 'relative', width, height, transform: `scale(${R.develop.toFixed(5)})`, transformOrigin: `${cx}px ${cy}px` }}>
              {children}
            </div>
          </foreignObject>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
