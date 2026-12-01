/**
 * Sembol (`&` + alt çizgi) ve logotype. Geometri channels/cost-culture/brand/geometry.json'dan
 * (build_brand.py: Instrument Serif Italic glif çizgisi → path). Metin olarak çizilmez; font yüklenmese de aynıdır.
 */
import React from 'react';
import { GEOMETRY, P } from '../tokens';

export type SymbolVariant = 'primary' | 'inverse' | 'mono-ink' | 'mono-paper';

const SYMBOL_COLORS: Record<SymbolVariant, { bg: string | null; fg: string }> = {
  primary: { bg: P.lime, fg: P.ink },
  inverse: { bg: P.ink, fg: P.lime },
  'mono-ink': { bg: null, fg: P.ink },
  'mono-paper': { bg: null, fg: P.paper },
};

export type SymbolProps = {
  size: number;
  variant?: SymbolVariant;
  /** ≤ 48 px için optik varyant: büyük glif, kalın çizgi. */
  small?: boolean;
  /** 0..1 — alt çizginin çizilme oranı (soldan sağa). */
  rule?: number;
  /** 0..1 — zemin karesinin ölçeği (açılış animasyonu için). */
  tile?: number;
  style?: React.CSSProperties;
};

export const CCSymbol: React.FC<SymbolProps> = ({ size, variant = 'primary', small, rule = 1, tile = 1, style }) => {
  const g = small ?? size <= 48 ? GEOMETRY.symbol_small : GEOMETRY.symbol;
  const c = SYMBOL_COLORS[variant];
  const r = g.rule;
  const inset = (1 - tile) * 500;
  return (
    <svg width={size} height={size} viewBox="0 0 1000 1000" style={{ display: 'block', ...style }}>
      {c.bg ? <rect x={inset} y={inset} width={1000 - 2 * inset} height={1000 - 2 * inset} fill={c.bg} /> : null}
      {/* Glif zeminle birlikte açılır: zemin yarıya gelmeden görünmez, sonra merkezden %92→%100 oturur. */}
      <g opacity={Math.min(1, Math.max(0, (tile - 0.35) / 0.4))} transform={`translate(500 500) scale(${0.92 + 0.08 * tile}) translate(-500 -500)`}>
        <path d={g.glyph} fill={c.fg} />
        <rect x={r.x} y={r.y} width={r.w * Math.max(0, Math.min(1, rule))} height={r.h} fill={c.fg} />
      </g>
    </svg>
  );
};

export type WordmarkProps = {
  /** Büyük harf yüksekliği, px. */
  capHeight: number;
  stacked?: boolean;
  word: string;
  amp: string;
  rule?: number;
  style?: React.CSSProperties;
};

/** Logotype genişliği (px) — yerleşim hesabı için. */
export const wordmarkSize = (capHeight: number, stacked = false) => {
  const g = stacked ? GEOMETRY.wordmark_stacked : GEOMETRY.wordmark;
  const k = capHeight / g.cap_height;
  return { width: g.viewBox[2]! * k, height: g.viewBox[3]! * k };
};

export const Wordmark: React.FC<WordmarkProps> = ({ capHeight, stacked, word, amp, rule = 1, style }) => {
  const g = stacked ? GEOMETRY.wordmark_stacked : GEOMETRY.wordmark;
  const { width, height } = wordmarkSize(capHeight, stacked);
  return (
    <svg width={width} height={height} viewBox={g.viewBox.join(' ')} style={{ display: 'block', overflow: 'visible', ...style }}>
      {g.parts.map((p, i) => {
        const color = p.role === 'word' ? word : amp;
        if ('d' in p && p.d) return <path key={i} d={p.d} fill={color} />;
        if ('rect' in p && p.rect) {
          const [x, y, w, h] = p.rect as [number, number, number, number];
          return <rect key={i} x={x} y={y} width={w * Math.max(0, Math.min(1, rule))} height={h} fill={color} />;
        }
        return null;
      })}
    </svg>
  );
};
