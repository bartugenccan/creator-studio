/**
 * SourceTimeline (G5): tam kare kaynak zaman çizgisi.
 * data: {
 *   sources: [{ name, sub?, stamp, at? }]    soldan sağa kaynak kartları; altlarında Press Start 2P kısa damga.
 *                                            Damga `at` kelimesinde basılır; `at` yoksa öğe başlangıcından 6'şar kare arayla tek tek.
 *   launch?: { label }                       sağda sinyal rengi dikey işaret ve etiketi (her an görünür)
 *   highlight?: [{ text, at? }]              çizginin altında bölme; kendi kelimesinde yanar
 *   notes?: [{ source, text }]               ilgili kaynağın (name eşleşmesi) damgasının altında soluk not; damgayla birlikte gelir
 * }
 * Kaynak kartları ve çizgi ilk kareden görünür (QC).
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getObj, getObjList, getStr, getTimedList } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp, stepped } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT } from './layout';
import { RetroTag } from './parts';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

const STAGGER_FRAMES = 6;

export const SourceTimeline: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const notes = getObjList(data, 'notes').map((o) => ({ source: getStr(o, 'source') ?? '', text: getStr(o, 'text') ?? '' }));
  const sources = getObjList(data, 'sources').map((s, i) => {
    const name = getStr(s, 'name') ?? '';
    return {
      name,
      sub: getStr(s, 'sub'),
      stamp: getStr(s, 'stamp'),
      at: cueOr(cue, getNum(s, 'at'), start + 4 + i * STAGGER_FRAMES),
      notes: notes.filter((nt) => nt.source === name && nt.text !== '').map((nt) => nt.text),
    };
  });
  const launchLabel = getStr(getObj(data, 'launch'), 'label');
  const highlights = getTimedList(data, 'highlight');

  const lineY = Math.round(LAYOUT.height * 0.52);
  const xL = LAYOUT.width - LAYOUT.safeX - 180;
  const xa = LAYOUT.safeX;
  const xb = xL - 80;
  const n = Math.max(1, sources.length);
  const slot = (xb - xa) / n;
  const cardW = Math.min(300, Math.floor(slot - 24));

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: xa, top: lineY - 1, width: xL + 60 - xa, height: 3, backgroundColor: COLOR.text }} />
      {sources.map((s, i) => {
        const cx = xa + slot * (i + 0.5);
        const stamped = frame >= s.at;
        const sp = stepped(ramp(frame, s.at, 4), 2);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: cx - cardW / 2,
                width: cardW,
                bottom: LAYOUT.height - (lineY - 40),
                boxSizing: 'border-box',
                padding: '18px 20px',
                backgroundColor: COLOR.panel,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: FONT.body, fontSize: 30, fontWeight: 600, lineHeight: 1.15, color: COLOR.text }}>{s.name}</div>
              {s.sub !== undefined ? <div style={{ fontFamily: FONT.body, fontSize: 22, color: COLOR.muted }}>{s.sub}</div> : null}
            </div>
            <div style={{ position: 'absolute', left: cx - 1, top: lineY - 40, width: 2, height: 40, backgroundColor: COLOR.hairline }} />
            {stamped ? (
              <div
                style={{
                  position: 'absolute',
                  left: cx - cardW / 2,
                  width: cardW,
                  top: lineY + 22,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                {s.stamp !== undefined ? (
                  <div
                    style={{
                      border: `2px solid ${COLOR.signal}`,
                      padding: '8px 10px',
                      transform: `scale(${interpolate(sp, [0, 1], [1.25, 1])})`,
                    }}
                  >
                    <RetroTag text={s.stamp} size={14} color={COLOR.text} style={{ textAlign: 'center' }} />
                  </div>
                ) : null}
                {s.notes.map((t, j) => (
                  <div key={j} style={{ fontFamily: FONT.body, fontSize: 22, color: COLOR.muted, textAlign: 'center' }}>
                    {t}
                  </div>
                ))}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: xL - 2, top: lineY - 220, width: 4, height: 260, backgroundColor: COLOR.signal }} />
      {launchLabel !== undefined ? (
        <div
          style={{
            position: 'absolute',
            left: xL - 170,
            width: 340,
            top: lineY - 272,
            textAlign: 'center',
            fontFamily: FONT.body,
            fontSize: 28,
            fontWeight: 600,
            color: COLOR.text,
          }}
        >
          {launchLabel}
        </div>
      ) : null}
      {highlights.map((h, i) => {
        const at = cueOr(cue, h.at, start);
        if (frame < at) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: xa,
              width: xL - xa,
              top: lineY + 190 + i * 84,
              boxSizing: 'border-box',
              padding: '14px 24px',
              backgroundColor: COLOR.panel,
              border: `3px solid ${COLOR.signal}`,
              textAlign: 'center',
              fontFamily: FONT.body,
              fontSize: 28,
              fontWeight: 500,
              color: COLOR.text,
              opacity: interpolate(easeOut(ramp(frame, at, 6)), [0, 1], [0.4, 1]),
            }}
          >
            {h.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
