/**
 * cc-costco-hot-dog-001 · V3 2D editorial test (outside production gates). Pure-vector illustrations:
 * flat print colours, one ink outline weight, halftone shading via SVG <pattern> clipped to each shape.
 * Representative drawings — not Costco photos, no Costco marks.
 */
import React from 'react';
import { P } from '../../../cost-culture/tokens';

export const FOOD = {
  bun: '#E2B170',
  bunDark: '#C98B45',
  dog: '#B4472F',
  dogDark: '#8A3220',
  mustard: '#EFC21F',
  copper: '#C47A45',
  copperDark: '#9A5730',
} as const;

const OUT = 7; // outline weight in viewBox units

/** Halftone dot pattern (rotated 30°), used as a shading layer inside a clipPath. */
export const Halftone: React.FC<{ id: string; cell?: number; r?: number; color?: string }> = ({ id, cell = 16, r = 3.6, color = P.ink }) => (
  <pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <circle cx={cell / 2} cy={cell / 2} r={r} fill={color} />
  </pattern>
);

/** Shaded region: the shape filled with halftone, clipped to a half-plane mask so only the shadow side gets dots. */
const Shade: React.FC<{ id: string; d: string; mask: string; opacity?: number }> = ({ id, d, mask, opacity = 0.28 }) => (
  <g>
    <clipPath id={`${id}-c`}>
      <path d={mask} />
    </clipPath>
    <path d={d} fill={`url(#${id}-p)`} clipPath={`url(#${id}-c)`} opacity={opacity} />
  </g>
);

