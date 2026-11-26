/**
 * GTA6Thumbnail: YouTube küçük resmi için SAYDAM metin/grafik bindirmesi (tek kare, Still).
 * Arka plan görüntüsü burada çizilmez: EP bu PNG'yi (alfa kanallı) ffmpeg ile VERIFIED bir arka plan karesinin üstüne bindirir.
 * İçerik yalnız: büyük başlık (Bebas Neue), kısa retro etiket (Press Start 2P) ve metin tarafında yarı saydam koyu geçiş
 * + hafif kenar vinyeti (arka plan içinden görünür).
 *
 * Boyut istisnası: küçük resim 1280×720'dir (YouTube thumbnail), 1920×1080 video sözleşmesinin belgelenmiş istisnası
 * (EP brifi, aşama 22, 2026-11-26). Tüm konum/boyutlar THUMBNAIL'dan türetilir; LAYOUT (1920×1080) kullanılmaz.
 *
 * Metin: başlık ve etiket VARIANTS'ta sabittir, çünkü EP brifi props şeklini { variant, textSide } olarak sabitledi.
 * Bunlar atıf/kanıt/altyazı metni değildir; video başlığı ("GTA 6's NPCs Feel Alive. Can We Prove It?") tekrar edilmez.
 *
 * Okunurluk: YouTube ızgarası ≈ 246×138 px ve mobil. Başlık tek tarafta (textSide), dış kenara yaslı, nowrap; diğer
 * ≈ %55 arka plan öznesine kalır. Sağ alt köşe (≈ 180×60 px, x > 1100, y > 660) süre rozeti için boş bırakılır.
 * Bebas Neue genişlikleri ölçülmedi (tahmin); taşma olursa merkeze doğru taşar, kesilmez. EP önizlemede iki yönü de kontrol eder.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT } from '../../gaming/fonts';
import { FontLoader } from '../../gaming/FontLoader';
import { COLOR } from '../../gaming/layout';
import { PixelSquare } from '../../gaming/parts';
import { GAMING } from '../../gaming/tokens';
import { withAlpha } from '../../shared/color';

/** YouTube küçük resmi boyutu (belgelenmiş istisna, yukarıya bakın). */
export const THUMBNAIL = { width: 1280, height: 720 } as const;

export type ThumbnailVariant = 'A' | 'B';
export type ThumbnailSide = 'left' | 'right';
export type ThumbnailProps = { variant: ThumbnailVariant; textSide: ThumbnailSide };

export const thumbnailDefaultProps: ThumbnailProps = { variant: 'A', textSide: 'left' };

/** Başlık satırı: parçalar; `accent` parça sinyal renginde (yalnız büyük glif: "?" ya da "."). */
type Segment = { text: string; accent?: boolean };
type VariantSpec = {
  lines: readonly (readonly Segment[])[];
  /** Başlık yazı boyutu, kare yüksekliğine oran. */
  fontSizeOfH: number;
  /** Press Start 2P etiketi, kısa (B ≤ 12 karakter; A brifteki "EVIDENCE CHECK", 14). */
  tag: string;
};

const VARIANTS: Record<ThumbnailVariant, VariantSpec> = {
  /** Tek satır "ALIVE?": 0.40·H = 288 px; tahmini genişlik ≈ 1.97 em ≈ 567 px (sütun 576 px). */
  A: { lines: [[{ text: 'ALIVE' }, { text: '?', accent: true }]], fontSizeOfH: 0.4, tag: 'EVIDENCE CHECK' },
  /** İki satır "PROVE / IT.": 0.29·H ≈ 209 px; glif bloğu ≈ (0.88 + 0.70) em ≈ 330 px ≈ %46 H; "PROVE" ≈ 390 px. */
  B: { lines: [[{ text: 'PROVE' }], [{ text: 'IT' }, { text: '.', accent: true }]], fontSizeOfH: 0.29, tag: 'NPC FILES' },
};

const W = THUMBNAIL.width;
const H = THUMBNAIL.height;
const BG = GAMING.palette.background;

