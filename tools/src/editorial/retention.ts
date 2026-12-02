/**
 * cs retention <id>: izleyici tutma eğrisinden açılış kaybı, ani düşüş ve kademeli düşüş; zaman kodları words.json,
 * storyboard ve edit-plan'a eşlenir. Uyarlama: youtube-agent-skill `retention.py` (MIT, bkz. NOTICE.md).
 *
 * Ağ yok, OAuth yok, state.json'a yazmaz. Girdi: Studio'dan indirilen CSV ya da `cs analytics` anlık görüntüsü (JSON).
 * Çıktı stdout; dosya yalnız --out ile. Sentetik veri --out ile productions/ altına yazılamaz.
 *
 * Studio CSV sütun düzeni gerçek bir dışa aktarımla DOĞRULANMADI [belirsiz]: ayrıştırıcı başlıktan sütun arar, eksen
 * belirsizse tahmin etmez, --axis ister. Eşikler bu aracın varsayılanlarıdır; kanal kıyası ya da YouTube ölçütü değildir.
 * Ani düşüş videonun KENDİ eğrisine göre bulunur. Hiçbir bulgu neden kanıtı değildir.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { findPhrase } from '../chapters.ts';
import { parseCsv } from '../csv.ts';
import { type EditPlan, type Word, loadEditPlan, loadWords, musicTimings, sceneTimings, timelineWords } from '../editplan.ts';
import { formatProfile } from '../formats.ts';
import { type Config, isWithinOrEqual, productionDir } from '../paths.ts';
import { type AnalyticsSnapshot, type RetentionPoint, retentionAt } from '../publish/analytics.ts';
import { loadState } from '../state.ts';
import { fail, fileExists, writeFileAtomic } from '../util.ts';

export type Axis = 'percent' | 'seconds';

/** Format başına araç varsayılanları (Short için uzun video eşikleri kullanılmaz). */
export const RETENTION_PARAMS = {
  long: { opening: 30, step: 5, cliffMin: 0.03, cliffFactor: 3, cliffMaxSpan: 20, window: 30, near: 4 },
  short: { opening: 3, step: 1, cliffMin: 0.05, cliffFactor: 2.5, cliffMaxSpan: 5, window: 10, near: 1.5 },
} as const;
export type RetentionParams = (typeof RETENTION_PARAMS)['long' | 'short'];

export interface Sample {
  t: number;
  watch: number;
}

const cellNumber = (c: string): number | null => {
  const s = c.trim().replace(/%/g, '');
  const clock = /^(?:(\d+):)?(\d{1,2}):(\d{2}(?:\.\d+)?)$/.exec(s);
  if (clock) return Number(clock[1] ?? 0) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
  // "85,3" ondalık virgül; "1,234" binlik değil (oran sütununda beklenmez)
  const n = Number(/^-?\d+,\d+$/.test(s) ? s.replace(',', '.') : s);
  return s !== '' && Number.isFinite(n) ? n : null;
};

export interface ParsedCsv {
  samples: Sample[];
  axis: Axis;
  synthetic: boolean;
  notes: string[];
}

