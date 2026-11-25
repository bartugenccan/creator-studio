/**
 * edit-plan.json ve words.json sözleşmeleri (docs/edit-plan.md).
 * Zamanlama yalnız transkriptin kelime zaman damgalarından gelir (plan §2.4): sahneler
 * kelime aralığı verir, başlangıç/bitiş buradan hesaplanır.
 */
import { join } from 'node:path';
import { fileExists, readJson } from './util.ts';

export const EDIT_PLAN_SCHEMA = 'creator-studio/edit-plan@1';
export const WORDS_SCHEMA = 'creator-studio/words@1';

export interface Word {
  w: string;
  start: number;
  end: number;
  p?: number;
}

export interface WordsFile {
  schema: typeof WORDS_SCHEMA;
  /** prodüksiyon medya klasörüne göre, ör. audio/raw/take1.wav */
  audio: string;
  audio_sha256: string;
  model?: string;
  language?: string;
  words: Word[];
}

/** İç (dış hak gerektirmeyen) görsel türleri. Listede olmayan her tür dış klip sayılır (kapalı-güvenli). */
export const INTERNAL_VISUALS = ['own', 'color'] as const;
/** `own` dosyaları yalnız bu klasörlerde olabilir (prodüksiyon medya klasörüne göre). */
export const OWN_DIRS = ['motion/', 'graphics/'];

/**
 * Görsel: `clip` (dış görüntü: asset_id + kaynak saniyesi `in`), `own` (kendi üretimimiz: motion/ ya da
 * graphics/ altındaki dosya), `color` (düz renk). Bilinmeyen tür dış klip sayılır.
 */
export interface Visual {
  type: string;
  asset_id?: string;
  in?: number;
  file?: string;
  color?: string;
  /** clip/own: sabit yakınlaştırma (1–3), `anchor` yönünde kırpılır (ör. köşedeki HUD'u kadraj dışı bırakmak için) */
  zoom?: number;
  anchor?: Anchor;
  /** clip/own: sahne boyunca [başlangıç, bitiş] yakınlaştırma (yavaş itme), 1–3 */
  push?: [number, number];
  /** clip/own: E1-b 2.39:1 letterbox çubukları (üst/alt siyah) */
  letterbox?: boolean;
  /** clip/own: `in` anındaki kare sahne boyunca dondurulur */
  freeze?: boolean;
  /** clip/own: odak dışı (defocus) — Gauss bulanıklığı sigma, 1–40 */
  blur?: number;
}

export const ANCHORS = {
  center: [0.5, 0.5], left: [0, 0.5], right: [1, 0.5], top: [0.5, 0], bottom: [0.5, 1],
  'top-left': [0, 0], 'top-right': [1, 0], 'bottom-left': [0, 1], 'bottom-right': [1, 1],
} as const;
export type Anchor = keyof typeof ANCHORS;

/**
 * Tüm videonun üstüne binen saydam katman (Remotion çıktısı: altyazı, kartlar, etiketler).
 * `file` prodüksiyon medya klasöründe motion/ altında: PNG dizisi deseni (ör. motion/overlay/element-%05d.png,
 * 0'dan başlar) ya da alfa kanallı .mov/.webm. Kare sayısı videonunkinden az olamaz.
 */
export interface Overlay {
  file: string;
}

export interface Scene {
  id: string;
  /** words.json içinde kapsayıcı [ilk, son] kelime indeksi */
  words: [number, number];
  visual: Visual;
  note?: string;
}

export interface EditPlan {
  schema: typeof EDIT_PLAN_SCHEMA;
  production: string;
  /** prodüksiyon medya klasörüne göre, ör. audio/post/narration.wav */
  narration: string;
  /** son kelimeden sonra kalan süre (sn), varsayılan 0.5 */
  tail_seconds?: number;
  overlay?: Overlay;
  scenes: Scene[];
}

