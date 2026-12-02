/**
 * Cost & Culture sahne kiti (P2b) — sözleşme.
 * Video = sahne listesi (JSON), sabit şablon değil. Her blok `{ kind, props, start/end | span }`; zamanlama ya
 * kareyle ya da words.json kelime aralığıyla (shared/timing kuralı, `cs render` ile aynı) bağlanır.
 * Deterministik: Math.random / Date yok; her değer kareden türetilir.
 * Kelime ipucu alanları (`*Word`, `cues`) words.json kelime İNDEKSİDİR; kare = cueFrame (kelimenin start'ı).
 */
import type { ReactNode } from 'react';
import type { Word, WordSpan } from '../../shared/timing';
import type { Layout, Surface, Tone } from '../tokens';
import type { BackdropMedia, CutoutRef } from './media';

export type { BackdropMedia, CutoutRef, MediaRef } from './media';

export type BlockTiming = { start: number; end: number } | { span: WordSpan };

/** Her bloğun bileşenine SceneStack'in verdiği ortak bağlam. */
export type BlockContext = {
  layout: Layout;
  surface: Surface;
  /** Bloğun kare cinsinden süresi (Sequence içi yerel kare 0..duration-1). */
  duration: number;
  /** Bloğun mutlak başlangıç karesi (kelime ipuçlarını yerel kareye çevirmek için). */
  absStart: number;
  words: readonly Word[];
  fps: number;
  /** Altında görsel (fotoğraf/video) var: bloklar düz renk varsaymaz (gölge, perde). */
  onMedia: boolean;
};

export type SerifEmphasisProps = {
  /** Vurgudan önceki metin. Satır kırmak için `\n`. */
  lead: string;
  /** Instrument Serif Italic vurgu kelimesi/ifadesi — ilk görünür kareden itibaren serif (font geçişi yok). */
  word: string;
  tail?: string;
  align?: 'left' | 'center';
  /** Vurgu kelimesinin geleceği kelime indeksi (words.json). Verilmezse lead'in ardından. */
  wordAt?: number;
  /** Lead'in ilk kelimesinin words.json indeksi: lead'in k. kelimesi (leadAt+k) kelimesinin karesinde gelir (R9.1).
   *  Verilmezse `word_reveal_s` aralığıyla (yedek; galeri). */
  leadAt?: number;
  /** Tail'in ilk kelimesinin words.json indeksi (aynı kural). */
  tailAt?: number;
  /** Vurgu çizgisi: 'clean' (varsayılan, düz) · 'marker' (kuru fırça keçeli kalem; opt-in). */
  underline?: 'clean' | 'marker';
};

export type DataPoint = { value: number; label?: string };

export type DataCardProps = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  unit?: string;
  /** Zorunlu künye. Ekrandaki her rakamın iddia defterinde satırı olur. */
  source: string;
  claimId?: string;
  tone?: Tone;
  /** Seri (eski biçim): yalnız değerler. Son nokta `value` ile aynı olmalı. */
  sparkline?: number[];
  /** Seri (etiketli): son nokta `value` ile aynı olmalı. İlk/son etiket eksende yazılır. */
  points?: DataPoint[];
  /** Her noktanın görüneceği kelime indeksi (anlatımla eşleşme). Verilmezse noktalar eşit aralıkla. */
  pointCues?: number[];
  /** Seri yoksa: sayaç bu değerden `value`'ya sayar. Verilmezse sayı sayılmadan maskeyle açılır. */
  countFrom?: number;
  /** "Tut" modu (R8.2, kalıcı bindirme): sayaç ve seri çizimi yok; değer ilk görünür karede nihai. */
  hold?: boolean;
};

export type KineticCaptionProps = {
  /** words.json kelime indeksleri (dahil). */
  from: number;
  to: number;
  /** Lime odak kelimeleri (indeks). Bir sayfada en fazla bir odak (tek lime kuralı). */
  focus?: number[];
  maxWords?: number;
  /** center = tam ekran kinetik yazı (içerik bloğu) · lower = altyazı bindirmesi (başka sahnenin üstünde). */
  position?: 'center' | 'lower';
  /** Elle anlamsal sayfalar (kelime indeksleri, sıralı, from..to'yu tam kapsar). Verilirse maxWords yok sayılır. */
  groups?: number[][];
};

export type DepthLine = { text: string; scale?: 'xl' | 'l' | 'm'; serif?: boolean; behind?: boolean };
export type DepthHeadlineProps = {
  lines: DepthLine[];
  /** depth (varsayılan): nesneli derinlik başlığı · stack: karma boy istif (StackHeadline, R7.3) — en çok 3 kat,
   *  nesne yok, iniş sonrası sabit; her kat bir anlam öbeği. Kat metni kutuya sığmazsa render öncesi "içerik azalt" hatası. */
  layout?: 'depth' | 'stack';
  /** Ön katman nesnesi: kendi SVG'miz ('tag' | 'receipt') ya da saydam ürün kesiti. Yüz/kişi kesiti yok. stack'te kullanılmaz. */
  object?: 'tag' | 'receipt' | CutoutRef;
  kicker?: string;
  /** Nesnenin anahtar kelimenin hangi ucuna bineceği (varsayılan 'end'). */
  side?: 'start' | 'end';
  /** Nesne genişliğinin kelimeye binen oranı, 0..0.5 (varsayılan 0.22); örtme her durumda kelime boyutunun 0,11 katıyla sınırlıdır. */
  overlap?: number;
};

