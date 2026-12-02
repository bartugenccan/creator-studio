/**
 * SceneStack: sahne listesi (JSON) → kompozisyon. Her blok kendi Sequence'ında, yerel kare 0'dan başlar.
 * - İçerik blokları zemini boyar ve birbiriyle çakışamaz; bindirme blokları (SourceStamp) üstte çalışır.
 * - `signature: true` (yalnız dikey): OpenSignature 0. karede, ilk içerik sahnesinin ÜSTÜNDE — bağımsız intro yok,
 *   hook gecikmez (kullanıcı kararı 2026-11-29).
 * Zamanlama: { start, end } kare ya da { span } words.json kelime aralığı (shared/timing, `cs render` kuralı).
 * - `persist: true` (R8.2; DataCard/PriceTag): kalıcı bindirme — içerik çakışma denetimine girmez, zemin boyamaz,
 *   içeriğin üstünde aynı konumda durur; sayaç yok (`hold` varsayılan açık). Altındaki metinle çakışmayı
 *   `cs qc visual` (collision CRITICAL) yakalar.
 * - SourceStamp `variant: 'strip'` (R8.4): açılış imzası süresince gizli — başlangıcı imzanın sonuna kırpılır.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import { spanFrames, toFrame, totalFrames, type Word } from '../../shared/timing';
import { OpenSignature, SHORT_OPEN_SECONDS } from '../channel/ChannelArt';
import { CCFontLoader } from '../fonts';
import { CC, type Surface } from '../tokens';
import { Backdrop } from './Frame';
import { ChapterNumeral } from './blocks/ChapterNumeral';
import { DataCard } from './blocks/DataCard';
import { DepthHeadline } from './blocks/DepthHeadline';
import { KineticCaption } from './blocks/KineticCaption';
import { PriceTag } from './blocks/PriceTag';
import { SerifEmphasis } from './blocks/SerifEmphasis';
import { SourceStamp } from './blocks/SourceStamp';
import { MoneyFlow } from './blocks/MoneyFlow';
import { PartOfWhole } from './blocks/PartOfWhole';
import { SideBySide } from './blocks/SideBySide';
import { DocumentHighlight } from './blocks/DocumentHighlight';
import { RatioTags } from './blocks/RatioTags';
import { INK_BLEED_S, InkBleedIn, PrintTexture } from './fx';
import { MediaFill } from './media';
import type { BlockContext, BlockKind, BlockTiming, SceneBlock, SceneList, SceneMedia } from './types';

export const OVERLAY_KINDS: ReadonlySet<BlockKind> = new Set<BlockKind>(['SourceStamp']);

/** Bindirme mi: SourceStamp her zaman; KineticCaption `position: 'lower'` iken (başka sahnenin üstünde altyazı); `persist` blok. */
export const isOverlay = (b: SceneBlock): boolean =>
  OVERLAY_KINDS.has(b.kind) || (b.kind === 'KineticCaption' && b.props.position === 'lower') || b.persist === true;

const isStrip = (b: SceneBlock): boolean => b.kind === 'SourceStamp' && b.props.variant === 'strip';

export type ResolvedBlock = { block: SceneBlock; start: number; end: number; surface: Surface; overlay: boolean };
export type ResolvedMedia = { layer: SceneMedia; start: number; end: number };

const EPS = 1e-9;

const fail = (msg: string): never => {
  throw new Error(`[SceneStack] ${msg}`);
};

