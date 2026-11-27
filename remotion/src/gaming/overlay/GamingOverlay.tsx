/**
 * GamingOverlay: tek parça, tam uzunlukta saydam bindirme (1920×1080, 30 fps). Gaming kanal format kiti
 * (channels/gaming-entertainment/FORMAT_KIT.md; iyileştirme turu madde 14, 2026-11-27).
 * Kaynak: pilotun productions/gaming-gta6-living-world-001/Overlay.tsx dosyası; pilot dosyaları G4'e bağlı render'ın
 * kaynağı olduğu için değişmez, bu kopya kanal düzeyidir. Yeni Gaming prodüksiyonu yeni kompozisyon yazmaz:
 * edit-plan.json `overlay.composition: "GamingOverlay"` + overlay-plan.json öğeleri (`cs overlay-props`).
 * Katman sırası (alttan üste):
 *   1. FootageFrame atıf satırı (tam opak bir tam kare öğe etkinken gizli; giriş fade'i sürerken görünür)
 *   2. saydam öğeler (alt üçte bir, saydam grafikler, intro başlıkları)
 *   3. tam kare öğeler (her biri opak G-C zemin üstünde)
 *   4. CaptionTrack — her zaman en üstte, kartların üstünde de; yarı saydam plaka üstünde (boş listede hiçbir şey çizmez)
 * Giriş fade'i: öğenin `fadeInFrames`'i ya da registry varsayılanı (EndCard: 20). Sarmalayıcı (tam karede zemin dahil)
 * öğe başlangıcından itibaren o kadar karede opaklık 0→1 (doğrusal) belirir; 0 iken davranış eskisiyle aynıdır.
 * Zaman: props'taki words/captions video zamanındadır (intro + es; `cs overlay-props`). Burada ek kaydırma yapılmaz.
 * Süre: Math.round((words[son].end + tailSeconds) * fps) (intro words içinde olduğu için dahildir).
 * Öğe aralığı: kelime çapalı (from/to/leadIn, timing.ts) ya da saniye çapalı (fromSeconds/toSeconds, Math.round(s·fps)).
 * Sahne aralığı: scenes[i].start/end video saniyesi.
 * Geçersiz props (indeks dışı, boş aralık, karışık çapa, bilinmeyen kind, yinelenen id, sırasız sahne) render başlamadan hata fırlatır.
 */
import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import { FONT } from '../fonts';
import { FontLoader } from '../FontLoader';
import { FootageFrame } from '../FootageFrame';
import { COLOR, LAYOUT, SOFT_TEXT_SHADOW } from '../layout';
import { CaptionTrack } from '../../shared/CaptionTrack';
import { TimingProvider } from '../../shared/TimingContext';
import { cueEndFrame, cueFrame, isActive, ramp, spanFrames, toFrame, totalFrames, type FrameSpan, type Word } from '../../shared/timing';
import { VIDEO } from '../../shared/video';
import { REGISTRY, isKind } from './registry';
import type { El, OverlayProps } from './types';

/** Öğe verisindeki kelime-indeksli ipucu anahtarları (her derinlikte). IntroTitles'ın channelAt/titleAt'i saniyedir, burada yok. */
const CUE_KEYS = new Set(['at', 'revealAt', 'shrinkAt', 'extendAt', 'markAt', 'pullBackAt', 'barAt', 'typeAt']);
const CUE_END_KEYS = new Set(['revealAfter']);
const CUE_LIST_KEYS = new Set(['lineAt']);

type Resolved = { el: El; start: number; end: number; full: boolean; fadeIn: number };

const effectiveFull = (el: El): boolean => el.fullFrame ?? (isKind(el.kind) ? REGISTRY[el.kind].defaultFull : false);

/** Giriş fade'i (kare): öğedeki `fadeInFrames`, yoksa registry varsayılanı, yoksa 0. Geçersiz değeri validateOverlay reddeder. */
const effectiveFadeIn = (el: El): number => {
  const raw = (el as unknown as Record<string, unknown>).fadeInFrames;
  if (typeof raw === 'number') return raw;
  return isKind(el.kind) ? (REGISTRY[el.kind].fadeInFrames ?? 0) : 0;
};

export const overlayDurationInFrames = (props: OverlayProps): number => totalFrames(props.words, props.tailSeconds, VIDEO.fps);

const isFiniteNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Öğenin kare aralığı (validateOverlay ve Layers aynı fonksiyonu kullanır).
 * Props JSON'dan geldiği için TS birleşim tipine güvenilmez; çapalar çalışma anında denetlenir.
 */
export const elementSpan = (el: El, words: readonly Word[], tailSeconds: number, fps: number): FrameSpan => {
  const raw = el as unknown as Record<string, unknown>;
  const hasSeconds = raw.fromSeconds !== undefined || raw.toSeconds !== undefined;
  const hasWords = raw.from !== undefined || raw.to !== undefined || raw.leadIn !== undefined;
  if (hasSeconds && hasWords) throw new Error('mixes word anchors (from/to/leadIn) with seconds anchors (fromSeconds/toSeconds)');
  if (hasSeconds) {
    const fs = raw.fromSeconds;
    const ts = raw.toSeconds;
    if (!isFiniteNum(fs) || !isFiniteNum(ts))
      throw new Error(`fromSeconds and toSeconds must both be finite numbers (got ${String(fs)}, ${String(ts)})`);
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

const collectCues = (
  v: unknown,
  path: string,
  out: { path: string; index: unknown; end: boolean }[],
): void => {
  if (Array.isArray(v)) {
    v.forEach((x, i) => collectCues(x, `${path}[${i}]`, out));
    return;
  }
  if (typeof v !== 'object' || v === null) return;
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    const p = `${path}.${k}`;
    if (CUE_KEYS.has(k)) out.push({ path: p, index: x, end: false });
    else if (CUE_END_KEYS.has(k)) out.push({ path: p, index: x, end: true });
    else if (CUE_LIST_KEYS.has(k)) {
      if (Array.isArray(x)) x.forEach((y, i) => out.push({ path: `${p}[${i}]`, index: y, end: false }));
      else out.push({ path: p, index: x, end: false });
    } else collectCues(x, p, out);
  }
};

/** Props'u denetler; sorunları toplayıp tek hata olarak fırlatır. */
export const validateOverlay = (props: OverlayProps): void => {
  const fps = VIDEO.fps;
  const problems: string[] = [];
  const { words, tailSeconds, introSeconds } = props;
  if (!Array.isArray(words) || words.length === 0) problems.push('words is empty');
  if (!isFiniteNum(tailSeconds) || tailSeconds < 0) problems.push(`tailSeconds must be >= 0 (got ${String(tailSeconds)})`);
  if (!isFiniteNum(introSeconds) || introSeconds < 0) problems.push(`introSeconds must be >= 0 (got ${String(introSeconds)})`);
  for (const k of ['captions', 'scenes', 'elements'] as const) if (!Array.isArray(props[k])) problems.push(`${k} must be an array`);
  if (typeof props.attributions !== 'object' || props.attributions === null) problems.push('attributions must be an object');
  if (problems.length > 0) throw new Error(`[GamingOverlay] invalid props:\n- ${problems.join('\n- ')}`);

  const total = totalFrames(words, tailSeconds, fps);

  // Sahne aralıkları (yalnız atıf satırı için) video saniyesidir: sonlu, start < end, artan (bitişik sahnede eşitlik serbest).
  let prevEnd = -Infinity;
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
  });

  const ids = new Set<string>();
  props.elements.forEach((el, i) => {
    const tag = `elements[${i}] ${el.id}`;
    if (ids.has(el.id)) problems.push(`${tag}: duplicate id`);
    ids.add(el.id);
    if (!isKind(el.kind)) problems.push(`${tag}: unknown kind ${String(el.kind)}`);
    const fadeRaw = (el as unknown as Record<string, unknown>).fadeInFrames;
    const fadeOk = fadeRaw === undefined || (typeof fadeRaw === 'number' && Number.isInteger(fadeRaw) && fadeRaw >= 0);
    if (!fadeOk) problems.push(`${tag}: fadeInFrames must be an integer >= 0 (got ${String(fadeRaw)})`);
    let end: number | undefined;
    try {
      const sp = elementSpan(el, words, tailSeconds, fps);
      end = sp.end;
      if (sp.end <= sp.start) problems.push(`${tag}: empty span (${sp.start}..${sp.end})`);
      if (sp.end > total) problems.push(`${tag}: span end (frame ${sp.end}) is after video end (frame ${total})`);
      const fade = fadeOk ? effectiveFadeIn(el) : 0;
      if (fade > 0 && sp.end > sp.start && fade >= sp.end - sp.start)
        problems.push(`${tag}: fadeInFrames ${fade} must be shorter than the span (${sp.end - sp.start} frames)`);
    } catch (e) {
      problems.push(`${tag}: ${e instanceof Error ? e.message : String(e)}`);
    }
    const cues: { path: string; index: unknown; end: boolean }[] = [];
    collectCues(el.data, 'data', cues);
    for (const c of cues) {
      if (typeof c.index !== 'number') {
        problems.push(`${tag} ${c.path}: cue must be a word index (got ${String(c.index)})`);
        continue;
      }
      try {
        const f = c.end ? cueEndFrame(words, c.index, fps) : cueFrame(words, c.index, fps);
        if (end !== undefined && f >= end) problems.push(`${tag} ${c.path}: cue word ${c.index} (frame ${f}) is at/after element end (frame ${end})`);
      } catch (e) {
        problems.push(`${tag} ${c.path}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  });

  if (problems.length > 0) throw new Error(`[GamingOverlay] invalid props:\n- ${problems.join('\n- ')}`);
};

export const calculateOverlayMetadata: CalculateMetadataFunction<OverlayProps> = ({ props }) => {
  validateOverlay(props);
  return { durationInFrames: overlayDurationInFrames(props) };
};

const Layers: React.FC<OverlayProps> = (props) => {
  const frame = useCurrentFrame();
  const resolved = useMemo<Resolved[]>(() => {
    validateOverlay(props);
    return props.elements.map((el) => ({
      el,
      ...elementSpan(el, props.words, props.tailSeconds, VIDEO.fps),
      full: effectiveFull(el),
      fadeIn: effectiveFadeIn(el),
    }));
  }, [props]);

  const active = resolved.filter((r) => isActive(frame, r));
  // Atıf satırı yalnız TAM OPAK bir tam kare öğe varken gizlenir; giriş fade'i sürerken alttaki satır görünür kalır.
  const anyOpaqueFull = active.some((r) => r.full && frame >= r.start + r.fadeIn);

  const render = (r: Resolved, i: number): React.ReactNode => {
    if (!isKind(r.el.kind)) return null;
    const Comp = REGISTRY[r.el.kind].component;
    const node = <Comp data={r.el.data} start={r.start} end={r.end} full={r.full} />;
    const fade: React.CSSProperties = r.fadeIn > 0 ? { opacity: ramp(frame, r.start, r.fadeIn) } : {};
    return r.full ? (
      <AbsoluteFill key={`${r.el.id}-${i}`} style={{ backgroundColor: COLOR.bg, ...fade }}>
        {node}
      </AbsoluteFill>
    ) : (
      <AbsoluteFill key={`${r.el.id}-${i}`} style={fade}>
        {node}
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill>
      <FootageFrame scenes={props.scenes} attributions={props.attributions} hidden={anyOpaqueFull} />
      {active.filter((r) => !r.full).map(render)}
      {active.filter((r) => r.full).map(render)}
      <CaptionTrack
        captions={props.captions}
        fontFamily={FONT.body}
        color={COLOR.text}
        textShadow={SOFT_TEXT_SHADOW}
        fontSize={LAYOUT.captionFontSize}
        lineHeight={LAYOUT.captionLineHeight}
        bottom={LAYOUT.captionBottom}
        maxWidth={LAYOUT.captionMaxWidth}
        plate={{ color: COLOR.captionPlate, radius: LAYOUT.captionRadius, paddingX: LAYOUT.captionPadX, paddingY: LAYOUT.captionPadY }}
      />
    </AbsoluteFill>
  );
};

export const GamingOverlay: React.FC<OverlayProps> = (props) => (
  <FontLoader>
    <TimingProvider words={props.words} tailSeconds={props.tailSeconds} fps={VIDEO.fps}>
      <Layers {...props} />
    </TimingProvider>
  </FontLoader>
);

/** Önizleme: aynı içerik düz soluk zemin üstünde (saydamlık olmadan okunabilirlik kontrolü). */
export const GamingOverlayPreview: React.FC<OverlayProps> = (props) => (
  <AbsoluteFill style={{ backgroundColor: COLOR.muted }}>
    <GamingOverlay {...props} />
  </AbsoluteFill>
);
