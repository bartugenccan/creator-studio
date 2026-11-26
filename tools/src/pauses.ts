/**
 * Es kesim noktaları: anlatım es (başlık kartı) noktalarında kesilir. Whisper'ın kelime bitişi gerçek
 * konuşmadan 70–260 ms erken olabildiği için kesim, kelime bitişinde değil ölçülen sessizliğin içinde yapılır
 * (pilot G4 rev. 2: "prove" → "ve", "dressing", "verdict" başlıktan sonra duyuluyordu).
 *
 * cs pauses snap: silencedetect ile her esin çevresindeki en uzun sessizliğin ortası `cut_at` olarak
 * edit-plan.json'a yazılır. Render koruması (`cutProblems`) her kesimin bir sessizliğin içinde
 * CUT_SILENCE.margin payla kaldığını doğrular; değilse render durur.
 */
import { join } from 'node:path';
import { type EditPlan, type Word, loadEditPlan, loadWords, round3 } from './editplan.ts';
import { type Interval, ffmpeg, ffprobe, parseSilencedetect } from './media.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, readJson, writeJson } from './util.ts';

export const CUT_SILENCE = { db: -45, min: 0.12, margin: 0.05 } as const;

export function narrationSilences(file: string): Interval[] {
  const total = Number(ffprobe(file).format.duration ?? 0);
  const r = ffmpeg(['-nostats', '-i', file, '-vn', '-af', `silencedetect=noise=${CUT_SILENCE.db}dB:d=${CUT_SILENCE.min}`, '-f', 'null', '-']);
  if (r.code !== 0) fail(`silencedetect başarısız: ${r.stderr.split('\n').slice(-5).join('\n')}`);
  return parseSilencedetect(r.stderr, total);
}

/** Her es için [önceki kelime başı, sonraki kelime sonu] ile çakışan en uzun sessizliğin (aralığa kırpılmış) ortası. */
export function snapCuts(plan: EditPlan, words: Word[], silences: Interval[]): { cuts: { before_word: number; cut_at: number; silence: [number, number] }[]; problems: string[] } {
  const cuts: { before_word: number; cut_at: number; silence: [number, number] }[] = [];
  const problems: string[] = [];
  for (const p of plan.pauses ?? []) {
    const prev = words[p.before_word - 1];
    const next = words[p.before_word];
    if (!prev || !next) {
      problems.push(`es ${p.before_word}: önceki/sonraki kelime yok`);
      continue;
    }
    let best: [number, number] | undefined;
    for (const s of silences) {
      const a = Math.max(s.start, prev.start);
      const b = Math.min(s.end, next.end);
      if (b - a > (best ? best[1] - best[0] : 0)) best = [a, b];
    }
    if (!best || best[1] - best[0] < 2 * CUT_SILENCE.margin) {
      problems.push(`es ${p.before_word}: "${prev.w.trim()}" ile "${next.w.trim()}" arasında yeterli sessizlik yok`);
      continue;
    }
    cuts.push({ before_word: p.before_word, cut_at: round3((best[0] + best[1]) / 2), silence: [round3(best[0]), round3(best[1])] });
  }
  return { cuts, problems };
}

/** Kesim anı (cut_at ?? önceki kelime bitişi) ölçülen bir sessizliğin içinde, iki yanda en az margin pay bırakıyor mu. */
export function cutProblems(plan: EditPlan, words: Word[], silences: Interval[]): string[] {
  const m = CUT_SILENCE.margin;
  const out: string[] = [];
  for (const p of plan.pauses ?? []) {
    const prev = words[p.before_word - 1];
    if (!prev) continue;
    const at = p.cut_at ?? prev.end;
    if (!silences.some((s) => s.start + m <= at && at <= s.end - m))
      out.push(`es ${p.before_word}: kesim ${at} sn bir sessizliğin içinde değil (konuşma kesilir); cs pauses snap çalıştırılmalı`);
  }
  return out;
}

function narrationFile(cfg: Config, s: Pick<State, 'channel' | 'id'>, plan: EditPlan): string {
  const f = join(mediaProductionDir(requireMediaDir(cfg), s.channel, s.id), plan.narration);
  if (!fileExists(f)) fail(`Anlatım dosyası yok: ${plan.narration}`);
  return f;
}

/** Render koruması: kesimler sessizlikte değilse durur. */
export function requireCutsInSilence(cfg: Config, s: Pick<State, 'channel' | 'id'>, plan: EditPlan, words: Word[]): void {
  if (!plan.pauses?.length) return;
  const p = cutProblems(plan, words, narrationSilences(narrationFile(cfg, s, plan)));
  if (p.length) fail(`Es kesimi konuşmanın içinde:\n- ${p.join('\n- ')}`);
}

/** cs pauses snap: cut_at değerlerini edit-plan.json'a yazar (diğer alanlar değişmez). */
export function snapPauses(cfg: Config, s: Pick<State, 'channel' | 'id'>): { before_word: number; cut_at: number; was?: number; silence: [number, number] }[] {
  const dir = productionDir(cfg, s.channel, s.id);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const ep = loadEditPlan(dir);
  if (!ep.plan) fail(`edit-plan.json geçersiz:\n- ${ep.problems.join('\n- ')}`);
  const words = wr.words.words;
  const r = snapCuts(ep.plan, words, narrationSilences(narrationFile(cfg, s, ep.plan)));
  if (r.problems.length) fail(`Es kesimi bulunamadı:\n- ${r.problems.join('\n- ')}`);
  const path = join(dir, 'edit-plan.json');
  const raw = readJson<{ pauses?: { before_word: number; cut_at?: number }[] }>(path);
  const report = r.cuts.map((c) => {
    const p = raw.pauses!.find((x) => x.before_word === c.before_word)!;
    const was = p.cut_at;
    p.cut_at = c.cut_at;
    return { ...c, ...(was !== undefined ? { was } : {}) };
  });
  writeJson(path, raw);
  const check = loadEditPlan(dir);
  if (!check.plan) fail(`cut_at yazıldıktan sonra edit-plan.json geçersiz:\n- ${check.problems.join('\n- ')}`);
  return report;
}
