/**
 * Sade altyazı (E3-b biçimi): @remotion/captions Caption dizisi, kelime vurgusu yok.
 * Varsayılan gömülü altyazı yoktur; bu bileşen yalnız `burn_captions: true` açık
 * istendiğinde çizilir.
 * Metin anlatımdan gelir (inputProps); satırlar `\n` ile ayrılır.
 * Kanal bağımsızdır: renk, yazı tipi, konum, gölge ve plaka çağırandan (kanal token'ı/yerleşimi) gelir.
 * `plate` verilirse metin görüntü üstünde okunsun diye yarı saydam, köşeleri hafif yuvarlak bir plaka üstünde durur.
 */
import React from 'react';
import type { Caption } from '@remotion/captions';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export type CaptionPlate = { color: string; radius: number; paddingX: number; paddingY: number };

type Props = {
  captions: readonly Caption[];
  fontFamily: string;
  color: string;
  textShadow: string;
  fontSize: number;
  lineHeight?: number;
  bottom: number;
  maxWidth: number;
  plate?: CaptionPlate;
};

export const CaptionTrack: React.FC<Props> = ({
  captions,
  fontFamily,
  color,
  textShadow,
  fontSize,
  lineHeight = 1.22,
  bottom,
  maxWidth,
  plate,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  let active: Caption | undefined;
  for (const c of captions) if (ms >= c.startMs && ms < c.endMs) active = c;
  if (active === undefined || active.text.trim() === '') return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          marginBottom: bottom,
          maxWidth,
          textAlign: 'center',
          whiteSpace: 'pre-line',
          fontFamily,
          fontSize,
          fontWeight: 500,
          lineHeight,
          color,
          textShadow,
          ...(plate === undefined
            ? {}
            : {
                backgroundColor: plate.color,
                borderRadius: plate.radius,
                padding: `${plate.paddingY}px ${plate.paddingX}px`,
              }),
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};