const capsule = (x: number, y: number, w: number, h: number) => {
  const r = h / 2;
  return `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
};

/** Hot dog in a bun, side view. viewBox 800×360. */
export const HotDog: React.FC<{ w: number; id: string; mustard?: number; style?: React.CSSProperties }> = ({ w, id, mustard = 1, style }) => {
  const bunBack = 'M70,150 C70,92 130,70 200,74 H600 C670,70 730,92 730,150 Z';
  const dog = capsule(28, 118, 744, 108);
  const bunFront = 'M58,190 H742 C742,262 700,312 610,314 H190 C100,312 58,262 58,190 Z';
  const zig = Array.from({ length: 11 }, (_, k) => `${k === 0 ? 'M' : 'L'}${110 + k * 58},${k % 2 ? 140 : 182}`).join(' ');
  const len = 11 * 72;
  return (
    <svg viewBox="0 0 800 360" width={w} height={(w * 360) / 800} style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <defs>
        <Halftone id={`${id}-b-p`} />
        <Halftone id={`${id}-d-p`} cell={14} r={3.2} />
        <Halftone id={`${id}-f-p`} />
      </defs>
      <path d={bunBack} fill={FOOD.bunDark} stroke={P.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <path d={dog} fill={FOOD.dog} stroke={P.ink} strokeWidth={OUT} />
      <Shade id={`${id}-d`} d={dog} mask="M0,180 H800 V360 H0 Z" opacity={0.35} />
      <path d={capsule(90, 132, 520, 18)} fill="#D9705A" opacity={0.9} />
      <path
        d={zig}
        fill="none"
        stroke={FOOD.mustard}
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - mustard)}
      />
      <path d={bunFront} fill={FOOD.bun} stroke={P.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <Shade id={`${id}-f`} d={bunFront} mask="M0,262 H800 V360 H0 Z" />
      <path d="M140,214 H660" stroke="#F2CF96" strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

/** Soda cup with lid and straw (generic, unbranded). viewBox 360×600. */
export const SodaCup: React.FC<{ w: number; id: string; style?: React.CSSProperties }> = ({ w, id, style }) => {
  const body = 'M48,150 H312 L276,572 C274,586 262,594 248,594 H112 C98,594 86,586 84,572 Z';
  const band = 'M66,330 H294 L284,448 H76 Z';
  return (
    <svg viewBox="0 0 360 600" width={w} height={(w * 600) / 360} style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <defs>
        <Halftone id={`${id}-c-p`} />
      </defs>
      <path d="M196,128 L236,10 H270" fill="none" stroke={P.ink} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M196,128 L236,10 H270" fill="none" stroke={P.paper} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={body} fill={P.white} stroke={P.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <path d={band} fill={FOOD.dog} />
      <path d="M80,374 H280" stroke={P.white} strokeWidth={10} />
      <path d="M84,404 H276" stroke={P.white} strokeWidth={10} />
      <Shade id={`${id}-c`} d={body} mask="M210,0 H360 V600 H210 Z" opacity={0.22} />
      <rect x={28} y={118} width={304} height={42} rx={14} fill={P.white} stroke={P.ink} strokeWidth={OUT} />
      <path d="M70,138 H290" stroke={P.ink} strokeWidth={3} opacity={0.35} />
    </svg>
  );
};

/** Single sausage for the line. viewBox 600×130. */
export const Sausage: React.FC<{ w: number; id: string; style?: React.CSSProperties }> = ({ w, id, style }) => {
  const d = capsule(8, 8, 584, 114);
  return (
    <svg viewBox="0 0 600 130" width={w} height={(w * 130) / 600} style={{ position: 'absolute', overflow: 'visible', ...style }}>
      <defs>
        <Halftone id={`${id}-s-p`} cell={14} r={3.2} />
      </defs>
      <path d={d} fill={FOOD.dog} stroke={P.ink} strokeWidth={OUT} />
      <Shade id={`${id}-s`} d={d} mask="M0,70 H600 V130 H0 Z" opacity={0.38} />
      <path d={capsule(70, 26, 380, 16)} fill="#D9705A" />
    </svg>
  );
};

/** Coin (cent): copper disc, rim, cent glyph. viewBox 200×200. */
export const Coin: React.FC<{ d: number; id: string; style?: React.CSSProperties }> = ({ d, id, style }) => (
  <svg viewBox="0 0 200 200" width={d} height={d} style={{ position: 'absolute', overflow: 'visible', ...style }}>
    <defs>
      <Halftone id={`${id}-k-p`} cell={12} r={2.8} />
    </defs>
    <circle cx={100} cy={100} r={94} fill={FOOD.copper} stroke={P.ink} strokeWidth={OUT} />
    <circle cx={100} cy={100} r={74} fill="none" stroke={FOOD.copperDark} strokeWidth={6} />
    <Shade id={`${id}-k`} d="M6,100 A94,94 0 1 0 194,100 A94,94 0 1 0 6,100 Z" mask="M0,120 L200,60 V200 H0 Z" opacity={0.3} />
    <text x={100} y={128} textAnchor="middle" fontFamily="Georgia, serif" fontSize={84} fill={P.ink}>
      ¢
    </text>
  </svg>
);

/** Conveyor belt: ink outline band with moving cleats and two rollers. */
export const Conveyor: React.FC<{ x: number; y: number; w: number; h: number; shift: number; color?: string; line?: string }> = ({
  x,
  y,
  w,
  h,
  shift,
  color = '#2A2622',
  line = P.ash,
}) => {
  const gap = 64;
  const off = ((shift % gap) + gap) % gap;
  const n = Math.ceil(w / gap) + 2;
  return (
    <svg width={w} height={h + 30} style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
      <rect x={0} y={0} width={w} height={h} rx={h / 2} fill={color} stroke={line} strokeWidth={3} />
      <clipPath id={`belt-${x}-${y}`}>
        <rect x={0} y={0} width={w} height={h} rx={h / 2} />
      </clipPath>
      <g clipPath={`url(#belt-${x}-${y})`}>
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={k * gap + off - gap} y={4} width={6} height={h - 8} fill={line} opacity={0.35} />
        ))}
      </g>
      <rect x={30} y={h + 6} width={w - 60} height={6} fill={line} opacity={0.4} />
    </svg>
  );
};
