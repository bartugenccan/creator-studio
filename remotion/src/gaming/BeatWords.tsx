/**
 * BeatWords (G3): başlık vuruşları, Bebas Neue. Tam kare ya da saydam (görüntü üstünde gölgeli).
 * data: { beats: [{ text, at? }], stack?: boolean }
 * - Her öbek kendi kelimesinde (at) sert kesmeyle belirir; `at` yoksa öğe başlangıcında.
 * - stack (varsayılan true): önceki öbekler alt alta kalır; false ise yalnız son öbek görünür.
 * QC notu: tam karede ilk öbeğin `at`'ı öğe başlangıcıyla aynı kelime olmalı (öncesi boş kare olur).
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getBool, getTimedList } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

export const BeatWords: React.FC<CardProps> = ({ data, start, full }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const stack = getBool(data, 'stack') ?? true;
  const beats = getTimedList(data, 'beats').map((b) => ({ text: b.text, at: cueOr(cue, b.at, start) }));
  // stack: tüm öbeklerin yeri baştan ayrılır (ortalı blok yeni öbekle kaymasın); gelmemiş olan gizli kalır.
  const visible = stack ? beats : beats.filter((b) => frame >= b.at).slice(-1);
  const size = full ? 250 : 190;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        {visible.map((b, i) => {
          const p = easeOut(ramp(frame, b.at, 5));
          return (
            <div
              key={`${i}-${b.text}`}
              style={{
                visibility: frame < b.at ? 'hidden' : 'visible',
                fontFamily: FONT.title,
                fontSize: size,
                lineHeight: 0.92,
                letterSpacing: '0.02em',
                color: COLOR.text,
                textShadow: full ? undefined : TEXT_SHADOW,
                textAlign: 'center',
                transform: `scale(${interpolate(p, [0, 1], [1.04, 1])})`,
              }}
            >
              {b.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
