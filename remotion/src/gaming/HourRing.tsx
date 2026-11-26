/**
 * HourRing (G7): saydam, dekoratif 24 saat halkası (24 çentik; saat göstermez, ibre yok). Sağ yarıda durur,
 * alt üçte bir kartla (sol) ve atıf satırıyla (sol üst) çakışmaz.
 * data: { label?: string | string[], centerBeat?: { text, at? } }
 * - Halka öğe başlangıcından 20 karede çizilir, sonra çok yavaş döner (kareye bağlı).
 * - label satırları halkanın altında (Inter; ilk satır metin, kalanlar soluk).
 * - centerBeat halkanın ortasında Bebas vuruş; `at` kelimesinde sert kesmeyle belirir.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getObj, getStrList, toTimedText } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

const TICKS = 24;

export const HourRing: React.FC<CardProps> = ({ data, start, full }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const labels = getStrList(data, 'label');
  const beatObj = getObj(data, 'centerBeat');
  const beat = beatObj === undefined ? undefined : toTimedText(beatObj);
  const beatAt = beat === undefined ? undefined : cueOr(cue, beat.at, start);

  const r = Math.round(LAYOUT.height * 0.2);
  const size = r * 2 + 60;
  const cx = full ? LAYOUT.width / 2 : LAYOUT.width - LAYOUT.safeX - r - 60;
  const cy = Math.round(LAYOUT.height * 0.44);
  const draw = easeOut(ramp(frame, start, 20));
  const rot = (frame - start) * 0.12;
  const circ = 2 * Math.PI * r;
  const c = size / 2;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', left: cx - c, top: cy - c, transform: `rotate(${rot}deg)` }}
      >
        <circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={COLOR.text}
          strokeOpacity={0.75}
          strokeWidth={2}
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - draw)}
          transform={`rotate(-90 ${c} ${c})`}
        />
        {Array.from({ length: TICKS }, (_, i) => {
          const major = i % 6 === 0;
          const a = (i / TICKS) * 2 * Math.PI;
          const r0 = r - (major ? 22 : 12);
          const r1 = r - 4;
          const vis = draw >= i / TICKS ? 1 : 0;
          return (
            <line
              key={i}
              x1={c + r0 * Math.sin(a)}
              y1={c - r0 * Math.cos(a)}
              x2={c + r1 * Math.sin(a)}
              y2={c - r1 * Math.cos(a)}
              stroke={major ? COLOR.text : COLOR.muted}
              strokeWidth={major ? 3 : 2}
              opacity={vis}
            />
          );
        })}
      </svg>
      {beat !== undefined && beatAt !== undefined && frame >= beatAt ? (
        <div
          style={{
            position: 'absolute',
            left: cx - r,
            top: cy - r,
            width: r * 2,
            height: r * 2,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: FONT.title,
            fontSize: Math.round(r * 0.75),
            lineHeight: 1,
            color: COLOR.text,
            textShadow: TEXT_SHADOW,
            transform: `scale(${interpolate(easeOut(ramp(frame, beatAt, 5)), [0, 1], [1.05, 1])})`,
          }}
        >
          {beat.text}
        </div>
      ) : null}
      {labels.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: cx - 300,
            width: 600,
            top: cy + r + 36,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            opacity: draw,
          }}
        >
          {labels.map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: FONT.body,
                fontSize: i === 0 ? 26 : 22,
                fontWeight: i === 0 ? 500 : 400,
                color: i === 0 ? COLOR.text : COLOR.muted,
                textAlign: 'center',
                textShadow: TEXT_SHADOW,
              }}
            >
              {l}
            </div>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
