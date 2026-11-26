/**
 * ClosingLine (G11): saydam alt üçte bir kapanış satırı (tırnaksız) + altında "çıta" (BarLine).
 * data: {
 *   lines: string[]          Bebas Neue, metin rengi
 *   lineAt?: number[]        i. satırın belirdiği kelime (yoksa öğe başlangıcı)
 *   barAt?: number           çıtanın çizildiği kelime (yoksa öğe başlangıcı)
 *   barLabel?: string        çıta etiketi (isteğe bağlı)
 * }
 * Satır girişi: kendi karesinden itibaren LINE_ENTER_FRAMES karede opaklık 0→1 (easeOut); yer baştan ayrılır.
 * Çıkış animasyonu yok: kapanışta üstüne gelen EndCard'ın girişiyle örtülür (öğe END'in fade'ini kapsamalı).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { getNum, getNumList, getStr, getStrList } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { BAR_DRAW_FRAMES, BarLineGraphic } from './BarLine';
import { FONT } from './fonts';
import { COLOR, LAYOUT, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

/** Satır giriş süresi (kare). */
const LINE_ENTER_FRAMES = 12;

export const ClosingLine: React.FC<CardProps> = ({ data, start, full }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const lines = getStrList(data, 'lines');
  const lineAt = getNumList(data, 'lineAt');
  const barStart = cueOr(cue, getNum(data, 'barAt'), start);
  const barP = easeOut(ramp(frame, barStart, BAR_DRAW_FRAMES));
  const x0 = 2 * LAYOUT.safeX;
  const x1 = LAYOUT.width - 2 * LAYOUT.safeX;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          left: x0,
          width: x1 - x0,
          bottom: LAYOUT.height - LAYOUT.barLineY + 28,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
        }}
      >
        {lines.map((l, i) => {
          const at = cueOr(cue, lineAt[i], start);
          return (
            <div
              key={i}
              style={{
                // Yer önceden ayrılır: alta yaslı blok sonraki satır gelince kaymasın.
                visibility: frame < at ? 'hidden' : 'visible',
                fontFamily: FONT.title,
                fontSize: 66,
                lineHeight: 1.05,
                letterSpacing: '0.01em',
                color: COLOR.text,
                textAlign: 'center',
                textShadow: full ? undefined : TEXT_SHADOW,
                opacity: easeOut(ramp(frame, at, LINE_ENTER_FRAMES)),
              }}
            >
              {l}
            </div>
          );
        })}
      </div>
      <BarLineGraphic x0={x0} x1={x1} y={LAYOUT.barLineY} progress={barP} label={getStr(data, 'barLabel')} />
    </AbsoluteFill>
  );
};
