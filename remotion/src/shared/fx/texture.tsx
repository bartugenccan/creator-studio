/**
 * Baskı/film greni ve vinyet. Gren: 6 sabit tohumlu feTurbulence döşemesi (data-URI SVG, modül önbelleği) —
 * Chrome her döşemeyi bir kez rasterleştirir; her `step` karede döşeme ve ofset deterministik değişir.
 * `step` çok büyükse (ör. 1e6) doku durağandır (kâğıt lifi). Renk vermez: gri gürültü + karışım modu.
 *
 * Derived from video-shotcraft @ 28c4648da7ad101cfdce7dd0576d646dca8dc439
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/_fixtures/Polish.tsx (grainTile, Grain, Vignette)
 * Copyright 2026 Wei Yihao. Licensed under the Apache License, Version 2.0 (see LICENSE-video-shotcraft.txt).
 * Modified by Creator Studio, 2026-12-01: hash/offset moved to ./math; vignette colour must be passed by the
 * caller (brand token) instead of a hard-coded hex; Backdrop (gradient + glow) not taken.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { withAlpha } from '../color';
import { grainOffset } from './math';

const TILE = 256;
const tiles = new Map<string, string>();

const grainTile = (variant: number, tile: number, freq: number): string => {
  const key = `${variant}|${tile}|${freq}`;
  const hit = tiles.get(key);
  if (hit) return hit;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${tile}' height='${tile}'>` +
    `<filter id='n' x='0' y='0' width='100%' height='100%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${variant * 17 + 3}' stitchTiles='stitch'/>` +
    `<feColorMatrix type='saturate' values='0'/>` +
    `<feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.7'/><feFuncG type='linear' slope='2.4' intercept='-0.7'/><feFuncB type='linear' slope='2.4' intercept='-0.7'/></feComponentTransfer>` +
    `</filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  const uri = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  tiles.set(key, uri);
  return uri;
};

export const Grain: React.FC<{
  opacity?: number;
  /** Kaç karede bir döşeme değişir. */
  step?: number;
  /** Döşeme ölçeği (1 = 256 px). */
  scale?: number;
  /** feTurbulence baseFrequency. */
  freq?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  style?: React.CSSProperties;
}> = ({ opacity = 0.06, step = 2, scale = 1, freq = 0.85, blend = 'overlay', style }) => {
  const frame = useCurrentFrame();
  const k = Math.floor(frame / Math.max(1, step));
  const tile = Math.round(TILE * scale);
  const { ox, oy } = grainOffset(k, tile);
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        mixBlendMode: blend,
        backgroundImage: grainTile(k % 6, TILE, freq),
        backgroundSize: `${tile}px ${tile}px`,
        backgroundPosition: `${ox}px ${oy}px`,
        ...style,
      }}
    />
  );
};

export const Vignette: React.FC<{
  /** Token rengi (6 haneli hex). */
  color: string;
  strength?: number;
  /** Etkinin başladığı göreli yarıçap (0..1). */
  inner?: number;
  cx?: number;
  cy?: number;
  style?: React.CSSProperties;
}> = ({ color, strength = 0.35, inner = 0.5, cx = 0.5, cy = 0.46, style }) => (
  <div
    aria-hidden
    style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      background:
        `radial-gradient(ellipse at ${cx * 100}% ${cy * 100}%, ${withAlpha(color, 0)} ${inner * 100}%, ${withAlpha(color, strength)} 100%), ` +
        `radial-gradient(ellipse at ${cx * 100}% ${cy * 100}%, ${withAlpha(color, 0)} ${Math.min(95, inner * 100 + 30)}%, ${withAlpha(color, strength * 0.5)} 120%)`,
      ...style,
    }}
  />
);
