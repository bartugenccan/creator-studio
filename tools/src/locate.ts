/**
 * cs review locate <id> --at <sn> [--x 0..1 --y 0..1] — kullanıcı notunu sahne + kelime + blok + niyet + kaynak dosyaya eşler.
 *
 * Salt okunur, deterministik, model yok; `state.json`'a ve kaynak dosyalara yazmaz. Yeni framework değil:
 * mevcut zinciri okur — words.json → scene-list.json blokları → motion-intents.json (block+nth) → storyboard beat_id/S-kimliği
 * → kit blok dosyası / plaka sahne dosyası (LAYOUT.md tablosu).
 * Fikir kaynağı: talsiach/take-one review room (MIT) not biçimi {t, frame, x, y}; sahne/kaynak eşlemesi upstream'de YOK, burada bize özgü.
 *
 * Güven: exact yok (probe kutusu bu sürümde okunmaz) · block (tek aktif blok ya da bölge niyetiyle tek aday) · scene (yalnız plaka/sahne) ·
 * ambiguous (birden çok aday: tahmin edilmez, EP kullanıcıya sorar) · stale (not başka bir önizlemeye ait).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Channel, Config } from './paths.ts';
import { productionDir } from './paths.ts';
import { fail } from './util.ts';

export const LOCATE_SCHEMA = 'creator-studio/revision-locate@1';

export interface LWord {
  w: string;
  start: number;
  end: number;
}
export interface LBlock {
  kind: string;
  span?: { from: number; to: number };
  props?: Record<string, unknown>;
}
export interface LIntent {
  id: string;
  beat_id?: string;
  block?: string;
  nth?: number;
  region?: 'top' | 'middle' | 'bottom';
}
export interface LStoryboardRow {
  id: string; // S05
  beat_id?: string; // b05
}
export interface LPlateRow {
  scene: string; // S05
  words: [number, number];
  frames: [number, number];
}
export interface LocateCtx {
  fps: number;
  words: LWord[];
  blocks: LBlock[];
  intents: LIntent[];
  storyboard: LStoryboardRow[];
  plates: LPlateRow[];
  /** plaka sahne dosyaları (repo göreli), ör. remotion/src/productions/<id>/scenes/S05S06.tsx */
  plateFiles: string[];
  kitBlockDir: string; // repo göreli, ör. remotion/src/cost-culture/kit/blocks
}
export interface Note {
  t: number;
  x?: number;
  y?: number;
  /** notun alındığı önizlemenin sha256'sı ve güncel önizleme: eşleşmezse stale */
  cut_sha256?: string;
  current_sha256?: string;
}
export interface Candidate {
  kind: string;
  nth: number;
  scene_list_ptr: string;
  span: [number, number];
  seconds: [number, number];
  intent_id?: string;
  beat_id?: string;
  storyboard?: string;
  source_file: string;
  region_match?: boolean;
}
export interface LocateResult {
  schema: typeof LOCATE_SCHEMA;
  t: number;
  frame: number;
  word: { index: number; w: string; start: number; end: number } | null;
  region: 'top' | 'middle' | 'bottom' | null;
  confidence: 'block' | 'scene' | 'ambiguous' | 'stale' | 'none';
  candidates: Candidate[];
  plate: { scene: string; frames: [number, number]; file: string | null } | null;
  notes: string[];
}

const regionOf = (y?: number): 'top' | 'middle' | 'bottom' | null => (y === undefined ? null : y < 1 / 3 ? 'top' : y < 2 / 3 ? 'middle' : 'bottom');

