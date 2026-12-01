/**
 * Kendi ürettiğimiz ön katman nesneleri (DepthHeadline, PriceTag). Saf SVG, dış görsel yok; yüz/kişi kesiti yok.
 * Fiyat etiketi: lime dolgu (odak) + ink kontur; fiş: beyaz dolgu, ink kontur, zikzak alt kenar.
 */
import React from 'react';
import { P } from '../tokens';

export const TagShape: React.FC<{ w: number; fill?: string; stroke?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({
  w,
  fill = P.lime,
  stroke = P.ink,
  children,
  style,
}) => {
  const h = w * 0.56;
  const sw = Math.max(3, w * 0.012);
  const notch = h * 0.5;
  const d = `M ${notch} 0 H ${w} V ${h} H ${notch} L 0 ${h / 2} Z`;
  return (
    <div style={{ position: 'relative', width: w, height: h, ...style }}>
      <svg width={w + sw * 2} height={h + sw * 2} viewBox={`${-sw} ${-sw} ${w + sw * 2} ${h + sw * 2}`} style={{ position: 'absolute', left: -sw, top: -sw, overflow: 'visible' }}>
        <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        <circle cx={notch * 0.72} cy={h / 2} r={h * 0.08} fill={P.paper} stroke={stroke} strokeWidth={sw} />
      </svg>
      <div style={{ position: 'absolute', left: notch * 1.1, right: w * 0.06, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    </div>
  );
};

export const ReceiptShape: React.FC<{ w: number; lines?: number }> = ({ w, lines = 7 }) => {
  const h = w * 1.45;
  const sw = Math.max(3, w * 0.012);
  const teeth = 12;
  const tw = w / teeth;
  // Alt kenar zikzak: sağdan sola
  const zigBack = Array.from({ length: teeth }, (_, i) => {
    const x1 = w - (i + 0.5) * tw;
    const x2 = w - (i + 1) * tw;
    return `L ${x1} ${h - tw * 0.5} L ${x2} ${h}`;
  }).join(' ');
  const path = `M 0 0 H ${w} V ${h} ${zigBack} Z`;
  return (
    <svg width={w + sw * 2} height={h + sw * 2} viewBox={`${-sw} ${-sw} ${w + sw * 2} ${h + sw * 2}`} style={{ overflow: 'visible', display: 'block' }}>
      <path d={path} fill={P.white} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
      {Array.from({ length: lines }, (_, i) => {
        const y = w * 0.16 + i * w * 0.14;
        const long = i % 3 !== 2;
        return (
          <g key={i}>
            <rect x={w * 0.1} y={y} width={w * (long ? 0.46 : 0.3)} height={w * 0.035} fill={P.ink} opacity={0.85} />
            <rect x={w * 0.72} y={y} width={w * 0.18} height={w * 0.035} fill={P.ink} opacity={0.85} />
          </g>
        );
      })}
      <rect x={w * 0.1} y={w * 0.16 + lines * w * 0.14} width={w * 0.8} height={sw} fill={P.ink} />
      <rect x={w * 0.1} y={w * 0.22 + lines * w * 0.14} width={w * 0.34} height={w * 0.05} fill={P.ink} />
      <rect x={w * 0.66} y={w * 0.22 + lines * w * 0.14} width={w * 0.24} height={w * 0.05} fill={P.ink} />
    </svg>
  );
};