export interface Timing {
  id: string;
  start: number;
  end: number;
  duration: number;
}

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function loadWords(prodDir: string): { words?: WordsFile; problems: string[] } {
  const p = join(prodDir, 'words.json');
  if (!fileExists(p)) return { problems: ['words.json yok'] };
  let w: WordsFile;
  try {
    w = readJson<WordsFile>(p);
  } catch (e) {
    return { problems: [`words.json okunamadı: ${(e as Error).message}`] };
  }
  const problems: string[] = [];
  if (w.schema !== WORDS_SCHEMA) problems.push(`words.json: schema '${String(w.schema)}' ≠ '${WORDS_SCHEMA}'`);
  if (typeof w.audio !== 'string' || !w.audio.startsWith('audio/raw/')) problems.push('words.json: audio alanı audio/raw/ altında bir dosya olmalı');
  if (typeof w.audio_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(w.audio_sha256)) problems.push('words.json: audio_sha256 geçersiz');
  if (!Array.isArray(w.words) || w.words.length === 0) problems.push('words.json: words boş');
  else {
    let prevStart = -1;
    w.words.forEach((x, i) => {
      if (typeof x?.w !== 'string' || !num(x.start) || !num(x.end) || x.end < x.start) problems.push(`words.json: kelime ${i} geçersiz`);
      else if (x.start < prevStart) problems.push(`words.json: kelime ${i} zaman sırası bozuk`);
      else prevStart = x.start;
    });
  }
  return problems.length ? { problems } : { words: w, problems };
}

export function loadEditPlan(prodDir: string): { plan?: EditPlan; problems: string[] } {
  const p = join(prodDir, 'edit-plan.json');
  if (!fileExists(p)) return { problems: ['edit-plan.json yok'] };
  let plan: EditPlan;
  try {
    plan = readJson<EditPlan>(p);
  } catch (e) {
    return { problems: [`edit-plan.json okunamadı: ${(e as Error).message}`] };
  }
  const problems: string[] = [];
  if (plan.schema !== EDIT_PLAN_SCHEMA) problems.push(`edit-plan.json: schema '${String(plan.schema)}' ≠ '${EDIT_PLAN_SCHEMA}'`);
  if (typeof plan.narration !== 'string' || !plan.narration.startsWith('audio/post/')) problems.push('edit-plan.json: narration audio/post/ altında olmalı');
  if (plan.tail_seconds !== undefined && (!num(plan.tail_seconds) || plan.tail_seconds < 0 || plan.tail_seconds > 10)) problems.push('edit-plan.json: tail_seconds 0–10 olmalı');
  if (plan.overlay !== undefined) problems.push(...overlayProblems(plan.overlay).map((p) => `edit-plan.json: overlay: ${p}`));
  if (!Array.isArray(plan.scenes) || plan.scenes.length === 0) problems.push('edit-plan.json: scenes boş');
  else {
    const ids = new Set<string>();
    plan.scenes.forEach((s, i) => {
      const where = `edit-plan.json: sahne ${i}${s?.id ? ` (${s.id})` : ''}`;
      if (typeof s?.id !== 'string' || !s.id) problems.push(`${where}: id yok`);
      else if (ids.has(s.id)) problems.push(`${where}: id tekrarlanıyor`);
      else ids.add(s.id);
      if (!Array.isArray(s?.words) || s.words.length !== 2 || !s.words.every((n) => Number.isInteger(n) && n >= 0) || s.words[0] > s.words[1]) {
        problems.push(`${where}: words [ilk, son] tam sayı aralığı olmalı`);
      }
      if (!s?.visual || typeof s.visual.type !== 'string') problems.push(`${where}: visual.type yok`);
      else problems.push(...visualProblems(s.visual).map((p) => `${where}: ${p}`));
    });
  }
  return problems.length ? { problems } : { plan, problems };
}

const flatRel = (f: string): boolean => !(f.includes('..') || f.includes('\\') || f.startsWith('/') || /^[a-zA-Z]:/.test(f));

export const OVERLAY_SEQ_RE = /%0[1-9]d\.png$/;

function overlayProblems(o: Overlay): string[] {
  const f = o?.file;
  if (typeof f !== 'string' || !f) return ['file yok'];
  if (!flatRel(f)) return [`file göreli ve düz olmalı: ${f}`];
  if (!f.startsWith('motion/')) return [`file yalnız motion/ altında olabilir: ${f}`];
  if (!OVERLAY_SEQ_RE.test(f) && !/\.(mov|webm)$/i.test(f)) return [`file PNG dizisi deseni (…%05d.png) ya da .mov/.webm olmalı: ${f}`];
  return [];
}

const zoomOk = (n: unknown): boolean => num(n) && n >= 1 && n <= 3;

