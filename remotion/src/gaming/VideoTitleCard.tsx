/**
 * VideoTitleCard (G10): saydam zeminde video başlığı, Bebas Neue, metin rengi. Montajda resmi kapak görselinin üstüne gelir.
 * data: { title, revealAt?, revealAfter? }
 * - revealAt: başlık bu kelimenin başında belirir (words[revealAt].start).
 * - revealAfter: başlık bu kelime bitince belirir (words[revealAfter].end; "satır bitince" için).
 * - ikisi de yoksa öğe başlangıcında.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getStr } from '../shared/data';
import { useCue, useCueEnd } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

/**
 * Video başlığı metni (G10 görsel dili; IntroTitles da kullanır).
 * reveal: 0→1 giriş ilerlemesi (harf aralığı + opaklık); opacity: ek çarpan (çıkış için), varsayılan 1.
 */
export const VideoTitleText: React.FC<{ title: string; reveal: number; opacity?: number }> = ({ title, reveal, opacity = 1 }) => (
  <div
    style={{
      fontFamily: FONT.title,
      fontSize: 150,
      lineHeight: 0.98,
      color: COLOR.text,
      textAlign: 'center',
      textShadow: TEXT_SHADOW,
      maxWidth: LAYOUT.width - 4 * LAYOUT.safeX,
      opacity: reveal * opacity,
      letterSpacing: `${interpolate(reveal, [0, 1], [0.06, 0.02])}em`,
    }}
  >
    {title}
  </div>
);

export const VideoTitleCard: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const cueEnd = useCueEnd();
  const title = getStr(data, 'title') ?? '';
  const after = getNum(data, 'revealAfter');
  const reveal = after !== undefined ? cueEnd(after) : cueOr(cue, getNum(data, 'revealAt'), start);
  if (frame < reveal) return null;
  const p = easeOut(ramp(frame, reveal, 10));
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <VideoTitleText title={title} reveal={p} />
    </AbsoluteFill>
  );
};
