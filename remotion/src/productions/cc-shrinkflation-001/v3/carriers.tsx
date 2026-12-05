/**
 * Continuity carriers (own code, ILLUSTRATIVE):
 *  T1  shelf-edge price tag, clipped to the lip (no string). Face `$4` or blank. Its price never changes.
 *  P1  generic unbranded tub. Outer shape never changes; only the quantity band does.
 *  G1  the 40 g gap. ALWAYS a solid fill with a 2 px ink outline (never a thin lime line on paper):
 *      on the data strip (Shelf.tsx, 68×40 = 0.100 W) and, in S07/S08, as a small block on P1's ink body.
 * Geometry is given as screen boxes; everything inside scales with the box (reference sizes T1 270×150, P1 300×430).
 */
import React from 'react';
import { P } from '../../../cost-culture/tokens';
import { withAlpha } from '../../../shared/color';
import { mono } from './ui';
import type { Rect } from './types';

export type G1State = 'none' | 'ash' | 'lime';

/** Solid G1 block: lime (or ash) fill, ink outline drawn inside the box so the measured gap stays exact. */
export const G1Block: React.FC<{ box: Rect; fill: string; outline?: number; scale?: number; opacity?: number }> = ({
  box,
  fill,
  outline = 2,
  scale = 1,
  opacity = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: box.x,
      top: box.y,
      width: box.w,
      height: box.h,
      boxSizing: 'border-box',
      backgroundColor: fill,
      border: `${outline}px solid ${P.ink}`,
      opacity,
      transform: scale !== 1 ? `scale(${scale.toFixed(4)})` : undefined,
      transformOrigin: '50% 50%',
    }}
  />
);