/** clip ve own için ortak çerçeve seçenekleri. */
function framingProblems(v: Visual): string[] {
  const p: string[] = [];
  if (v.zoom !== undefined && !zoomOk(v.zoom)) p.push('zoom 1–3 olmalı');
  if (v.anchor !== undefined && !Object.hasOwn(ANCHORS, v.anchor)) p.push(`anchor geçersiz (${Object.keys(ANCHORS).join(' | ')})`);
  if (v.push !== undefined && !(Array.isArray(v.push) && v.push.length === 2 && v.push.every(zoomOk))) p.push('push [başlangıç, bitiş] 1–3 olmalı');
  if (v.push !== undefined && v.zoom !== undefined) p.push('zoom ve push birlikte kullanılamaz');
  if (v.letterbox !== undefined && typeof v.letterbox !== 'boolean') p.push('letterbox true/false olmalı');
  if (v.freeze !== undefined && typeof v.freeze !== 'boolean') p.push('freeze true/false olmalı');
  if (v.blur !== undefined && !(num(v.blur) && v.blur >= 1 && v.blur <= 40)) p.push('blur (sigma) 1–40 olmalı');
  return p;
}

function visualProblems(v: Visual): string[] {
  if (v.type !== 'color') {
    const fp = framingProblems(v);
    if (fp.length) return fp;
  }
  switch (v.type) {
    case 'color':
      return typeof v.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.color) ? [] : ['color #RRGGBB olmalı'];
    case 'own': {
      const f = v.file;
      if (typeof f !== 'string' || !f) return ['own.file yok'];
      if (f.includes('..') || f.includes('\\') || f.startsWith('/') || /^[a-zA-Z]:/.test(f)) return [`own.file göreli ve düz olmalı: ${f}`];
      if (!OWN_DIRS.some((d) => f.startsWith(d))) return [`own.file yalnız ${OWN_DIRS.join(' ya da ')} altında olabilir (dış görüntü clip + asset_id ister): ${f}`];
      if (v.in !== undefined && (!num(v.in) || v.in < 0)) return ['own.in geçersiz'];
      return [];
    }
    default: {
      // clip ve bilinmeyen her tür: dış görüntü — asset_id zorunlu.
      const p: string[] = [];
      if (v.type !== 'clip') p.push(`bilinmeyen görsel türü '${v.type}' dış klip sayılır`);
      if (typeof v.asset_id !== 'string' || !v.asset_id) p.push('dış klip asset_id olmadan kullanılamaz');
      if (!num(v.in) || v.in < 0) p.push('clip.in (kaynak saniyesi) yok ya da geçersiz');
      return p;
    }
  }
}

/** Sahneler kelimeleri sırayla, boşluksuz ve eksiksiz kapsamalı. Zaman çizelgesi bitişiktir. */
export function sceneTimings(plan: EditPlan, words: Word[]): { timings: Timing[]; total: number; problems: string[] } {
  const problems: string[] = [];
  let expect = 0;
  for (const s of plan.scenes) {
    if (s.words[0] !== expect) problems.push(`sahne ${s.id}: words ${expect}'dan başlamalı (${s.words[0]})`);
    expect = s.words[1] + 1;
  }
  if (expect !== words.length) problems.push(`sahneler ${words.length} kelimenin tamamını kapsamalı (son indeks ${expect - 1})`);
  if (problems.length) return { timings: [], total: 0, problems };
  const tail = plan.tail_seconds ?? 0.5;
  const starts = plan.scenes.map((s, i) => (i === 0 ? 0 : words[s.words[0]]!.start));
  const total = round3(words.at(-1)!.end + tail);
  const timings = plan.scenes.map((s, i) => {
    const start = round3(starts[i]!);
    const end = round3(i + 1 < starts.length ? starts[i + 1]! : total);
    return { id: s.id, start, end, duration: round3(end - start) };
  });
  for (const t of timings) if (t.duration <= 0) problems.push(`sahne ${t.id}: süre sıfır ya da negatif`);
  return { timings, total, problems };
}

export const round3 = (n: number): number => Math.round(n * 1000) / 1000;

/** "12.5", "01:02.5", "00:01:02.5" → saniye. Geçersizse NaN. */
export function parseTime(t: string): number {
  const s = t.trim();
  if (!s) return NaN;
  const parts = s.split(':');
  if (parts.length > 3 || !parts.every((p) => /^\d+(\.\d+)?$/.test(p))) return NaN;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}
