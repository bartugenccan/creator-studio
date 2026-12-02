/**
 * Serif vurgu kelimesi — markanın imza hareketi (sembolle aynı dil: italik serif + çizgi).
 * Ink zeminde: lime italik serif + lime alt çizgi.
 * Paper zeminde: lime metin/ince çizgi yasak (1,17) → Ink italik serif, arkasında lime dolgu bandı.
 * Bu bileşen P2b'deki SerifEmphasis bloğunun çekirdeğidir; kanal varlıkları da bunu kullanır.
 */
import React from 'react';
import { CC, P, type Surface } from '../tokens';
import { FONT } from '../fonts';
import { MarkerStroke } from '../../shared/fx/Marker';

export const SerifWord: React.FC<{
  children: React.ReactNode;
  surface: Surface;
  /** 0..1 çizgi/bant çizilme oranı */
  progress?: number;
  /** font-size px (çizgi kalınlığı buna göre) */
  size: number;
  /** 'clean' (varsayılan): düz çizgi/bant. 'marker' (opt-in): kuru fırça keçeli kalem — ink'te lime çizgi,
   *  paper'da lime dolgu bandı (paper'da lime yalnız dolgu kuralı korunur). */
  mark?: 'clean' | 'marker';
}> = ({ children, surface, progress = 1, size, mark = 'clean' }) => {
  const p = Math.max(0, Math.min(1, progress));
  const onInk = surface === 'ink';
  return (
    <span data-cc-tok="" style={{ position: 'relative', display: 'inline-block', fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, letterSpacing: 0, color: onInk ? P.lime : P.ink, padding: onInk ? 0 : `0 ${size * 0.08}px`, zIndex: 0 }}>
      {mark === 'marker' ? (
        <MarkerStroke
          progress={p}
          color={P.lime}
          height={onInk ? size * 0.22 : size * 0.52}
          thickness={onInk ? size * 0.1 : size * 0.4}
          dry={onInk ? 1 : 0.45}
          opacity={onInk ? 0.94 : 1}
          style={{ left: 0, width: '100%', bottom: onInk ? -size * 0.14 : size * 0.04, zIndex: -1 }}
        />
      ) : (
      <span
        style={{
          position: 'absolute',
          left: 0,
          // Ink: ince alt çizgi; Paper: kelimenin alt yarısında dolgu bandı.
          bottom: onInk ? -size * 0.06 : size * 0.1,
          height: onInk ? Math.max(2, size * 0.07) : size * 0.42,
          width: `${p * 100}%`,
          backgroundColor: P.lime,
          zIndex: -1,
        }}
      />
      )}
      {children}
    </span>
  );
};

const TAG = CC.channel.tagline_parts;

/**
 * Slogan kilidi (onaylı, 2026-11-29): "There’s more" Space Grotesk + "to the price." Instrument Serif Italic.
 * Metin token'dan gelir. accent=false: serif parça lime'sız (karede başka lime odak varken, ör. lime `&`'li logotype).
 */
export const TaglineLockup: React.FC<{
  surface: Surface;
  size: number;
  reveal?: number;
  accent?: boolean;
  weight?: 'display' | 'body';
  /** İki satıra böl (dar yerleşim). */
  stacked?: boolean;
  color?: string;
}> = ({ surface, size, reveal = 1, accent = true, weight = 'display', stacked, color }) => (
  <div
    style={{
      fontFamily: FONT.sans,
      fontWeight: weight === 'display' ? CC.weights.sans_display : CC.weights.sans_body,
      fontSize: size,
      lineHeight: stacked ? 1.02 : 1.1,
      letterSpacing: `${weight === 'display' ? CC.tracking_em.display : CC.tracking_em.body}em`,
      color: color ?? (surface === 'ink' ? P.paper : P.ink),
      whiteSpace: 'nowrap',
    }}
  >
    {TAG.sans}
    {stacked ? <br /> : ' '}
    {accent ? (
      <SerifWord surface={surface} size={size} progress={reveal}>
        {TAG.serif}
      </SerifWord>
    ) : (
      <span style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, letterSpacing: 0 }}>{TAG.serif}</span>
    )}
  </div>
);
