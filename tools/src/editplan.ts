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
  /** blur ile: sahne başında netten bulanığa yumuşak geçiş (ms) */
  blur_in_ms?: number;
  /** blur ile: sahne sonunda bulanıktan nete yumuşak geçiş (ms) */
  blur_out_ms?: number;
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
  /** Remotion kompozisyon kimliği (ör. GTA6Overlay); `cs motion render` bunu PNG dizisi olarak `file`'a render eder. */
  composition?: string;
}

/**
 * Müzik/SFX ipucu: anlatıma karışan ek ses (ör. kanal teması). `file` medya klasöründe audio/music/ ya da audio/sfx/ altında.
 * Başlangıç = words[at_word].start (anchor 'end' ise .end), zaman çizelgesine (intro + es) göre kaydırılmış.
 * Ya da `at_seconds`: video zamanında mutlak saniye (ör. intro müziği 0'da). İkisinden yalnız biri verilir.
 * `in` kaynak saniyesi; `duration` verilmezse video sonuna kadar.
 */
export interface MusicCue {
  id: string;
  file: string;
  at_word?: number;
  at_seconds?: number;
  anchor?: 'start' | 'end';
  in?: number;
  duration?: number;
  /** -40..6 dB, varsayılan 0 */
  gain_db?: number;
  fade_in_ms?: number;
  fade_out_ms?: number;
  /**
   * Kazanç otomasyonu: her adımda kazanç, words[at_word] (anchor 'end' ise bitişi) anında başlayarak `ms` içinde
   * doğrusal (dB) olarak `gain_db`'ye gider. Başlangıç kazancı `gain_db`'dir. Adımlar sıralı ve örtüşmesiz olmalı.
   */
  gain_ramps?: GainRamp[];
  /**
   * Otomatik ducking: anlatım konuşurken müzik yaklaşık bu kadar dB kısılır (sidechaincompress, anlatım yan zincir).
   * 6..40; verilmezse ducking yok. gain_db ve gain_ramps ile birlikte çalışır (önce kazanç, sonra ducking).
   */
  duck_db?: number;
}

export interface GainRamp {
  at_word: number;
  anchor?: 'start' | 'end';
  gain_db: number;
  ms: number;
}

export const MUSIC_DIRS = ['audio/music/', 'audio/sfx/'];
export const DUCK_MIN_DB = 6;
export const DUCK_MAX_DB = 40;

export interface Scene {
  id: string;
  /** words.json içinde kapsayıcı [ilk, son] kelime indeksi */
  words: [number, number];
  visual: Visual;
  note?: string;
}

/**
 * Anlatımda `before_word` kelimesinden hemen önce açılan ek sessizlik. Kesim anı `cut_at` (words.json saniyesi;
 * `cs pauses snap` ölçülen sessizliğin ortasını yazar), yoksa words[before_word-1].end. Whisper bitişleri gerçek
 * konuşmadan erken olabildiği için (son hece es'ten sonra çalar) gerçek kayıtta `cut_at` verilmelidir.
 */
export interface Pause {
  before_word: number;
  seconds: number;
  cut_at?: number;
}

/**
 * Çıktı profili (açık karar 25, 2026-11-27). Varsayılan `landscape-1080p` = önceki davranış (alan yoksa aynı).
 * `vertical-1080x1920`: türetilmiş tanıtım Short'u. Sahneler yine 1920×1080 içerik karesinde kurulur, sonra kare
 * 1080 genişliğe küçültülüp bulanık dolgunun ortasına konur (kırpma = zoom olurdu; v4 §1 "full frame, no zoom").
 */
export const OUTPUT_PROFILES = {
  'landscape-1080p': { width: 1920, height: 1080, max_seconds: null },
  'vertical-1080x1920': { width: 1080, height: 1920, max_seconds: 60 },
} as const;
export type OutputProfileName = keyof typeof OUTPUT_PROFILES;
export type OutputProfile = (typeof OUTPUT_PROFILES)[OutputProfileName];

export function outputProfileName(plan: Pick<EditPlan, 'output'> | undefined): OutputProfileName {
  return plan?.output?.profile ?? 'landscape-1080p';
}

