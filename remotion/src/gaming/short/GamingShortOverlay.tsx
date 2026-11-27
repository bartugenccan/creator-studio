/**
 * GamingShortOverlay: dikey Short (9:16) için tam uzunlukta saydam bindirme, 1080×1920, 30 fps.
 * İSTİSNA: kanalın yatay 1920×1080 sözleşmesi (shared/video.ts VIDEO, creator-motion-system) bu kompozisyon için
 * açık karar 25 ile kalkar (GTA 6 pilotundan türetilen dikey tanıtım Short'u, kullanıcı kararı 2026-11-27).
 * Boyut SHORT_VIDEO'dan gelir; shared/video.ts değişmez.
 *
 * Çerçeve (ffmpeg çizer, burada çizilmez): 16:9 görüntü 1080×608 ortalanır → ön plan bandı y 656–1264; üst (0–656)
 * ve alt (1264–1920) bant aynı karenin bulanık dolgusudur. Bu bindirme saydam PNG olarak 0:0'a gelir.
 * Kural: saydam öğeler yerleşim gereği ön plan bandına girmez (kaynak satırı alt kenarı 636, başlık kutusu 240–570,
 * altyazı üst kenarı 1300). Opak tam kare öğe SCOPE sahnesiyle örtüşürse doğrulama hata fırlatır (v4 §1: dürbün klibi
 * tam kare, zoom yok).
 * Güvenli alan [belirsiz; YouTube Shorts arayüzü için resmi ölçü yok]: metin x 60–900, y 200–1500 (sağda ~180 px
 * düğmeler, altta ~420 px başlık/kanal alanı). Ortalı metin x = 540 ekseninde, en çok 720 px (x 180–900).
 *
 * Katman sırası (alttan üste):
 *   1. kaynak satırı: etkin sahnenin assetId'si için attributions doluysa (sahne türünden bağımsız; ART_COVER durağan görsel)
 *   2. gömülü altyazı: görünürlük props.captions, metin props.words (2–4 kelimelik gruplar)
 *   3. saydam öğeler (ShortTitle)
 *   4. tam kare öğeler (ShortEndCard, opak G-C zemin); tam opak olunca 1 ve 2 çizilmez
 * Süre: Math.round((words[son].end + tailSeconds) * fps). Metin uydurulmaz: her metin props'tan gelir.
 */