/** Blok zamanlarını kareye çevirir ve sözleşmeyi doğrular (çakışma, süre, zorunlu alanlar). */
/** `fps`: kompozisyonun fps'i (varsayılan kanal token'ı); zamanlar saniye/kelimeden toFrame ile kareye iner. */
export const resolveScene = (scene: SceneList, fps: number = CC.motion.fps): { blocks: ResolvedBlock[]; media: ResolvedMedia[]; duration: number } => {
  const words: Word[] = scene.words ?? [];
  const tail = scene.tailSeconds ?? 0;
  const timing = (t: BlockTiming, what: string): { start: number; end: number } => {
    let start: number;
    let end: number;
    if ('span' in t) {
      if (words.length === 0) fail(`${what}: span için words gerekli`);
      ({ start, end } = spanFrames(words, tail, fps, t.span));
    } else {
      ({ start, end } = t);
    }
    if (!Number.isInteger(start) || !Number.isInteger(end) || end - start < 1) fail(`${what}: geçersiz aralık ${start}..${end}`);
    return { start, end };
  };
  const sigFrames = scene.signature && scene.layout === 'vertical' ? toFrame(SHORT_OPEN_SECONDS, fps) : 0;
  const blocks = scene.blocks.map((b, i): ResolvedBlock => {
    const t0 = timing(b, `blok ${i} (${b.kind})`);
    // Künye şeridi açılış imzası sırasında görünmez (R8.4 istisnası).
    const start = isStrip(b) ? Math.max(t0.start, sigFrames) : t0.start;
    const end = t0.end;
    if (end - start < 1) fail(`blok ${i} (${b.kind}): açılış imzasından sonra süresi kalmıyor`);
    return { block: b, start, end, surface: b.surface ?? scene.surface, overlay: isOverlay(b) };
  });
  const media = (scene.media ?? []).map((m, i): ResolvedMedia => ({ layer: m, ...timing(m, `medya ${i}`) }));
  const content = blocks.filter((b) => !b.overlay).sort((a, b) => a.start - b.start);
  for (let i = 1; i < content.length; i++) {
    if (content[i]!.start < content[i - 1]!.end) fail(`içerik blokları çakışıyor: ${content[i - 1]!.block.kind} ve ${content[i]!.block.kind}`);
  }
  for (const b of blocks) {
    if (b.block.kind === 'DataCard' && !b.block.props.source?.trim()) fail('DataCard: source zorunlu');
    if (b.overlay && b.block.backdrop !== undefined) fail(`${b.block.kind}: bindirme bloğu backdrop alamaz`);
    if (b.block.kind === 'SourceStamp' && !b.block.props.claimId?.trim()) fail('SourceStamp: claimId zorunlu');
    if (b.block.kind === 'KineticCaption' && words.length === 0) fail('KineticCaption: words gerekli');
    if (b.block.persist && b.block.kind !== 'DataCard' && b.block.kind !== 'PriceTag') fail(`${b.block.kind}: persist yalnız DataCard ve PriceTag için`);
    if (b.block.kind === 'DataCard' && b.block.persist && (b.block.props.points || b.block.props.sparkline)) fail('DataCard: persist (tut) modunda seri yok — kalıcı bindirme tek değer gösterir');
    validateData(b.block, words.length);
    validateFx(b, fps);
  }
  for (const k of ['grain', 'vignette'] as const) {
    const v = scene.texture?.[k];
    if (v !== undefined && !(v >= 0 && v <= 1)) fail(`sahne texture.${k} 0..1 olmalı (${v})`);
  }
  const last = Math.max(1, ...blocks.map((b) => b.end));
  const duration = scene.durationInFrames ?? (words.length ? Math.max(last, totalFrames(words, tail, fps)) : last);
  if (blocks.some((b) => b.end > duration)) fail(`blok süre dışına taşıyor (${duration} kare)`);
  if (media.some((m) => m.end > duration)) fail(`medya katmanı süre dışına taşıyor (${duration} kare)`);
  return { blocks, media, duration };
};

