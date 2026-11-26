/**
 * LineageLine (G6): soy hattı, soldan sağa düğümler. Saydam bindirme (üst yarı) ya da tam kare (orta).
 * data: {
 *   nodes: [{ label, sub? }]        soldan sağa (ör. ad + yıl)
 *   arrowLabels?: string[]          i. eleman i. ve i+1. düğüm arasındaki okun üstünde
 *   extendAt?: number               ok bu kelimede son düğümün ötesine uzar
 *   tags?: [{ text, at? }]          hattın altında küçük etiketler, kendi kelimelerinde
 *   barLine?: { label?, at? }       "çıta": ilk düğümden (RDR2 noktası) yukarı kısa bağlantı ve sağa yatay sinyal çizgisi
 * }
 * Hat öğe başlangıcından 24 karede çizilir; düğümler çizgi ulaştıkça belirir.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getObj, getObjList, getStr, getStrList, getTimedList } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { BAR_DRAW_FRAMES, BarLineGraphic } from './BarLine';
import { FONT } from './fonts';
import { COLOR, LAYOUT, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

const NODE_R = 12;

export const LineageLine: React.FC<CardProps> = ({ data, start, full }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const nodes = getObjList(data, 'nodes').map((n) => ({ label: getStr(n, 'label') ?? '', sub: getStr(n, 'sub') }));
  const arrowLabels = getStrList(data, 'arrowLabels');
  const extendAt = getNum(data, 'extendAt');
  const tags = getTimedList(data, 'tags');
  const bar = getObj(data, 'barLine');

  const lineY = full ? Math.round(LAYOUT.height * 0.43) : Math.round(LAYOUT.height * 0.33);
  const xa = LAYOUT.safeX + 160;
  const xb = LAYOUT.width - LAYOUT.safeX - 380;
  const xExt = LAYOUT.width - LAYOUT.safeX - 40;
  const n = nodes.length;
  const xs = nodes.map((_, i) => (n <= 1 ? xa : xa + ((xb - xa) * i) / (n - 1)));

  const p = easeOut(ramp(frame, start, 24));
  const extStart = extendAt === undefined ? undefined : cue(extendAt);
  const eP = extStart === undefined ? 0 : easeOut(ramp(frame, extStart, 16));
  // Ok son düğümün hemen önünde durur; uzama aynı noktadan başlar (geri sıçrama yok).
  const xStop = xb - NODE_R - 8;
  const lineEnd = eP > 0 && p >= 1 ? xStop + (xExt - xStop) * eP : xa + (xStop - xa) * p;
  const showLine = n >= 2 && p > 0;

  const barAt = bar === undefined ? undefined : cueOr(cue, getNum(bar, 'at'), start);
  const barP = barAt === undefined ? 0 : easeOut(ramp(frame, barAt, BAR_DRAW_FRAMES));
  const barY = lineY - 100;
  const x0 = xs[0] ?? xa;

  const shadow = full ? undefined : TEXT_SHADOW;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {showLine ? (
        <svg width={LAYOUT.width} height={LAYOUT.height} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={xa} y1={lineY} x2={lineEnd} y2={lineY} stroke={COLOR.text} strokeWidth={3} />
          <polygon points={`${lineEnd},${lineY} ${lineEnd - 18},${lineY - 10} ${lineEnd - 18},${lineY + 10}`} fill={COLOR.text} />
        </svg>
      ) : null}
      {nodes.map((node, i) => {
        const x = xs[i] ?? xa;
        const reach = n <= 1 ? 0 : i / (n - 1);
        if (p < reach) return null;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: x - NODE_R,
                top: lineY - NODE_R,
                width: NODE_R * 2,
                height: NODE_R * 2,
                borderRadius: NODE_R,
                backgroundColor: COLOR.text,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: x - 260,
                width: 520,
                top: lineY + 28,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textShadow: shadow,
              }}
            >
              <div style={{ fontFamily: FONT.title, fontSize: 56, lineHeight: 1, color: COLOR.text, textAlign: 'center' }}>{node.label}</div>
              {node.sub !== undefined ? (
                <div style={{ fontFamily: FONT.body, fontSize: 26, color: COLOR.muted, marginTop: 6 }}>{node.sub}</div>
              ) : null}
            </div>
          </React.Fragment>
        );
      })}
      {arrowLabels.map((l, i) => {
        const a = xs[i];
        const b = xs[i + 1];
        if (a === undefined || b === undefined || n < 2) return null;
        if (p < (i + 0.5) / (n - 1)) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: (a + b) / 2 - 300,
              width: 600,
              top: lineY - 56,
              textAlign: 'center',
              fontFamily: FONT.body,
              fontSize: 26,
              fontWeight: 500,
              color: COLOR.text,
              textShadow: shadow,
            }}
          >
            {l}
          </div>
        );
      })}
      {tags.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: xa,
            width: xb - xa,
            top: lineY + 190,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {tags.map((t, i) => {
            const at = cueOr(cue, t.at, start);
            if (frame < at) return null;
            return (
              <div
                key={i}
                style={{
                  backgroundColor: full ? COLOR.panel : COLOR.plate,
                  padding: '8px 18px',
                  fontFamily: FONT.body,
                  fontSize: 26,
                  fontWeight: 500,
                  color: COLOR.text,
                  opacity: interpolate(easeOut(ramp(frame, at, 6)), [0, 1], [0.4, 1]),
                }}
              >
                {t.text}
              </div>
            );
          })}
        </div>
      ) : null}
      {barP > 0 ? (
        <>
          <div style={{ position: 'absolute', left: x0 - 1, top: barY, width: 2, height: lineY - NODE_R - barY, backgroundColor: COLOR.signal }} />
          <BarLineGraphic x0={x0} x1={LAYOUT.width - LAYOUT.safeX} y={barY} progress={barP} label={getStr(bar, 'label')} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
