/**
 * cs scene-props: productions/cost-culture/<id>/scene-list.json + words.json → Remotion SceneStack props
 * (motion-implementation-plan C.3-3).
 *
 * Kurallar:
 * - Kelimeler YALNIZ words.json'dan gelir; scene-list.json `words` taşıyamaz (`sampleWords` yalnız galeride).
 * - `layout` prodüksiyonun format profilinden gelir (narrated-short → vertical); scene-list farklı derse hata.
 * - Kelime aralıkları (`span.from/to`) words.json sınırında olmalı; ihlal render'dan ÖNCE yakalanır.
 * - Süre: toFrame(son kelime sonu + tail, fps) — remotion/src/shared/timing.ts totalFrames ile aynı kural.
 *   Süre üst sınırı (Short ≤60 sn) burada da denetlenir; QC (cs qc) ayrıca ölçer.
 * - `close` (CCNarratedShort kapanış imzası, SHORT_CLOSE_SECONDS = 2 sn): dikeyde varsayılan açık; üst sınır
 *   denetimi sahne + kapanış toplamına yapılır. Ses props'a girmez (render sessiz, anlatım ffmpeg ile bindirilir).
 */
import { join } from 'node:path';
import { loadWords } from './editplan.ts';
import { formatProfile, toFrame } from './formats.ts';
import { type Config, productionDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, readJson, writeJson } from './util.ts';

type Span = { from: number; to: number | 'END'; leadIn?: 'pause' };
type Timed = { start?: number; end?: number; span?: Span };
interface SceneListFile {
  layout?: 'vertical' | 'landscape';
  surface: string;
  tailSeconds?: number;
  signature?: boolean;
  close?: boolean;
  media?: Timed[];
  blocks: (Timed & { kind: string; props: Record<string, unknown> })[];
  words?: unknown;
  durationInFrames?: unknown;
}

export interface SceneProps extends Omit<SceneListFile, 'words' | 'durationInFrames'> {
  layout: 'vertical' | 'landscape';
  words: { w: string; start: number; end: number }[];
  tailSeconds: number;
  durationInFrames: number;
  close: boolean;
}

export const DEFAULT_TAIL_SECONDS = 0.6;
/** remotion/src/cost-culture/channel/ChannelArt.tsx SHORT_CLOSE_SECONDS ile aynı (testte eşitlik denetlenir). */
export const SHORT_CLOSE_SECONDS = 2;

function checkTiming(t: Timed, n: number, what: string, problems: string[]): void {
  if (t.span) {
    const { from, to } = t.span;
    if (!Number.isInteger(from) || from < 0 || from >= n) problems.push(`${what}: span.from ${String(from)} words.json dışında (0..${n - 1})`);
    if (to !== 'END' && (!Number.isInteger(to) || to < from || to >= n)) problems.push(`${what}: span.to ${String(to)} geçersiz`);
  } else if (!Number.isInteger(t.start) || !Number.isInteger(t.end) || (t.end as number) <= (t.start as number)) {
    problems.push(`${what}: start/end ya da span gerekli`);
  }
}

export function buildSceneProps(cfg: Config, s: Pick<State, 'channel' | 'id'> & Partial<Pick<State, 'format'>>): { props: SceneProps; frames: number; seconds: number } {
  const dir = productionDir(cfg, s.channel, s.id);
  const profile = formatProfile(s.channel, s.format);
  const p = join(dir, 'scene-list.json');
  if (!fileExists(p)) fail('scene-list.json yok (video-editor yazar; şema: channels/cost-culture/SCENE_KIT.md).');
  const sl = readJson<SceneListFile>(p);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const words = wr.words.words.map(({ w, start, end }) => ({ w, start, end }));

  const problems: string[] = [];
  if (sl.words !== undefined) problems.push('scene-list.json words taşıyamaz; kelimeler words.json’dan gelir');
  if (sl.durationInFrames !== undefined) problems.push('scene-list.json durationInFrames taşıyamaz; süre words.json + tailSeconds’tan hesaplanır');
  const layout = profile.width < profile.height ? 'vertical' : 'landscape';
  if (sl.layout !== undefined && sl.layout !== layout) problems.push(`layout '${sl.layout}' ≠ format profili '${layout}' (${profile.key})`);
  if (!Array.isArray(sl.blocks) || sl.blocks.length === 0) problems.push('blocks boş');
  else sl.blocks.forEach((b, i) => checkTiming(b, words.length, `blok ${i} (${String(b.kind)})`, problems));
  (sl.media ?? []).forEach((m, i) => checkTiming(m, words.length, `medya ${i}`, problems));
  const tail = sl.tailSeconds ?? DEFAULT_TAIL_SECONDS;
  if (!(tail >= 0)) problems.push('tailSeconds ≥ 0 olmalı');
  const seconds = words[words.length - 1]!.end + tail;
  if (sl.close !== undefined && typeof sl.close !== 'boolean') problems.push('close true/false olmalı');
  if (sl.close === true && layout !== 'vertical') problems.push('close yalnız dikey (CCNarratedShort) içindir');
  const close = layout === 'vertical' ? sl.close !== false : false;
  const total = seconds + (close ? SHORT_CLOSE_SECONDS : 0);
  if (profile.maxDuration !== null && total > profile.maxDuration)
    problems.push(`süre ${total.toFixed(2)} sn${close ? ` (sahne ${seconds.toFixed(2)} + kapanış ${SHORT_CLOSE_SECONDS})` : ''} > ${profile.maxDuration} sn (${profile.key})`);
  if (problems.length) fail(`scene-list.json geçersiz:\n- ${problems.join('\n- ')}`);

  const frames = Math.max(1, toFrame(seconds, profile.fps));
  const { words: _w, durationInFrames: _d, ...rest } = sl;
  return { props: { ...rest, layout, words, tailSeconds: tail, durationInFrames: frames, close }, frames, seconds };
}

export function writeSceneProps(cfg: Config, s: Pick<State, 'channel' | 'id'> & Partial<Pick<State, 'format'>>, out: string): { frames: number; seconds: number; blocks: number; words: number } {
  const r = buildSceneProps(cfg, s);
  writeJson(out, r.props);
  return { frames: r.frames, seconds: r.seconds, blocks: r.props.blocks.length, words: r.props.words.length };
}
