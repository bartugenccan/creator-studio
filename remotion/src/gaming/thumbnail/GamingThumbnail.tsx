/**
 * GamingThumbnail: YouTube küçük resmi için SAYDAM metin/grafik bindirmesi (tek kare, Still). Gaming kanal format kiti
 * (channels/gaming-entertainment/FORMAT_KIT.md; iyileştirme turu madde 14, 2026-11-27).
 *
 * Kaynak: pilotun productions/gaming-gta6-living-world-001/Thumbnail.tsx yerleşimi. Pilotta başlık ve etiket VARIANTS'ta
 * sabitti; burada props'tan gelir, böylece yeni prodüksiyon kod yazmadan thumbnail.json `candidates[].props` ile aday üretir.
 * Pilot dosyası (G4/G5'e bağlı küçük resmin kaynağı) değişmez.
 *
 * Arka plan görüntüsü burada çizilmez: `cs motion render <id> --thumbnails` bu PNG'yi (alfa kanallı) ffmpeg ile VERIFIED
 * bir arka plan karesinin üstüne bindirir. İçerik: büyük başlık (Bebas Neue), kısa retro etiket (Press Start 2P), metin
 * tarafında yarı saydam koyu geçiş + hafif kenar vinyeti.
 *
 * Boyut istisnası: 1280×720 (YouTube thumbnail), 1920×1080 video sözleşmesinin belgelenmiş istisnası. Tüm ölçüler
 * THUMBNAIL'dan türetilir; LAYOUT (1920×1080) kullanılmaz.
 *
 * Okunurluk (pilot dersi): YouTube ızgarası ≈ 246×138 px ve mobil. Başlık tek tarafta (textSide), dış kenara yaslı, nowrap,
 * 1–3 kelime; diğer ≈ %55 arka plan öznesine kalır. Video başlığı tekrar edilmez. Sağ alt köşe (≈ 180×60 px, x > 1100,
 * y > 660) süre rozeti için boş bırakılır. Bebas Neue genişlikleri ölçülmez; taşma olursa merkeze doğru taşar, kesilmez —
 * EP önizlemede (GamingThumbnailPreview) iki yönü de kontrol eder.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT } from '../fonts';
import { FontLoader } from '../FontLoader';
import { COLOR } from '../layout';
import { PixelSquare } from '../parts';
import { GAMING } from '../tokens';
import { withAlpha } from '../../shared/color';

/** YouTube küçük resmi boyutu (belgelenmiş istisna, yukarıya bakın). */
export const THUMBNAIL = { width: 1280, height: 720 } as const;

export type ThumbnailSide = 'left' | 'right';
/** Başlık satırı parçası; `accent` parça sinyal renginde (yalnız büyük glif: "?" ya da "." gibi, ≤ 3 karakter). */
export type ThumbnailSegment = { text: string; accent?: boolean };
/** `type` takma adı (interface değil): Remotion props'u Record<string, unknown> ister. */
export type GamingThumbnailProps = {
  /** 1–3 satır; her satır parça listesi. */
  lines: ThumbnailSegment[][];
  /** Başlık yazı boyutu, kare yüksekliğine oran (pilot: tek satır 0.40, iki satır 0.29). */
  fontSizeOfH: number;
  /** Press Start 2P etiketi, ≤ 14 karakter, büyük harf. */
  tag: string;
  textSide: ThumbnailSide;
};

/** Pilotun seçilen adayı A'nın biçimi (yer tutucu metinle). */
export const gamingThumbnailDefaultProps: GamingThumbnailProps = {
  lines: [[{ text: 'ALIVE' }, { text: '?', accent: true }]],
  fontSizeOfH: 0.4,
  tag: 'EVIDENCE CHECK',
  textSide: 'left',
};

export const TAG_MAX = 14;
export const FONT_SIZE_OF_H = { min: 0.2, max: 0.42 } as const;

const W = THUMBNAIL.width;
const H = THUMBNAIL.height;
const BG = GAMING.palette.background;

const MARGIN_X = Math.round(W * 0.05); // 64
const COLUMN_W = Math.round(W * 0.45); // 576
/** Bloğu dikeyde biraz yukarı iter (alt kenar ve süre rozetinden uzak). */
const LIFT = Math.round(H * 0.06); // 43
const HEADLINE_LINE_HEIGHT = 0.88;
const HEADLINE_TRACKING = '0.01em';
const TAG_SIZE = Math.round(H * 0.033); // 24
const TAG_PAD_Y = Math.round(TAG_SIZE * 0.45);
const TAG_PAD_X = Math.round(TAG_SIZE * 0.6);
const TAG_GAP = Math.round(TAG_SIZE * 0.55);
const TAG_SQUARE = Math.round(TAG_SIZE * 0.6);
const BLOCK_GAP = Math.round(H * 0.03);

/** Başlık gölgesi: sıkı sert ofset + geniş parıltı (bilinmeyen arka planda kontrast). */
const headlineShadow = (fontSize: number): string => {
  const hard = Math.max(2, Math.round(fontSize * 0.014));
  return [
    `0 ${hard}px 0 ${withAlpha(BG, 0.9)}`,
    `0 0 ${Math.round(fontSize * 0.08)}px ${withAlpha(BG, 0.85)}`,
    `0 0 ${Math.round(fontSize * 0.22)}px ${withAlpha(BG, 0.6)}`,
  ].join(', ');
};