export type ChapterNumeralProps = { n: number; title: string; kicker?: string };

export type PriceTagProps = {
  value: number;
  from?: number;
  decimals?: number;
  currency?: string;
  caption?: string;
  tone?: Tone;
  /** Etiket inişi + sayaç dahil, nihai fiyatın tam okunur olduğu ana kadar geçen kare (varsayılan 24). */
  revealSeconds?: number;
  /** Nihai fiyatın oturacağı kelime indeksi (words.json); verilirse revealSeconds bu kareye göre hesaplanır. */
  landAtWord?: number;
  /** Etiketin yanında saydam ürün kesiti (isteğe bağlı). */
  product?: CutoutRef;
  /** İddia defteri satırı (R8.3); üretimde `cs qc visual` zorunlu sayar. */
  claimId?: string;
  /** "Tut" modu (R8.2): etiket inişi ve sayaç yok; fiyat ilk görünür karede nihai. */
  hold?: boolean;
};

export type SourceStampProps = {
  source: string;
  /** İddia defteri satır kimliği — zorunlu. */
  claimId: string;
  corner?: 'bl' | 'br' | 'tl';
  /** Yalnız strip: üst güvenli kenar yerine bu y konumu (üstte kalıcı etiket varken şerit alta alınır). */
  y?: number;
  /** Yalnız strip: "SOURCE ·" öneki ve iddia kimliği yazılmaz, `source` metni olduğu gibi gösterilir (temsilî görsel,
   *  yorum etiketi). `claimId` yine zorunludur. */
  plain?: boolean;
  /** corner (varsayılan): köşe künyesi · strip: üstte kalıcı ince künye şeridi (R8.4; label rolü, Plex Mono).
   *  Strip güvenli kutunun üst kenarına oturur; açılış imzası sırasında SceneStack onu gizler. */
  variant?: 'corner' | 'strip';
  /** strip: konu ve bölüm (ör. "Costco hot dog", "01 · Price"). */
  topic?: string;
  section?: string;
};

// ---------- Öncelik 3 ----------
export type MoneyFlowItem = { label: string; value: number };
export type MoneyFlowProps = {
  /** Kaynağın adı ve toplamı (ör. "One cup", 4.85). */
  total: number;
  totalLabel: string;
  items: MoneyFlowItem[];
  decimals?: number;
  currency?: string;
  /** Lime odak kalemi (indeks). */
  focus?: number;
  /** Her kalemin akacağı kelime indeksi. Verilmezse sırayla. */
  cues?: number[];
  source: string;
  claimId?: string;
};

export type PartOfWholeProps = {
  part: number;
  whole: number;
  partLabel: string;
  wholeLabel: string;
  decimals?: number;
  currency?: string;
  /** grid: 10×10 birim kare · bar: tek çubuk. */
  display?: 'grid' | 'bar';
  /** Parçanın dolmaya başlayacağı kelime indeksi. */
  cue?: number;
  source: string;
  claimId?: string;
};

export type SideItem = {
  label: string;
  value: number;
  sublabel?: string;
  image?: CutoutRef;
};
export type SideBySideProps = {
  a: SideItem;
  b: SideItem;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Ortadaki fark satırı: ratio (×3.2), diff (+$2.10) ya da none. */
  delta?: 'ratio' | 'diff' | 'none';
  /** Lime odak tarafı. */
  focus?: 'a' | 'b';
  /** a, b ve fark satırının kelime indeksleri. */
  cues?: [number, number, number?];
  title?: string;
  source: string;
  claimId?: string;
};

export type DocumentHighlightProps = {
  /** Belge künyesi (ör. "Form 10-K · FY2024 · p. 37"). */
  docTitle: string;
  /** Belgedeki metin satırları (alıntı, birebir). */
  lines: string[];
  /** Vurgulanan satır ve ifade (satırda birebir geçmeli). */
  highlight: { line: number; phrase: string };
  /** Vurgunun çizileceği kelime indeksi. */
  cue?: number;
  /** Belge görüntüsü (tarama) verilirse metin satırlarının yerine; highlight.rect 0..1 normalize. */
  scan?: { src: string; rect: [number, number, number, number] };
  source: string;
  claimId: string;
};

/** RatioTags evresi: bloğun başına göre saniye (negatif start = blok başında bitmiş/sürüyor). `dur` verilmezse RATIO_DEFAULT_DUR. */
export type RatioTagsPhase = { start: number; dur?: number };
export type RatioTagsTiming = { split?: RatioTagsPhase; grow?: RatioTagsPhase; gap?: RatioTagsPhase; detach?: RatioTagsPhase; outline?: RatioTagsPhase };
/** Rakamsız oran (YENİ BİLEŞEN, 2026-12-01): ortak askıdan iki etiket; B aynı üst kenardan `ratio`× uzar. Ayrıntı RatioTags.tsx.
 *  Slotlar ReactNode'dur: JSON inputProps'ta taşınmaz, yalnız kodda kurulan sahnede verilir. */
