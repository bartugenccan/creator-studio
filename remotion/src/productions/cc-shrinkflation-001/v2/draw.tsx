/**
 * CC-021 v2 own-drawn carriers (Direction B "Refined Editorial"): P1 pack, T1 tag, shelf silhouettes, ruler,
 * odometer, grounds and the word-locked text reveal. No brand, no words or numbers on any pack drawing.
 * The P1 outline is never scaled within a scene, morphed or redrawn; only the Q1 band content changes.
 */
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { CC, P } from '../../../cost-culture/tokens';
import { labelStyle, revealStyle } from '../../../cost-culture/kit/Frame';
import { withAlpha } from '../../../shared/color';
import { Grain, Vignette } from '../../../shared/fx/texture';
import { arrive, ENTER, exitOut } from './motion';
import type { Entry, GroundAnchors, ProdAssets } from './types';

/** Illustration material tones (art-direction.md §2: allowed material colours, not brand palette). */
export const MAT = {
  body: '#E8E2D2',
  side: '#D9D1BC',
  lip: '#2A2A28',
  lipHi: '#3A3A37',
  shade: '#3A3833',
} as const;

/** Shadow colour for objects standing on the ink shelf (black, not a palette colour; shadow only). */
const SHADOW_BLACK = (a: number) => `rgba(0, 0, 0, ${a})`;

// ---------------------------------------------------------------- type styles
export const h2 = (color: string): React.CSSProperties => ({
  fontFamily: FONT.sans,
  fontWeight: CC.weights.sans_display,
  fontSize: CC.type_scale.vertical.h2,
  lineHeight: 1.02,
  letterSpacing: `${CC.tracking_em.display}em`,
  color,
  whiteSpace: 'nowrap',
});
export const serif = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontStyle: 'italic',
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.02,
  color,
  whiteSpace: 'nowrap',
});
export const mono = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONT.mono,
  fontWeight: CC.weights.mono_data,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: '-0.02em',
  color,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'pre',
});
export const label = (color: string): React.CSSProperties => ({ ...labelStyle('vertical', color), whiteSpace: 'nowrap' });

// ---------------------------------------------------------------- text reveal
/**
 * Word-locked text: masked 24 px rise over ENTER frames starting at `at` (the ↓ landing frame), optional exit at `out`.
 * Layout (font, size, line breaks) is fixed from the first visible frame.
 */
export const Reveal: React.FC<{
  at: number;
  out?: number;
  rise?: number;
  dur?: number;
  box: React.CSSProperties;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, out, rise = 24, dur = ENTER, box, style, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = out === undefined ? 1 : exitOut(f, out);
  if (o <= 0) return null;
  const rs = revealStyle(arrive(f, at, at + dur), rise);
  return (
    <div style={{ position: 'absolute', ...box }}>
      <div data-cc-tok="" style={{ ...style, ...rs, opacity: Number(rs.opacity ?? 1) * o }}>
        {children}
      </div>
    </div>
  );
};

/** ILLUSTRATIVE label: Plex Mono 30 upper-case, right-aligned to x 930, top y 252. */
export const Illustrative: React.FC<{ color: string; at: number; out?: number }> = ({ color, at, out }) => (
  <Reveal at={at} out={out} box={{ right: 1080 - 930, top: 252 }} style={label(color)}>
    Illustrative
  </Reveal>
);

