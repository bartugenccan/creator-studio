/**
 * FootageFrame: yalnız saydam atıf satırı (video içermez). Metin EP'den (`cs manifest attribution`) inputProps ile gelir.
 * - Etkin sahne `cs overlay-props`'un verdiği video saniyelerinden bulunur: kare = Math.round(t·fps), [start, end).
 *   (Es noktasında bölüm kartı sahnesi önceki kelimenin bitişinde açılır; kelime aralığı bunu göstermez.)
 * - Etkin sahne `clip` ve attributions[assetId] doluysa sol üstte, görüntünün içinde (letterbox yok) küçük Inter,
 *   soluk renk, hafif koyu plaka ve hafif metin gölgesiyle.
 * - Giriş animasyonu yok: aynı metinli ardışık sahnelerde satır kesintisiz kalır, yeniden belirmez.
 * - `own`/`color` sahnede ve `hidden` iken gösterilmez. Çağıran (Overlay) `hidden`'ı yalnız tam opak bir tam kare öğe
 *   varken verir; tam kare öğenin giriş fade'i sürerken satır altta görünür kalır.
 */
import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { useTiming } from '../shared/TimingContext';
import { isActive, toFrame } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT, SOFT_TEXT_SHADOW } from './layout';

/** start/end video saniyesidir. Prodüksiyonun Scene tipiyle yapısal olarak uyumludur. */
export type FootageScene = { type: 'clip' | 'own' | 'color'; assetId?: string; start: number; end: number };

type Props = { scenes: readonly FootageScene[]; attributions: Readonly<Record<string, string>>; hidden: boolean };

export const FootageFrame: React.FC<Props> = ({ scenes, attributions, hidden }) => {
  const frame = useCurrentFrame();
  const { fps } = useTiming();
  const spans = useMemo(
    () => scenes.map((s) => ({ scene: s, start: toFrame(s.start, fps), end: toFrame(s.end, fps) })),
    [scenes, fps],
  );
  if (hidden) return null;
  let active: FootageScene | undefined;
  for (const sp of spans) if (isActive(frame, sp)) active = sp.scene;
  if (active === undefined || active.type !== 'clip' || active.assetId === undefined) return null;
  const text = attributions[active.assetId];
  if (text === undefined || text.trim() === '') return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          top: LAYOUT.attributionTop,
          left: LAYOUT.safeX,
          padding: '6px 12px',
          borderRadius: 4,
          backgroundColor: COLOR.plate,
          fontFamily: FONT.body,
          fontSize: 24,
          fontWeight: 500,
          lineHeight: 1.2,
          color: COLOR.muted,
          textShadow: SOFT_TEXT_SHADOW,
          maxWidth: LAYOUT.width - 2 * LAYOUT.safeX,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