/** Metin tarafında koyu geçiş: sütunun iç kenarına (≈ %50 W) kadar alfa ≥ 0.6, ≈ %65 W'de tamamen saydam. */
const COLUMN_EDGE_PCT = Math.round(((MARGIN_X + COLUMN_W) / W) * 100); // 50
const sideGradient = (side: ThumbnailSide): string =>
  `linear-gradient(${side === 'left' ? 'to right' : 'to left'}, ${withAlpha(BG, 0.85)} 0%, ${withAlpha(BG, 0.7)} ${Math.round(COLUMN_EDGE_PCT * 0.6)}%, ${withAlpha(BG, 0.6)} ${COLUMN_EDGE_PCT}%, ${withAlpha(BG, 0.25)} ${COLUMN_EDGE_PCT + 8}%, ${withAlpha(BG, 0)} ${COLUMN_EDGE_PCT + 15}%)`;

const VIGNETTE = `radial-gradient(ellipse at center, ${withAlpha(BG, 0)} 55%, ${withAlpha(BG, 0.38)} 100%)`;

/** Props JSON'dan gelir (thumbnail.json); render başlamadan denetlenir. */
export const validateThumbnail = (props: GamingThumbnailProps): void => {
  const problems: string[] = [];
  const lines: unknown = props.lines;
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 3) problems.push('lines: 1–3 satır olmalı');
  else
    lines.forEach((line: unknown, i) => {
      if (!Array.isArray(line) || line.length === 0) return problems.push(`lines[${i}]: boş olmayan parça listesi olmalı`);
      line.forEach((seg: unknown, j) => {
        const s = seg as Partial<ThumbnailSegment> | null;
        if (!s || typeof s.text !== 'string' || s.text.trim() === '') problems.push(`lines[${i}][${j}].text boş`);
        else if (s.accent === true && s.text.length > 3) problems.push(`lines[${i}][${j}]: accent yalnız büyük glif içindir (≤ 3 karakter)`);
      });
      return undefined;
    });
  if (typeof props.fontSizeOfH !== 'number' || !(props.fontSizeOfH >= FONT_SIZE_OF_H.min && props.fontSizeOfH <= FONT_SIZE_OF_H.max)) {
    problems.push(`fontSizeOfH ${FONT_SIZE_OF_H.min}–${FONT_SIZE_OF_H.max} olmalı: ${String(props.fontSizeOfH)}`);
  }
  if (typeof props.tag !== 'string' || props.tag.trim() === '' || props.tag.length > TAG_MAX) problems.push(`tag 1–${TAG_MAX} karakter olmalı`);
  if (props.textSide !== 'left' && props.textSide !== 'right') problems.push(`textSide 'left' | 'right' olmalı: ${String(props.textSide)}`);
  if (problems.length > 0) throw new Error(`[GamingThumbnail] invalid props:\n- ${problems.join('\n- ')}`);
};

const Tag: React.FC<{ text: string; side: ThumbnailSide }> = ({ text, side }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: side === 'left' ? 'row' : 'row-reverse',
      alignItems: 'center',
      gap: TAG_GAP,
      padding: `${TAG_PAD_Y}px ${TAG_PAD_X}px`,
      backgroundColor: COLOR.plate,
    }}
  >
    <PixelSquare size={TAG_SQUARE} color={COLOR.signal} />
    {/* Küçük metin: sinyal rengi değil, metin rengi (token kuralı). */}
    <div style={{ fontFamily: FONT.retro, fontSize: TAG_SIZE, lineHeight: 1, color: COLOR.text, whiteSpace: 'nowrap' }}>{text}</div>
  </div>
);

const Headline: React.FC<{ lines: ThumbnailSegment[][]; fontSizeOfH: number; side: ThumbnailSide }> = ({ lines, fontSizeOfH, side }) => {
  const fontSize = Math.round(H * fontSizeOfH);
  return (
    <div
      style={{
        fontFamily: FONT.title,
        fontSize,
        lineHeight: HEADLINE_LINE_HEIGHT,
        letterSpacing: HEADLINE_TRACKING,
        color: COLOR.text,
        textShadow: headlineShadow(fontSize),
        textAlign: side,
        whiteSpace: 'nowrap',
      }}
    >
      {lines.map((line, i) => (
        <div key={i}>
          {line.map((seg, j) => (
            <span key={j} style={seg.accent === true ? { color: COLOR.signal } : undefined}>
              {seg.text}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

/** Saydam bindirme: kökte arka plan rengi yok (alfa PNG). */
export const GamingThumbnail: React.FC<GamingThumbnailProps> = (props) => {
  validateThumbnail(props);
  const side = props.textSide;
  return (
    <FontLoader>
      <AbsoluteFill>
        <AbsoluteFill style={{ backgroundImage: VIGNETTE }} />
        <AbsoluteFill style={{ backgroundImage: sideGradient(side) }} />
        <AbsoluteFill
          style={{
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: side === 'left' ? 'flex-start' : 'flex-end',
            paddingLeft: side === 'left' ? MARGIN_X : 0,
            paddingRight: side === 'right' ? MARGIN_X : 0,
            paddingBottom: LIFT,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: side === 'left' ? 'flex-start' : 'flex-end',
              gap: BLOCK_GAP,
              minWidth: COLUMN_W,
            }}
          >
            <Tag text={props.tag} side={side} />
            <Headline lines={props.lines} fontSizeOfH={props.fontSizeOfH} side={side} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FontLoader>
  );
};

/** Önizleme: aynı bindirme düz orta gri zemin üstünde (göz kontrolü; ffmpeg bindirmesinde kullanılmaz). */
export const GamingThumbnailPreview: React.FC<GamingThumbnailProps> = (props) => (
  <AbsoluteFill style={{ backgroundColor: COLOR.muted }}>
    <GamingThumbnail {...props} />
  </AbsoluteFill>
);
