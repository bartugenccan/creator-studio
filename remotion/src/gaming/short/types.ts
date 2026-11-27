/**
 * GamingShortOverlay inputProps şekli. `cs overlay-props` çıktısıyla aynıdır (tools/src/overlayprops.ts OverlayProps):
 * words, tailSeconds, introSeconds, captions, scenes, attributions, elements. Tek fark öğe `kind` kümesidir
 * (yalnız dikey Short kind'ları; GamingOverlay kind'ları burada reddedilir).
 * Zaman: words/captions/scenes video zamanındadır; ek kaydırma yok. Kelime çapası timing.ts kuralı, saniye çapası Math.round(s·fps).
 * `type` takma adları kullanılır (interface değil): Remotion props'u Record<string, unknown> ister.
 */
import type { Caption } from '@remotion/captions';
import type { Scene, Word } from '../overlay/types';

export type { Scene, Word };

/** Dikey Short öğe türleri (yalnız GamingShortOverlay). */
export type ShortKind = 'ShortTitle' | 'ShortEndCard';

type ShortElBase = {
  id: string;
  kind: ShortKind;
  /** Giriş çapraz geçişi (kare, tamsayı ≥ 0, öğe süresinden kısa). Verilmezse kind varsayılanı (ShortEndCard 10, ShortTitle 0). */
  fadeInFrames?: number;
  data: Record<string, unknown>;
};

/** Kelime çapalı öğe (timing.ts). Bitiş kartı: from = words.length, to = 'END', leadIn = 'pause'. */
export type ShortWordEl = ShortElBase & {
  from: number;
  to: number | 'END';
  leadIn?: 'pause';
  fromSeconds?: undefined;
  toSeconds?: undefined;
};

/** Mutlak video saniyesi çapalı öğe. */
export type ShortSecondsEl = ShortElBase & {
  fromSeconds: number;
  toSeconds: number;
  from?: undefined;
  to?: undefined;
  leadIn?: undefined;
};

export type ShortEl = ShortWordEl | ShortSecondsEl;

export type ShortOverlayProps = {
  words: Word[];
  tailSeconds: number;
  /** Bilgi içindir; words zaten video zamanındadır. Bu Short'ta 0. */
  introSeconds: number;
  /** Gömülü altyazının görünürlük aralıkları (hide_captions EP tarafında uygulanmış). Metin words'ten gelir. */
  captions: Caption[];
  scenes: Scene[];
  attributions: Record<string, string>;
  elements: ShortEl[];
};
