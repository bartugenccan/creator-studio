/**
 * Gaming bindirme yerleşimi ve palet türevleri. Boyut VIDEO'dan, renk GAMING.palette'ten türetilir.
 * Letterbox yok (kullanıcı kararı, 2026-11-26): 16:9 tam kare, hiçbir yerde bant alanı ayrılmaz.
 * Sabit güvenli alan (1920×1080), her şey görüntünün içinde:
 * - atıf satırı sol üstte, üstten ≈ %4 H (attributionTop);
 * - altyazı alt orta, alttan ≈ %6 H (captionBottom), yarı saydam koyu plaka üstünde; sol alt ve sağ alt köşe boş;
 * - alt üçte bir kartlar en çok 2 satırlık altyazı bloğunun (plaka dahil) üstünde biter (lowerThirdBottom);
 * - üst içerik (bölünmüş kartlar vb.) atıf satırının altından başlar (contentTop).
 */
import { withAlpha } from '../shared/color';
import { VIDEO } from '../shared/video';
import { GAMING } from './tokens';

const W = VIDEO.width;
const H = VIDEO.height;

/** Altyazı geometrisi (cs captions: en çok 2 satır, satır başına 42 karakter). */
const CAPTION_MAX_LINES = 2;
const captionFontSize = Math.round(H * 0.041);
const captionLineHeight = 1.22;
const captionPadY = Math.round(H * 0.009);
const captionPadX = Math.round(W * 0.0125);
const captionBottom = Math.round(H * 0.06);
const captionBlock = Math.ceil(CAPTION_MAX_LINES * captionFontSize * captionLineHeight) + 2 * captionPadY;

export const LAYOUT = {
  width: W,
  height: H,
  safeX: Math.round(W * 0.0625),
  attributionTop: Math.round(H * 0.04),
  captionBottom,
  captionMaxWidth: Math.round(W * 0.68),
  captionFontSize,
  captionLineHeight,
  captionPadX,
  captionPadY,
  captionRadius: 6,
  /** Altyazı bloğunun üst kenarı + ≈ %3 H boşluk. */
  lowerThirdBottom: captionBottom + captionBlock + Math.round(H * 0.03),
  barLineY: Math.round(H * 0.75),
  contentTop: Math.round(H * 0.13),
} as const;

const P = GAMING.palette;

export const COLOR = {
  bg: P.background,
  text: P.text,
  muted: P.muted,
  signal: P.signal,
  /** Görüntü üstündeki kartların yarı saydam koyu plakası. */
  plate: withAlpha(P.background, 0.72),
  /** Altyazı plakası (görüntüyü kapatmadan okunurluk). */
  captionPlate: withAlpha(P.background, 0.64),
  /** Tam kare kart paneli (G-C zemin üstünde hafif gri). */
  panel: withAlpha(P.text, 0.16),
  /** Sayaç çubuk izi, ince çizgiler. */
  track: withAlpha(P.muted, 0.35),
  hairline: withAlpha(P.muted, 0.6),
  shadow: withAlpha(P.background, 0.85),
} as const;

/** Görüntü üstündeki metin için yumuşak koyu gölge. */
export const TEXT_SHADOW = `0 0 18px ${COLOR.shadow}, 0 2px 6px ${COLOR.shadow}`;

/** Plaka üstündeki küçük metin (altyazı, atıf) için hafif gölge. */
export const SOFT_TEXT_SHADOW = `0 1px 3px ${COLOR.shadow}`;
