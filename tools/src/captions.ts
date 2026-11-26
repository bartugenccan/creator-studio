/**
 * cs captions: words.json → captions.srt + captions.json (repo, prodüksiyon klasörü).
 * Varsayılan: metin kaydın transkriptidir. `--script` ile metin G2'de onaylanan senaryodan alınır ve
 * kelime kelime kaydın zamanlarına hizalanır (transkripsiyon hataları altyazıya girmez; EP kararı
 * 2026-11-26, editorial-decisions.md). Kullanıcı yayın öncesi gözden geçirir.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Word, loadEditPlan, loadWords, round3, timeline, timelineSignature } from './editplan.ts';
import { align, spokenText, tokenize } from './narration.ts';
import { type Config, productionDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, sha256FileSync, writeFileAtomic, writeJson } from './util.ts';

export const CAPTIONS_JSON_SCHEMA = 'creator-studio/captions@1';

export const CAPTION_RULES = { lineChars: 42, maxLines: 2, maxCueSeconds: 6, maxGap: 0.6, minCueSeconds: 0.8 } as const;

export interface Cue {
  start: number;
  end: number;
  lines: string[];
}

export function srtTime(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  const p = (n: number, w = 2): string => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
}

/** Kelimeleri satır uzunluğuna göre sarar; sığmazsa undefined. */
function wrap(words: string[]): string[] | undefined {
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (w.length > CAPTION_RULES.lineChars) return cur || lines.length ? undefined : [w];
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= CAPTION_RULES.lineChars) cur = next;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length <= CAPTION_RULES.maxLines ? lines : undefined;
}