export function outputProfile(plan: Pick<EditPlan, 'output'> | undefined): OutputProfile {
  return OUTPUT_PROFILES[outputProfileName(plan)];
}

export interface EditPlan {
  schema: typeof EDIT_PLAN_SCHEMA;
  production: string;
  /** çıktı profili; yoksa landscape-1080p */
  output?: { profile: OutputProfileName };
  /** prodüksiyon medya klasörüne göre, ör. audio/post/narration.wav */
  narration: string;
  /** son kelimeden sonra kalan süre (sn), varsayılan 0.5 */
  tail_seconds?: number;
  /** anlatımdan önce intro süresi (sn, 0–30); ilk sahnenin görüntüsü bu sürede de akar */
  intro_seconds?: number;
  /** anlatıma eklenen sessizlikler: `before_word` kelimesinden önce `seconds` sn (artan sıra) */
  pauses?: Pause[];
  overlay?: Overlay;
  music?: MusicCue[];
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
  if (plan.intro_seconds !== undefined && (!num(plan.intro_seconds) || plan.intro_seconds < 0 || plan.intro_seconds > 30)) problems.push('edit-plan.json: intro_seconds 0–30 olmalı');
  if (plan.output !== undefined) {
    const o = plan.output as unknown;
    const keys = o && typeof o === 'object' ? Object.keys(o) : [];
    const prof = (o as { profile?: unknown } | null)?.profile;
    if (!o || typeof o !== 'object' || keys.some((k) => k !== 'profile') || typeof prof !== 'string' || !Object.hasOwn(OUTPUT_PROFILES, prof)) {
      problems.push(`edit-plan.json: output.profile ${Object.keys(OUTPUT_PROFILES).join(' | ')} olmalı (başka alan yok)`);
    }
  }
  if (plan.pauses !== undefined) problems.push(...pauseProblems(plan.pauses).map((p) => `edit-plan.json: pauses: ${p}`));
  if (plan.overlay !== undefined) problems.push(...overlayProblems(plan.overlay).map((p) => `edit-plan.json: overlay: ${p}`));
  if (plan.music !== undefined) problems.push(...musicProblems(plan.music).map((p) => `edit-plan.json: music: ${p}`));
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
  if (o.composition !== undefined && (typeof o.composition !== 'string' || !/^[A-Za-z][A-Za-z0-9-]*$/.test(o.composition))) return [`composition Remotion kimliği olmalı (harf, rakam, -): ${String(o.composition)}`];
  return [];
}

