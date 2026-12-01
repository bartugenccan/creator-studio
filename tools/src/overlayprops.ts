/**
 * cs overlay-props: words.json + captions.json + edit-plan.json + overlay-plan.json → Remotion overlay props.
 * Kelimeler ve sahne sınırları render ile aynı zaman çizelgesindedir (intro + es; editplan.ts timeline).
 * Kelimeye bağlı her overlay öğesi bu yüzden kendiliğinden kayar.
 */
import { join } from 'node:path';
import { loadEditPlan, loadWords, sceneTimings, timelineSignature, timelineWords } from './editplan.ts';
import { type Config, productionDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, readJson, writeJson } from './util.ts';
import { FORMAT_PROFILES, toFrame } from './formats.ts';

interface Caption {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
}

interface OverlayPlan {
  tail_seconds?: number;
  /**
   * Altyazı görüntüye gömülsün mü. Varsayılan (anahtar yok) **gömülmez** — E3-a, kanal kararı; captions.srt
   * YouTube'a ayrı yüklenir. Yalnız açık `true` gömer.
   */
  burn_captions?: boolean;
  hide_captions?: { from: number; to: number; reason?: string }[];
  attributions?: Record<string, string>;
  elements?: unknown[];
}

export interface OverlayProps {
  words: { w: string; start: number; end: number }[];
  tailSeconds: number;
  introSeconds: number;
  captions: Caption[];
  scenes: { id: string; words: [number, number]; type: string; assetId?: string; start: number; end: number }[];
  attributions: Record<string, string>;
  elements: unknown[];
}

export function buildOverlayProps(cfg: Config, s: Pick<State, 'channel' | 'id'>): { props: OverlayProps; frames: number; hiddenCaptions: number } {
  const dir = productionDir(cfg, s.channel, s.id);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const ep = loadEditPlan(dir);
  if (!ep.plan) fail(`edit-plan.json geçersiz:\n- ${ep.problems.join('\n- ')}`);
  const plan = ep.plan;
  const raw = wr.words.words;
  const tw = timelineWords(plan, raw);
  const st = sceneTimings(plan, raw);
  const problems = [...tw.problems, ...st.problems];
  if (problems.length) fail(`Zaman çizelgesi geçersiz:\n- ${problems.join('\n- ')}`);

  const capPath = join(dir, 'captions.json');
  if (!fileExists(capPath)) fail('captions.json yok (önce cs captions).');
  const cap = readJson<{ captions: Caption[]; timeline?: ReturnType<typeof timelineSignature> }>(capPath);
  const want = JSON.stringify(timelineSignature(plan));
  const have = JSON.stringify(cap.timeline ?? { intro_seconds: 0, pauses: [] });
  if (want !== have) fail(`captions.json başka bir zaman çizelgesiyle üretilmiş (captions ${have}, edit-plan ${want}); cs captions yeniden çalıştırılmalı.`);

  const ovPath = join(dir, 'overlay-plan.json');
  if (!fileExists(ovPath)) fail('overlay-plan.json yok.');
  const ov = readJson<OverlayPlan>(ovPath);
  const tail = plan.tail_seconds ?? 0.5;
  if (ov.tail_seconds !== undefined && ov.tail_seconds !== tail) fail(`tail_seconds uyuşmuyor: edit-plan ${tail}, overlay-plan ${ov.tail_seconds}`);

  const words = tw.words.map(({ w, start, end }) => ({ w, start, end }));
  const hidden = (ov.hide_captions ?? []).map(({ from, to }) => {
    if (!words[from] || !words[to]) fail(`overlay-plan hide_captions ${from}–${to} words.json dışında`);
    return [words[from]!.start * 1000, words[to]!.end * 1000] as const;
  });
  // Gizlenen aralıkla örtüşen her altyazı düşer (ekranda aynı metni yazan kartlar için).
  if (ov.burn_captions !== undefined && typeof ov.burn_captions !== 'boolean') fail('overlay-plan burn_captions true/false olmalı');
  const captions = ov.burn_captions !== true ? [] : cap.captions.filter((c) => !hidden.some(([a, b]) => c.startMs < b && c.endMs > a));
  const scenes = plan.scenes.map((sc, i) => ({
    id: sc.id,
    words: sc.words,
    type: sc.visual.type,
    ...(sc.visual.asset_id ? { assetId: sc.visual.asset_id } : {}),
    start: st.timings[i]!.start,
    end: st.timings[i]!.end,
  }));
  const props: OverlayProps = {
    words,
    tailSeconds: tail,
    introSeconds: plan.intro_seconds ?? 0,
    captions,
    scenes,
    attributions: ov.attributions ?? {},
    elements: ov.elements ?? [],
  };
  return { props, frames: toFrame(st.total, FORMAT_PROFILES['long-16x9'].fps), hiddenCaptions: cap.captions.length - captions.length };
}

export function writeOverlayProps(cfg: Config, s: Pick<State, 'channel' | 'id'>, out: string): { frames: number; captions: number; hidden: number; scenes: number; elements: number } {
  const r = buildOverlayProps(cfg, s);
  writeJson(out, r.props);
  return { frames: r.frames, captions: r.props.captions.length, hidden: r.hiddenCaptions, scenes: r.props.scenes.length, elements: r.props.elements.length };
}