export function parseRetentionCsv(text: string, opts: { axis?: Axis; duration?: number } = {}): ParsedCsv {
  const synthetic = /^\s*#.*(synthetic|sentetik)/im.test(text);
  const rows = parseCsv(text.split(/\r?\n/).filter((l) => !l.trim().startsWith('#')).join('\n'));
  if (!rows.length) fail('CSV boş.');
  const hasHeader = rows[0]!.every((c) => cellNumber(c) === null);
  const header = hasHeader ? rows[0]!.map((h) => h.trim().toLowerCase()) : [];
  const notes: string[] = [];
  let xi = header.findIndex((h) => /position|elapsed|time|konum|süre|saniye|second/.test(h));
  let yi = header.findIndex((h, i) => i !== xi && /absolute|mutlak/.test(h));
  if (yi < 0) yi = header.findIndex((h, i) => i !== xi && /retention|watch|izleyici|tutma/.test(h) && !/relative|göreli/.test(h));
  if (hasHeader && (xi < 0 || yi < 0)) {
    if (header.length !== 2) fail(`CSV sütunları tanınmadı: ${header.join(' | ')} (konum ve mutlak tutma sütunu gerekli)`);
    xi = 0;
    yi = 1;
    notes.push(`sütun adları tanınmadı (${header.join(' | ')}); ilk sütun konum, ikinci tutma sayıldı`);
  }
  if (!hasHeader) {
    if (rows[0]!.length !== 2) fail('Başlıksız CSV tam iki sütun olmalı (konum, tutma).');
    xi = 0;
    yi = 1;
  }
  const body = hasHeader ? rows.slice(1) : rows;
  const pairs: [number, number][] = [];
  for (const r of body) {
    const x = cellNumber(r[xi] ?? '');
    const y = cellNumber(r[yi] ?? '');
    if (x !== null && y !== null) pairs.push([x, y]);
  }
  if (pairs.length < 8) fail(`En az 8 veri noktası gerekli; okunan: ${pairs.length}.`);
  pairs.sort((a, b) => a[0] - b[0]);

  const xHead = header[xi] ?? '';
  const clock = body.some((r) => /\d:\d{2}/.test(r[xi] ?? ''));
  const axis: Axis | null =
    opts.axis ?? (clock || /second|saniye|\(s\)/.test(xHead) ? 'seconds' : /%|percent|ratio|yüzde/.test(xHead) || body.some((r) => /%/.test(r[xi] ?? '')) ? 'percent' : null);
  if (!axis) fail('Konum ekseni belirsiz (yüzde mi saniye mi?): --axis percent|seconds ver.');
  const xs = pairs.map((p) => p[0]);
  // Yüzde ekseni 0–1 oran olarak da gelebilir.
  const xScale = axis === 'percent' ? (Math.max(...xs) <= 1.001 ? 1 : 100) : 1;
  if (axis === 'percent' && !opts.duration) fail('Yüzde ekseni için video süresi gerekli: --duration <sn> (ya da words.json olan prodüksiyon).');
  if (axis === 'percent' && Math.max(...xs) > 100.5) fail('--axis percent ama konum 100\'ü aşıyor.');
  const yMax = Math.max(...pairs.map((p) => p[1]));
  const yScale = yMax <= 3 ? 1 : 100;
  notes.push(`tutma değerleri ${yScale === 1 ? '0–1 oran' : 'yüzde'} olarak okundu`);
  const samples = pairs.map(([x, y]) => ({ t: axis === 'percent' ? (x / xScale) * opts.duration! : x, watch: y / yScale }));
  return { samples, axis, synthetic, notes };
}

export interface Segment {
  from: number;
  to: number;
  /** izleyici oranı kaybı (0–1) */
  lost: number;
}

export interface Analysis {
  duration: number;
  start: number;
  end: number;
  opening: { seconds: number; lost: number; ratePerSec: number; bodyRatePerSec: number };
  cliffs: Segment[];
  /** ani düşüş olmadan, videonun geri kalanına göre hızlı kayıp */
  slides: Segment[];
  rises: Segment[];
  /** açılış sonrası kayıp: toplam ve ani düşüşler dışındaki (kademeli) kısım */
  body: { lost: number; gradualLost: number; gradualPer10s: number };
}