// ---------------------------------------------------------------- odometer (#26)
/** Rolls each digit from `from` to `to` downward (value decreasing). p 0..1 (counter easing applied by caller). */
export const Odometer: React.FC<{ from: string; to: string; p: number; size: number; color: string }> = ({ from, to, p, size, color }) => {
  const cell = Math.round(size * 1.12);
  return (
    <span style={{ display: 'inline-flex', ...mono(size, color), lineHeight: `${cell}px` }}>
      {from.split('').map((ch, i) => {
        const a = Number(ch);
        const b = Number(to[i] ?? ch);
        const steps = (a - b + 10) % 10;
        const seq = Array.from({ length: steps + 1 }, (_, k) => (a - k + 10) % 10);
        const pos = p * steps;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', width: '0.6em', height: cell, overflow: 'hidden' }}>
            <span style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${(-pos * cell).toFixed(2)}px)` }}>
              {seq.map((d, k) => (
                <span key={k} style={{ display: 'block', height: cell, textAlign: 'center' }}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

// ---------------------------------------------------------------- T1
type TagProps = {
  box: Rect;
  /** 0 = no clip tab, 1 = clip tab over the lip / on top. */
  clip?: number;
  /** Face content (already sized by the caller with tagK). */
  face?: React.ReactNode;
  shadow?: number;
  /** Border width in px (default 2 px at reference size, ≥1.5). */
  border?: number;
  style?: React.CSSProperties;
};
/** Scale factor of a T1 box relative to the 270 px reference. */
export const tagK = (box: Rect): number => box.w / 270;

export const Tag: React.FC<TagProps> = ({ box, clip = 1, face, shadow = 1, border, style }) => {
  const k = tagK(box);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, ...style }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxSizing: 'border-box',
          backgroundColor: P.paper,
          border: `${border ?? Math.max(1.5, 2 * k)}px solid ${P.ink}`,
          borderRadius: 4 * k,
          boxShadow: shadow > 0 ? `0 ${8 * k}px ${18 * k}px ${withAlpha(P.ink, 0.28 * shadow)}` : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {face}
      </div>
      {clip > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: box.w * 0.12,
            top: -14 * k,
            width: box.w * 0.2,
            height: 22 * k,
            borderRadius: 2 * k,
            backgroundColor: P.ink,
            opacity: clip,
          }}
        />
      ) : null}
    </div>
  );
};

/** `$4` face, mono, scaled with the tag. */
export const DollarFour: React.FC<{ k: number; style?: React.CSSProperties }> = ({ k, style }) => (
  <span style={{ ...mono(96 * k, P.ink), lineHeight: 1, ...style }}>$4</span>
);

// ---------------------------------------------------------------- P1
type PackProps = {
  box: Rect;
  /** Band content (number), sized by the caller with packK. `null` = no quantity band (small P1 in S07/S08). */
  band?: React.ReactNode | null;
  /**
   * Small solid G1 block on P1's ink body (S07/S08 only; on the shelf the data strip carries G1).
   * At 110×158 it is 40×16 at body-local (35, 120): S07 screen x 335–375, y 1262–1278.
   */
  g1?: G1State;
  shadow?: number;
};
export const packK = (box: Rect): number => box.w / 300;
/** G1 block position on P1 as fractions of the pack box (derived from the S07 spec 40×16 at (35,120) on 110×158). */
export const PACK_G1 = { x: 35 / 110, y: 120 / 158, w: 40 / 110, h: 16 / 158 } as const;

export const Pack: React.FC<PackProps> = ({ box, band, g1 = 'none', shadow = 1 }) => {
  const { w, h } = box;
  const k = packK(box);
  const lidH = 0.09 * h;
  const inset = 0.08 * w;
  const r = 10 * k;
  const body = `M ${r} ${lidH} L ${w - r} ${lidH} Q ${w} ${lidH} ${w} ${lidH + r} L ${w - inset} ${h - r} Q ${w - inset} ${h} ${w - inset - r} ${h} L ${inset + r} ${h} Q ${inset} ${h} ${inset} ${h - r} L 0 ${lidH + r} Q 0 ${lidH} ${r} ${lidH} Z`;
  const bandTop = 0.56 * h;
  const bandH = 0.25 * h;
  const bandX = 0.12 * w;
  const bandW = 0.76 * w;
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: w, height: h }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible', filter: shadow > 0 ? `drop-shadow(0 ${10 * k}px ${16 * k}px ${withAlpha(P.ink, 0.3 * shadow)})` : undefined }}>
        <path d={body} fill={P.ink} />
        <rect x={-4 * k} y={0} width={w + 8 * k} height={lidH} rx={6 * k} fill={P.ink} stroke={withAlpha(P.ash, 0.7)} strokeWidth={Math.max(1, 2 * k)} />
        {/* volume highlight */}
        <rect x={0.08 * w} y={lidH + 14 * k} width={Math.max(2, 6 * k)} height={(h - lidH) * 0.7} fill={withAlpha(P.white, 0.07)} />
        {/* generic emblem: no brand, no text */}
        <circle cx={w / 2} cy={0.33 * h} r={0.13 * w} fill="none" stroke={withAlpha(P.paper, 0.55)} strokeWidth={Math.max(1, 2 * k)} />
        <line x1={w / 2 - 0.07 * w} y1={0.33 * h} x2={w / 2 + 0.07 * w} y2={0.33 * h} stroke={withAlpha(P.paper, 0.55)} strokeWidth={Math.max(1, 2 * k)} />
      </svg>
      {band !== null ? (
        <div
          style={{
            position: 'absolute',
            left: bandX,
            top: bandTop,
            width: bandW,
            height: bandH,
            backgroundColor: P.paper,
            borderRadius: 3 * k,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {band}
        </div>
      ) : null}
      {g1 !== 'none' ? (
        <G1Block box={{ x: PACK_G1.x * w, y: PACK_G1.y * h, w: PACK_G1.w * w, h: PACK_G1.h * h }} fill={g1 === 'lime' ? P.lime : P.ash} />
      ) : null}
    </div>
  );
};

/** Plain quantity text for the band (e.g. "400 g"), sized with the pack. */
export const Qty: React.FC<{ k: number; text: string; style?: React.CSSProperties }> = ({ k, text, style }) => (
  <span style={{ ...mono(60 * k, P.ink), lineHeight: 1, ...style }}>{text}</span>
);