export function buildCues(words: Word[]): Cue[] {
  const cues: Cue[] = [];
  let buf: Word[] = [];
  const flush = (): void => {
    if (!buf.length) return;
    cues.push({ start: buf[0]!.start, end: buf.at(-1)!.end, lines: wrap(buf.map((w) => w.w.trim()))! });
    buf = [];
  };
  for (const w of words) {
    const text = w.w.trim();
    if (!text) continue;
    if (buf.length) {
      const last = buf.at(-1)!;
      const sentenceEnd = /[.!?]["')\]]?$/.test(last.w.trim());
      const gap = w.start - last.end > CAPTION_RULES.maxGap;
      const tooLong = w.end - buf[0]!.start > CAPTION_RULES.maxCueSeconds;
      const noFit = !wrap([...buf.map((x) => x.w.trim()), text]);
      if (sentenceEnd || gap || tooLong || noFit) flush();
    }
    buf.push(w);
  }
  flush();
  // Çok kısa (ör. sıfır süreli tek kelime) altyazı en az minCueSeconds görünür, sonrakine taşmadan.
  cues.forEach((c, i) => {
    const next = cues[i + 1]?.start ?? Infinity;
    if (c.end - c.start < CAPTION_RULES.minCueSeconds) c.end = Math.max(c.end, Math.min(c.start + CAPTION_RULES.minCueSeconds, next));
  });
  // Bitişik altyazılar çakışmasın.
  for (let i = 0; i + 1 < cues.length; i++) if (cues[i]!.end > cues[i + 1]!.start) cues[i]!.end = cues[i + 1]!.start;
  return cues;
}

export function toSrt(cues: Cue[]): string {
  return cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.lines.join('\n')}\n`).join('\n');
}

/**
 * Senaryo metnini kaydın kelime zamanlarına hizalar. Eşleşen kelime kaydın zamanını alır; farklı
 * yazılan bölümde (ör. "Hynd's" ↔ "heinz", "love a" ↔ "lover") kayıttaki aralık senaryo kelimelerine
 * harf sayısıyla bölünür; yalnız kayıtta olan kelime atlanır; yalnız senaryoda olan kelime sıfır süre alır.
 */
export function scriptAlignedWords(scriptMd: string, words: Word[]): Word[] {
  const display = spokenText(scriptMd).split(/\s+/).filter((t) => tokenize(t).length > 0);
  const keys = display.map((t) => tokenize(t).join(''));
  const spoken = words.filter((x) => tokenize(x.w).length > 0);
  const ops = align(keys, spoken.map((x) => tokenize(x.w).join('')));
  const out: Word[] = [];
  let lastEnd = 0;
  let k = 0;
  while (k < ops.length) {
    const o = ops[k]!;
    if (o.op === 'eq') {
      const w = spoken[o.b!]!;
      out.push({ ...w, w: display[o.a!]! });
      lastEnd = w.end;
      k++;
      continue;
    }
    const start = k;
    while (k < ops.length && ops[k]!.op !== 'eq') k++;
    const run = ops.slice(start, k);
    const sIdx = run.filter((r) => r.a !== undefined).map((r) => r.a!);
    const bIdx = run.filter((r) => r.b !== undefined).map((r) => r.b!);
    if (!sIdx.length) continue;
    const t0 = bIdx.length ? spoken[bIdx[0]!]!.start : lastEnd;
    const t1 = bIdx.length ? spoken[bIdx.at(-1)!]!.end : lastEnd;
    const lens = sIdx.map((i) => Math.max(1, keys[i]!.length));
    const sum = lens.reduce((a, b) => a + b, 0);
    let acc = 0;
    sIdx.forEach((i, j) => {
      const a = t0 + ((t1 - t0) * acc) / sum;
      acc += lens[j]!;
      out.push({ w: display[i]!, start: round3(a), end: round3(t0 + ((t1 - t0) * acc) / sum) });
    });
    lastEnd = t1;
  }
  return out;
}

export function writeCaptions(
  cfg: Config,
  s: Pick<State, 'channel' | 'id' | 'gates'>,
  opts: { script?: boolean } = {},
): { file: string; cues: number; source: string } {
  const dir = productionDir(cfg, s.channel, s.id);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  let words = wr.words.words;
  let source = 'words.json';
  let scriptSha: string | undefined;
  if (opts.script) {
    const g2 = s.gates.G2;
    const script = g2 ? Object.keys(g2.files).find((f) => /^script\.v\d+\.md$/.test(f)) : undefined;
    if (!g2 || !script) fail('--script için G2 kaydında onaylı script.vN.md gerekir.');
    scriptSha = sha256FileSync(join(dir, script));
    if (scriptSha !== g2.files[script]) fail(`${script} G2'den sonra değişmiş; altyazı üretilmez.`);
    words = scriptAlignedWords(readFileSync(join(dir, script), 'utf8'), words);
    source = script;
  }
  // Video zamanı: edit-plan'daki intro ve es'ler uygulanır (render ile aynı zaman çizelgesi).
  let tlInfo: ReturnType<typeof timelineSignature> | undefined;
  if (fileExists(join(dir, 'edit-plan.json'))) {
    const ep = loadEditPlan(dir);
    if (!ep.plan) fail(`edit-plan.json geçersiz; altyazı video zamanına çevrilemez:\n- ${ep.problems.join('\n- ')}`);
    const t = timeline(ep.plan, wr.words.words);
    if (t.problems.length) fail(`Zaman çizelgesi geçersiz:\n- ${t.problems.join('\n- ')}`);
    words = words.map((x) => ({ ...x, start: t.tl.start(x.start), end: t.tl.end(x.end) }));
    tlInfo = timelineSignature(ep.plan);
  }
  const cues = buildCues(words);
  writeFileAtomic(join(dir, 'captions.srt'), toSrt(cues));
  writeJson(join(dir, 'captions.json'), {
    schema: CAPTIONS_JSON_SCHEMA,
    source,
    ...(scriptSha ? { source_sha256: scriptSha } : {}),
    words_sha256: sha256FileSync(join(dir, 'words.json')),
    ...(tlInfo ? { timeline: tlInfo } : {}),
    // @remotion/captions Caption biçimi; her öğe bir altyazı (satırlar \n ile ayrılır).
    captions: cues.map((c) => ({
      text: c.lines.join('\n'),
      startMs: Math.round(c.start * 1000),
      endMs: Math.round(c.end * 1000),
      timestampMs: Math.round(c.start * 1000),
      confidence: null,
    })),
  });
  return { file: 'captions.srt', cues: cues.length, source };
}
