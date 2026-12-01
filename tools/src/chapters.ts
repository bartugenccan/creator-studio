/**
 * cs chapters <id>: açıklama bölümleri (YouTube chapters) önerisi.
 * Bölüm noktaları:
 *  1. overlay-plan.json'daki bölüm kartı öğeleri (`kind` = CHAPTER_CARD) (`from` = kelime indeksi). Kart bir es ile açılıyorsa (`leadIn: "pause"`
 *     ya da o kelimede es varsa) bölüm es başlangıcındadır = önceki kelimenin video bitişi (intro + cut_at + önceki es'ler);
 *     yoksa kartın ilk kelimesinin video başlangıcı. Zaman çizelgesi editplan.ts `timelineWords` (render ile aynı tanım).
 *  2. Kart yoksa onaylı senaryonun (G2) `##` başlıkları: her başlığın gövdesindeki ilk ~6 kelime words.json'da sırayla aranır;
 *     bulunamazsa açık hata.
 * Zaman biçimi aşağı yuvarlamadır (M:SS, ≥1 saat H:MM:SS): YouTube damgayı o saniyede başlatır, yukarı yuvarlamak bölümü
 * kartın içine kaydırır. Çıktı chapters.suggested.md; publishing-metadata.md yalnız approved değilse ayrı bir bölüm olarak
 * güncellenir (Description bloğu değişmez; approved dosyanın sha256'sı G5 paketine bağlı).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadEditPlan, loadWords, timeline, timelineWords, type Word } from './editplan.ts';
import { type Config, productionDir } from './paths.ts';
import { CHAPTER_MIN_SECONDS, chapterProblems, METADATA_FILE } from './publish/metadata.ts';
import { loadState, type State } from './state.ts';
import { fail, readJson, writeFileAtomic } from './util.ts';
import { parseFrontmatter } from './vault.ts';

export const CHAPTERS_FILE = 'chapters.suggested.md';
export const CHAPTER_CARD = 'ChapterCard';
const MATCH_WORDS = 6;
const SECTION_PREFIX = '## Önerilen bölümler (cs chapters';

export interface ChapterPoint {
  seconds: number;
  title: string;
  /** kaynak: kart kimliği ya da senaryo başlığı */
  source: string;
}

/** Saniyeyi aşağı yuvarlayarak M:SS ya da H:MM:SS yazar. */
export function chapterStamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) fail(`bölüm zamanı geçersiz: ${seconds}`);
  // kayan nokta hatası (ör. 37.99999999) bir saniye geri düşürmesin
  const t = Math.floor(seconds + 1e-6);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

interface OverlayElement {
  id?: string;
  kind?: string;
  from?: number;
  leadIn?: string;
  data?: { title?: string };
}

/** overlay-plan bölüm kartı öğelerinden bölüm noktaları (video zamanı). */
export function cardChapters(plan: Parameters<typeof timeline>[0], words: Word[], elements: OverlayElement[]): ChapterPoint[] {
  const cards = elements.filter((e) => e?.kind === CHAPTER_CARD);
  if (!cards.length) return [];
  const tw = timelineWords(plan, words);
  if (tw.problems.length) fail(`Zaman çizelgesi geçersiz:\n- ${tw.problems.join('\n- ')}`);
  const pauseAt = new Set((plan.pauses ?? []).map((p) => p.before_word));
  return cards
    .map((c) => {
      const i = c.from;
      const title = c.data?.title?.trim();
      if (typeof i !== 'number' || !Number.isInteger(i) || i < 0 || i >= words.length) fail(`${CHAPTER_CARD} ${c.id ?? '?'}: from ${String(i)} words.json dışında`);
      if (!title) fail(`${CHAPTER_CARD} ${c.id ?? '?'}: data.title yok`);
      const lead = (c.leadIn === 'pause' || pauseAt.has(i)) && i > 0;
      return { seconds: lead ? tw.words[i - 1]!.end : tw.words[i]!.start, title, source: c.id ?? `kelime ${i}` };
    })
    .sort((a, b) => a.seconds - b.seconds);
}

const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9']+/g, '')
    .replace(/^'+|'+$/g, '')
    .replace(/^(\d+)(st|nd|rd|th)$/, '$1');

