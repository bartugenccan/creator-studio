/**
 * Cost & Culture marka token'ları. Değerler channels/cost-culture/brand-tokens.json'dan gelir (tek kaynak).
 * Buraya renk ya da yazı tipi sabiti yazılmaz.
 */
import tokens from '../../../channels/cost-culture/brand-tokens.json';
import geometry from '../../../channels/cost-culture/brand/geometry.json';

export const CC = tokens;
export const GEOMETRY = geometry;
export const P = tokens.palette;

export type Layout = 'vertical' | 'landscape';
export type Surface = 'ink' | 'paper';

/**
 * Semantik ton. 'negative' kırmızıyı açan TEK yoldur (K2): kırmızı dekoratif olarak hiçbir yerde
 * doğrudan okunmaz. Lime zemin üstünde negatif yasaktır (2,97) — çağıran hata alır.
 */
export type Tone = 'neutral' | 'negative';

export const toneColor = (tone: Tone, surface: Surface | 'lime'): string => {
  if (tone === 'neutral') return surface === 'ink' ? P.paper : P.ink;
  if (surface === 'lime') throw new Error('tone=negative lime zemin üstünde kullanılamaz (kontrast 2,97).');
  return tokens.semantic.negative;
};

/** Zemine göre metin ve ikincil metin renkleri (kontrast kuralları §1). */
export const surfaceColors = (surface: Surface) =>
  surface === 'ink'
    ? { bg: P.ink, text: P.paper, secondary: P.ash, accentText: P.lime }
    : // Paper'da lime metin/çizgi yasak → vurgu metni Ink, lime yalnız dolgu. İkincil metin Ink'in kendisi (ash yasak).
      { bg: P.paper, text: P.ink, secondary: P.ink, accentText: P.ink };

export const typeScale = (layout: Layout) => tokens.type_scale[layout];
/** Rol başına en küçük yazı boyu (`type_min_px`, [öneri-denenmemiş]); metin sığdırmanın alt sınırı (kit/fit.ts). */
export const typeMin = (layout: Layout) => tokens.type_min_px[layout];
export type TypeRole = keyof (typeof tokens.type_min_px)['vertical'];
export const safeArea = (layout: Layout) => tokens.safe_area[layout];

const [x1, y1, x2, y2] = tokens.motion.easing_out as [number, number, number, number];
export const EASE_OUT = { x1, y1, x2, y2 } as const;
