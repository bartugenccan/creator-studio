/**
 * SplitReviewCards (G8): ekran ortadan ince bir çizgiyle ikiye bölünür; sol ve sağ kartlar kendi kelimelerinde girer.
 * data: {
 *   heading?: { text, at? }    üst orta başlık (ör. bölüm etiketi); Bebas Neue, metin rengi; atıf satırı ile
 *                              içerik alanı arasındaki bantta, kartlarla çakışmaz. Yoksa çizilmez, diğer her şey aynı.
 *   left?:  [{ lines: string[], at? }]
 *   right?: [{ lines: string[], at? }]
 *   footer?: { text, at? }     iki tarafın altında ortak etiket
 * }
 * `at` = kelime indeksi (yoksa öğe başlangıcı).
 * Giriş: başlık, kartlar ve footer kendi `at` karesinden itibaren ENTER_FRAMES karede opaklık 0→1 + hafif yukarı
 * kayma (easeOut). Kartların yeri baştan ayrılır (henüz girmemiş kart opaklık 0'da yer tutar); düzen kaymaz.
 * Kart: lines[0] Inter vurgulu, kalan satırlar soluk. Tırnak yok. Saydam bindirme ya da tam kare.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getObj, getObjList, getStrList, toTimedText, type Data } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT, TEXT_SHADOW } from './layout';
import type { CardProps } from './types';
import { cueOr, easeOut } from './types';

/** Kart, footer ve başlık giriş süresi (kare). */
const ENTER_FRAMES = 12;
/** Kart giriş kayması (px). */
const CARD_RISE = 12;
/** Başlık ve footer giriş kayması (px). */
const SOFT_RISE = 10;

type SideCard = { lines: string[]; at: number };

/** 0→1 giriş ilerlemesi (easeOut). */
const enter = (frame: number, at: number): number => easeOut(ramp(frame, at, ENTER_FRAMES));

const Side: React.FC<{ cards: SideCard[]; x: number; w: number; full: boolean }> = ({ cards, x, w, full }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, width: w, top: LAYOUT.contentTop + 20, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {cards.map((c, i) => {
        const p = enter(frame, c.at);
        return (
          <div
            key={i}
            style={{
              backgroundColor: full ? COLOR.panel : COLOR.plate,
              borderLeft: `4px solid ${COLOR.signal}`,
              padding: '22px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [CARD_RISE, 0])}px)`,
            }}
          >
            {c.lines.map((l, j) => (
              <div
                key={j}
                style={{
                  fontFamily: FONT.body,
                  fontSize: j === 0 ? 38 : 26,
                  fontWeight: j === 0 ? 600 : 400,
                  lineHeight: 1.22,
                  color: j === 0 ? COLOR.text : COLOR.muted,
                }}
              >
                {l}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export const SplitReviewCards: React.FC<CardProps> = ({ data, start, full }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const toCards = (list: Data[]): SideCard[] => list.map((c) => ({ lines: getStrList(c, 'lines'), at: cueOr(cue, getNum(c, 'at'), start) }));
  const left = toCards(getObjList(data, 'left'));
  const right = toCards(getObjList(data, 'right'));
  const footerObj = getObj(data, 'footer');
  const footer = footerObj === undefined ? undefined : toTimedText(footerObj);
  const footerAt = footer === undefined ? undefined : cueOr(cue, footer.at, start);
  const headingObj = getObj(data, 'heading');
  const heading = headingObj === undefined ? undefined : toTimedText(headingObj);
  const headingAt = heading === undefined ? undefined : cueOr(cue, heading.at, start);

  const mid = LAYOUT.width / 2;
  const gutter = 48;
  const w = mid - gutter - LAYOUT.safeX;
  const dividerTop = LAYOUT.contentTop;
  const dividerH = Math.round(LAYOUT.height * 0.5);
  const dP = easeOut(ramp(frame, start, 10));
  // Başlık bandı: atıf satırının üst hizasından içerik alanının (ayırıcı çizgi) biraz üstüne kadar.
  const headingTop = LAYOUT.attributionTop;
  const headingH = LAYOUT.contentTop - LAYOUT.attributionTop - 12;
  const footerP = footerAt === undefined ? 0 : enter(frame, footerAt);
  const headingP = headingAt === undefined ? 0 : enter(frame, headingAt);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {heading !== undefined ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: headingTop,
            height: headingH,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: headingP,
            transform: `translateY(${interpolate(headingP, [0, 1], [SOFT_RISE, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT.title,
              fontSize: 72,
              lineHeight: 1,
              letterSpacing: '0.04em',
              color: COLOR.text,
              textAlign: 'center',
              textShadow: full ? undefined : TEXT_SHADOW,
            }}
          >
            {heading.text}
          </div>
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: mid - 1,
          top: dividerTop,
          width: 2,
          height: Math.round(dividerH * dP),
          backgroundColor: COLOR.hairline,
        }}
      />
      <Side cards={left} x={LAYOUT.safeX} w={w} full={full} />
      <Side cards={right} x={mid + gutter} w={w} full={full} />
      {footer !== undefined ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: LAYOUT.lowerThirdBottom,
            display: 'flex',
            justifyContent: 'center',
            opacity: footerP,
            transform: `translateY(${interpolate(footerP, [0, 1], [SOFT_RISE, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: full ? COLOR.panel : COLOR.plate,
              padding: '12px 24px',
              borderTop: `3px solid ${COLOR.signal}`,
              fontFamily: FONT.body,
              fontSize: 28,
              fontWeight: 500,
              color: COLOR.text,
            }}
          >
            {footer.text}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
