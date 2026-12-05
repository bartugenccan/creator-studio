/**
 * The ink data strip (art-direction §5): the shelf's price channel mounted under the real lip.
 * Ink plane x 0–1080, y 1352–1488 (row-A-only variant: y 1352–1424), 1 px paper hairline at 20% on top.
 *  Row A  quantity bar, paper, y 1368–1408 from x 120. W = 680 px = 400 g. Label `PACK` (mono 30 ink, x 134).
 *  Row B  per-gram bar, paper, y 1432–1472 from x 120. Label `PRICE PER GRAM`. Extension 800 → 875.6 (0.111 W).
 *  G1     x 732–800, y 1368–1408 (68×40 = 0.100 W): ALWAYS a solid fill with a 2 px ink outline (G1Block).
 * Ratios are exact: 360/400 = 0.9 → gap 68 px; 400/360 = 1.111 → extension 75.56 px.
 */
import React from 'react';
import { P } from '../../../cost-culture/tokens';
import { withAlpha } from '../../../shared/color';
import { G1Block } from './carriers';
import { mono } from './ui';
import type { Rect } from './types';

export const STRIP = { y: 1352, h: 136, hRowA: 72 } as const;
export const BAR = { x: 120, w: 680, h: 40, ay: 1368, by: 1432 } as const;
/** 40 g of 400 g = 0.100 W = 68 px. */
export const GAP = BAR.w * 0.1;
/** Per-gram extension: W × 400/360 − W = 75.56 px (0.111 W). */
export const EXT = (BAR.w * 400) / 360 - BAR.w;
/** G1 at rest: x 732–800, y 1368–1408, centre (766, 1388). */
export const G1_RECT: Rect = { x: BAR.x + BAR.w - GAP, y: BAR.ay, w: GAP, h: BAR.h };

export type StripG1 = { fill: string; left?: number; scale?: number; outline?: number };

type StripProps = {
  /** 0..1 rise from the bottom of the frame (1 = in place at y 1352). */
  rise?: number;
  /** Strip height: 136 (rows A+B) or 72 (row A only). */
  h?: number;
  /** Row A paper width in px (0 = not drawn). */
  aW: number;
  /** G1 block (spans from `left` to x 800). null = not drawn. */
  g1?: StripG1 | null;
  /** Row B total width in px including the extension (0 = not drawn). */
  bW?: number;
  /** Fill of the per-gram extension (x 800 → 875.6). */
  extFill?: string;
  /** Optional content placed in row B instead of a bar (S06 credit). */
  rowB?: React.ReactNode;
};

const Label: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ ...mono(30, P.ink, 0.04), lineHeight: `${BAR.h}px`, paddingLeft: 14 }}>{text}</div>
);

export const Strip: React.FC<StripProps> = ({ rise = 1, h = STRIP.h, aW, g1 = null, bW = 0, extFill = P.lime, rowB }) => {
  if (rise <= 0) return null;
  const dy = (1 - rise) * (1920 - STRIP.y);
  const y = (abs: number): number => abs - STRIP.y; // screen y → strip-local y
  const g1Left = g1 ? Math.max(G1_RECT.x, g1.left ?? G1_RECT.x) : 0;
  const g1W = g1 ? G1_RECT.x + G1_RECT.w - g1Left : 0;
  const paperB = Math.min(bW, BAR.w);
  const ext = Math.max(0, bW - BAR.w);
  return (
    <div style={{ position: 'absolute', left: 0, top: STRIP.y, width: 1080, height: h, backgroundColor: P.ink, transform: dy > 0.01 ? `translateY(${dy.toFixed(1)}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1, backgroundColor: withAlpha(P.paper, 0.2) }} />
      {/* Row A: quantity */}
      {aW > 0.5 ? (
        <div style={{ position: 'absolute', left: BAR.x, top: y(BAR.ay), width: aW, height: BAR.h, backgroundColor: P.paper, overflow: 'hidden' }}>
          <Label text="PACK" />
        </div>
      ) : null}
      {g1 && g1W > 0.5 ? (
        <G1Block box={{ x: g1Left, y: y(BAR.ay), w: g1W, h: BAR.h }} fill={g1.fill} outline={g1.outline ?? 2} scale={g1.scale ?? 1} />
      ) : null}
      {/* Row B: price per gram */}
      {paperB > 0.5 ? (
        <div style={{ position: 'absolute', left: BAR.x, top: y(BAR.by), width: paperB, height: BAR.h, backgroundColor: P.paper, overflow: 'hidden' }}>
          <Label text="PRICE PER GRAM" />
        </div>
      ) : null}
      {ext > 0.05 ? <div style={{ position: 'absolute', left: BAR.x + BAR.w, top: y(BAR.by), width: ext, height: BAR.h, backgroundColor: extFill }} /> : null}
      {rowB ? <div style={{ position: 'absolute', left: BAR.x, top: y(1436), height: 34, display: 'flex', alignItems: 'center' }}>{rowB}</div> : null}
    </div>
  );
};
