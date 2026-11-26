/**
 * InfoCard (G1 ailesi): kaynak/ad/ifade kartı. Saydam alt üçte bir (full=false) ya da tam kare panel (full=true).
 * Tırnak işareti çizilmez; tüm metin inputProps'tan gelir.
 *
 * Ortak data alanları:
 *   variant: 'source' | 'name' | 'statement' | 'big' | 'typewriter' | 'bullets' | 'corner'   (varsayılan 'source')
 *   lines: string[]            ana satırlar
 *   tag?: string               küçük Press Start 2P etiket (yalnız kısa etiket)
 *   holdNote?: string | { text, at? }   kartın altına eklenen küçük Inter satır; `at` varsa o kelimede belirir
 *   shrinkAt?: number          (her varyantta) kart bu kelimede küçülüp sağ üst köşeye çekilir
 * Varyanta özgü:
 *   source     lines[0] Inter vurgulu, kalan satırlar soluk
 *   name       lines[0] Bebas ad, lines[1] Inter, kalanlar soluk
 *   statement  lines[0] ifade (Inter, büyük), kalanlar soluk kaynak satırları
 *   big        big: string (Bebas, çok büyük; ör. sayı) + lines açıklama
 *   typewriter lines harf harf yazılır; typeAt?: number (başlangıç kelimesi), charsPerFrame?: number (varsayılan 1)
 *   bullets    title: string (Bebas) + lines? (soluk) + items: [{ text, at? }] her madde kendi kelimesinde
 *   corner     name ile aynı düzen; shrinkAt ile köşeye çekilir
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { getNum, getObj, getStr, getStrList, getTimedList, type Data, type TimedText } from '../shared/data';
import { useCue } from '../shared/TimingContext';
import { ramp } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, LAYOUT } from './layout';
import { PixelSquare, RetroTag } from './parts';
import type { CardProps } from './types';
import { cueOr, easeInOut, easeOut } from './types';

const VARIANTS = ['source', 'name', 'statement', 'big', 'typewriter', 'bullets', 'corner'] as const;
type Variant = (typeof VARIANTS)[number];

const toVariant = (v: string | undefined): Variant => VARIANTS.find((x) => x === v) ?? 'source';

const readHoldNote = (data: Data): TimedText | undefined => {
  const s = getStr(data, 'holdNote');
  if (s !== undefined) return { text: s };
  const o = getObj(data, 'holdNote');
  const text = getStr(o, 'text');
  if (text === undefined) return undefined;
  const at = getNum(o, 'at');
  return at === undefined ? { text } : { text, at };
};

type Sizes = { k: number };

const Line: React.FC<{ text: string; size: number; color: string; weight?: number; family?: string; lineHeight?: number }> = ({
  text,
  size,
  color,
  weight = 400,
  family = FONT.body,
  lineHeight = 1.25,
}) => <div style={{ fontFamily: family, fontSize: size, fontWeight: weight, color, lineHeight }}>{text}</div>;

const restLines = (lines: string[], from: number, { k }: Sizes): React.ReactNode =>
  lines.slice(from).map((l, i) => <Line key={i} text={l} size={Math.round(28 * k)} color={COLOR.muted} />);

/** Daktilo: satırlar sırayla, harf harf (kareye bağlı). */
const Typewriter: React.FC<{ lines: string[]; startFrame: number; charsPerFrame: number; k: number }> = ({ lines, startFrame, charsPerFrame, k }) => {
  const frame = useCurrentFrame();
  const typed = Math.max(0, Math.floor((frame - startFrame) * charsPerFrame));
  let budget = typed;
  const total = lines.reduce((n, l) => n + Array.from(l).length, 0);
  const done = typed >= total;
  let cursorPlaced = false;
  return (
    <>
      {lines.map((l, i) => {
        const chars = Array.from(l);
        const shown = chars.slice(0, Math.max(0, budget)).join('');
        const typingThis = !done && !cursorPlaced && budget < chars.length;
        budget -= chars.length;
        if (typingThis) cursorPlaced = true;
        const size = Math.round((i === 0 ? 40 : 28) * k);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', minHeight: Math.round(size * 1.25) }}>
            <Line text={shown} size={size} color={i === 0 ? COLOR.text : COLOR.muted} weight={i === 0 ? 600 : 400} />
            {typingThis ? <div style={{ width: Math.round(size * 0.5), height: Math.round(size * 0.9), marginLeft: 4, backgroundColor: COLOR.signal }} /> : null}
          </div>
        );
      })}
    </>
  );
};

const Bullets: React.FC<{ items: TimedText[]; start: number; k: number }> = ({ items, start, k }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(14 * k), marginTop: Math.round(8 * k) }}>
      {items.map((it, i) => {
        const at = cueOr(cue, it.at, start);
        const p = easeOut(ramp(frame, at, 5));
        // Yer baştan ayrılır: ortalı panel yeni madde gelince kaymasın.
        return (
          <div
            key={i}
            style={{
              visibility: frame < at ? 'hidden' : 'visible',
              display: 'flex',
              alignItems: 'center',
              gap: Math.round(18 * k),
              opacity: interpolate(p, [0, 1], [0.4, 1]),
            }}
          >
            <PixelSquare size={Math.round(10 * k)} />
            <Line text={it.text} size={Math.round(36 * k)} color={COLOR.text} />
          </div>
        );
      })}
    </div>
  );
};