// ---------------------------------------------------------------- grounds
export const Ground: React.FC<{ entry: Entry<GroundAnchors>; base: string; imgOpacity?: number; style?: React.CSSProperties }> = ({
  entry,
  base,
  imgOpacity = 1,
  style,
}) => {
  const focus = entry.anchors?.focus;
  return (
    <AbsoluteFill style={{ backgroundColor: base, ...style }}>
      {entry.src ? (
        <Img
          src={staticFile(entry.src)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: focus ? `${(focus.x / entry.w) * 100}% ${(focus.y / entry.h) * 100}%` : '50% 50%',
            opacity: entry.anchors?.opacity ?? imgOpacity,
          }}
        />
      ) : null}
      <Grain opacity={0.12} step={3} />
      <Vignette color={P.ink} strength={0.12} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- P1 pack
const PackSvg: React.FC<{ uid: string; w: number; h: number }> = ({ uid, w, h }) => {
  const hatch = `${uid}-hatch`;
  const clip = `${uid}-emb`;
  const e = { x: 190, y: 200, r: 90 };
  const ticks = Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2);
  return (
    <svg width={w + 20} height={h + 14} viewBox={`0 -14 ${w + 20} ${h + 14}`} style={{ position: 'absolute', left: 0, top: -14, overflow: 'visible' }}>
      <defs>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={P.ink} strokeWidth="1.4" />
        </pattern>
        <clipPath id={clip}>
          <circle cx={e.x} cy={e.y} r={58} />
        </clipPath>
      </defs>
      {/* right bevel (18 px) */}
      <polygon points={`${w},0 ${w + 18},-12 ${w + 18},${h - 12} ${w},${h}`} fill={MAT.side} />
      <polygon points={`${w},0 ${w + 18},-12 ${w + 18},${h - 12} ${w},${h}`} fill={`url(#${hatch})`} opacity={0.3} />
      <polyline points={`${w},0 ${w + 18},-12 ${w + 18},${h - 12} ${w},${h}`} fill="none" stroke={P.ink} strokeWidth={2} strokeLinejoin="round" />
      {/* front face */}
      <rect x={0} y={0} width={w} height={h} fill={MAT.body} />
      {/* top fold hairline (screen y 600) and flap seam */}
      <line x1={0} y1={40} x2={w} y2={40} stroke={P.ink} strokeWidth={1} opacity={0.6} />
      <line x1={0} y1={46} x2={w} y2={46} stroke={P.ink} strokeWidth={1} opacity={0.18} />
      {/* soft paper highlight on the left edge */}
      <line x1={10} y1={56} x2={10} y2={h - 24} stroke={P.paper} strokeWidth={3} strokeLinecap="round" opacity={0.85} />
      {/* engraved roundel (no letters) */}
      <circle cx={e.x} cy={e.y} r={e.r} fill="none" stroke={P.ink} strokeWidth={2.5} />
      <circle cx={e.x} cy={e.y} r={78} fill="none" stroke={P.ink} strokeWidth={1} />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={e.x + Math.cos(t) * 80}
          y1={e.y + Math.sin(t) * 80}
          x2={e.x + Math.cos(t) * 87}
          y2={e.y + Math.sin(t) * 87}
          stroke={P.ink}
          strokeWidth={1}
          opacity={0.7}
        />
      ))}
      <circle cx={e.x} cy={e.y} r={58} fill="none" stroke={P.ink} strokeWidth={1.5} />
      <g clipPath={`url(#${clip})`} opacity={0.35}>
        {Array.from({ length: 16 }, (_, i) => (
          <line key={i} x1={e.x - 60} y1={e.y - 60 + i * 8} x2={e.x + 60} y2={e.y - 60 + i * 8} stroke={P.ink} strokeWidth={1} />
        ))}
      </g>
      <circle cx={e.x} cy={e.y} r={20} fill="none" stroke={P.ink} strokeWidth={2} />
      {/* variable ink contour 2–4 px */}
      <line x1={0} y1={0} x2={w} y2={0} stroke={P.ink} strokeWidth={2} />
      <line x1={w} y1={0} x2={w} y2={h} stroke={P.ink} strokeWidth={4} />
      <line x1={w} y1={h} x2={0} y2={h} stroke={P.ink} strokeWidth={4} />
      <line x1={0} y1={h} x2={0} y2={0} stroke={P.ink} strokeWidth={3} />
    </svg>
  );
};