function musicProblems(cues: MusicCue[]): string[] {
  if (!Array.isArray(cues)) return ['dizi olmalı'];
  const p: string[] = [];
  const ids = new Set<string>();
  cues.forEach((c, i) => {
    const w = `ipucu ${i}${c?.id ? ` (${c.id})` : ''}`;
    if (typeof c?.id !== 'string' || !c.id) p.push(`${w}: id yok`);
    else if (ids.has(c.id)) p.push(`${w}: id tekrarlanıyor`);
    else ids.add(c.id);
    const f = c?.file;
    if (typeof f !== 'string' || !f || !flatRel(f)) p.push(`${w}: file göreli ve düz olmalı`);
    else if (!MUSIC_DIRS.some((d) => f.startsWith(d))) p.push(`${w}: file yalnız ${MUSIC_DIRS.join(' ya da ')} altında olabilir`);
    if ((c?.at_word === undefined) === (c?.at_seconds === undefined)) p.push(`${w}: at_word ya da at_seconds'tan yalnız biri verilmeli`);
    else if (c.at_word !== undefined && (!Number.isInteger(c.at_word) || c.at_word < 0)) p.push(`${w}: at_word tam sayı olmalı`);
    else if (c.at_seconds !== undefined && (!num(c.at_seconds) || c.at_seconds < 0)) p.push(`${w}: at_seconds 0 ya da pozitif olmalı`);
    if (c?.at_seconds !== undefined && c.anchor !== undefined) p.push(`${w}: anchor yalnız at_word ile kullanılır`);
    if (c?.anchor !== undefined && c.anchor !== 'start' && c.anchor !== 'end') p.push(`${w}: anchor start | end olmalı`);
    if (c?.in !== undefined && (!num(c.in) || c.in < 0)) p.push(`${w}: in geçersiz`);
    if (c?.duration !== undefined && (!num(c.duration) || c.duration <= 0)) p.push(`${w}: duration geçersiz`);
    if (c?.gain_db !== undefined && (!num(c.gain_db) || c.gain_db < -40 || c.gain_db > 6)) p.push(`${w}: gain_db -40..6 olmalı`);
    for (const k of ['fade_in_ms', 'fade_out_ms'] as const) if (c?.[k] !== undefined && (!num(c[k]) || c[k]! < 0)) p.push(`${w}: ${k} geçersiz`);
    if (c?.duck_db !== undefined && (!num(c.duck_db) || c.duck_db < DUCK_MIN_DB || c.duck_db > DUCK_MAX_DB)) p.push(`${w}: duck_db ${DUCK_MIN_DB}..${DUCK_MAX_DB} olmalı`);
    if (c?.gain_ramps !== undefined) {
      if (!Array.isArray(c.gain_ramps)) p.push(`${w}: gain_ramps dizi olmalı`);
      else
        c.gain_ramps.forEach((r, j) => {
          const rw = `${w} gain_ramps ${j}`;
          if (!Number.isInteger(r?.at_word) || r.at_word < 0) p.push(`${rw}: at_word tam sayı olmalı`);
          if (r?.anchor !== undefined && r.anchor !== 'start' && r.anchor !== 'end') p.push(`${rw}: anchor start | end olmalı`);
          if (!num(r?.gain_db) || r.gain_db < -40 || r.gain_db > 6) p.push(`${rw}: gain_db -40..6 olmalı`);
          if (!num(r?.ms) || r.ms <= 0) p.push(`${rw}: ms pozitif olmalı`);
        });
    }
  });
  return p;
}

function pauseProblems(pauses: Pause[]): string[] {
  if (!Array.isArray(pauses)) return ['dizi olmalı'];
  const p: string[] = [];
  let prev = 0;
  pauses.forEach((x, i) => {
    if (!Number.isInteger(x?.before_word) || x.before_word < 1) p.push(`es ${i}: before_word 1 ya da büyük tam sayı olmalı`);
    else if (x.before_word <= prev) p.push(`es ${i}: before_word artan sırada olmalı (${x.before_word} ≤ ${prev})`);
    else prev = x.before_word;
    if (!num(x?.seconds) || x.seconds <= 0 || x.seconds > 10) p.push(`es ${i}: seconds 0–10 (0 hariç) olmalı`);
    if (x?.cut_at !== undefined && (!num(x.cut_at) || x.cut_at < 0)) p.push(`es ${i}: cut_at 0 ya da pozitif saniye olmalı`);
  });
  return p;
}

/**
 * Zaman çizelgesi: words.json zamanından video zamanına. Anlatım `intro` kadar geç başlar ve her es noktasında
 * (`at` = cut_at ?? words[before_word-1].end, words.json zamanı) `seconds` kadar sessizlik eklenir.
 * Tek tanım (render, sahneler, müzik, altyazı, overlay aynı sonucu kullanır):
 * - es öncesi son kelimenin video bitişi = kesim anı (`at`): sessizlik/başlık/sting konuşma gerçekten bitince başlar;
 * - es sonrası ilk kelimenin başlangıcı max(start, at) + es (whisper kelimeyi kesimden önce başlatsa bile).
 * Zaman tabanlı `start/end` (senaryo hizalı altyazı için) aynı kuralı uygular: kesimin öncesindeki kelime bitişi
 * (`prev_end` ≤ t ≤ at) `at`'e, kesim bölgesindeki başlangıç (t ≥ min(prev_end, at)) es sonrasına düşer.
 */
export interface Timeline {
  intro: number;
  cuts: { before_word: number; at: number; seconds: number; prev_end: number }[];
  /** words.json zamanındaki bir başlangıç anı → video zamanı */
  start(t: number): number;
  /** words.json zamanındaki bir bitiş anı → video zamanı */
  end(t: number): number;
}

