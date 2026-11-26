/**
 * BarLine ("çıta"): yatay ince sinyal rengi çizgi. S36'da soy hattında RDR2 noktasından, S57'de kapanış satırının altında.
 * - BarLineGraphic: konumlu çizim (LineageLine ve ClosingLine kullanır).
 * - BarLine: bağımsız öğe; data: { label?, at? } — alt üçte birde kenar boşlukları arasında, `at` kelimesinde
 *   soldan sağa 18 karede çizilir (at yoksa öğe başlangıcında).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { getNum, getStr } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

export const BAR_DRAW_FRAMES = 18;

export const BarLineGraphic: React.FC<{ x0: number; x1: number; y: number; progress: number; label?: string; thickness?: number }> = ({
  x0,
  x1,
  y,
  progress,
  label,
  thickness = 3,
}) => {
  if (progress <= 0) return null;
  const w = Math.max(0, (x1 - x0) * progress);
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y - thickness / 2, width: w, height: thickness, backgroundColor: COLOR.signal }} />
      {label !== undefined ? (
        <div
          style={{
            position: 'absolute',
            right: LAYOUT.width - x1,
            top: y - 44,
            fontFamily: FONT.body,
            fontSize: 24,
            fontWeight: 500,
            color: COLOR.text,
            textShadow: TEXT_SHADOW,
            opacity: progress,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      ) : null}
    </>
  );
};

export const BarLine: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const at = cueOr(cue, getNum(data, 'at'), start);
  const p = easeOut(ramp(frame, at, BAR_DRAW_FRAMES));
  const label = getStr(data, 'label');
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <BarLineGraphic x0={2 * LAYOUT.safeX} x1={LAYOUT.width - 2 * LAYOUT.safeX} y={LAYOUT.barLineY} progress={p} label={label} />
    </AbsoluteFill>
  );
};
