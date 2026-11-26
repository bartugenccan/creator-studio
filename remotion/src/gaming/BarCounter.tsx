/**
 * BarCounter (G4): tam kare sayı sayacı, yatay çubuklar.
 * data: {
 *   bars: [{ label, value, display?, at? }]   her çubuk `at` kelimesinden itibaren 20 karede sayar; çubuk boyu değerle orantılı.
 *                                            Sayım bitince `display` metni gösterilir (ör. "600,000+"); yoksa biçimli değer.
 *   markOf?: string                          iki katı işaretlenecek çubuğun label'ı
 *   markAt?: number                          işaretin çizildiği kelime
 *   markLabel?: string                       işaret etiketi
 *   footnote?: string                        her an görünen dipnot
 * }
 * Çubuk izleri ve etiketler ilk kareden görünür (sayım öncesi boş kare olmasın; QC).
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getObjList, getStr } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

const COUNT_FRAMES = 20;
const fmt = new Intl.NumberFormat('en-US');

export const BarCounter: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const bars = getObjList(data, 'bars').map((b) => ({
    label: getStr(b, 'label') ?? '',
    value: Math.max(0, getNum(b, 'value') ?? 0),
    display: getStr(b, 'display'),
    at: cueOr(cue, getNum(b, 'at'), start),
  }));
  const markOf = getStr(data, 'markOf');
  const markRef = bars.find((b) => b.label === markOf);
  const markAtIdx = getNum(data, 'markAt');
  const markLabel = getStr(data, 'markLabel');
  const footnote = getStr(data, 'footnote');

  const markValue = markRef === undefined ? 0 : markRef.value * 2;
  const scaleMax = Math.max(1, markValue, ...bars.map((b) => b.value));

  const labelW = 300;
  const numW = 420;
  const trackX = LAYOUT.safeX + labelW;
  const trackW = LAYOUT.width - 2 * LAYOUT.safeX - labelW - numW;
  const rowH = 150;
  const barH = 44;
  const chartH = rowH * Math.max(1, bars.length);
  const chartTop = Math.round((LAYOUT.height - chartH) / 2) - 40;

  const markStart = markRef !== undefined && markAtIdx !== undefined ? cue(markAtIdx) : undefined;
  const markP = markStart === undefined ? 0 : easeOut(ramp(frame, markStart, 10));
  const markX = trackX + trackW * (markValue / scaleMax);

  return (
    <AbsoluteFill>
      {bars.map((b, i) => {
        const p = frame >= b.at ? easeOut(ramp(frame, b.at, COUNT_FRAMES)) : 0;
        const started = frame >= b.at;
        const done = p >= 1;
        const shown = done && b.display !== undefined ? b.display : fmt.format(Math.round(b.value * p));
        const top = chartTop + i * rowH;
        const barY = top + (rowH - barH) / 2;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: LAYOUT.safeX,
                width: labelW - 32,
                top,
                height: rowH,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                fontFamily: FONT.title,
                fontSize: 72,
                lineHeight: 1,
                color: started ? COLOR.text : COLOR.muted,
              }}
            >
              {b.label}
            </div>
            <div style={{ position: 'absolute', left: trackX, top: barY, width: trackW, height: barH, backgroundColor: COLOR.track }} />
            <div
              style={{
                position: 'absolute',
                left: trackX,
                top: barY,
                width: Math.round(trackW * ((b.value * p) / scaleMax)),
                height: barH,
                backgroundColor: COLOR.text,
              }}
            />
            {started ? (
              <div
                style={{
                  position: 'absolute',
                  left: trackX + trackW + 32,
                  width: numW - 32,
                  top,
                  height: rowH,
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: FONT.title,
                  fontSize: 96,
                  lineHeight: 1,
                  color: COLOR.text,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {shown}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {markP > 0 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: markX - 3,
              top: chartTop + chartH / 2 - (chartH / 2 + 24) * markP,
              width: 6,
              height: (chartH + 48) * markP,
              backgroundColor: COLOR.signal,
            }}
          />
          {markLabel !== undefined ? (
            <div
              style={{
                position: 'absolute',
                right: LAYOUT.width - markX - 3,
                top: chartTop - 84,
                fontFamily: FONT.body,
                fontSize: 30,
                fontWeight: 600,
                color: COLOR.text,
                whiteSpace: 'nowrap',
                opacity: interpolate(markP, [0, 1], [0, 1]),
              }}
            >
              {markLabel}
            </div>
          ) : null}
        </>
      ) : null}
      {footnote !== undefined ? (
        <div
          style={{
            position: 'absolute',
            left: LAYOUT.safeX,
            right: LAYOUT.safeX,
            top: chartTop + chartH + 64,
            textAlign: 'center',
            fontFamily: FONT.body,
            fontSize: 28,
            color: COLOR.muted,
          }}
        >
          {footnote}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