/** Sıralı eşleşme: ilk kelime birebir; sonrakiler en çok GAP kelime atlayarak; en çok 2 senaryo kelimesi eşleşmeyebilir (sayı/okunuş farkı). */
const GAP = 2;
export function findPhrase(spoken: string[], phrase: string[], from: number): number {
  const need = Math.max(Math.min(3, phrase.length), phrase.length - 2);
  for (let i = from; i < spoken.length; i++) {
    if (spoken[i] !== phrase[0]) continue;
    let j = i + 1;
    let hit = 1;
    for (const w of phrase.slice(1)) {
      const k = spoken.slice(j, j + GAP + 1).indexOf(w);
      if (k !== -1) {
        hit++;
        j += k + 1;
      }
    }
    if (hit >= need) return i;
  }
  return -1;
}

/** Senaryodaki `##` başlıkları ve gövdelerinin ilk anlatım kelimeleri (yorum, [VISUAL]/[SFX] notları atlanır). */
export function scriptSections(md: string): { title: string; words: string[] }[] {
  const { body } = parseFrontmatter<Record<string, unknown>>(md);
  const out: { title: string; words: string[] }[] = [];
  let inComment = false;
  for (const raw of body.split(/\r?\n/)) {
    let line = raw.trim();
    if (inComment) {
      if (line.includes('-->')) inComment = false;
      continue;
    }
    const h = /^##\s+(.+)$/.exec(line);
    if (h) {
      out.push({ title: h[1]!.replace(/^\d+[.)]\s*/, '').trim(), words: [] });
      continue;
    }
    line = line.replace(/<!--.*?-->/g, '');
    if (line.includes('<!--')) {
      inComment = true;
      line = line.slice(0, line.indexOf('<!--'));
    }
    const cur = out.at(-1);
    if (!cur || cur.words.length >= MATCH_WORDS || !line || line.startsWith('[') || line.startsWith('#')) continue;
    for (const w of line.split(/\s+/).map(norm).filter(Boolean)) if (cur.words.length < MATCH_WORDS) cur.words.push(w);
  }
  return out;
}

/** Başlık gövdelerini words.json'da sırayla arar; her başlığın ilk kelimesinin video zamanı. */
export function headingChapters(plan: Parameters<typeof timeline>[0], words: Word[], sections: { title: string; words: string[] }[]): ChapterPoint[] {
  const tw = timelineWords(plan, words);
  if (tw.problems.length) fail(`Zaman çizelgesi geçersiz:\n- ${tw.problems.join('\n- ')}`);
  const spoken = words.map((w) => norm(w.w));
  const out: ChapterPoint[] = [];
  let from = 0;
  for (const s of sections) {
    if (!s.words.length) fail(`senaryo başlığı "${s.title}": gövdede anlatım kelimesi yok`);
    const hit = findPhrase(spoken, s.words, from);
    if (hit === -1) fail(`senaryo başlığı "${s.title}": ilk kelimeler ("${s.words.join(' ')}") words.json'da ${from}. kelimeden sonra bulunamadı. Bölüm kartı (${CHAPTER_CARD}) ekle ya da senaryoyu kayıtla eşleştir.`);
    out.push({ seconds: tw.words[hit]!.start, title: s.title, source: `senaryo: ${s.title}` });
    from = hit + 1;
  }
  return out;
}

/** 0:00 satırı + noktalar. İlk nokta 10 sn'den erken başlıyorsa intro satırı yazılmaz, ilk nokta 0:00'a alınır. */
export function chapterLines(points: ChapterPoint[], introLabel: string): { lines: string[]; rows: (ChapterPoint & { raw: number })[]; introDropped: boolean } {
  const rows = points.map((p) => ({ ...p, raw: p.seconds }));
  let introDropped = false;
  if (rows.length && rows[0]!.seconds < CHAPTER_MIN_SECONDS) {
    rows[0] = { ...rows[0]!, seconds: 0 };
    introDropped = true;
  } else rows.unshift({ seconds: 0, raw: 0, title: introLabel, source: 'intro' });
  return { lines: rows.map((p) => `${chapterStamp(p.seconds)} ${p.title}`), rows, introDropped };
}