const median = (a: number[]): number => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export function analyzeRetention(samples: Sample[], duration: number, p: RetentionParams): Analysis {
  if (!(duration > 0)) fail('süre pozitif olmalı');
  const points: RetentionPoint[] = samples.map((s) => ({ ratio: s.t / duration, watch: s.watch, relative: null }));
  const at = (t: number): number => retentionAt(points, t / duration);
  // Adım, verinin kendi aralığından ince olamaz.
  const gap = median(samples.slice(1).map((s, i) => s.t - samples[i]!.t));
  const step = Math.max(p.step, gap);
  const lastT = Math.min(duration, samples.at(-1)!.t);
  const openEnd = Math.min(p.opening, lastT / 2);

  // Açılış içi ani düşüşler de bulunsun diye ızgara 0'dan başlar; taban oran açılış sonrasından hesaplanır.
  const grid: Segment[] = [];
  for (let t = samples[0]!.t; t < lastT - 1e-6; t += step) {
    const to = Math.min(lastT, t + step);
    grid.push({ from: t, to, lost: at(t) - at(to) });
  }
  const rate = (s: Segment): number => s.lost / (s.to - s.from || 1);
  const after = grid.filter((s) => s.from >= openEnd - 1e-6);
  const base = Math.max(0, median(after.map(rate)));
  // Alt sınır bitişik hızlı adımlar BİRLEŞTİKTEN sonra uygulanır; adım başına küçük taban yavaş damlamayı eler.
  const fast = (s: Segment): boolean => s.lost >= p.cliffMin / 4 && rate(s) >= base * p.cliffFactor;

  const merge = (list: Segment[]): Segment[] =>
    list.reduce<Segment[]>((out, s) => {
      const prev = out.at(-1);
      if (prev && Math.abs(prev.to - s.from) < 1e-6) {
        prev.to = s.to;
        prev.lost += s.lost;
      } else out.push({ ...s });
      return out;
    }, []);
  const cliffs = merge(after.filter(fast))
    // Uzun süren hızlı kayıp "ani" değildir; kademeli düşüş tarafında raporlanır.
    .filter((s) => s.lost >= p.cliffMin - 1e-9 && s.to - s.from <= Math.max(p.cliffMaxSpan, step) + 1e-6)
    .sort((a, b) => b.lost - a.lost);

  const calm = after.filter((s) => !cliffs.some((c) => s.from >= c.from - 1e-6 && s.to <= c.to + 1e-6));
  const gradualLost = calm.reduce((n, s) => n + Math.max(0, s.lost), 0);
  const calmTime = calm.reduce((n, s) => n + s.to - s.from, 0);
  const overall = calmTime ? gradualLost / calmTime : 0;
  const slides: Segment[] = [];
  for (let from = openEnd; from < lastT - step; from += p.window) {
    const seg = calm.filter((s) => s.from >= from - 1e-6 && s.from < from + p.window - 1e-6);
    const time = seg.reduce((n, s) => n + s.to - s.from, 0);
    const lost = seg.reduce((n, s) => n + Math.max(0, s.lost), 0);
    if (time >= p.window / 2 && lost >= p.cliffMin && overall > 0 && lost / time >= overall * 1.4) slides.push({ from: seg[0]!.from, to: seg.at(-1)!.to, lost });
  }

  const openLost = at(samples[0]!.t) - at(openEnd);
  return {
    duration,
    start: samples[0]!.watch,
    end: at(lastT),
    opening: { seconds: openEnd, lost: openLost, ratePerSec: openLost / (openEnd - samples[0]!.t || 1), bodyRatePerSec: base },
    cliffs,
    slides: merge(slides),
    rises: merge(grid.filter((s) => s.lost <= -p.cliffMin / 2)),
    body: { lost: at(openEnd) - at(lastT), gradualLost, gradualPer10s: overall * 10 },
  };
}

// ---------- eşleme ----------

export interface Beat {
  id: string;
  start: number;
  end: number;
  /** storyboard alanları (varsa) */
  fields: Record<string, string>;
}