import React, { useMemo } from 'react';
import type { Caption } from '@remotion/captions';
import { AbsoluteFill, interpolate, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import { getStr, isData } from '../../shared/data';
import { isActive, ramp, spanFrames, toFrame, totalFrames, type FrameSpan, type Word } from '../../shared/timing';
import { FONT } from '../fonts';
import { FontLoader } from '../FontLoader';
import { COLOR, SOFT_TEXT_SHADOW, TEXT_SHADOW } from '../layout';
import { easeOut, type CardProps } from '../types';
import type { ShortEl, ShortKind, ShortOverlayProps } from './types';

/** Dikey Short boyutu (açık karar 25). shared/video.ts VIDEO yatay sözleşmesi değişmez. */
export const SHORT_VIDEO = { width: 1080, height: 1920, fps: 30 } as const;

const W = SHORT_VIDEO.width;
const H = SHORT_VIDEO.height;

/** Ön plan bandı: 16:9 görüntü tam genişlikte, yükseklik çift piksele yuvarlı (608), dikeyde ortalı (656–1264). */
const FG_HEIGHT = 2 * Math.round((W * 9) / 16 / 2);
const FG_TOP = (H - FG_HEIGHT) / 2;
const FG_BOTTOM = FG_TOP + FG_HEIGHT;

/** Temkinli güvenli alan [belirsiz]. */
const SAFE = { left: 60, right: W - 180, top: 200, bottom: H - 420 } as const;
/** Ortalı metin sütunu: x = W/2 ekseni, sağ kenar SAFE.right → 720 px (x 180–900). */
const COLUMN_WIDTH = 2 * (SAFE.right - W / 2);
const COLUMN_LEFT = W / 2 - COLUMN_WIDTH / 2;

/** Kaynak satırı: ön plan bandının 20 px üstünde biter. */
const ATTR = { fontSize: 28, lineHeight: 1.2, padX: 12, padY: 6, gap: 20, radius: 4 } as const;
const ATTR_BOTTOM = FG_TOP - ATTR.gap;
const ATTR_TOP = ATTR_BOTTOM - (Math.ceil(ATTR.fontSize * ATTR.lineHeight) + 2 * ATTR.padY);

/** ShortTitle kutusu: kaynak satırının 20 px üstünde biter; metin alta yaslı (taşarsa yukarı taşar). */
const TITLE_BOX = { top: 240, bottom: ATTR_TOP - 20 } as const;
const TITLE_REVEAL_FRAMES = 8;

/** Gömülü altyazı: ön plan bandının 36 px altından başlar (1300); 2 satırda alt kenar ≈ 1472. */
const CAP = { top: FG_BOTTOM + 36, fontSize: 64, weight: 700, lineHeight: 1.15, padX: 24, padY: 12, radius: 10, maxWords: 4, popFrames: 4 } as const;
/** Grup bu karakterlerden biriyle (ardından isteğe bağlı kapanış tırnağı/parantez) biten kelimeden sonra kırılır. */
const BREAK_AFTER = /[.,?!;:]["')\]]*$/;

export const SHORT_END_CARD_FADE_FRAMES = 10;
const END = { gap: 44, barWidth: 240, barHeight: 6, ctaSize: 48, channelSize: 26, titleMaxHeight: 640 } as const;

/** Ön plan bandının üstüne opak hiçbir şey çizilemeyen sahnenin asset kimliği (v4 §1; EP brifi). */
export const NO_COVER_ASSET_ID = 'SCOPE';

/** Deterministik yazı boyutu tahmini (ölçüm değil). charEm: Bebas Neue için temkinli ortalama harf genişliği. */
type FitSpec = { max: number; min: number; step: number; lineHeight: number; charEm: number };
const TITLE_FIT: FitSpec = { max: 120, min: 72, step: 4, lineHeight: 1.0, charEm: 0.42 };
const END_FIT: FitSpec = { max: 128, min: 80, step: 4, lineHeight: 1.0, charEm: 0.42 };

const estimateLines = (text: string, perLine: number): number => {
  let lines = 1;
  let len = 0;
  for (const word of text.split(/\s+/).filter((x) => x !== '')) {
    const need = len === 0 ? word.length : len + 1 + word.length;
    if (len === 0 || need <= perLine) len = need;
    else {
      lines += 1;
      len = word.length;
    }
  }
  return lines;
};

const fitFontSize = (text: string, width: number, height: number, s: FitSpec): number => {
  for (let size = s.max; size > s.min; size -= s.step) {
    const perLine = Math.max(1, Math.floor(width / (size * s.charEm)));
    if (estimateLines(text, perLine) * size * s.lineHeight <= height) return size;
  }
  return s.min;
};

/** ShortTitle: üst bantta büyük Bebas Neue başlık, data.text. */
const ShortTitle: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const text = getStr(data, 'text') ?? '';
  const size = fitFontSize(text, COLUMN_WIDTH, TITLE_BOX.bottom - TITLE_BOX.top, TITLE_FIT);
  const p = easeOut(ramp(frame, start, TITLE_REVEAL_FRAMES));
  return (
    <div
      style={{
        position: 'absolute',
        left: COLUMN_LEFT,
        width: COLUMN_WIDTH,
        top: TITLE_BOX.top,
        height: TITLE_BOX.bottom - TITLE_BOX.top,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: COLUMN_WIDTH,
          fontFamily: FONT.title,
          fontSize: size,
          lineHeight: TITLE_FIT.lineHeight,
          letterSpacing: '0.02em',
          color: COLOR.text,
          textAlign: 'center',
          textShadow: TEXT_SHADOW,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [12, 0])}px)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** ShortEndCard: opak G-C zemin üstünde (zemini çağıran çizer) başlık, sinyal çizgisi, CTA, kanal adı. */
const ShortEndCard: React.FC<CardProps> = ({ data, start }) => {
  const frame = useCurrentFrame();
  const title = getStr(data, 'title') ?? '';
  const cta = getStr(data, 'cta') ?? '';
  const channel = getStr(data, 'channel') ?? '';
  const titleSize = fitFontSize(title, COLUMN_WIDTH, END.titleMaxHeight, END_FIT);
  const scale = interpolate(easeOut(ramp(frame, start, SHORT_END_CARD_FADE_FRAMES)), [0, 1], [0.98, 1]);
  return (
    <div
      style={{
        position: 'absolute',
        left: COLUMN_LEFT,
        width: COLUMN_WIDTH,
        top: SAFE.top,
        height: SAFE.bottom - SAFE.top,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: END.gap,
        transform: `scale(${scale})`,
      }}
    >
      <div style={{ maxWidth: COLUMN_WIDTH, fontFamily: FONT.title, fontSize: titleSize, lineHeight: END_FIT.lineHeight, letterSpacing: '0.02em', color: COLOR.text, textAlign: 'center' }}>
        {title}
      </div>
      <div style={{ width: END.barWidth, height: END.barHeight, backgroundColor: COLOR.signal }} />
      <div style={{ maxWidth: COLUMN_WIDTH, fontFamily: FONT.body, fontSize: END.ctaSize, fontWeight: 600, lineHeight: 1.25, color: COLOR.text, textAlign: 'center' }}>
        {cta}
      </div>
      <div style={{ maxWidth: COLUMN_WIDTH, fontFamily: FONT.retro, fontSize: END.channelSize, lineHeight: 1.4, color: COLOR.muted, textAlign: 'center' }}>
        {channel}
      </div>
    </div>
  );
};

type ShortEntry = { component: React.FC<CardProps>; full: boolean; fadeInFrames: number; required: readonly string[] };

/** Yalnız dikey Short kind'ları (overlay/registry.tsx'ten ayrı; FORMAT_KIT kataloğu testine girmez). */
export const SHORT_REGISTRY: Record<ShortKind, ShortEntry> = {
  ShortTitle: { component: ShortTitle, full: false, fadeInFrames: 0, required: ['text'] },
  ShortEndCard: { component: ShortEndCard, full: true, fadeInFrames: SHORT_END_CARD_FADE_FRAMES, required: ['title', 'cta', 'channel'] },
};

export const isShortKind = (k: unknown): k is ShortKind =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(SHORT_REGISTRY, k);

/** Altyazı grubu: kare aralığı [start, end), kelimeler ve her kelimenin vurgu başlangıç karesi. */
export type CaptionGroup = { start: number; end: number; words: string[]; wordStarts: number[] };

const splitEven = (seg: readonly number[], maxWords: number): number[][] => {
  const k = Math.ceil(seg.length / maxWords);
  const out: number[][] = [];
  let pos = 0;
  for (let j = 0; j < k; j++) {
    const size = Math.ceil((seg.length - pos) / (k - j));
    out.push(seg.slice(pos, pos + size));
    pos += size;
  }
  return out;
};

/**
 * Orta noktası bir caption aralığına düşen kelimeler → ardışık koşular → noktalama sonrası parçalar →
 * ceil(n/4) eşit grup. Grup ilk kelimesinin start'ından (caption başına kırpılır) sonraki grubun ilk kelimesine
 * ya da caption sonuna kadar. 0 kareye yuvarlanan grup atlanır.
 */
export const captionGroups = (words: readonly Word[], captions: readonly Caption[], fps: number): CaptionGroup[] => {
  const out: CaptionGroup[] = [];
  for (const cap of captions) {
    const runs: number[][] = [];
    words.forEach((w, i) => {
      const mid = ((w.start + w.end) / 2) * 1000;
      if (mid < cap.startMs || mid >= cap.endMs) return;
      const last = runs[runs.length - 1];
      if (last !== undefined && last[last.length - 1] === i - 1) last.push(i);
      else runs.push([i]);
    });
    for (const run of runs) {
      const segs: number[][] = [];
      let cur: number[] = [];
      for (const i of run) {
        cur.push(i);
        if (BREAK_AFTER.test((words[i]?.w ?? '').trim())) {
          segs.push(cur);
          cur = [];
        }
      }
      if (cur.length > 0) segs.push(cur);
      const groups = segs.flatMap((s) => splitEven(s, CAP.maxWords));
      groups.forEach((g, k) => {
        const ws = g.map((i) => words[i]).filter((w): w is Word => w !== undefined);
        const first = ws[0];
        if (first === undefined) return;
        const nextIndex = groups[k + 1]?.[0];
        const next = nextIndex === undefined ? undefined : words[nextIndex];
        const startMs = Math.max(cap.startMs, first.start * 1000);
        const endMs = next === undefined ? cap.endMs : Math.min(cap.endMs, next.start * 1000);
        const start = toFrame(startMs / 1000, fps);
        const end = toFrame(endMs / 1000, fps);
        if (end <= start) return;
        out.push({ start, end, words: ws.map((w) => w.w.trim()), wordStarts: ws.map((w) => Math.max(start, toFrame(w.start, fps))) });
      });
    }
  }
  return out;
};

const SourceLine: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: 'absolute',
      left: SAFE.left,
      bottom: H - ATTR_BOTTOM,
      boxSizing: 'border-box',
      maxWidth: SAFE.right - SAFE.left,
      padding: `${ATTR.padY}px ${ATTR.padX}px`,
      borderRadius: ATTR.radius,
      backgroundColor: COLOR.plate,
      fontFamily: FONT.body,
      fontSize: ATTR.fontSize,
      fontWeight: 500,
      lineHeight: ATTR.lineHeight,
      color: COLOR.muted,
      textShadow: SOFT_TEXT_SHADOW,
      pointerEvents: 'none',
    }}
  >
    {text}
  </div>
);