export function timeline(plan: Pick<EditPlan, 'intro_seconds' | 'pauses'>, words: Word[]): { tl: Timeline; problems: string[] } {
  const problems: string[] = [];
  const cuts: Timeline['cuts'] = [];
  for (const p of plan.pauses ?? []) {
    const prev = words[p.before_word - 1];
    const next = words[p.before_word];
    if (!prev || !next) {
      problems.push(`es: before_word ${p.before_word} words.json dışında (1–${words.length - 1})`);
      continue;
    }
    const at = p.cut_at ?? prev.end;
    if (p.cut_at !== undefined && (at < prev.start || at > next.end)) {
      problems.push(`es ${p.before_word}: cut_at ${at} '${prev.w}' başlangıcı (${prev.start}) ile '${next.w}' bitişi (${next.end}) arasında olmalı`);
      continue;
    }
    const last = cuts.at(-1);
    if (last && at <= last.at) {
      problems.push(`es ${p.before_word}: kesim ${at} önceki kesimden (${last.at}) sonra olmalı`);
      continue;
    }
    cuts.push({ before_word: p.before_word, at: round3(at), seconds: p.seconds, prev_end: prev.end });
  }
  const intro = plan.intro_seconds ?? 0;
  const tl: Timeline = {
    intro,
    cuts,
    start: (t) => {
      let v = t;
      let d = intro;
      for (const c of cuts) if (t >= Math.min(c.prev_end, c.at)) {
        d += c.seconds;
        v = Math.max(v, c.at);
      }
      return round3(v + d);
    },
    end: (t) => {
      let v = t;
      let d = intro;
      for (const c of cuts) {
        if (t > Math.max(c.prev_end, c.at)) d += c.seconds;
        else if (t >= c.prev_end) v = c.at;
      }
      return round3(v + d);
    },
  };
  return { tl, problems };
}

/** Kelimeleri video zamanına çevirir. Kayma kelime indeksine göre: before_word ≤ i olan her es + intro; kesim kelimeleri `at`'e oturur. */
export function timelineWords(plan: Pick<EditPlan, 'intro_seconds' | 'pauses'>, words: Word[]): { words: Word[]; problems: string[] } {
  const { tl, problems } = timeline(plan, words);
  if (problems.length) return { words: [], problems };
  const out = words.map((w, i) => {
    const d = tl.intro + tl.cuts.reduce((a, c) => a + (c.before_word <= i ? c.seconds : 0), 0);
    let start = w.start;
    let end = w.end;
    for (const c of tl.cuts) {
      if (i === c.before_word - 1) end = c.at;
      if (i === c.before_word) {
        start = Math.max(start, c.at);
        end = Math.max(end, start);
      }
    }
    return { ...w, start: round3(start + d), end: round3(end + d) };
  });
  return { words: out, problems };
}

/** captions.json'a yazılan ve overlay-props'un karşılaştırdığı zaman çizelgesi imzası. */
export function timelineSignature(plan: Pick<EditPlan, 'intro_seconds' | 'pauses'>): { intro_seconds: number; pauses: Pause[] } {
  return {
    intro_seconds: plan.intro_seconds ?? 0,
    pauses: (plan.pauses ?? []).map(({ before_word, seconds, cut_at }) => ({ before_word, seconds, ...(cut_at !== undefined ? { cut_at } : {}) })),
  };
}

export interface MusicTiming {
  id: string;
  file: string;
  /** video zamanında başlangıç (sn) */
  start: number;
  in: number;
  duration: number;
  gain_db: number;
  fade_in: number;
  fade_out: number;
  /** kazanç adımları; `at` ipucu başlangıcına göre saniye */
  ramps?: { at: number; dur: number; gain_db: number }[];
  /** anlatım altında kısma (dB); yoksa ducking yok */
  duck_db?: number;
}

