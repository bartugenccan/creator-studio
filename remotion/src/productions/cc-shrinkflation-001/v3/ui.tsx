/**
 * v3 shared drawing: source-pixel photo crops, the daylight editorial grade, ink chips, credits, ILLUSTRATIVE.
 * Every real file is drawn through <Photo>, which reads only `src`, the source size and source-pixel anchors.
 */
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { withAlpha } from '../../../shared/color';
import type { Pt, Rect } from './types';

// ---------------------------------------------------------------- type
export const sans = (size: number, color: string = P.paper): React.CSSProperties => ({
  fontFamily: FONT.sans,
  fontWeight: 600,
  fontSize: size,
  letterSpacing: '-0.01em',
  lineHeight: 1.08,
  color,
  whiteSpace: 'nowrap',
});
export const mono = (size: number, color: string = P.paper, trackingEm = 0): React.CSSProperties => ({
  fontFamily: FONT.mono,
  fontWeight: 500,
  fontSize: size,
  letterSpacing: `${trackingEm}em`,
  lineHeight: 1.1,
  color,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
});
export const serif = (size: number, color: string = P.paper): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontStyle: 'italic',
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.05,
  color,
  whiteSpace: 'nowrap',
});

// ---------------------------------------------------------------- grade (art-direction §3)
export const GRADE = {
  retail: 'saturate(0.85) contrast(1.04) brightness(0.98)',
  institution: 'saturate(0.9) contrast(1.06)',
} as const;

/** Warm 4% paper overlay (soft-light) that puts every photo in one daylight. */
export const Warm: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, backgroundColor: P.paper, opacity: 0.04, mixBlendMode: 'soft-light', pointerEvents: 'none' }} />
);

// ---------------------------------------------------------------- photo crop
export type PhotoProps = {
  src: string;
  /** Source size in pixels. */
  iw: number;
  ih: number;
  /** Source-pixel crop that maps onto `out` (cover fit, centred). */
  crop: Rect;
  /** Output rectangle in frame pixels. */
  out: Rect;
  /** Gaussian blur at output scale (px). */
  blur?: number;
  /**
   * Largest blur this layer reaches. Where the crop touches the file's own edge, the image is overscanned just enough
   * that the blur fringe never shows as a dark rim (constant over the layer, so a rack focus never changes framing).
   */
  overscanBlur?: number;
  grade?: string;
  rotateDeg?: number;
  /** Source-pixel polygon applied to the image (cut-out planes). */
  clip?: readonly Pt[];
  video?: boolean;
  startFromFrames?: number;
  warm?: boolean;
  style?: React.CSSProperties;
};

export const photoScale = (crop: Rect, out: Rect): number => Math.max(out.w / crop.w, out.h / crop.h);

const overscanFor = (iw: number, ih: number, crop: Rect, out: Rect, blur: number): number => {
  if (blur <= 0) return 1;
  const s = photoScale(crop, out);
  const need = 2 * blur; // ≈2σ of the Gaussian: the visible part of the fringe
  const mx = Math.min(crop.x, iw - crop.x - crop.w) * s;
  const my = Math.min(crop.y, ih - crop.y - crop.h) * s;
  const kx = mx < need ? (out.w + 2 * (need - Math.max(0, mx))) / out.w : 1;
  const ky = my < need ? (out.h + 2 * (need - Math.max(0, my))) / out.h : 1;
  return Math.max(1, kx, ky);
};