export const InfoCard: React.FC<CardProps> = ({ data, start, full }) => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const variant = toVariant(getStr(data, 'variant'));
  const lines = getStrList(data, 'lines');
  const tag = getStr(data, 'tag');
  const hold = readHoldNote(data);
  const k = full ? 1.35 : 1;
  const sz: Sizes = { k };

  let body: React.ReactNode;
  switch (variant) {
    case 'name':
    case 'corner':
      body = (
        <>
          {lines[0] !== undefined ? <Line text={lines[0]} size={Math.round(64 * k)} color={COLOR.text} family={FONT.title} lineHeight={1} /> : null}
          {lines[1] !== undefined ? <Line text={lines[1]} size={Math.round(30 * k)} color={COLOR.text} /> : null}
          {restLines(lines, 2, sz)}
        </>
      );
      break;
    case 'statement':
      body = (
        <>
          {lines[0] !== undefined ? <Line text={lines[0]} size={Math.round(44 * k)} color={COLOR.text} weight={500} lineHeight={1.2} /> : null}
          {restLines(lines, 1, sz)}
        </>
      );
      break;
    case 'big': {
      const big = getStr(data, 'big') ?? '';
      body = (
        <>
          <Line text={big} size={Math.round(160 * k)} color={COLOR.text} family={FONT.title} lineHeight={0.9} />
          {lines[0] !== undefined ? <Line text={lines[0]} size={Math.round(34 * k)} color={COLOR.text} weight={500} /> : null}
          {restLines(lines, 1, sz)}
        </>
      );
      break;
    }
    case 'typewriter':
      body = (
        <Typewriter
          lines={lines}
          startFrame={cueOr(cue, getNum(data, 'typeAt'), start)}
          charsPerFrame={Math.max(0.05, getNum(data, 'charsPerFrame') ?? 1)}
          k={k}
        />
      );
      break;
    case 'bullets': {
      const title = getStr(data, 'title');
      body = (
        <>
          {title !== undefined ? <Line text={title} size={Math.round(64 * k)} color={COLOR.text} family={FONT.title} lineHeight={1} /> : null}
          {restLines(lines, 0, sz)}
          <Bullets items={getTimedList(data, 'items')} start={start} k={k} />
        </>
      );
      break;
    }
    case 'source':
    default:
      body = (
        <>
          {lines[0] !== undefined ? <Line text={lines[0]} size={Math.round(40 * k)} color={COLOR.text} weight={600} /> : null}
          {restLines(lines, 1, sz)}
        </>
      );
  }

  const holdAt = hold === undefined ? undefined : cueOr(cue, hold.at, start);
  const holdNode =
    hold !== undefined && holdAt !== undefined ? (
      <div
        style={{
          // Yer baştan ayrılır: kart not gelince kaymasın.
          visibility: frame < holdAt ? 'hidden' : 'visible',
          marginTop: Math.round(10 * k),
          paddingTop: Math.round(10 * k),
          borderTop: `2px solid ${COLOR.hairline}`,
          opacity: interpolate(easeOut(ramp(frame, holdAt, 5)), [0, 1], [0.4, 1]),
        }}
      >
        <Line text={hold.text} size={Math.round(26 * k)} color={COLOR.muted} />
      </div>
    ) : null;

  // Giriş: alt üçte birde 6 karelik kayma; tam karede panel ilk kareden tam görünür, içerik 0.5'ten açılır (QC).
  const inP = easeOut(ramp(frame, start, 6));
  const contentOpacity = full ? interpolate(inP, [0, 1], [0.5, 1]) : inP;

  // Köşeye çekilme: sağ üst köşe çevresinde ölçekleme.
  const shrinkAt = getNum(data, 'shrinkAt');
  const sP = shrinkAt === undefined ? 0 : easeInOut(ramp(frame, cue(shrinkAt), 14));
  const scale = interpolate(sP, [0, 1], [1, 0.42]);
  const origin = `${LAYOUT.width - LAYOUT.safeX}px ${LAYOUT.contentTop}px`;

  const card = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: Math.round(8 * k),
        backgroundColor: full ? COLOR.panel : COLOR.plate,
        borderLeft: `${full ? 6 : 4}px solid ${COLOR.signal}`,
        padding: full ? '56px 72px' : '24px 32px',
        maxWidth: full ? Math.round(LAYOUT.width * 0.74) : Math.round(LAYOUT.width * 0.57),
        minWidth: full ? Math.round(LAYOUT.width * 0.42) : undefined,
        transform: full ? undefined : `translateX(${interpolate(inP, [0, 1], [-20, 0])}px)`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(8 * k), opacity: contentOpacity }}>
        {tag !== undefined ? <RetroTag text={tag} size={Math.round(16 * k)} /> : null}
        {body}
        {holdNode}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', transform: `scale(${scale})`, transformOrigin: origin }}>
      {full ? (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>{card}</AbsoluteFill>
      ) : (
        <div style={{ position: 'absolute', left: LAYOUT.safeX, bottom: LAYOUT.lowerThirdBottom }}>{card}</div>
      )}
    </AbsoluteFill>
  );
};
