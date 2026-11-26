/**
 * TermCard (G9): tam kare terim kartı. data: { label, text }.
 * Kısa Press Start 2P etiket + Inter açıklama + div'lerle çizilmiş genel piksel figür (belirli bir oyunun ikonu değil).
 * Kısa retro açılış: etiket 6 karede 3 basamakla oturur, alt çizgi uzar; ilk kareden görünür (QC).
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getStr } from '../shared/data';
import { ramp, stepped } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR } from './layout';
import { PixelFigure, RetroTag } from './parts';
import type { CardProps } from './types';
import { easeOut } from './types';

export const TermCard: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const label = getStr(data, 'label') ?? '';
  const text = getStr(data, 'text') ?? '';
  const p = stepped(ramp(frame, start, 6), 3);
  const lineP = easeOut(ramp(frame, start + 2, 8));
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
          padding: '64px 96px',
          backgroundColor: COLOR.panel,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 56 }}>
          <PixelFigure cell={18} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <RetroTag text={label} size={128} color={COLOR.text} style={{ opacity: interpolate(p, [0, 1], [0.5, 1]), lineHeight: 1.1 }} />
            <div style={{ width: `${Math.round(lineP * 100)}%`, height: 6, backgroundColor: COLOR.signal }} />
          </div>
        </div>
        <div style={{ fontFamily: FONT.body, fontSize: 60, fontWeight: 500, color: COLOR.text, textAlign: 'center' }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};