export const Photo: React.FC<PhotoProps> = ({ src, iw, ih, crop, out, blur = 0, overscanBlur, grade, rotateDeg, clip, video, startFromFrames, warm = true, style }) => {
  const s = photoScale(crop, out) * overscanFor(iw, ih, crop, out, overscanBlur ?? blur);
  const cx = crop.x + crop.w / 2;
  const cy = crop.y + crop.h / 2;
  const filters = [grade ?? '', blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : ''].filter(Boolean).join(' ');
  const img: React.CSSProperties = {
    position: 'absolute',
    left: out.w / 2 - cx * s,
    top: out.h / 2 - cy * s,
    width: iw * s,
    height: ih * s,
    maxWidth: 'none',
    filter: filters || undefined,
    transformOrigin: `${cx * s}px ${cy * s}px`,
    transform: rotateDeg ? `rotate(${rotateDeg}deg)` : undefined,
    clipPath: clip ? `polygon(${clip.map((p) => `${(p.x * s).toFixed(1)}px ${(p.y * s).toFixed(1)}px`).join(', ')})` : undefined,
  };
  return (
    <div style={{ position: 'absolute', left: out.x, top: out.y, width: out.w, height: out.h, overflow: 'hidden', ...style }}>
      {video ? <OffthreadVideo src={staticFile(src)} startFrom={startFromFrames} muted style={img} /> : <Img src={staticFile(src)} style={img} />}
      {warm ? <Warm /> : null}
    </div>
  );
};

export const FULL: Rect = { x: 0, y: 0, w: 1080, h: 1920 };

// ---------------------------------------------------------------- chips
type ChipProps = {
  /** 0..1 visibility (labelIn). */
  p: number;
  left?: number;
  right?: number;
  top: number;
  pad?: string;
  rise?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/** Ink chip (#141414 at 92%, radius 2). Text inside sets its own style. */
export const Chip: React.FC<ChipProps> = ({ p, left, right, top, pad = '12px 20px', rise = 12, children, style }) => {
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        right: right === undefined ? undefined : 1080 - right,
        top,
        padding: pad,
        borderRadius: 2,
        backgroundColor: withAlpha(P.ink, 0.92),
        opacity: p,
        transform: `translateY(${((1 - p) * rise).toFixed(2)}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Photo credit: mono 30, ash on an ink chip, y 1462–1496, left x 72 (≤ 46 characters per line). */
export const Credit: React.FC<{ p: number; lines: readonly string[]; top?: number; left?: number }> = ({ p, lines, top = 1462, left = 72 }) => (
  <Chip p={p} left={left} top={top} pad="2px 14px" rise={0}>
    {lines.map((l) => (
      <div key={l} style={{ ...mono(30, P.ash), lineHeight: '30px', fontWeight: 400 }}>
        {l}
      </div>
    ))}
  </Chip>
);

/** ILLUSTRATIVE marker, top-right of the safe box (clear of CCShortOpen). */
export const Illustrative: React.FC<{ p: number }> = ({ p }) => (
  <Chip p={p} right={930} top={248} pad="6px 16px" rise={0}>
    <span style={{ ...mono(30, P.paper, 0.08), textTransform: 'uppercase' }}>Illustrative</span>
  </Chip>
);

/**
 * Lime corner bracket closing around a box: 6 px lime stroke on a 2 px ink keyline (lime as a fill, never a thin
 * line on photo), 28 px corner ticks. p: 0 open → 1 closed.
 */
export const Bracket: React.FC<{ box: Rect; p: number }> = ({ box, p }) => {
  if (p <= 0) return null;
  const gap = 12 + 40 * (1 - p);
  const L = 28;
  const x0 = box.x - gap;
  const y0 = box.y - gap;
  const x1 = box.x + box.w + gap;
  const y1 = box.y + box.h + gap;
  const corners = [
    `M ${x0} ${y0 + L} L ${x0} ${y0} L ${x0 + L} ${y0}`,
    `M ${x1 - L} ${y0} L ${x1} ${y0} L ${x1} ${y0 + L}`,
    `M ${x0} ${y1 - L} L ${x0} ${y1} L ${x0 + L} ${y1}`,
    `M ${x1 - L} ${y1} L ${x1} ${y1} L ${x1} ${y1 - L}`,
  ];
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: Math.min(1, p * 2), overflow: 'visible' }}>
      {corners.map((d) => (
        <path key={`k${d}`} d={d} fill="none" stroke={P.ink} strokeWidth={10} strokeLinecap="square" strokeLinejoin="miter" />
      ))}
      {corners.map((d) => (
        <path key={`l${d}`} d={d} fill="none" stroke={P.lime} strokeWidth={6} strokeLinecap="square" strokeLinejoin="miter" />
      ))}
    </svg>
  );
};