/** `## S01 · …` bölümleri ve `| Alan | İçerik |` satırları. */
export function storyboardScenes(md: string): { id: string; fields: Record<string, string> }[] {
  const out: { id: string; fields: Record<string, string> }[] = [];
  let cur: (typeof out)[number] | null = null;
  for (const line of md.split(/\r?\n/)) {
    const h = /^##\s+(S\d+[a-z]?)\b/i.exec(line);
    if (h) {
      cur = { id: h[1]!, fields: {} };
      out.push(cur);
      continue;
    }
    if (/^##\s/.test(line)) cur = null;
    const row = /^\|\s*(Anlatım|Görüntü|Kamera\/hareket|Grafik|Ses|Süre|Geçiş)\s*\|\s*(.*?)\s*\|\s*$/.exec(line);
    if (cur && row) cur.fields[row[1]!] = row[2]!;
  }
  return out;
}

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

/** Storyboard sahnelerini "Anlatım" alıntısının ilk kelimeleriyle video zamanına yerleştirir (chapters.ts eşleşmesi). */
export function storyboardBeats(md: string, words: Word[], total: number): { beats: Beat[]; unmatched: string[] } {
  const spoken = words.map((w) => norm(w.w));
  const found: { id: string; start: number; fields: Record<string, string> }[] = [];
  const unmatched: string[] = [];
  let from = 0;
  for (const s of storyboardScenes(md)) {
    const quote = /["“]([^"”]+)["”]/.exec(s.fields['Anlatım'] ?? '')?.[1];
    const phrase = (quote ?? '').split(/\s+/).map(norm).filter(Boolean).slice(0, 5);
    const i = phrase.length ? findPhrase(spoken, phrase, from) : -1;
    if (i < 0) {
      unmatched.push(s.id);
      continue;
    }
    from = i + 1;
    found.push({ id: s.id, start: words[i]!.start, fields: s.fields });
  }
  return { beats: found.map((f, i) => ({ ...f, end: found[i + 1]?.start ?? total })), unmatched };
}

export interface Context {
  words: Word[];
  beats: Beat[];
  beatSource: 'storyboard' | 'edit-plan' | null;
  music: { id: string; start: number; end: number }[];
  notes: string[];
}

export function loadContext(dir: string, duration: number): Context {
  const ctx: Context = { words: [], beats: [], beatSource: null, music: [], notes: [] };
  const w = loadWords(dir);
  if (!w.words) {
    ctx.notes.push(`transkript eşlemesi yok: ${w.problems[0]}`);
    return ctx;
  }
  ctx.words = w.words.words;
  const ep = loadEditPlan(dir);
  let plan: EditPlan | null = ep.plan && !ep.problems.length ? ep.plan : null;
  if (plan) {
    const tw = timelineWords(plan, w.words.words);
    if (tw.problems.length) {
      ctx.notes.push(`kurgu zaman çizelgesi uygulanamadı: ${tw.problems[0]}`);
      plan = null;
    } else ctx.words = tw.words;
  }
  if (!plan) ctx.notes.push('edit-plan.json yok ya da geçersiz: zamanlar ham kayıt zamanıdır (intro/es kayması olabilir)');
  const sb = join(dir, 'storyboard.md');
  if (fileExists(sb)) {
    const r = storyboardBeats(readFileSync(sb, 'utf8'), ctx.words, duration);
    if (r.beats.length) {
      ctx.beats = r.beats;
      ctx.beatSource = 'storyboard';
      if (r.unmatched.length) ctx.notes.push(`anlatımda eşleşmeyen storyboard sahnesi: ${r.unmatched.join(', ')}`);
    }
  }
  if (plan) {
    const st = sceneTimings(plan, w.words.words);
    if (!ctx.beats.length && !st.problems.length) {
      ctx.beats = st.timings.map((t) => ({ id: t.id, start: t.start, end: t.end, fields: {} }));
      ctx.beatSource = 'edit-plan';
    }
    if (!st.problems.length) {
      const m = musicTimings(plan, w.words.words, st.total);
      if (!m.problems.length) ctx.music = m.cues.map((c) => ({ id: c.id, start: c.start, end: c.start + c.duration }));
      if (Math.abs(st.total - duration) > 2) ctx.notes.push(`kurgu planı süresi (${st.total.toFixed(1)} sn) verilen süreden (${duration.toFixed(1)} sn) farklı; eşleme yaklaşık`);
    }
  }
  return ctx;
}

export interface Diagnosis {
  said: string;
  beat: Beat | null;
  observations: string[];
  tries: string[];
}

export function diagnose(seg: Segment, ctx: Context, p: RetentionParams, opening: boolean): Diagnosis {
  // İzleyici düşüşten biraz önce duyduğu/gördüğü şeye tepki verir: pencere geriye doğru geniş.
  const lo = Math.max(0, seg.from - p.near);
  const hi = opening ? seg.to : seg.to + p.near / 2;
  const inside = ctx.words.filter((w) => w.end > lo && w.start < hi);
  const text = inside.map((w) => w.w).join(' ');
  const beat = ctx.beats.filter((b) => b.start <= seg.from + 1e-6).at(-1) ?? ctx.beats[0] ?? null;
  const observations: string[] = [];
  const tries: string[] = [];
  if (opening) tries.push('ilk cümle ve ilk kareyi birlikte incele: başlığın vaadi ilk saniyelerde doğrulanıyor mu? (cs hooks, cs packaging)');
  if (ctx.words.length > 20 && inside.length > 3) {
    const total = ctx.words.at(-1)!.end - ctx.words[0]!.start || 1;
    const avg = ctx.words.length / total;
    const here = inside.length / (inside.at(-1)!.end - inside[0]!.start || 1);
    if (here >= avg * 1.25) {
      observations.push(`anlatım yoğunluğu ${here.toFixed(1)} kelime/sn (ortalama ${avg.toFixed(1)})`);
      tries.push('bu aralıkta tek fikir bırak; rakamları ekrana taşı');
    } else if (here <= avg * 0.7) {
      observations.push(`anlatım seyrek: ${here.toFixed(1)} kelime/sn (ortalama ${avg.toFixed(1)})`);
      tries.push('duraklama anlamlı mı kontrol et; değilse yeni bilgi ya da görsel vuruş ekle (sırf hız için kesme)');
    }
  }
  const changes = ctx.beats.filter((b) => b.start > lo && b.start <= hi && b.start > 0.5);
  if (changes.length) {
    observations.push(`sahne geçişi: ${changes.map((b) => `${b.id} @ ${b.start.toFixed(1)} sn`).join(', ')}`);
    tries.push('geçişte köprü cümlesi ve yeni sahnenin ilk karesini kontrol et');
  } else if (beat && beat.end - beat.start >= p.window / 2) {
    observations.push(`${beat.id} ${(beat.end - beat.start).toFixed(1)} sn sürüyor`);
    tries.push('sahne içinde görsel değişim var mı bak (kare sayfaları); yoksa yeni bir görsel vuruş dene');
  }
  const cues = ctx.music.filter((m) => (m.start > lo && m.start <= hi) || (m.end > lo && m.end <= hi));
  if (cues.length) observations.push(`ses ipucu değişimi: ${cues.map((m) => m.id).join(', ')} (miksi dinle)`);
  if (!tries.length) tries.push('bu aralığı videoda izle: anlatım, görsel, tempo, müzik ve kurgu için ayrı ayrı bak; veri tek başına neden göstermiyor');
  return { said: text, beat, observations, tries };
}

const pct = (n: number): string => `%${(n * 100).toFixed(1)}`;
const mmss = (s: number): string => `${Math.floor(s / 60)}:${(s % 60).toFixed(0).padStart(2, '0')}`;

export function renderRetention(input: { id: string; source: string; format: 'long' | 'short'; synthetic: boolean; a: Analysis; ctx: Context; notes: string[] }): string {
  const { a, ctx, format } = input;
  const p = RETENTION_PARAMS[format];
  const L: string[] = [`# Tutma analizi — ${input.id}`, ''];
  if (input.synthetic) L.push('> **SENTETİK VERİ.** Teknik doğrulama içindir; gerçek kanal performansı değildir.', '');
  L.push(`Kaynak: \`${input.source}\` · format ${format} · süre ${a.duration.toFixed(1)} sn · ${pct(a.start)} → ${pct(a.end)}`);
  L.push('Eşikler araç varsayılanıdır (ölçüt değil). Aşağıdakiler gözlem ve deneme önerisidir; **düşüşün nedeni bu veriden bilinemez.**', '');
  const block = (title: string, seg: Segment, opening = false): void => {
    const d = diagnose(seg, ctx, p, opening);
    L.push(`### ${title} ${mmss(seg.from)}–${mmss(seg.to)} · kayıp ${pct(seg.lost)}`);
    if (d.beat) {
      const f = ['Görüntü', 'Grafik', 'Ses', 'Geçiş'].filter((k) => d.beat!.fields[k]).map((k) => `${k}: ${d.beat!.fields[k]!.slice(0, 120)}`);
      L.push(`- sahne (${ctx.beatSource}): ${d.beat.id}${f.length ? ` — ${f.join(' · ')}` : ''}`);
    }
    if (d.said) L.push(`- anlatım: "${d.said.slice(0, 220)}"`);
    for (const o of d.observations) L.push(`- gözlem: ${o}`);
    for (const t of d.tries) L.push(`- dene: ${t}`);
    L.push('');
  };
  L.push('## Açılış', '', `İlk ${a.opening.seconds.toFixed(0)} sn kaybı ${pct(a.opening.lost)} · hız ${pct(a.opening.ratePerSec)}/sn (sonrasının medyanı ${pct(a.opening.bodyRatePerSec)}/sn).`, '');
  block('Açılış', { from: 0, to: a.opening.seconds, lost: a.opening.lost }, true);
  L.push('## Ani düşüşler', '');
  if (!a.cliffs.length) L.push('Videonun kendi eğrisine göre ayrışan ani düşüş yok.', '');
  for (const c of a.cliffs.slice(0, 5)) block('Düşüş', c);
  L.push('## Kademeli düşüş', '', `Açılış sonrası toplam kayıp ${pct(a.body.lost)}; ani düşüşler dışında ${pct(a.body.gradualLost)} (10 sn'de ${pct(a.body.gradualPer10s)}).`, '');
  if (!a.slides.length) L.push('Ortalamadan belirgin hızlı kayıp veren bir aralık yok.', '');
  for (const s of a.slides) block('Hızlanan kayıp', s);
  if (a.rises.length) L.push('## Yükselişler (tekrar izleme olabilir)', '', ...a.rises.map((r) => `- ${mmss(r.from)}–${mmss(r.to)}: +${pct(-r.lost)}`), '');
  const notes = [...input.notes, ...ctx.notes];
  if (notes.length) L.push('## Notlar', '', ...notes.map((n) => `- ${n}`), '');
  return L.join('\n');
}

export interface RetentionOptions {
  csv?: string;
  axis?: string;
  duration?: string;
  out?: string;
  synthetic?: boolean;
}

export function retentionRun(cfg: Config, id: string, opts: RetentionOptions, log: (l: string) => void): number {
  const s = loadState(cfg, id);
  const dir = productionDir(cfg, s.channel, s.id);
  const format = formatProfile(s.channel, s.format).key === 'short-9x16' ? 'short' : 'long';
  if (!opts.csv) fail('--csv <dosya> gerekli (Studio CSV ya da analytics/<tarih>.json).');
  if (!existsSync(opts.csv)) fail(`Dosya yok: ${opts.csv}`);
  if (opts.axis !== undefined && opts.axis !== 'percent' && opts.axis !== 'seconds') fail('--axis percent | seconds');
  let duration = opts.duration === undefined ? undefined : Number(opts.duration);
  if (duration !== undefined && !(duration > 0)) fail(`--duration geçersiz: ${opts.duration}`);
  const raw = readFileSync(opts.csv, 'utf8');
  const notes: string[] = [];
  let samples: Sample[];
  let synthetic = !!opts.synthetic;
  const snapshot = opts.csv.toLowerCase().endsWith('.json') ? (JSON.parse(raw) as AnalyticsSnapshot) : null;
  if (snapshot) {
    if (!String(snapshot.schema).startsWith('creator-studio/analytics@') || !Array.isArray(snapshot.retention)) fail('JSON bir cs analytics anlık görüntüsü değil.');
    duration ??= snapshot.video_duration_s ?? undefined;
    if (!duration) fail('Anlık görüntüde süre yok: --duration ver.');
    if (snapshot.retention.length < 8) fail('Anlık görüntüde en az 8 tutma noktası yok.');
    samples = snapshot.retention.map((r) => ({ t: r.ratio * duration!, watch: r.watch }));
  } else {
    if (duration === undefined) {
      const w = loadWords(dir).words;
      const plan = loadEditPlan(dir);
      if (w && plan.plan && !plan.problems.length) {
        const st = sceneTimings(plan.plan, w.words);
        if (!st.problems.length) {
          duration = st.total;
          notes.push(`süre kurgu planından alındı (${st.total.toFixed(1)} sn); YouTube süresi farklıysa --duration ver`);
        }
      }
    }
    const parsed = parseRetentionCsv(raw, { ...(opts.axis ? { axis: opts.axis as Axis } : {}), ...(duration ? { duration } : {}) });
    samples = parsed.samples;
    synthetic ||= parsed.synthetic;
    notes.push(...parsed.notes, "CSV sütun düzeni gerçek bir Studio dışa aktarımıyla doğrulanmadı [belirsiz]; ilk gerçek dosyada kontrol et");
    if (duration === undefined) {
      duration = samples.at(-1)!.t;
      notes.push('süre CSV\'deki son noktadan alındı');
    }
  }
  if (opts.out && synthetic && isWithinOrEqual(resolve(opts.out), join(cfg.repoRoot, 'productions'))) fail('Sentetik analiz productions/ altına yazılamaz; başka bir --out ver.');
  const a = analyzeRetention(samples, duration, RETENTION_PARAMS[format]);
  const report = renderRetention({ id, source: opts.csv.replace(/\\/g, '/').split('/').at(-1)!, format, synthetic, a, ctx: loadContext(dir, duration), notes });
  if (opts.out) {
    if (fileExists(opts.out)) fail(`${opts.out} zaten var; üzerine yazılmaz.`);
    writeFileAtomic(opts.out, report);
    log(`Yazıldı: ${opts.out}`);
  } else log(report);
  return 0;
}
