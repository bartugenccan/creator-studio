/**
 * RetroTitleCard: bölüm kartı (tam kare). data: { title }.
 * Zemin sert kesmeyle gelir (çağıran katman). Başlık 8 karede akıcı (easeOut) bir açılışla oturur; opaklık 0'dan başlar
 * (kullanıcı geri bildirimi, 2026-11-26: adımlı giriş düşük kare hızı gibi görünüyordu). İlk karede başlık görünmez;
 * kartta yalnız iki piksel işaret görünür (QC siyah kare dedektörü için not).
 * Altında ince sinyal çizgisi ve iki piksel işaret (metin değil). "PART n" etiketi yok.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getStr } from '../shared/data';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT } from './layout';
import { PixelSquare } from './parts';
import type { CardProps } from './types';
import { easeOut } from './types';

export const RetroTitleCard: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const title = getStr(data, 'title') ?? '';
  const p = easeOut(ramp(frame, start, 8));
  const lineP = easeOut(ramp(frame, start + 2, 8));
  const lineW = Math.round(LAYOUT.width * 0.34);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
        <div
          style={{
            fontFamily: FONT.title,
            fontSize: 210,
            lineHeight: 0.95,
            color: COLOR.text,
            textAlign: 'center',
            maxWidth: LAYOUT.width - 3 * LAYOUT.safeX,
            opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
            letterSpacing: `${interpolate(p, [0, 1], [0.07, 0.02])}em`,
          }}
        >
          {title}
        </div>
        <div style={{ width: lineW + 48, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <PixelSquare size={10} />
          <div style={{ width: Math.round(lineW * lineP), height: 4, backgroundColor: COLOR.signal }} />
          <PixelSquare size={10} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