/** Opt-in efekt alanları: bindirmede yok; doku 0..1; ink-bleed süresi blok içinde, origin 0..1. */
const validateFx = (r: ResolvedBlock, fps: number) => {
  const { block: b, overlay } = r;
  const what = b.kind;
  if (b.texture) {
    if (overlay) fail(`${what}: bindirme bloğu texture alamaz`);
    for (const k of ['grain', 'vignette'] as const) {
      const v = b.texture[k];
      if (v !== undefined && !(v >= 0 && v <= 1)) fail(`${what}: texture.${k} 0..1 olmalı (${v})`);
    }
  }
  const t = b.transitionIn;
  if (!t) return;
  if (overlay) fail(`${what}: bindirme bloğu transitionIn alamaz`);
  if (t.kind !== 'ink-bleed') fail(`${what}: bilinmeyen transitionIn (${String(t.kind)})`);
  const s = t.seconds ?? INK_BLEED_S;
  if (!(s > 0)) fail(`${what}: transitionIn.seconds > 0 olmalı`);
  if (toFrame(s, fps) > r.end - r.start) fail(`${what}: transitionIn (${s} sn) blok süresinden uzun`);
  if (t.origin && t.origin.some((v) => !(v >= 0 && v <= 1))) fail(`${what}: transitionIn.origin 0..1 olmalı`);
};

const cueOk = (i: number | undefined, n: number, what: string) => {
  if (i !== undefined && (!Number.isInteger(i) || i < 0 || i >= n)) fail(`${what}: kelime indeksi geçersiz (${i}, words=${n})`);
};

