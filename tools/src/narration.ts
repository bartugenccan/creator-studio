/**
 * cs narration-diff: G2'de onaylanan senaryo ile kaydın transkripti (words.json) arasındaki
 * farkları çıkarır → transcript.md + narration-deviations.md. Sapmalar hata değildir; kullanıcı
 * G3'te onaylar. Dosyalar senaryo, words ve kayıt hash'lerine bağlanır.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Word, loadWords } from './editplan.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, writeFileAtomic } from './util.ts';

/** Senaryodan konuşulacak metin: frontmatter, yorum, başlık, [yönerge] ve markdown işaretleri çıkar. */
export function spokenText(md: string): string {
  let t = md.replace(/^﻿/, '');
  t = t.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  t = t.replace(/<!--[\s\S]*?-->/g, ' ');
  t = t
    .split(/\r?\n/)
    .filter((l) => !/^\s*#/.test(l) && !/^\s*(\|.*\||[-*_]{3,})\s*$/.test(l))
    .join('\n');
  t = stripBracketed(t);
  t = t.replace(/[*_`>]/g, ' ');
  return t;
}

/** [yönerge] bloklarını iç içe köşeli parantezle birlikte çıkarır (ör. `[VISUAL: … [klip-id] …]`). */
function stripBracketed(text: string): string {
  let out = '';
  let depth = 0;
  for (const ch of text) {
    if (ch === '[') { depth++; continue; }
    if (ch === ']' && depth > 0) { depth--; if (depth === 0) out += ' '; continue; }
    if (depth === 0) out += ch;
  }
  return out;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .split(/\s+/)
    .map((x) => x.replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

export type DevKind = 'eksik' | 'fazla' | 'tekrar' | 'değişik';

export interface Deviation {
  kind: DevKind;
  /** kayıttaki ilk ilgili kelimenin başlangıcı (sn); eksik için bir önceki kelimenin sonu */
  at: number;
  script: string;
  spoken: string;
}

type Op = { op: 'eq' | 'sub' | 'del' | 'ins'; a?: number; b?: number };

/** Levenshtein hizalaması (a = senaryo, b = kayıt). */
export function align(a: string[], b: string[]): Op[] {
  const n = a.length;
  const m = b.length;
  const w = m + 1;
  const d = new Uint32Array((n + 1) * w);
  for (let i = 0; i <= n; i++) d[i * w] = i;
  for (let j = 0; j <= m; j++) d[j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i * w + j] = Math.min(d[(i - 1) * w + j - 1]! + c, d[(i - 1) * w + j]! + 1, d[i * w + j - 1]! + 1);
    }
  }
  const ops: Op[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i * w + j] === d[(i - 1) * w + j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      ops.push({ op: a[i - 1] === b[j - 1] ? 'eq' : 'sub', a: i - 1, b: j - 1 });
      i--;
      j--;
    } else if (i > 0 && d[i * w + j] === d[(i - 1) * w + j]! + 1) {
      ops.push({ op: 'del', a: i - 1 });
      i--;
    } else {
      ops.push({ op: 'ins', b: j - 1 });
      j--;
    }
  }
  return ops.reverse();
}

export function deviations(scriptTokens: string[], allWords: Word[]): Deviation[] {
  // Yalnız noktalamadan oluşan "kelimeler" karşılaştırmaya girmez.
  const words = allWords.filter((x) => tokenize(x.w).length > 0);
  const spoken = words.map((x) => tokenize(x.w).join(' '));
  const ops = align(scriptTokens, spoken);
  const out: Deviation[] = [];
  let k = 0;
  while (k < ops.length) {
    if (ops[k]!.op === 'eq') {
      k++;
      continue;
    }
    const start = k;
    while (k < ops.length && ops[k]!.op !== 'eq') k++;
    const run = ops.slice(start, k);
    const sIdx = run.filter((o) => o.a !== undefined).map((o) => o.a!);
    const bIdx = run.filter((o) => o.b !== undefined).map((o) => o.b!);
    const sTxt = sIdx.map((i) => scriptTokens[i]).join(' ');
    const bTxt = bIdx.map((i) => spoken[i]).join(' ');
    let kind: DevKind;
    if (run.every((o) => o.op === 'del')) kind = 'eksik';
    else if (run.every((o) => o.op === 'ins')) {
      const len = bIdx.length;
      const first = bIdx[0]!;
      const before = spoken.slice(Math.max(0, first - len), first).join(' ');
      const after = spoken.slice(first + len, first + 2 * len).join(' ');
      kind = bTxt === before || bTxt === after ? 'tekrar' : 'fazla';
    } else kind = 'değişik';
    const prevB = [...ops.slice(0, start)].reverse().find((o) => o.b !== undefined)?.b;
    const at = bIdx.length ? words[bIdx[0]!]!.start : prevB !== undefined ? words[prevB]!.end : 0;
    out.push({ kind, at: Math.round(at * 100) / 100, script: sTxt, spoken: bTxt });
  }
  return out;
}

const fmtTime = (s: number): string => {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${(s - m * 60).toFixed(2).padStart(5, '0')}`;
};
const cell = (s: string): string => (s ? s.replace(/\|/g, '\\|') : '—');

export function narrationDiff(cfg: Config, s: Pick<State, 'channel' | 'id' | 'gates'>): { deviations: Deviation[]; script: string } {
  const g2 = s.gates.G2;
  if (!g2) fail('narration-diff için G2 kaydı gerekir (onaylı senaryo).');
  const script = Object.keys(g2.files).find((f) => /^script\.v\d+\.md$/.test(f));
  if (!script) fail('G2 kaydında script.vN.md yok.');
  const dir = productionDir(cfg, s.channel, s.id);
  const scriptAbs = join(dir, script);
  const scriptSha = sha256FileSync(scriptAbs);
  if (scriptSha !== g2.files[script]) fail(`${script} G2'den sonra değişmiş; önce yeniden onay gerekir.`);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const words = wr.words;
  const rec = join(mediaProductionDir(requireMediaDir(cfg), s.channel, s.id), words.audio);
  if (!fileExists(rec)) fail(`Kayıt yok: ${words.audio}`);
  if (sha256FileSync(rec) !== words.audio_sha256) fail(`Kayıt words.json'daki sha256 ile eşleşmiyor: ${words.audio}`);

  const devs = deviations(tokenize(spokenText(readFileSync(scriptAbs, 'utf8'))), words.words);
  const wordsSha = sha256FileSync(join(dir, 'words.json'));
  const now = nowIso();

  const transcript = [
    '---',
    `words: words.json`,
    `words_sha256: ${wordsSha}`,
    `recording: ${words.audio}`,
    `recording_sha256: ${words.audio_sha256}`,
    ...(words.model ? [`model: ${words.model}`] : []),
    `generated_by: cs narration-diff`,
    `generated_at: ${now}`,
    '---',
    '',
    '# Transkript',
    '',
    ...chunkLines(words.words),
    '',
  ].join('\n');
  writeFileAtomic(join(dir, 'transcript.md'), transcript);

  const counts = (k: DevKind): number => devs.filter((d) => d.kind === k).length;
  const report = [
    '---',
    `script: ${script}`,
    `script_sha256: ${scriptSha}`,
    `words: words.json`,
    `words_sha256: ${wordsSha}`,
    `recording: ${words.audio}`,
    `recording_sha256: ${words.audio_sha256}`,
    `deviation_count: ${devs.length}`,
    `generated_by: cs narration-diff`,
    `generated_at: ${now}`,
    '---',
    '',
    '# Anlatım sapmaları',
    '',
    `Onaylı senaryo (${script}) ile kayıt arasındaki farklar. Eksik ${counts('eksik')} · fazla ${counts('fazla')} · tekrar ${counts('tekrar')} · değişik ${counts('değişik')}.`,
    'Noktalama ve büyük/küçük harf yok sayılır. Transkripsiyon hataları da burada görünebilir; G3\'te kullanıcı karar verir.',
    '',
    ...(devs.length
      ? ['| # | Tür | Zaman | Senaryo | Kayıt |', '|---|---|---|---|---|', ...devs.map((d, i) => `| ${i + 1} | ${d.kind} | ${fmtTime(d.at)} | ${cell(d.script)} | ${cell(d.spoken)} |`)]
      : ['Sapma yok.']),
    '',
  ].join('\n');
  writeFileAtomic(join(dir, 'narration-deviations.md'), report);
  return { deviations: devs, script };
}

function chunkLines(words: Word[]): string[] {
  const lines: string[] = [];
  let cur: string[] = [];
  let start = words[0]?.start ?? 0;
  words.forEach((w, i) => {
    if (!cur.length) start = w.start;
    cur.push(w.w.trim());
    const gap = i + 1 < words.length ? words[i + 1]!.start - w.end : 0;
    if (/[.!?]["')\]]?$/.test(w.w.trim()) || gap > 1 || cur.length >= 40) {
      lines.push(`[${fmtTime(start)}] ${cur.join(' ')}`);
      cur = [];
    }
  });
  if (cur.length) lines.push(`[${fmtTime(start)}] ${cur.join(' ')}`);
  return lines;
}
