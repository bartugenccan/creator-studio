/**
 * EndCard (G12): tam kare son kart. data: { title } (ör. kanal adı, inputProps'tan).
 * Bebas Neue düz metin; logo ya da wordmark yok.
 * Giriş: kartın tamamı (opak zemin dahil) alttaki görüntü ve bindirmelerin üstüne END_CARD_FADE_FRAMES karede
 * çapraz geçişle belirir. Opaklığı çağıran katman uygular (prodüksiyon registry'si `fadeInFrames`); bu bileşen yalnız
 * içeriği aynı sürede %98→%100 ölçekle oturtur. Siyaha inme yok; çıkış animasyonu ve sona doğru kararma yok
 * (QC siyah kare sayar).
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getStr } from '../shared/data';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT } from './layout';
import type { CardProps } from './types';
import { easeOut } from './types';

/** Çapraz geçiş süresi (kare). Registry'deki EndCard `fadeInFrames` varsayılanı bu sabittir. */
export const END_CARD_FADE_FRAMES = 20;

export const EndCard: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const title = getStr(data, 'title') ?? '';
  const scale = interpolate(easeOut(ramp(frame, start, END_CARD_FADE_FRAMES)), [0, 1], [0.98, 1]);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, transform: `scale(${scale})` }}>
        <div
          style={{
            fontFamily: FONT.title,
            fontSize: 210,
            lineHeight: 0.95,
            letterSpacing: '0.02em',
            color: COLOR.text,
            textAlign: 'center',
            maxWidth: LAYOUT.width - 3 * LAYOUT.safeX,
          }}
        >
          {title}
        </div>
        <div style={{ width: Math.round(LAYOUT.width * 0.27), height: 4, backgroundColor: COLOR.signal }} />
      </div>
    </AbsoluteFill>
  );
};