export type RatioTagsProps = {
  /** B / A boy oranı; [1, 3] aralığına kırpılır (varsayılan 2). */
  ratio?: number;
  /** Evre zamanları (sn). Verilmeyen grow → B baştan ratio boyunda; verilmeyen gap → showDetach'te baştan dolu, yoksa dolgu yok. */
  timing?: RatioTagsTiming;
  /** Fark dolgusu: solid (lime) · hatch (lime dolgu + ink tarama). Varsayılan solid. */
  gapStyle?: 'solid' | 'hatch';
  /** Tek etiket ikiye ayrılarak başlar (varsayılan false: ilk karede iki etiket). */
  showSplit?: boolean;
  /** Fark parçası kopar, A'nın yanına asılır; `timing.outline` ile kontura döner (varsayılan false). */
  showDetach?: boolean;
  /** İsteğe bağlı metin slotları (varsayılan metin yok). Metin `data-cc-tok` taşımalı. between = A ile yanındaki etiket arası (ör. "≈"). */
  labels?: { a?: ReactNode; b?: ReactNode; gap?: ReactNode; between?: ReactNode };
  /** A sütununun üstünde, askıya oturan nesne (ör. saat illüstrasyonu). Blok kendisi saat çizmez. */
  heroSlot?: ReactNode;
  /** Kopan parçanın sütununun üstünde kontur nesne; outline (yoksa detach sonu) ile açılır. */
  ghostSlot?: ReactNode;
  /** Bloğun son exit süresindeki solma (varsayılan true). Aynı plakanın sonraki bloğa süreklilikle devam ettiği yerde false. */
  exitFade?: boolean;
};

type B<K extends string, P> = {
  kind: K;
  props: P;
  surface?: Surface;
  /** Kalıcı bindirme (R8.2): blok içerik bloklarının üstünde, kesimler boyunca aynı konumda durur
   *  (bindirme gibi zemin boyamaz, içerik çakışma denetimine girmez). Yalnız DataCard ve PriceTag. */
  persist?: boolean;
  /** Düz zemin yerine görsel zemin; 'none' = boyama yok (sahne medya katmanı görünür). */
  backdrop?: BackdropMedia | 'none';
  /** Baskı dokusu (opt-in): sahne `texture`'ını geçersiz kılar; `false` = bu blokta kapalı. Bindirmede yok. */
  texture?: Texture | false;
  /** Giriş geçişi (opt-in): blok, altındaki sahnenin üstüne mürekkep sızmasıyla açılır. Bindirmede yok. */
  transitionIn?: TransitionIn;
} & BlockTiming;

/** Baskı dokusu yoğunlukları (0..1); verilmeyen katman çizilmez. */
export type Texture = { grain?: number; vignette?: number };

export type TransitionIn = {
  kind: 'ink-bleed';
  /** Damla noktası, kadraja göre 0..1 (varsayılan [0.5, 0.45]). */
  origin?: [number, number];
  /** Süre (sn); varsayılan 0.8, blok süresini aşamaz. */
  seconds?: number;
};

export type SceneBlock =
  | B<'SerifEmphasis', SerifEmphasisProps>
  | B<'DataCard', DataCardProps>
  | B<'KineticCaption', KineticCaptionProps>
  | B<'DepthHeadline', DepthHeadlineProps>
  | B<'ChapterNumeral', ChapterNumeralProps>
  | B<'PriceTag', PriceTagProps>
  | B<'SourceStamp', SourceStampProps>
  | B<'MoneyFlow', MoneyFlowProps>
  | B<'PartOfWhole', PartOfWholeProps>
  | B<'SideBySide', SideBySideProps>
  | B<'DocumentHighlight', DocumentHighlightProps>
  | B<'RatioTags', RatioTagsProps>;

export type BlockKind = SceneBlock['kind'];

/** Sahne boyunca birden çok bloğun altında süren görsel (sinematik arka plan, izinli görüntü). */
export type SceneMedia = { media: BackdropMedia; surface?: Surface } & BlockTiming;

export type SceneList = {
  layout: Layout;
  /** Varsayılan zemin; blok `surface` ile değiştirir. */
  surface: Surface;
  words?: Word[];
  tailSeconds?: number;
  /** Toplam süre (kare). words varsa ve verilmezse words'ten hesaplanır. */
  durationInFrames?: number;
  /** Short açılış imzası: 0. karede, ilk sahnenin ÜSTÜNDE (bağımsız intro değil). */
  signature?: boolean;
  /** Blokların altındaki görsel katmanlar (blok `backdrop: 'none'` ile bunları gösterir). */
  media?: SceneMedia[];
  /** Sahne varsayılanı baskı dokusu (opt-in; verilmezse hiçbir blokta yok). */
  texture?: Texture;
  blocks: SceneBlock[];
};