/** Veri blokları: künye zorunlu, seri son noktası = gösterilen değer, parçalar toplamı aşmaz, alıntı birebir. */
const validateData = (b: SceneBlock, nWords: number) => {
  const needSource = (s: string | undefined) => {
    if (!s?.trim()) fail(`${b.kind}: source zorunlu (ekrandaki her rakamın künyesi olur)`);
  };
  switch (b.kind) {
    case 'DataCard': {
      const series = b.props.points?.map((p) => p.value) ?? b.props.sparkline;
      if (series && series.length > 1 && Math.abs(series[series.length - 1]! - b.props.value) > EPS)
        fail(`DataCard: serinin son noktası (${series[series.length - 1]}) gösterilen değerle (${b.props.value}) aynı değil`);
      if (b.props.pointCues && series && b.props.pointCues.length !== series.length) fail('DataCard: pointCues uzunluğu seriyle aynı olmalı');
      b.props.pointCues?.forEach((c) => cueOk(c, nWords, 'DataCard.pointCues'));
      break;
    }
    case 'PriceTag':
      cueOk(b.props.landAtWord, nWords, 'PriceTag.landAtWord');
      break;
    case 'SerifEmphasis': {
      cueOk(b.props.wordAt, nWords, 'SerifEmphasis.wordAt');
      // leadAt/tailAt: ilk VE son kelimenin indeksi words içinde olmalı (k. kelime = başlangıç + k).
      const count = (s?: string) => (s ?? '').split(/\s+/).filter(Boolean).length;
      if (b.props.leadAt !== undefined) {
        cueOk(b.props.leadAt, nWords, 'SerifEmphasis.leadAt');
        cueOk(b.props.leadAt + count(b.props.lead) - 1, nWords, 'SerifEmphasis.leadAt (son lead kelimesi)');
      }
      if (b.props.tailAt !== undefined) {
        cueOk(b.props.tailAt, nWords, 'SerifEmphasis.tailAt');
        cueOk(b.props.tailAt + count(b.props.tail) - 1, nWords, 'SerifEmphasis.tailAt (son tail kelimesi)');
      }
      break;
    }
    case 'DepthHeadline':
      if (b.props.layout === 'stack') {
        if (b.props.lines.length < 1 || b.props.lines.length > 3) fail(`DepthHeadline(stack): 1–3 katman (R7.3), ${b.props.lines.length} verildi — içerik azalt`);
        if (b.props.lines.some((l) => l.behind)) fail('DepthHeadline(stack): behind yalnız depth düzeninde');
        if (b.props.object) fail('DepthHeadline(stack): object kullanılmaz');
      } else if (b.props.lines.some((l) => l.behind) && !b.props.object) fail('DepthHeadline(depth): behind satırı için object zorunlu');
      break;
    case 'MoneyFlow': {
      needSource(b.props.source);
      if (b.props.items.length < 2 || b.props.items.length > 6) fail('MoneyFlow: 2–6 kalem');
      const sum = b.props.items.reduce((a, it) => a + it.value, 0);
      if (b.props.items.some((it) => it.value <= 0)) fail('MoneyFlow: kalemler pozitif olmalı');
      if (sum - b.props.total > 1e-6) fail(`MoneyFlow: kalemler toplamı (${sum}) toplamı (${b.props.total}) aşıyor`);
      if (b.props.cues && b.props.cues.length !== b.props.items.length) fail('MoneyFlow: cues uzunluğu kalem sayısıyla aynı olmalı');
      b.props.cues?.forEach((c) => cueOk(c, nWords, 'MoneyFlow.cues'));
      break;
    }
    case 'PartOfWhole':
      needSource(b.props.source);
      if (!(b.props.whole > 0) || b.props.part < 0 || b.props.part > b.props.whole) fail('PartOfWhole: 0 ≤ part ≤ whole, whole > 0');
      cueOk(b.props.cue, nWords, 'PartOfWhole.cue');
      break;
    case 'SideBySide':
      needSource(b.props.source);
      if (b.props.delta === 'ratio' && Math.min(b.props.a.value, b.props.b.value) <= 0) fail('SideBySide: ratio için iki değer de pozitif olmalı');
      b.props.cues?.forEach((c) => cueOk(c, nWords, 'SideBySide.cues'));
      break;
    case 'DocumentHighlight': {
      needSource(b.props.source);
      if (!b.props.claimId?.trim()) fail('DocumentHighlight: claimId zorunlu');
      if (!b.props.scan) {
        const ln = b.props.lines[b.props.highlight.line];
        if (ln === undefined || !ln.includes(b.props.highlight.phrase)) fail(`DocumentHighlight: vurgu ifadesi ${b.props.highlight.line}. satırda birebir yok`);
      }
      cueOk(b.props.cue, nWords, 'DocumentHighlight.cue');
      break;
    }
    case 'RatioTags':
      // Rakamsız şema: künye/claimId yok. Evre zamanları saniye: start sonlu (negatif = blok başında evre bitmiş/sürüyor,
      // süreklilik devri), dur ≥ 0. ratio bileşende kırpılır.
      for (const k of ['split', 'grow', 'gap', 'detach', 'outline'] as const) {
        const ph = b.props.timing?.[k];
        if (ph && !(Number.isFinite(ph.start) && (ph.dur === undefined || (Number.isFinite(ph.dur) && ph.dur >= 0))))
          fail(`RatioTags: timing.${k} geçersiz (start sonlu, dur ≥ 0 saniye olmalı)`);
      }
      break;
    default:
      break;
  }
};

/** Bir karede etkin içerik bloğunun zemini (bindirmelerin rengi buna göre). */
const surfaceAt = (blocks: ResolvedBlock[], frame: number, fallback: Surface): Surface =>
  blocks.find((b) => !b.overlay && frame >= b.start && frame < b.end)?.surface ?? fallback;

const renderBlock = (b: SceneBlock, ctx: BlockContext): React.ReactNode => {
  switch (b.kind) {
    case 'SerifEmphasis':
      return <SerifEmphasis props={b.props} ctx={ctx} />;
    case 'DataCard':
      return <DataCard props={b.persist ? { ...b.props, hold: b.props.hold ?? true } : b.props} ctx={ctx} />;
    case 'KineticCaption':
      return <KineticCaption props={b.props} ctx={ctx} />;
    case 'DepthHeadline':
      return <DepthHeadline props={b.props} ctx={ctx} />;
    case 'ChapterNumeral':
      return <ChapterNumeral props={b.props} ctx={ctx} />;
    case 'PriceTag':
      return <PriceTag props={b.persist ? { ...b.props, hold: b.props.hold ?? true } : b.props} ctx={ctx} />;
    case 'SourceStamp':
      return <SourceStamp props={b.props} ctx={ctx} />;
    case 'MoneyFlow':
      return <MoneyFlow props={b.props} ctx={ctx} />;
    case 'PartOfWhole':
      return <PartOfWhole props={b.props} ctx={ctx} />;
    case 'SideBySide':
      return <SideBySide props={b.props} ctx={ctx} />;
    case 'DocumentHighlight':
      return <DocumentHighlight props={b.props} ctx={ctx} />;
    case 'RatioTags':
      return <RatioTags props={b.props} ctx={ctx} />;
  }
};