/** Müzik ipuçlarını video zamanına çevirir (words.json zamanı verilir; intro + es burada uygulanır); süre video sonunda kırpılır. */
export function musicTimings(plan: EditPlan, words: Word[], total: number): { cues: MusicTiming[]; problems: string[] } {
  const tw = timelineWords(plan, words);
  if (tw.problems.length) return { cues: [], problems: tw.problems };
  const problems: string[] = [];
  const cues: MusicTiming[] = [];
  for (const c of plan.music ?? []) {
    let start: number;
    if (c.at_seconds !== undefined) start = round3(c.at_seconds);
    else {
      const w = tw.words[c.at_word!];
      if (!w) {
        problems.push(`müzik ${c.id}: at_word ${c.at_word} words.json dışında`);
        continue;
      }
      start = round3(c.anchor === 'end' ? w.end : w.start);
    }
    const room = round3(total - start);
    if (room <= 0) {
      problems.push(`müzik ${c.id}: başlangıç video sonunda ya da sonrasında`);
      continue;
    }
    const duration = round3(Math.min(c.duration ?? room, room));
    const fade_in = (c.fade_in_ms ?? 0) / 1000;
    const fade_out = (c.fade_out_ms ?? 0) / 1000;
    if (fade_in + fade_out > duration) problems.push(`müzik ${c.id}: fade süreleri ipucu süresini aşıyor`);
    let ramps: MusicTiming['ramps'];
    if (c.gain_ramps?.length) {
      ramps = [];
      let free = 0;
      for (const [j, r] of c.gain_ramps.entries()) {
        const rw = tw.words[r.at_word];
        if (!rw) {
          problems.push(`müzik ${c.id} gain_ramps ${j}: at_word ${r.at_word} words.json dışında`);
          continue;
        }
        const at = round3((r.anchor === 'end' ? rw.end : rw.start) - start);
        const dur = r.ms / 1000;
        if (at < free) problems.push(`müzik ${c.id} gain_ramps ${j}: önceki adımla örtüşüyor ya da ipucu başından önce`);
        if (at + dur > duration) problems.push(`müzik ${c.id} gain_ramps ${j}: ipucu süresini aşıyor`);
        free = at + dur;
        ramps.push({ at, dur, gain_db: r.gain_db });
      }
    }
    cues.push({ id: c.id, file: c.file, start, in: c.in ?? 0, duration, gain_db: c.gain_db ?? 0, fade_in, fade_out, ...(ramps ? { ramps } : {}), ...(c.duck_db !== undefined ? { duck_db: c.duck_db } : {}) });
  }
  return { cues, problems };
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
  for (const k of ['blur_in_ms', 'blur_out_ms'] as const) {
    if (v[k] === undefined) continue;
    if (v.blur === undefined) p.push(`${k} yalnız blur ile kullanılır`);
    else if (!num(v[k]) || v[k]! <= 0) p.push(`${k} pozitif olmalı`);
  }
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

/**
 * Sahneler kelimeleri sırayla, boşluksuz ve eksiksiz kapsamalı. Zaman çizelgesi bitişiktir. `words` words.json
 * zamanıdır; intro ve es'ler burada uygulanır. İlk sahne 0'da başlar (intro onun görüntüsü üzerinde akar).
 * Es kelimesiyle başlayan sahne es'in başında (words'[k-1].end) başlar: sessizlik o sahnenin üstüne düşer.
 */
export function sceneTimings(plan: EditPlan, raw: Word[]): { timings: Timing[]; total: number; problems: string[] } {
  const tw = timelineWords(plan, raw);
  if (tw.problems.length) return { timings: [], total: 0, problems: tw.problems };
  const words = tw.words;
  const pauseAt = new Set((plan.pauses ?? []).map((p) => p.before_word));
  const problems: string[] = [];
  let expect = 0;
  for (const s of plan.scenes) {
    if (s.words[0] !== expect) problems.push(`sahne ${s.id}: words ${expect}'dan başlamalı (${s.words[0]})`);
    expect = s.words[1] + 1;
  }
  if (expect !== words.length) problems.push(`sahneler ${words.length} kelimenin tamamını kapsamalı (son indeks ${expect - 1})`);
  if (problems.length) return { timings: [], total: 0, problems };
  const tail = plan.tail_seconds ?? 0.5;
  const starts = plan.scenes.map((s, i) => {
    const k = s.words[0];
    if (i === 0) return 0;
    return pauseAt.has(k) ? words[k - 1]!.end : words[k]!.start;
  });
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
