/**
 * EvidenceBoard (G2): tam kare üç yığın panosu.
 * data: {
 *   columns: string[]                                   sütun başlıkları (Press Start 2P kısa etiket)
 *   highlights?: [{ column, at }]                        sütun bu kelimede yanar (çizgisi sinyal rengine döner; metin değil) ve öğe boyunca yanık kalır
 *   entries?: [{ column, text, at? }]                    sütuna eklenen Inter satırlar
 *   caption?: string                                     panonun altında soluk satır
 *   pullBackAt?: number                                  bu kelimeden öğe sonuna kadar çok yavaş geri çekilme (scale 1 → 0.94)
 * }
 * `column` sütun indeksi (0'dan) ya da başlık metninin kendisi olabilir. Boş pano (entries yok) desteklenir.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getObjList, getStr, getStrList, type Data } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT } from './layout';
import { RetroTag } from './parts';
import type { CardProps } from './types';
import { cueOr, easeInOut, easeOut } from './types';

/** {column: number | string} → sütun indeksi; bulunamazsa -1. */
export const columnIndex = (d: Data, columns: readonly string[]): number => {
  const n = getNum(d, 'column');
  if (n !== undefined) return Number.isInteger(n) && n >= 0 && n < columns.length ? n : -1;
  const s = getStr(d, 'column');
  return s === undefined ? -1 : columns.indexOf(s);
};

export const EvidenceBoard: React.FC<CardProps> = ({ data, start, end }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const columns = getStrList(data, 'columns');
  const highlights = getObjList(data, 'highlights').map((h) => ({ col: columnIndex(h, columns), at: cueOr(cue, getNum(h, 'at'), start) }));
  const entries = getObjList(data, 'entries')
    .map((e) => ({ col: columnIndex(e, columns), text: getStr(e, 'text') ?? '', at: cueOr(cue, getNum(e, 'at'), start) }))
    .filter((e) => e.col >= 0 && e.text !== '');
  const caption = getStr(data, 'caption');
  const pullBackAt = getNum(data, 'pullBackAt');
  const pbStart = pullBackAt === undefined ? undefined : cue(pullBackAt);
  const pb = pbStart === undefined ? 0 : easeInOut(ramp(frame, pbStart, end - pbStart));
  const scale = interpolate(pb, [0, 1], [1, 0.94]);

  const n = Math.max(1, columns.length);
  const gap = 40;
  const boardW = LAYOUT.width - 2 * LAYOUT.safeX;
  const colW = Math.floor((boardW - gap * (n - 1)) / n);
  const colH = Math.round(LAYOUT.height * 0.52);

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `scale(${scale})` }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <div style={{ display: 'flex', gap }}>
          {columns.map((title, i) => {
            const litAt = highlights.filter((h) => h.col === i && frame >= h.at).map((h) => h.at);
            const lit = litAt.length > 0;
            const litP = lit ? easeOut(ramp(frame, Math.min(...litAt), 6)) : 0;
            const lineColor = lit ? COLOR.signal : COLOR.hairline;
            return (
              <div
                key={i}
                style={{
                  width: colW,
                  height: colH,
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: COLOR.panel,
                  borderTop: `${lit ? 6 : 3}px solid ${lineColor}`,
                  borderLeft: `2px solid ${COLOR.hairline}`,
                  borderRight: `2px solid ${COLOR.hairline}`,
                  borderBottom: `2px solid ${COLOR.hairline}`,
                }}
              >
                <div style={{ padding: '36px 28px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
                  <RetroTag text={title} size={30} color={COLOR.text} style={{ textAlign: 'center' }} />
                  <div style={{ width: `${Math.round(interpolate(litP, [0, 1], [24, 100]))}%`, height: 4, backgroundColor: lineColor }} />
                </div>
                <div style={{ padding: '8px 32px', display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {entries
                    .filter((e) => e.col === i && frame >= e.at)
                    .map((e, j) => (
                      <div
                        key={j}
                        style={{
                          fontFamily: FONT.body,
                          fontSize: 34,
                          fontWeight: 500,
                          lineHeight: 1.25,
                          color: COLOR.text,
                          opacity: interpolate(easeOut(ramp(frame, e.at, 6)), [0, 1], [0.4, 1]),
                        }}
                      >
                        {e.text}
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
        {caption !== undefined ? (
          <div style={{ fontFamily: FONT.body, fontSize: 28, color: COLOR.muted, textAlign: 'center', maxWidth: boardW }}>{caption}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