const BurnedCaption: React.FC<{ group: CaptionGroup; frame: number }> = ({ group, frame }) => {
  let current = 0;
  group.wordStarts.forEach((f, k) => {
    if (frame >= f) current = k;
  });
  const pop = interpolate(easeOut(ramp(frame, group.start, CAP.popFrames)), [0, 1], [0.92, 1]);
  return (
    <div style={{ position: 'absolute', top: CAP.top, left: COLUMN_LEFT, width: COLUMN_WIDTH, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          boxSizing: 'border-box',
          maxWidth: COLUMN_WIDTH,
          padding: `${CAP.padY}px ${CAP.padX}px`,
          borderRadius: CAP.radius,
          backgroundColor: COLOR.captionPlate,
          fontFamily: FONT.body,
          fontSize: CAP.fontSize,
          fontWeight: CAP.weight,
          lineHeight: CAP.lineHeight,
          color: COLOR.text,
          textShadow: TEXT_SHADOW,
          textAlign: 'center',
          transform: `scale(${pop})`,
          transformOrigin: 'center top',
        }}
      >
        {group.words.map((w, k) => (
          <React.Fragment key={k}>
            {k > 0 ? ' ' : null}
            <span style={{ color: k === current ? COLOR.signal : COLOR.text }}>{w}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const isFiniteNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Öğenin kare aralığı (GamingOverlay elementSpan ile aynı kural). Props JSON'dan geldiği için çalışma anında denetlenir. */
export const shortElementSpan = (el: ShortEl, words: readonly Word[], tailSeconds: number, fps: number): FrameSpan => {
  const raw = el as unknown as Record<string, unknown>;
  const hasSeconds = raw.fromSeconds !== undefined || raw.toSeconds !== undefined;
  const hasWords = raw.from !== undefined || raw.to !== undefined || raw.leadIn !== undefined;
  if (hasSeconds && hasWords) throw new Error('mixes word anchors (from/to/leadIn) with seconds anchors (fromSeconds/toSeconds)');
  if (hasSeconds) {
    const fs = raw.fromSeconds;
    const ts = raw.toSeconds;
    if (!isFiniteNum(fs) || !isFiniteNum(ts)) throw new Error(`fromSeconds and toSeconds must both be finite numbers (got ${String(fs)}, ${String(ts)})`);
    if (fs < 0) throw new Error(`fromSeconds must be >= 0 (got ${fs})`);
    return { start: toFrame(fs, fps), end: toFrame(ts, fps) };
  }
  const from = raw.from;
  if (typeof from !== 'number') throw new Error(`needs from/to (word index) or fromSeconds/toSeconds (got from ${String(from)})`);
  let to: number | 'END';
  if (typeof raw.to === 'number') to = raw.to;
  else if (raw.to === 'END') to = 'END';
  else throw new Error(`to must be a word index or 'END' (got ${String(raw.to)})`);
  let leadIn: 'pause' | undefined;
  if (raw.leadIn === undefined) leadIn = undefined;
  else if (raw.leadIn === 'pause') leadIn = 'pause';
  else throw new Error(`leadIn must be 'pause' (got ${String(raw.leadIn)})`);
  return spanFrames(words, tailSeconds, fps, { from, to, leadIn });
};

const effectiveFadeIn = (el: ShortEl): number => {
  const raw = (el as unknown as Record<string, unknown>).fadeInFrames;
  if (typeof raw === 'number') return raw;
  return isShortKind(el.kind) ? SHORT_REGISTRY[el.kind].fadeInFrames : 0;
};

/** Props'u denetler; sorunları toplayıp tek hata olarak fırlatır. */
export const validateShortOverlay = (props: ShortOverlayProps): void => {
  const fps = SHORT_VIDEO.fps;
  const problems: string[] = [];
  const fail = (): never => {
    throw new Error(`[GamingShortOverlay] invalid props:\n- ${problems.join('\n- ')}`);
  };
  const { words, tailSeconds, introSeconds } = props;
  if (!Array.isArray(words) || words.length === 0) problems.push('words is empty');
  if (!isFiniteNum(tailSeconds) || tailSeconds < 0) problems.push(`tailSeconds must be >= 0 (got ${String(tailSeconds)})`);
  if (!isFiniteNum(introSeconds) || introSeconds < 0) problems.push(`introSeconds must be >= 0 (got ${String(introSeconds)})`);
  for (const k of ['captions', 'scenes', 'elements'] as const) if (!Array.isArray(props[k])) problems.push(`${k} must be an array`);
  if (typeof props.attributions !== 'object' || props.attributions === null || Array.isArray(props.attributions)) problems.push('attributions must be an object');
  if (problems.length > 0) fail();

  let prevWordStart = -Infinity;
  words.forEach((w, i) => {
    if (typeof w.w !== 'string' || !isFiniteNum(w.start) || !isFiniteNum(w.end) || w.end < w.start) problems.push(`words[${i}]: needs w (string) and finite start <= end`);
    else if (w.start < prevWordStart) problems.push(`words[${i}]: start ${w.start} is before previous word start ${prevWordStart}`);
    else prevWordStart = w.start;
  });
  if (problems.length > 0) fail();
  const total = totalFrames(words, tailSeconds, fps);

  let prevCapEnd = -Infinity;
  props.captions.forEach((c, i) => {
    if (!isFiniteNum(c.startMs) || !isFiniteNum(c.endMs) || c.startMs >= c.endMs) {
      problems.push(`captions[${i}]: startMs must be < endMs (got ${String(c.startMs)}, ${String(c.endMs)})`);
      return;
    }
    if (c.startMs < prevCapEnd) problems.push(`captions[${i}]: starts at ${c.startMs} ms, before previous caption end ${prevCapEnd} ms (in order, no overlap)`);
    prevCapEnd = c.endMs;
  });

  let prevEnd = -Infinity;
  const noCover: { id: string; start: number; end: number }[] = [];
  props.scenes.forEach((s, i) => {
    const tag = `scenes[${i}]${typeof s.id === 'string' ? ` ${s.id}` : ''}`;
    if (!isFiniteNum(s.start) || !isFiniteNum(s.end)) {
      problems.push(`${tag}: start/end must be finite seconds (got ${String(s.start)}, ${String(s.end)})`);
      return;
    }
    if (s.start < 0) problems.push(`${tag}: start must be >= 0 (got ${s.start})`);
    if (s.start >= s.end) problems.push(`${tag}: start must be < end (${s.start} >= ${s.end})`);
    if (s.start < prevEnd) problems.push(`${tag}: start ${s.start} is before previous scene end ${prevEnd} (scenes must be in order)`);
    prevEnd = s.end;
    if (s.assetId === NO_COVER_ASSET_ID) noCover.push({ id: String(s.id), start: toFrame(s.start, fps), end: toFrame(s.end, fps) });
  });

  const ids = new Set<string>();
  const spans: { tag: string; kind: ShortKind; full: boolean; start: number; end: number }[] = [];
  props.elements.forEach((el, i) => {
    const raw = el as unknown as Record<string, unknown>;
    const id = raw.id;
    const tag = `elements[${i}] ${String(id)}`;
    if (typeof id !== 'string' || id === '') problems.push(`${tag}: id must be a non-empty string`);
    else if (ids.has(id)) problems.push(`${tag}: duplicate id`);
    else ids.add(id);
    const kind = raw.kind;
    if (!isShortKind(kind)) {
      problems.push(`${tag}: unknown kind ${String(kind)} (GamingShortOverlay accepts ${Object.keys(SHORT_REGISTRY).join(', ')})`);
      return;
    }
    const entry = SHORT_REGISTRY[kind];
    if (raw.fullFrame !== undefined) problems.push(`${tag}: fullFrame is not supported here (format is fixed per kind)`);
    const fadeRaw = raw.fadeInFrames;
    const fadeOk = fadeRaw === undefined || (typeof fadeRaw === 'number' && Number.isInteger(fadeRaw) && fadeRaw >= 0);
    if (!fadeOk) problems.push(`${tag}: fadeInFrames must be an integer >= 0 (got ${String(fadeRaw)})`);
    const data = raw.data;
    if (!isData(data)) problems.push(`${tag}: data must be an object`);
    else
      for (const k of entry.required) {
        const v = getStr(data, k);
        if (v === undefined || v.trim() === '') problems.push(`${tag}: data.${k} must be a non-empty string`);
      }
    try {
      const sp = shortElementSpan(el, words, tailSeconds, fps);
      if (sp.end <= sp.start) problems.push(`${tag}: empty span (${sp.start}..${sp.end})`);
      else {
        if (sp.end > total) problems.push(`${tag}: span end (frame ${sp.end}) is after video end (frame ${total})`);
        const fade = fadeOk ? effectiveFadeIn(el) : 0;
        if (fade > 0 && fade >= sp.end - sp.start) problems.push(`${tag}: fadeInFrames ${fade} must be shorter than the span (${sp.end - sp.start} frames)`);
        spans.push({ tag, kind, full: entry.full, start: sp.start, end: sp.end });
      }
    } catch (e) {
      problems.push(`${tag}: ${e instanceof Error ? e.message : String(e)}`);
    }
  });

  for (const sp of spans) {
    if (!sp.full) continue;
    for (const sc of noCover)
      if (sp.start < sc.end && sc.start < sp.end)
        problems.push(`${sp.tag}: opaque ${sp.kind} (frames ${sp.start}..${sp.end}) overlaps scene ${sc.id} (${NO_COVER_ASSET_ID}, frames ${sc.start}..${sc.end}); nothing may cover the foreground band there`);
  }
  const titles = spans.filter((s) => s.kind === 'ShortTitle');
  titles.forEach((a, i) => {
    for (const b of titles.slice(i + 1))
      if (a.start < b.end && b.start < a.end) problems.push(`${a.tag} and ${b.tag}: two ShortTitle elements overlap (same place on screen)`);
  });

  if (problems.length > 0) fail();
};

export const shortOverlayDurationInFrames = (props: ShortOverlayProps): number => totalFrames(props.words, props.tailSeconds, SHORT_VIDEO.fps);

export const calculateShortOverlayMetadata: CalculateMetadataFunction<ShortOverlayProps> = ({ props }) => {
  validateShortOverlay(props);
  return { durationInFrames: shortOverlayDurationInFrames(props) };
};

type Resolved = { el: ShortEl; full: boolean; start: number; end: number; fadeIn: number };

const Layers: React.FC<ShortOverlayProps> = (props) => {
  const frame = useCurrentFrame();
  const fps = SHORT_VIDEO.fps;
  const resolved = useMemo<Resolved[]>(() => {
    validateShortOverlay(props);
    return props.elements.map((el) => ({
      el,
      full: SHORT_REGISTRY[el.kind].full,
      ...shortElementSpan(el, props.words, props.tailSeconds, fps),
      fadeIn: effectiveFadeIn(el),
    }));
  }, [props, fps]);
  const groups = useMemo(() => captionGroups(props.words, props.captions, fps), [props.words, props.captions, fps]);
  const sceneSpans = useMemo(
    () => props.scenes.map((s) => ({ assetId: s.assetId, start: toFrame(s.start, fps), end: toFrame(s.end, fps) })),
    [props.scenes, fps],
  );

  const active = resolved.filter((r) => isActive(frame, r));
  // Kaynak satırı ve altyazı yalnız TAM OPAK bir tam kare öğe varken gizlenir; giriş fade'i sürerken altta görünür.
  const anyOpaqueFull = active.some((r) => r.full && frame >= r.start + r.fadeIn);

  let activeScene: (typeof sceneSpans)[number] | undefined;
  for (const sp of sceneSpans) if (isActive(frame, sp)) activeScene = sp;
  const assetId = activeScene?.assetId;
  const sourceText = assetId === undefined ? undefined : props.attributions[assetId];

  let group: CaptionGroup | undefined;
  for (const g of groups) if (isActive(frame, g)) group = g;

  const render = (r: Resolved, i: number): React.ReactNode => {
    const Comp = SHORT_REGISTRY[r.el.kind].component;
    const fade: React.CSSProperties = r.fadeIn > 0 ? { opacity: ramp(frame, r.start, r.fadeIn) } : {};
    return (
      <AbsoluteFill key={`${r.el.id}-${i}`} style={r.full ? { backgroundColor: COLOR.bg, ...fade } : fade}>
        <Comp data={r.el.data} start={r.start} end={r.end} full={r.full} />
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill>
      {!anyOpaqueFull && sourceText !== undefined && sourceText.trim() !== '' ? <SourceLine text={sourceText} /> : null}
      {!anyOpaqueFull && group !== undefined ? <BurnedCaption group={group} frame={frame} /> : null}
      {active.filter((r) => !r.full).map(render)}
      {active.filter((r) => r.full).map(render)}
    </AbsoluteFill>
  );
};

export const GamingShortOverlay: React.FC<ShortOverlayProps> = (props) => (
  <FontLoader>
    <Layers {...props} />
  </FontLoader>
);

/** Önizleme: aynı içerik düz soluk zemin üstünde. */
export const GamingShortOverlayPreview: React.FC<ShortOverlayProps> = (props) => (
  <AbsoluteFill style={{ backgroundColor: COLOR.muted }}>
    <GamingShortOverlay {...props} />
  </AbsoluteFill>
);