/** Yerleşim sabitleri (THUMBNAIL'dan türetilir). */
const MARGIN_X = Math.round(W * 0.05); // 64
const COLUMN_W = Math.round(W * 0.45); // 576
/** Bloğu dikeyde biraz yukarı iter (alt kenar ve süre rozetinden uzak). */
const LIFT = Math.round(H * 0.06); // 43
const HEADLINE_LINE_HEIGHT = 0.88;
const HEADLINE_TRACKING = '0.01em';
/** Press Start 2P tek aralıklı: etiket genişliği = karakter × boyut (+ aralık). */
const TAG_SIZE = Math.round(H * 0.033); // 24
const TAG_PAD_Y = Math.round(TAG_SIZE * 0.45);
const TAG_PAD_X = Math.round(TAG_SIZE * 0.6);
const TAG_GAP = Math.round(TAG_SIZE * 0.55);
const TAG_SQUARE = Math.round(TAG_SIZE * 0.6);
const BLOCK_GAP = Math.round(H * 0.03);

/** Başlık gölgesi: sıkı sert ofset + geniş parıltı (bilinmeyen arka planda kontrast; kırmızı glifte de). */
const headlineShadow = (fontSize: number): string => {
  const hard = Math.max(2, Math.round(fontSize * 0.014));
  return [
    `0 ${hard}px 0 ${withAlpha(BG, 0.9)}`,
    `0 0 ${Math.round(fontSize * 0.08)}px ${withAlpha(BG, 0.85)}`,
    `0 0 ${Math.round(fontSize * 0.22)}px ${withAlpha(BG, 0.6)}`,
  ].join(', ');
};

/**
 * Metin tarafında koyu geçiş, sütuna bağlı: sütunun iç kenarına (MARGIN_X + COLUMN_W ≈ %50 W) kadar alfa ≥ 0.6
 * (kırmızı "?" / "." ve olası genişlik taşması da koyu zeminde kalır), sonra ≈ %65 W'de tamamen saydam.
 */
const COLUMN_EDGE_PCT = Math.round(((MARGIN_X + COLUMN_W) / W) * 100); // 50
const sideGradient = (side: ThumbnailSide): string =>
  `linear-gradient(${side === 'left' ? 'to right' : 'to left'}, ${withAlpha(BG, 0.85)} 0%, ${withAlpha(BG, 0.7)} ${Math.round(COLUMN_EDGE_PCT * 0.6)}%, ${withAlpha(BG, 0.6)} ${COLUMN_EDGE_PCT}%, ${withAlpha(BG, 0.25)} ${COLUMN_EDGE_PCT + 8}%, ${withAlpha(BG, 0)} ${COLUMN_EDGE_PCT + 15}%)`;

/** Hafif kenar vinyeti (merkez saydam). */
const VIGNETTE = `radial-gradient(ellipse at center, ${withAlpha(BG, 0)} 55%, ${withAlpha(BG, 0.38)} 100%)`;

const resolveVariant = (props: ThumbnailProps): VariantSpec => {
  const spec = (VARIANTS as Record<string, VariantSpec | undefined>)[props.variant];
  if (spec === undefined) throw new Error(`GTA6Thumbnail: unknown variant ${String(props.variant)} (expected 'A' | 'B')`);
  if (props.textSide !== 'left' && props.textSide !== 'right') {
    throw new Error(`GTA6Thumbnail: unknown textSide ${String(props.textSide)} (expected 'left' | 'right')`);
  }
  if (spec.tag.length > 14) throw new Error(`GTA6Thumbnail: tag too long (${spec.tag.length})`);
  return spec;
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

const Headline: React.FC<{ spec: VariantSpec; side: ThumbnailSide }> = ({ spec, side }) => {
  const fontSize = Math.round(H * spec.fontSizeOfH);
  const shadow = headlineShadow(fontSize);
  return (
    <div
      style={{
        fontFamily: FONT.title,
        fontSize,
        lineHeight: HEADLINE_LINE_HEIGHT,
        letterSpacing: HEADLINE_TRACKING,
        color: COLOR.text,
        textShadow: shadow,
        textAlign: side,
        whiteSpace: 'nowrap',
      }}
    >
      {spec.lines.map((line, i) => (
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
export const GTA6Thumbnail: React.FC<ThumbnailProps> = (props) => {
  const spec = resolveVariant(props);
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
            <Tag text={spec.tag} side={side} />
            <Headline spec={spec} side={side} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </FontLoader>
  );
};

/** Önizleme: aynı bindirme düz orta gri zemin üstünde (göz kontrolü; ffmpeg bindirmesinde kullanılmaz). */
export const GTA6ThumbnailPreview: React.FC<ThumbnailProps> = (props) => (
  <AbsoluteFill style={{ backgroundColor: COLOR.muted }}>
    <GTA6Thumbnail {...props} />
  </AbsoluteFill>
);