export const SceneStack: React.FC<{ scene: SceneList }> = ({ scene }) => {
  const { fps } = useVideoConfig();
  const { blocks, media } = resolveScene(scene, fps);
  const mediaAt = (frame: number) => media.some((m) => frame >= m.start && frame < m.end);
  const words = scene.words ?? [];
  const first = blocks.filter((b) => !b.overlay).sort((a, b) => a.start - b.start)[0];
  return (
    <CCFontLoader>
      <AbsoluteFill>
        <Backdrop surface={scene.surface} />
        {media.map((m, i) => (
          <Sequence key={`m${i}`} from={m.start} durationInFrames={m.end - m.start} name="SceneMedia" layout="none">
            <MediaFill media={m.layer.media} duration={m.end - m.start} surface={m.layer.surface ?? scene.surface} />
          </Sequence>
        ))}
        {[...blocks.filter((b) => !b.overlay), ...blocks.filter((b) => b.overlay)].map((r, i) => {
          // Bindirme, altındaki içerik bloğunun zeminine göre renklenir (açık bir surface verilmediyse).
          const surface = r.overlay && !r.block.surface ? surfaceAt(blocks, r.start, scene.surface) : r.surface;
          const bd = r.block.backdrop;
          const under = blocks.find((b) => !b.overlay && r.start >= b.start && r.start < b.end);
          const paintsMedia = (x: ResolvedBlock | undefined) =>
            x ? (x.block.backdrop !== undefined && x.block.backdrop !== 'none') || (x.block.backdrop === 'none' && mediaAt(x.start)) : mediaAt(r.start);
          const onMedia = r.overlay ? paintsMedia(under) : paintsMedia(r);
          const ctx: BlockContext = { layout: scene.layout, surface, duration: r.end - r.start, absStart: r.start, words, fps, onMedia };
          // Opt-in efektler (fx.tsx): verilmedikçe çıktı eskisiyle aynıdır.
          const texture = r.overlay || r.block.texture === false ? undefined : (r.block.texture ?? scene.texture);
          const body = (
            <AbsoluteFill>
              {r.overlay || bd === 'none' ? null : bd ? <MediaFill media={bd} duration={r.end - r.start} surface={surface} /> : <Backdrop surface={surface} />}
              {texture ? <PrintTexture surface={surface} texture={texture} /> : null}
              {renderBlock(r.block, ctx)}
            </AbsoluteFill>
          );
          return (
            <Sequence key={i} from={r.start} durationInFrames={r.end - r.start} name={r.block.kind} layout="none">
              {r.block.transitionIn && !r.overlay ? (
                <InkBleedIn spec={r.block.transitionIn} fps={fps} surface={surface} under={scene.surface}>
                  {body}
                </InkBleedIn>
              ) : (
                body
              )}
            </Sequence>
          );
        })}
        {scene.signature && scene.layout === 'vertical' ? (
          <Sequence from={0} durationInFrames={toFrame(SHORT_OPEN_SECONDS, fps)} name="OpenSignature" layout="none">
            <AbsoluteFill>
              <OpenSignature surface={first?.surface ?? scene.surface} />
            </AbsoluteFill>
          </Sequence>
        ) : null}
      </AbsoluteFill>
    </CCFontLoader>
  );
};