/** Saf eşleme (test edilebilir). */
export function locate(note: Note, c: LocateCtx): LocateResult {
  const frame = Math.round(note.t * c.fps);
  const notes: string[] = [];
  const out: LocateResult = { schema: LOCATE_SCHEMA, t: note.t, frame, word: null, region: regionOf(note.y), confidence: 'none', candidates: [], plate: null, notes };
  if (note.cut_sha256 && note.current_sha256 && note.cut_sha256 !== note.current_sha256) {
    out.confidence = 'stale';
    notes.push('Not başka bir önizlemeye ait (sha256 farklı): eşleme yapılmadı; kullanıcıya yeni önizlemede sor.');
    return out;
  }
  // kelime: t'yi kapsayan; yoksa önceki
  let wi = c.words.findIndex((w) => note.t >= w.start && note.t < w.end);
  if (wi < 0) {
    const prev = c.words.map((w, i) => ({ w, i })).filter((x) => x.w.end <= note.t);
    wi = prev.length ? prev[prev.length - 1]!.i : -1;
    if (wi >= 0) notes.push('t kelimeler arasında/kuyrukta: önceki kelime verildi.');
  }
  if (wi >= 0) out.word = { index: wi, w: c.words[wi]!.w, start: c.words[wi]!.start, end: c.words[wi]!.end };
  // aktif bloklar: span kelime aralığı → saniye
  const nthOf = new Map<string, number>();
  const cands: Candidate[] = [];
  c.blocks.forEach((b, bi) => {
    const nth = nthOf.get(b.kind) ?? 0;
    nthOf.set(b.kind, nth + 1);
    if (!b.span) return;
    const a = c.words[b.span.from]?.start;
    const e = c.words[Math.min(b.span.to, c.words.length - 1)]?.end;
    if (a === undefined || e === undefined) return;
    if (note.t < a || note.t > e) return;
    const it = c.intents.find((i) => i.block === b.kind && (i.nth ?? 0) === nth);
    const sb = it?.beat_id ? c.storyboard.find((s) => s.beat_id === it.beat_id) : undefined;
    cands.push({
      kind: b.kind,
      nth,
      scene_list_ptr: `/blocks/${bi}`,
      span: [b.span.from, b.span.to],
      seconds: [Math.round(a * 1000) / 1000, Math.round(e * 1000) / 1000],
      intent_id: it?.id,
      beat_id: it?.beat_id,
      storyboard: sb?.id,
      source_file: `${c.kitBlockDir}/${b.kind}.tsx`,
      region_match: out.region && it?.region ? it.region === out.region : undefined,
    });
  });
  out.candidates = cands;
  // plaka sahnesi (LAYOUT tablosu)
  const pl = c.plates.find((p) => frame >= p.frames[0] && frame < p.frames[1]) ?? (wi >= 0 ? c.plates.find((p) => wi >= p.words[0] && wi <= p.words[1]) : undefined);
  if (pl) out.plate = { scene: pl.scene, frames: pl.frames, file: c.plateFiles.find((f) => new RegExp(`${pl.scene}(?!\\d)`).test(f.split('/').pop() ?? '')) ?? null };
  // güven
  if (cands.length === 1) out.confidence = 'block';
  else if (cands.length > 1) {
    const rm = cands.filter((x) => x.region_match);
    if (rm.length === 1 && out.region) {
      out.confidence = 'block';
      out.candidates = rm;
      notes.push(`Çok aday vardı; pin bölgesi (${out.region}) yalnız bir bloğun niyet bölgesiyle eşleşti.`);
    } else {
      out.confidence = 'ambiguous';
      notes.push(`${cands.length} blok aynı anda aktif; tahmin edilmedi. ${out.region ? '' : 'Pin (x,y) verilirse bölge niyeti ayırabilir.'}`.trim());
    }
  } else if (out.plate) {
    out.confidence = 'scene';
    notes.push('Bu anda aktif kit bloğu yok: not plaka/medya katmanına ait olabilir.');
  }
  notes.push('Pin → metin kutusu eşlemesi bu sürümde yok (probe kutuları okunmaz); `exact` güven verilmez.');
  return out;
}

/** storyboard.md: "## S05 · …" başlıkları + sonraki `beat_id | bNN` satırı. */
export function parseStoryboard(md: string): LStoryboardRow[] {
  const rows: LStoryboardRow[] = [];
  let cur: LStoryboardRow | null = null;
  for (const line of md.split(/\r?\n/)) {
    const h = /^##\s+(S\d+[a-z]?)\b/i.exec(line);
    if (h) {
      cur = { id: h[1]!.toUpperCase() };
      rows.push(cur);
      continue;
    }
    const b = /`beat_id`\s*\|\s*(b\d+)/i.exec(line);
    if (b && cur && !cur.beat_id) cur.beat_id = b[1]!.toLowerCase();
  }
  return rows;
}

/** LAYOUT.md: `| S05 | 40–54 | 469–688 | … |` */
export function parsePlates(md: string): LPlateRow[] {
  const rows: LPlateRow[] = [];
  for (const line of md.split(/\r?\n/)) {
    const m = /^\|\s*(S\d+)\s*\|\s*(\d+)\s*[–-]\s*(\d+|END)[^|]*\|\s*(\d+)\s*[–-]\s*(\d+)\s*\|/.exec(line);
    if (m) rows.push({ scene: m[1]!, words: [Number(m[2]), m[3] === 'END' ? 9999 : Number(m[3])], frames: [Number(m[4]), Number(m[5])] });
  }
  return rows;
}

const readJson = (p: string): any => JSON.parse(readFileSync(p, 'utf8'));

export function locateRun(cfg: Config, channel: Channel, id: string, o: { at?: string; x?: string; y?: string; fps?: number }, log: (l: string) => void): number {
  if (o.at === undefined || Number.isNaN(Number(o.at))) fail('Kullanım: review locate <id> --at <saniye> [--x 0..1 --y 0..1]');
  const pd = productionDir(cfg, channel, id);
  const need = (f: string): string => (existsSync(join(pd, f)) ? join(pd, f) : fail(`${f} yok (${pd})`));
  const words = readJson(need('words.json')).words as LWord[];
  const sl = readJson(need('scene-list.json'));
  const intents = existsSync(join(pd, 'motion-intents.json')) ? (readJson(join(pd, 'motion-intents.json')).intents as LIntent[]) : [];
  const storyboard = existsSync(join(pd, 'storyboard.md')) ? parseStoryboard(readFileSync(join(pd, 'storyboard.md'), 'utf8')) : [];
  const rem = join(cfg.repoRoot, 'remotion', 'src', 'productions', id);
  const layout = join(rem, 'LAYOUT.md');
  const plates = existsSync(layout) ? parsePlates(readFileSync(layout, 'utf8')) : [];
  const sd = join(rem, 'scenes');
  const plateFiles = existsSync(sd) ? readdirSync(sd).filter((f) => f.endsWith('.tsx')).map((f) => `remotion/src/productions/${id}/scenes/${f}`) : [];
  const r = locate({ t: Number(o.at), x: o.x === undefined ? undefined : Number(o.x), y: o.y === undefined ? undefined : Number(o.y) }, { fps: o.fps ?? 30, words, blocks: sl.blocks as LBlock[], intents, storyboard, plates, plateFiles, kitBlockDir: 'remotion/src/cost-culture/kit/blocks' });
  log(JSON.stringify(r, null, 2));
  return 0;
}
