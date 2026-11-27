/**
 * GamingOverlay inputProps şekli (kanal format kiti; pilotun types.ts kopyası). EP `cs overlay-props` ile words.json, captions.json, edit-plan sahneleri,
 * manifest atıfları ve öğe listesini bu şekilde verir.
 * Zaman: `words` ve `captions` VİDEO ZAMANINDADIR (intro + es kaydırılmış). Kelime çapalı öğe ve ipuçları
 * kelime indeksidir (timing.ts) ve bu yüzden kendiliğinden kayar. Sahne sınırları (`start`/`end`) ve saniye çapalı
 * öğeler (`fromSeconds`/`toSeconds`) mutlak video saniyesidir; kare = Math.round(t·30).
 * `type` takma adları kullanılır (interface değil): Remotion props'u Record<string, unknown> ister.
 */
import type { Caption } from '@remotion/captions';
import type { Word } from '../../shared/timing';

export type { Word };

export type ElementKind =
  | 'IntroTitles'
  | 'RetroTitleCard'
  | 'VideoTitleCard'
  | 'InfoCard'
  | 'TermCard'
  | 'BeatWords'
  | 'EvidenceBoard'
  | 'HourRing'
  | 'SplitReviewCards'
  | 'BarCounter'
  | 'LineageLine'
  | 'BarLine'
  | 'SourceTimeline'
  | 'ClosingLine'
  | 'EndCard';

/** start/end video saniyesi, [start, end); ardışık sahnelerde end[i] === start[i+1]. `words` yalnız bilgi içindir. */
export type Scene = {
  id: string;
  words: [number, number];
  type: 'clip' | 'own' | 'color';
  assetId?: string;
  start: number;
  end: number;
};

type ElBase = {
  id: string;
  kind: ElementKind;
  fullFrame?: boolean;
  /**
   * Giriş çapraz geçişi (kare, tamsayı ≥ 0, öğe süresinden kısa). Verilmezse registry varsayılanı
   * (EndCard: 20, diğerleri 0 = sert giriş). Fade sürerken alttaki katmanlar çizilir; tam kare öğe ancak
   * fade bitince atıf satırını gizler.
   */
  fadeInFrames?: number;
  data: Record<string, unknown>;
};

/** Kelime çapalı öğe (timing.ts kuralı). */
export type WordEl = ElBase & {
  from: number;
  to: number | 'END';
  leadIn?: 'pause';
  fromSeconds?: undefined;
  toSeconds?: undefined;
};

/** Mutlak saniye çapalı öğe: start = Math.round(fromSeconds·30), end = Math.round(toSeconds·30). */
export type SecondsEl = ElBase & {
  fromSeconds: number;
  toSeconds: number;
  from?: undefined;
  to?: undefined;
  leadIn?: undefined;
};

export type El = WordEl | SecondsEl;

export type OverlayProps = {
  words: Word[];
  tailSeconds: number;
  /** Anlatımdan önceki intro süresi (sn, ≥ 0). Bilgi ve denetim içindir; words zaten kaydırılmıştır. */
  introSeconds: number;
  captions: Caption[];
  scenes: Scene[];
  attributions: Record<string, string>;
  elements: El[];
};