/** `## Önerilen bölümler (cs chapters)` bölümünü yazar/yeniler; diğer bölümler ve frontmatter aynen kalır. */
export function upsertChapterSection(raw: string, lines: string[]): string {
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const section = [`${SECTION_PREFIX})`, '', `Öneri; Description bloğu değişmedi. Kaynak: \`${CHAPTERS_FILE}\`.`, '', '```text', ...lines, '```', ''].join(nl);
  const all = raw.split(/\r?\n/);
  const start = all.findIndex((l) => l.startsWith(SECTION_PREFIX));
  if (start === -1) return `${raw.replace(/(\r?\n)*$/, '')}${nl}${nl}${section}`;
  let end = all.findIndex((l, i) => i > start && /^## /.test(l));
  if (end === -1) end = all.length;
  const before = all.slice(0, start).join(nl);
  const after = all.slice(end).join(nl);
  return `${before}${nl}${section}${after ? `${nl}${after}` : ''}`;
}

function approvedScript(s: State): string | null {
  const files = s.gates?.G2?.files ?? {};
  return Object.keys(files).find((f) => /^script\.v\d+\.md$/.test(f)) ?? null;
}

export interface ChaptersOptions {
  introLabel?: string;
}

export function chaptersRun(cfg: Config, id: string, opts: ChaptersOptions, log: (l: string) => void): number {
  const s = loadState(cfg, id);
  const dir = productionDir(cfg, s.channel, id);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const ep = loadEditPlan(dir);
  if (!ep.plan) fail(`edit-plan.json geçersiz:\n- ${ep.problems.join('\n- ')}`);
  const words = wr.words.words;
  const introLabel = (opts.introLabel ?? 'Intro').trim();
  if (!introLabel || /[<>]/.test(introLabel)) fail(`--intro-label geçersiz: "${introLabel}"`);

  const ovPath = join(dir, 'overlay-plan.json');
  let points: ChapterPoint[] = [];
  let source = '';
  if (existsSync(ovPath)) {
    points = cardChapters(ep.plan, words, readJson<{ elements?: OverlayElement[] }>(ovPath).elements ?? []);
    source = `overlay-plan.json ${CHAPTER_CARD} (${points.length})`;
  }
  if (!points.length) {
    const sf = approvedScript(s);
    if (!sf) fail(`Bölüm kartı (${CHAPTER_CARD}) yok ve G2'de onaylı senaryo yok.`);
    const md = readFileSync(join(dir, sf), 'utf8');
    points = headingChapters(ep.plan, words, scriptSections(md));
    source = `${sf} ## başlıkları (${points.length})`;
  }
  const { lines, rows, introDropped } = chapterLines(points, introLabel);
  const problems = chapterProblems(lines.join('\n'));
  const out = [
    `# Önerilen bölümler — ${id}`,
    '',
    `- Kaynak: ${source}. Zaman: \`edit-plan.json\` zaman çizelgesi (intro + es'ler), aşağı yuvarlandı.`,
    introDropped ? `- İlk nokta ${CHAPTER_MIN_SECONDS} sn'den erken; ayrı intro satırı yazılmadı, ilk bölüm 0:00'a alındı.` : `- 0:00 satırı: "${introLabel}" (--intro-label).`,
    '- Açıklamaya yalnız kullanıcı onayıyla girer; `status: approved` kullanıcı kararıdır.',
    '',
    '| Damga | Bölüm | Ham (sn) | Kaynak |',
    '|---|---|---|---|',
    ...rows.map((r) => `| ${chapterStamp(r.seconds)} | ${r.title} | ${r.raw.toFixed(2)} | ${r.source} |`),
    '',
    '```text',
    ...lines,
    '```',
    '',
    '## Denetim',
    problems.length ? problems.map((p) => `- ${p}`).join('\n') : `- İlk damga 0:00, en az 3 bölüm, artan sıra, her bölüm ≥${CHAPTER_MIN_SECONDS} sn (son bölüm süresi \`cs publish --preview\`'da ölçülen video süresiyle denetlenir).`,
    '',
  ];
  writeFileAtomic(join(dir, CHAPTERS_FILE), out.join('\n'));
  for (const l of lines) log(l);

  const metaPath = join(dir, METADATA_FILE);
  if (!existsSync(metaPath)) log(`${METADATA_FILE} yok; öneri yalnız ${CHAPTERS_FILE}.`);
  else {
    const raw = readFileSync(metaPath, 'utf8');
    const status = parseFrontmatter<Record<string, unknown>>(raw).data.status;
    if (status === 'approved') log(`${METADATA_FILE} approved; dokunulmadı (sha256'sı G5 paketine bağlı).`);
    else {
      writeFileAtomic(metaPath, upsertChapterSection(raw, lines));
      log(`${METADATA_FILE}: önerilen bölümler bölümü yazıldı (Description değişmedi).`);
    }
  }
  if (problems.length) {
    log(`HATA bölüm kuralları:\n- ${problems.join('\n- ')}`);
    return 1;
  }
  log(`→ ${CHAPTERS_FILE}`);
  return 0;
}