/** P1 at its canonical place. `q1` fills the net-quantity band (clipped, for the odometer). */
export const Pack: React.FC<{ a: ProdAssets; uid: string; q1?: React.ReactNode; flat: number }> = ({ a, uid, q1, flat }) => {
  const { src, w, h, anchors } = a.pack;
  const q = anchors.q1;
  return (
    <div
      style={{
        position: 'absolute',
        left: anchors.place.x,
        top: anchors.place.y,
        width: w,
        height: h,
        filter: flat > 0 ? `drop-shadow(10px 14px 18px ${withAlpha(P.ink, 0.22 * flat)})` : undefined,
      }}
    >
      {src ? <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }} /> : <PackSvg uid={uid} w={w} h={h} />}
      {/* Q1 ink band (drawn even over a replacement image so the quantity line stays ours) */}
      <div
        style={{
          position: 'absolute',
          left: q.x,
          top: q.y,
          width: q.w,
          height: q.h,
          borderRadius: CC.radius.sm,
          backgroundColor: P.ink,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {q1}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- T1 tag
export const Tag: React.FC<{
  a: ProdAssets;
  uid: string;
  ground: 'ink' | 'paper';
  flat: number;
  dy?: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({ a, uid, ground, flat, dy = 0, opacity = 1, children }) => {
  const { src, w, h, anchors } = a.tag;
  const hole = anchors.hole;
  const mask = `${uid}-hole`;
  const shape = `M 48 0 H ${w} V ${h} H 48 L 0 ${h - 52} V 52 Z`;
  const string = ground === 'ink' ? withAlpha(P.paper, 0.45) : withAlpha(P.ink, 0.6);
  return (
    <div
      style={{
        position: 'absolute',
        left: anchors.centre.x - w / 2,
        top: anchors.centre.y - h / 2 + dy,
        width: w,
        height: h,
        opacity,
        transform: `rotate(${anchors.rot}deg)`,
        filter: flat > 0 ? `drop-shadow(6px 8px 12px ${withAlpha(P.ink, 0.2 * flat)})` : undefined,
      }}
    >
      {src ? (
        <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }} />
      ) : (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <defs>
            <mask id={mask} maskUnits="userSpaceOnUse" x={-10} y={-10} width={w + 20} height={h + 20}>
              <rect x={-10} y={-10} width={w + 20} height={h + 20} fill="white" />
              <circle cx={hole.x} cy={hole.y} r={hole.r} fill="black" />
            </mask>
          </defs>
          <path d={shape} fill={P.paper} stroke={P.ink} strokeWidth={2} strokeLinejoin="round" mask={`url(#${mask})`} />
          <circle cx={hole.x} cy={hole.y} r={hole.r} fill="none" stroke={P.ink} strokeWidth={1.5} />
          {/* hairline string exits the frame top */}
          <line x1={hole.x} y1={hole.y - hole.r + 2} x2={hole.x + 64} y2={-900} stroke={string} strokeWidth={1.2} />
        </svg>
      )}
      <div style={{ position: 'absolute', left: anchors.face.x, top: anchors.face.y, transform: 'translate(-50%, -50%)' }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- carrier group
/** Standing ellipse under the pack base (Act I / ink): rx 220, ry 14, black 50%. */
export const StandingShadow: React.FC<{ a: ProdAssets; opacity: number; alpha?: number }> = ({ a, opacity, alpha = 0.5 }) => {
  const cx = a.pack.anchors.place.x + a.pack.w / 2;
  const by = a.pack.anchors.place.y + a.pack.anchors.base;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - 220,
        top: by - 14,
        width: 440,
        height: 28,
        opacity,
        background: `radial-gradient(closest-side, ${SHADOW_BLACK(alpha)}, ${SHADOW_BLACK(0)})`,
        filter: 'blur(3px)',
      }}
    />
  );
};

/** P1 + T1 as one group. `standing` = ellipse opacity, `flat` = lay-flat drop shadow amount. */
export const Carrier: React.FC<{
  a: ProdAssets;
  uid: string;
  ground: 'ink' | 'paper';
  standing: number;
  flat: number;
  q1?: React.ReactNode;
  face?: React.ReactNode;
  tagDy?: number;
  tagOpacity?: number;
  shadowAlpha?: number;
  style?: React.CSSProperties;
}> = ({ a, uid, ground, standing, flat, q1, face, tagDy, tagOpacity, shadowAlpha, style }) => (
  <AbsoluteFill style={style}>
    {standing > 0 ? <StandingShadow a={a} opacity={standing} alpha={shadowAlpha} /> : null}
    <Pack a={a} uid={`${uid}-p`} q1={q1} flat={flat} />
    <Tag a={a} uid={`${uid}-t`} ground={ground} flat={flat} dy={tagDy} opacity={tagOpacity}>
      {face}
    </Tag>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- Q1 contents
/** Odometer: each digit rolls vertically inside its own clip (fixed width, mono). */
export const Odometer: React.FC<{ from: string; to: string; p: number; size: number; cell: number; color: string; suffix?: string }> = ({
  from,
  to,
  p,
  size,
  cell,
  color,
  suffix,
}) => (
  <span
    data-cc-tok=""
    style={{ display: 'inline-flex', fontFamily: FONT.mono, fontWeight: CC.weights.mono_data, fontSize: size, lineHeight: `${cell}px`, color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'pre' }}
  >
    {from.split('').map((ch, i) => {
      const a = Number(ch);
      const b = Number(to[i] ?? ch);
      const n = Math.abs(b - a);
      const dir = b >= a ? 1 : -1;
      const col = Array.from({ length: n + 1 }, (_, k) => a + dir * k);
      return (
        <span key={i} style={{ position: 'relative', display: 'inline-block', height: cell, overflow: 'hidden' }}>
          <span style={{ visibility: 'hidden' }}>0</span>
          <span style={{ position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', transform: `translateY(${-p * n * cell}px)` }}>
            {col.map((d, k) => (
              <span key={k} style={{ display: 'block', height: cell }}>
                {d}
              </span>
            ))}
          </span>
        </span>
      );
    })}
    {suffix ? <span>{suffix}</span> : null}
  </span>
);

// ---------------------------------------------------------------- shelf world (Act I)
/** Generic carton proportions (sx, sy) relative to the 380×520 P1; deterministic, no text on any of them. */
const SIL: readonly (readonly [number, number])[] = [
  [0.82, 1.0],
  [1.0, 0.86],
  [0.7, 1.12],
  [1.1, 0.95],
  [0.9, 1.04],
  [0.76, 0.9],
  [1.04, 1.1],
  [0.88, 0.82],
  [0.96, 1.0],
  [0.72, 1.06],
  [1.08, 0.92],
  [0.84, 0.98],
  [1.0, 1.08],
  [0.78, 0.88],
];

const Silhouette: React.FC<{ w: number; h: number; hatch: string }> = ({ w, h, hatch }) => {
  const bev = Math.max(4, w * 0.1);
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <rect x={0} y={0} width={w} height={h} fill={MAT.body} opacity={0.7} />
      <rect x={w - bev} y={0} width={bev} height={h} fill={`url(#${hatch})`} opacity={0.35} />
      <line x1={0} y1={h * 0.08} x2={w} y2={h * 0.08} stroke={P.ink} strokeWidth={1} opacity={0.5} />
      <circle cx={(w - bev) / 2} cy={h * 0.38} r={Math.min(w, h) * 0.17} fill="none" stroke={P.ink} strokeWidth={1.5} opacity={0.55} />
      <rect x={w * 0.08} y={h * 0.77} width={(w - bev) * 0.84} height={h * 0.15} rx={1} fill={P.ink} opacity={0.8} />
      <rect x={0} y={0} width={w} height={h} fill="none" stroke={P.ink} strokeWidth={2} />
    </svg>
  );
};

/** A row of generic cartons standing on baseY. */
export const ShelfRow: React.FC<{ n: number; scale: number; baseY: number; x0: number; gap: number; uid: string; offset?: number }> = ({
  n,
  scale,
  baseY,
  x0,
  gap,
  uid,
  offset = 0,
}) => {
  const hatch = `${uid}-h`;
  let x = x0;
  const items = Array.from({ length: n }, (_, i) => {
    const [sx, sy] = SIL[(i + offset) % SIL.length]!;
    const w = 380 * sx * scale;
    const h = 520 * sy * scale;
    const left = x;
    x += w + gap;
    return { left, w, h };
  });
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke={P.ink} strokeWidth="1.2" />
          </pattern>
        </defs>
      </svg>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'absolute', left: it.left, top: baseY - it.h, width: it.w, height: it.h }}>
          <Silhouette w={it.w} h={it.h} hatch={hatch} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const ShelfLip: React.FC<{ y: number; h: number }> = ({ y, h }) => (
  <div style={{ position: 'absolute', left: -200, right: -200, top: y, height: h, backgroundColor: MAT.lip, borderTop: `1px solid ${MAT.lipHi}` }} />
);

// ---------------------------------------------------------------- engraved measuring tape (S08)
export const Ruler: React.FC<{ x: number; top: number; surface: 'ink' | 'paper' }> = ({ x, top, surface }) => {
  const body = surface === 'ink' ? MAT.lip : MAT.body;
  const tick = surface === 'ink' ? P.paper : P.ink;
  const H = 2400;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: 0,
        width: 64,
        height: 1920,
        overflow: 'hidden',
        // fades out above the text band so the tape never crosses a label
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0px, transparent 500px, black 640px, black 100%)',
        maskImage: 'linear-gradient(to bottom, transparent 0px, transparent 500px, black 640px, black 100%)',
      }}
    >
      <svg width={64} height={H} style={{ position: 'absolute', left: 0, top }}>
        <rect x={0} y={0} width={64} height={H} fill={body} />
        <line x1={1} y1={0} x2={1} y2={H} stroke={tick} strokeWidth={1} opacity={0.5} />
        <line x1={63} y1={0} x2={63} y2={H} stroke={tick} strokeWidth={1} opacity={0.5} />
        {Array.from({ length: H / 24 }, (_, i) => {
          const long = i % 5 === 0;
          return <line key={i} x1={0} y1={i * 24} x2={long ? 34 : 16} y2={i * 24} stroke={tick} strokeWidth={long ? 2 : 1} opacity={long ? 0.85 : 0.6} />;
        })}
      </svg>
    </div>
  );
};
