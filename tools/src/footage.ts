/**
 * cs footage — uzun oyun kaydından klip çıkarma (iyileştirme turu 1; bake-off: docs/footage-bakeoff.md).
 *
 * İlke: kod ölçer ve keser, model yalnız bakar. footage-scout kontakt sayfalarından kare kimliği (n) yazar;
 * saniye burada `t = start + n × step` ile hesaplanır. Tamamen yerel: ffmpeg, bulut ve model indirme yok.
 *
 *  index   kaynağı tek geçişte okur: kare kimliği + zaman basılı 3×3 kontakt sayfaları, scdet sahne kesmeleri,
 *          sabit köşe bölgesinde mini harita sezgisi (160×90 gri). Dizin kaynağın sha256'sına bağlıdır:
 *          MEDIA_DIR/library/<kanal>/footage/<anahtar>/ (anahtar = sha12, kısmi aralıkta sha12_<başlangıç>-<bitiş>).
 *  match   footage/scout/<anahtar>.json'u doğrular, adayları saniyeye çevirir, kesmelere oturtur, HUD'lu adayı
 *          alta iter, çakışmayı işaretler → footage/candidates.{json,md} (repo).
 *  sheets  bir zamanın ±span saniyesini yüksek kare hızıyla basar (giriş/çıkış ince ayarı).
 *  cut     H.264 yuv420p CFR (30, ağır çekimde 60) +faststart, ses yok (render klip sesini kullanmaz),
 *          assets/<YENİ>.mp4 + türetilmiş manifest satırı (`derived-clip`, kanıtta parent=…). Hak durumu
 *          kaynağınınkini aşamaz; açık karar 21 ile VERIFIED user_provided kaynaktan kesilen klip VERIFIED
 *          (verified_by=user, verified_at=kaynağınki) olur, diğer her durumda PENDING RIGHTS REVIEW.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { parseCsv, toCsv } from './csv.ts';
import { DERIVED_CLIP_METHOD, MANIFEST_FIELDS, MANIFEST_FILE, type ManifestRow, readManifest } from './manifest.ts';
import { ffprobe } from './media.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { addEvent, saveState, type State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, todayIstanbul, writeFileAtomic, writeJson } from './util.ts';

export const INDEX_SCHEMA = 'footage-index/1';
export const SCOUT_SCHEMA = 'footage-scout/1';
export const CANDIDATES_SCHEMA = 'footage-candidates/1';
export const SHEET_GRID = 3; // bake-off: 3×3 sonnet, 4×4 haiku'dan anlamca daha isabetli
export const SHEET_WIDTH = 640;
export const GRAY_W = 160;
export const GRAY_H = 90;

/**
 * Mini harita sezgisi (model yok). GTA VI mini haritası sol altta parlak, düşük dokulu yuvarlak dikdörtgendir.
 * skor = kutu ortalaması − max(sağ komşu kutu, üst komşu kutu), 160×90 gri karede. Bake-off (S40, 240 kare):
 * mini haritalı kareler 70–197, temiz kareler ≤ 7; scout ile 235/240 uyum, yanlış pozitif 0. Menü/ayar ekranı
 * negatif skor verir — onları scout'un `ui_overlay`/`hud_visible` alanı yakalar.
 */
export const HUD_PROFILE = {
  name: 'gta6-minimap-bl',
  box: [4, 26, 75, 88],
  right: [30, 44, 75, 88],
  above: [4, 26, 64, 71],
  threshold: 60,
} as const;

const ASSET_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;

export interface FootageIndex {
  schema: typeof INDEX_SCHEMA;
  key: string;
  asset_id: string;
  source_file: string;
  source_sha256: string;
  /** kaynak saniyesi; kare n'nin zamanı start + n × step */
  start: number;
  end: number;
  step: number;
  frames: number;
  sheet_grid: number;
  sheets: string[];
  hud_profile: typeof HUD_PROFILE;
  /** kare başına mini harita skoru (bir ondalık) */
  hud: number[];
  /** sahne kesmeleri, kaynak saniyesi */
  cuts: { t: number; score: number }[];
  created_at: string;
  elapsed_s: number;
}

// ---------------------------------------------------------------- saf yardımcılar

export function indexKey(sha256: string, start: number, end: number | null): string {
  const sha12 = sha256.slice(0, 12);
  return end === null && start === 0 ? sha12 : `${sha12}_${fmtKey(start)}-${end === null ? 'end' : fmtKey(end)}`;
}

function fmtKey(n: number): string {
  return String(Math.round(n * 100) / 100).replace('.', 'p');
}

export function frameTime(ix: Pick<FootageIndex, 'start' | 'step'>, n: number): number {
  return round3(ix.start + n * ix.step);
}

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * scdet `metadata=print` çıktısı. scdet her kareye `lavfi.scd.score` yazar; yalnız eşiği aşan (kesme) karelere
 * `lavfi.scd.time` ekler — kesme sayılan yalnız bunlardır. Zaman `offset` eklenerek kaynak saniyesine çevrilir.
 */
export function parseScdet(text: string, offset = 0): { t: number; score: number }[] {
  const out: { t: number; score: number }[] = [];
  let t: number | null = null;
  let score = NaN;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const f = /pts_time:(-?[\d.]+)/.exec(line);
    if (f) {
      t = Number(f[1]);
      score = NaN;
      continue;
    }
    const sc = /^lavfi\.scd\.score=(-?[\d.]+)/.exec(line);
    if (sc) score = Number(sc[1]);
    else if (/^lavfi\.scd\.time=/.test(line) && t !== null) {
      out.push({ t: round3(t + offset), score: Number.isFinite(score) ? score : 0 });
      t = null;
    }
  }
  return out;
}

function boxMean(f: Uint8Array, [x0, x1, y0, y1]: readonly number[]): number {
  let sum = 0;
  for (let y = y0!; y < y1!; y++) for (let x = x0!; x < x1!; x++) sum += f[y * GRAY_W + x]!;
  return sum / ((x1! - x0!) * (y1! - y0!));
}

/** 160×90 gri ham kareler → kare başına mini harita skoru. */
export function hudScores(gray: Uint8Array): number[] {
  const size = GRAY_W * GRAY_H;
  if (gray.length % size !== 0) fail(`gri kare verisi ${gray.length} bayt; ${size}'in katı olmalı`);
  const out: number[] = [];
  for (let i = 0; i < gray.length / size; i++) {
    const f = gray.subarray(i * size, (i + 1) * size);
    const s = boxMean(f, HUD_PROFILE.box) - Math.max(boxMean(f, HUD_PROFILE.right), boxMean(f, HUD_PROFILE.above));
    out.push(Math.round(s * 10) / 10);
  }
  return out;
}

// ---------------------------------------------------------------- scout çıktısı

export interface ScoutSegment {
  first_frame: number;
  last_frame: number;
  hud_visible: boolean;
  minimap_visible: boolean;
  ui_overlay: string | null;
  shot_quality: number;
  [k: string]: unknown;
}

export interface ScoutCandidate {
  first_frame: number;
  last_frame: number;
  score: number;
  why: string;
}

export interface ScoutFile {
  schema: typeof SCOUT_SCHEMA;
  index: string;
  sheets_read: string[];
  segments: ScoutSegment[];
  matches: { row: string; candidates: ScoutCandidate[] }[];
}

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);

/** Kapalı-güvenli doğrulama: kare kimlikleri dizinde, parçalar boşluksuz ve çakışmasız, tüm kareleri kapsar. */
export function validateScout(raw: unknown, ix: Pick<FootageIndex, 'key' | 'frames'>): string[] {
  const p: string[] = [];
  const j = raw as Partial<ScoutFile>;
  if (!j || typeof j !== 'object') return ['scout çıktısı JSON nesnesi değil'];
  if (j.schema !== SCOUT_SCHEMA) p.push(`schema '${String(j.schema)}' (${SCOUT_SCHEMA} olmalı)`);
  if (j.index !== ix.key) p.push(`index '${String(j.index)}' dizin anahtarıyla (${ix.key}) aynı değil`);
  const inRange = (n: unknown) => isInt(n) && n >= 0 && n < ix.frames;
  if (!Array.isArray(j.segments) || !j.segments.length) p.push('segments boş');
  else {
    let next = 0;
    j.segments.forEach((s, i) => {
      if (!inRange(s.first_frame) || !inRange(s.last_frame) || s.last_frame < s.first_frame) {
        p.push(`segments[${i}]: kare aralığı geçersiz (${s.first_frame}–${s.last_frame}; 0–${ix.frames - 1})`);
        return;
      }
      if (s.first_frame !== next) p.push(`segments[${i}]: f${next} bekleniyordu, f${s.first_frame} geldi (boşluk ya da çakışma)`);
      next = s.last_frame + 1;
      if (typeof s.hud_visible !== 'boolean' || typeof s.minimap_visible !== 'boolean') p.push(`segments[${i}]: hud_visible/minimap_visible true|false olmalı`);
      if (!isInt(s.shot_quality) || s.shot_quality < 1 || s.shot_quality > 5) p.push(`segments[${i}]: shot_quality 1–5 tamsayı olmalı`);
    });
    if (next !== ix.frames) p.push(`segments f${next - 1}'de bitiyor; son kare f${ix.frames - 1}`);
  }
  if (!Array.isArray(j.matches)) p.push('matches liste olmalı');
  else {
    const seen = new Set<string>();
    j.matches.forEach((m, i) => {
      if (typeof m.row !== 'string' || !m.row.trim()) p.push(`matches[${i}]: row boş`);
      else if (seen.has(m.row)) p.push(`matches[${i}]: row '${m.row}' tekrarlanıyor`);
      else seen.add(m.row);
      if (!Array.isArray(m.candidates) || m.candidates.length > 5) p.push(`matches[${i}]: candidates 0–5 öğe olmalı`);
      else
        m.candidates.forEach((c, k) => {
          if (!inRange(c.first_frame) || !inRange(c.last_frame) || c.last_frame < c.first_frame) p.push(`matches[${i}].candidates[${k}]: kare aralığı geçersiz`);
          if (!isInt(c.score) || c.score < 1 || c.score > 10) p.push(`matches[${i}].candidates[${k}]: score 1–10 tamsayı olmalı`);
        });
    });
  }
  return p;
}

export interface Candidate {
  row: string;
  rank: number;
  first_frame: number;
  last_frame: number;
  /** kaynak saniyesi; kesmeye oturtulmuşsa snapped_* true */
  in: number;
  out: number;
  snapped_in: boolean;
  snapped_out: boolean;
  scout_score: number;
  /** adaydaki karelerin mini harita skoru eşiği aşan oranı (kod ölçümü) */
  hud_fraction: number;
  /** scout'un aday aralığındaki parçalarda gördüğü HUD/menü/bindirme */
  scout_ui: boolean;
  score: number;
  why: string;
  overlaps: string[];
}

/** Bir sınırı ±tol içindeki en yakın kesmeye oturtur. */
export function snap(t: number, cuts: { t: number }[], tol: number): number | null {
  let best: number | null = null;
  for (const c of cuts) if (Math.abs(c.t - t) <= tol && (best === null || Math.abs(c.t - t) < Math.abs(best - t))) best = c.t;
  return best;
}

/**
 * Scout adayları → saniyeli, sıralı adaylar. Puan = scout puanı − 2 × hud_fraction (kodun ölçtüğü mini harita)
 * − 1 (kodun ölçmediği bir bindirmeyi — menü, görev metni, logo — yalnız scout gördüyse). Öncelik anlam > temiz kare:
 * ceza eşit anlamdaki adaylar arasında temizi öne alır, anlamca belirgin üstün adayı gömmez (bake-off Q3: s27).
 * Aynı kaynak aralığı iki satırın ilk adayında görünürse `overlaps` doldurulur; seçimi EP yapar.
 */
export function buildCandidates(ix: Pick<FootageIndex, 'start' | 'end' | 'step' | 'frames' | 'hud' | 'cuts'>, scout: ScoutFile): Candidate[] {
  const all: Candidate[] = [];
  const segOf = (n: number) => scout.segments.find((s) => s.first_frame <= n && n <= s.last_frame)!;
  for (const m of scout.matches) {
    const rows = m.candidates.map((c) => {
      const rawIn = frameTime(ix, c.first_frame);
      const rawOut = Math.min(ix.end, frameTime(ix, c.last_frame + 1));
      const si = snap(rawIn, ix.cuts, ix.step);
      const so = snap(rawOut, ix.cuts, ix.step);
      let a = si ?? rawIn;
      let b = so ?? rawOut;
      if (b - a < 1) [a, b] = [rawIn, rawOut]; // oturtma aralığı yok ettiyse ham aralık
      let hud = 0;
      let ui = false;
      for (let n = c.first_frame; n <= c.last_frame; n++) {
        if ((ix.hud[n] ?? 0) > HUD_PROFILE.threshold) hud++;
        const s = segOf(n);
        if (s.hud_visible || s.minimap_visible || s.ui_overlay) ui = true;
      }
      const frac = hud / (c.last_frame - c.first_frame + 1);
      return {
        row: m.row,
        rank: 0,
        first_frame: c.first_frame,
        last_frame: c.last_frame,
        in: round3(a),
        out: round3(b),
        snapped_in: si !== null && a === si,
        snapped_out: so !== null && b === so,
        scout_score: c.score,
        hud_fraction: Math.round(frac * 100) / 100,
        scout_ui: ui,
        score: Math.round((c.score - 2 * frac - (ui && frac === 0 ? 1 : 0)) * 10) / 10,
        why: String(c.why ?? ''),
        overlaps: [] as string[],
      };
    });
    rows.sort((x, y) => y.score - x.score || x.in - y.in);
    rows.forEach((r, i) => (r.rank = i + 1));
    all.push(...rows);
  }
  const tops = all.filter((c) => c.rank === 1);
  for (const a of tops) for (const b of tops) if (a !== b && a.in < b.out && b.in < a.out) a.overlaps.push(b.row);
  return all;
}

export function renderCandidatesMd(ix: Pick<FootageIndex, 'key' | 'asset_id' | 'step'>, cands: Candidate[], scoutRel: string): string {
  const L: string[] = [
    `# Footage adayları — ${ix.asset_id} (${ix.key})`,
    '',
    `Kaynak: \`${scoutRel}\` (footage-scout) + kod ölçümü (HUD sezgisi ${HUD_PROFILE.name}, eşik ${HUD_PROFILE.threshold}; scdet kesmeleri).`,
    `Zaman kaynağın saniyesidir; örnek aralığı ${ix.step} sn. "↦" kesmeye oturtulmuş sınır. Öneridir: kesimi EP seçer (\`cs footage cut\`).`,
    '',
  ];
  for (const row of [...new Set(cands.map((c) => c.row))]) {
    L.push(`## ${row}`, '', '| # | kare | giriş → çıkış (sn) | süre | puan (scout) | HUD | gerekçe |', '|---|---|---|---|---|---|---|');
    for (const c of cands.filter((x) => x.row === row)) {
      const hud = c.hud_fraction > 0 ? `mini harita %${Math.round(c.hud_fraction * 100)}` : c.scout_ui ? 'scout: UI' : 'temiz';
      L.push(
        `| ${c.rank} | f${c.first_frame}–f${c.last_frame} | ${c.snapped_in ? '↦' : ''}${c.in.toFixed(2)} → ${c.out.toFixed(2)}${c.snapped_out ? '↦' : ''} | ${(c.out - c.in).toFixed(1)} | ${c.score} (${c.scout_score}) | ${hud} | ${c.why.replace(/\|/g, '/')}${c.overlaps.length ? ` · **çakışma: ${c.overlaps.join(', ')}**` : ''} |`,
      );
    }
    L.push('');
  }
  return L.join('\n');
}

// ---------------------------------------------------------------- dosya sistemi + ffmpeg

function libraryRoot(cfg: Config, channel: string): string {
  return join(requireMediaDir(cfg), 'library', channel, 'footage');
}

interface Parent {
  row: ManifestRow;
  abs: string;
}

/** Kaynak satır: manifestte var, REJECTED değil, türetilmiş değil, dosyası diskte ve sha256'sı satırla aynı. */
function loadParent(cfg: Config, s: State, assetId: string, checkSha = true): Parent {
  const media = requireMediaDir(cfg);
  const m = readManifest(productionDir(cfg, s.channel, s.id));
  if (!m) fail(`${MANIFEST_FILE} yok.`);
  if (m.problems.length) fail(`${MANIFEST_FILE} geçersiz:\n  - ${m.problems.join('\n  - ')}`);
  const row = m.rows.get(assetId);
  if (!row) fail(`${assetId} manifest'te yok.`);
  if (row.rights_status === 'REJECTED') fail(`${assetId} REJECTED; kullanılmaz.`);
  if (row.acquisition_method === DERIVED_CLIP_METHOD) fail(`${assetId} türetilmiş bir klip; kesim özgün kaynaktan yapılır.`);
  if (!row.file || !row.sha256) fail(`${assetId}: file/sha256 boş (önce cs asset add).`);
  const abs = join(media, row.file);
  if (!fileExists(abs)) fail(`${assetId} dosyası yok: ${row.file}`);
  if (checkSha && sha256FileSync(abs) !== row.sha256) fail(`${assetId}: diskteki sha256 manifesttekiyle aynı değil.`);
  return { row, abs };
}

export function drawtextFont(): string {
  if (process.platform !== 'win32') return '';
  for (const f of ['consola.ttf', 'arial.ttf']) if (existsSync(`C:/Windows/Fonts/${f}`)) return `fontfile='C\\:/Windows/Fonts/${f}':`;
  return '';
}

/** ffmpeg'i `cwd` içinde çalıştırır; filtre grafiğindeki göreli yollar Windows sürücü harfi kaçışını gereksiz kılar. */
function ffmpegIn(cwd: string, args: string[], what: string): void {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', ...args], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  if (r.error) fail(`ffmpeg çalıştırılamadı: ${r.error.message}`);
  if (r.status !== 0) fail(`ffmpeg (${what}) başarısız (çıkış ${r.status}):\n${(r.stderr ?? '').split('\n').slice(-12).join('\n')}`);
}

function labelFilter(offset: number, fontsize: number): string {
  return `drawtext=${drawtextFont()}text='f%{eif\\:n\\:d\\:5} %{pts\\:hms\\:${offset}}':x=8:y=8:fontsize=${fontsize}:fontcolor=yellow:box=1:boxcolor=black@0.7:boxborderw=4`;
}

export interface IndexOptions {
  step?: number;
  start?: number;
  end?: number | null;
  force?: boolean;
}

export function footageIndex(cfg: Config, s: State, assetId: string, o: IndexOptions = {}): { index: FootageIndex; dir: string; reused: boolean } {
  const step = o.step ?? 2;
  if (!(step >= 0.5 && step <= 10)) fail('--step 0.5–10 sn olmalı');
  const start = o.start ?? 0;
  const p = loadParent(cfg, s, assetId);
  const dur = Number(ffprobe(p.abs).format.duration ?? NaN);
  if (!Number.isFinite(dur) || dur <= 0) fail(`${assetId}: süre okunamadı`);
  const end = o.end === undefined || o.end === null ? dur : Math.min(o.end, dur);
  if (!(start >= 0 && end > start + step)) fail(`aralık geçersiz: ${start}–${end} (süre ${dur.toFixed(2)})`);
  const key = indexKey(p.row.sha256, start, o.end === undefined || o.end === null ? null : end);
  const dir = join(libraryRoot(cfg, s.channel), key);
  const idxPath = join(dir, 'index.json');
  if (fileExists(idxPath) && !o.force) {
    const ix = JSON.parse(readFileSync(idxPath, 'utf8')) as FootageIndex;
    if (ix.schema === INDEX_SCHEMA && ix.source_sha256 === p.row.sha256 && ix.step === step) return { index: ix, dir, reused: true };
    fail(`${idxPath} farklı ayarla var; --force ile yeniden üretin.`);
  }
  rmSync(join(dir, 'sheets'), { recursive: true, force: true });
  mkdirSync(join(dir, 'sheets'), { recursive: true });
  const t0 = Date.now();
  const g = SHEET_GRID;
  const graph = [
    `[0:v]split=3[a][b][c]`,
    `[a]scale=320:-2,scdet=threshold=8,metadata=print:file=scdet.txt,nullsink`,
    `[b]fps=1/${step}:start_time=0,scale=${SHEET_WIDTH}:-2,${labelFilter(start, 26)},tile=${g}x${g}:padding=4:color=0x202020[sheets]`,
    `[c]fps=1/${step}:start_time=0,scale=${GRAY_W}:${GRAY_H},format=gray[gray]`,
  ].join(';');
  ffmpegIn(
    dir,
    ['-y', '-ss', String(start), '-t', String(round3(end - start)), '-i', p.abs, '-an', '-sn', '-filter_complex', graph,
      '-map', '[sheets]', '-q:v', '4', '-start_number', '1', 'sheets/sheet-%04d.jpg',
      '-map', '[gray]', '-f', 'rawvideo', 'gray.raw'],
    'footage index',
  );
  const gray = readFileSync(join(dir, 'gray.raw'));
  const hud = hudScores(gray);
  rmSync(join(dir, 'gray.raw'), { force: true });
  const sheets = readdirSync(join(dir, 'sheets')).filter((f) => /^sheet-\d{4}\.jpg$/.test(f)).sort();
  if (sheets.length !== Math.ceil(hud.length / (g * g))) fail(`sayfa sayısı (${sheets.length}) kare sayısıyla (${hud.length}) uyuşmuyor`);
  const cuts = fileExists(join(dir, 'scdet.txt')) ? parseScdet(readFileSync(join(dir, 'scdet.txt'), 'utf8'), start) : [];
  const ix: FootageIndex = {
    schema: INDEX_SCHEMA,
    key,
    asset_id: assetId,
    source_file: p.row.file,
    source_sha256: p.row.sha256,
    start: round3(start),
    end: round3(end),
    step,
    frames: hud.length,
    sheet_grid: g,
    sheets: sheets.map((f) => `sheets/${f}`),
    hud_profile: HUD_PROFILE,
    hud,
    cuts,
    created_at: nowIso(),
    elapsed_s: Math.round((Date.now() - t0) / 100) / 10,
  };
  writeJson(idxPath, ix);
  return { index: ix, dir, reused: false };
}

function loadIndex(cfg: Config, s: State, assetId: string, key?: string): { ix: FootageIndex; dir: string } {
  const p = loadParent(cfg, s, assetId, false);
  const root = libraryRoot(cfg, s.channel);
  const k = key ?? p.row.sha256.slice(0, 12);
  const dir = join(root, k);
  const f = join(dir, 'index.json');
  if (!fileExists(f)) fail(`dizin yok: ${f} (önce cs footage index${key ? ` --start/--end ile aynı aralık` : ''})`);
  const ix = JSON.parse(readFileSync(f, 'utf8')) as FootageIndex;
  if (ix.schema !== INDEX_SCHEMA || ix.source_sha256 !== p.row.sha256) fail(`${f} bu kaynağa ait değil (sha256 farklı); yeniden index.`);
  return { ix, dir };
}

export function footageMatch(cfg: Config, s: State, assetId: string, key?: string): { candidates: Candidate[]; md: string; json: string } {
  const { ix } = loadIndex(cfg, s, assetId, key);
  const prod = productionDir(cfg, s.channel, s.id);
  const scoutRel = `footage/scout/${ix.key}.json`;
  const sp = join(prod, scoutRel);
  if (!fileExists(sp)) fail(`${scoutRel} yok (footage-scout çıktısı).`);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(sp, 'utf8'));
  } catch (e) {
    fail(`${scoutRel} JSON değil: ${(e as Error).message}`);
  }
  const problems = validateScout(raw, ix);
  if (problems.length) fail(`${scoutRel} geçersiz (teslim reddedilir):\n  - ${problems.join('\n  - ')}`);
  const cands = buildCandidates(ix, raw as ScoutFile);
  const md = join(prod, 'footage', 'candidates.md');
  const json = join(prod, 'footage', 'candidates.json');
  writeJson(json, { schema: CANDIDATES_SCHEMA, index: ix.key, asset_id: assetId, source_sha256: ix.source_sha256, scout: scoutRel, scout_sha256: sha256FileSync(sp), created_at: nowIso(), candidates: cands });
  writeFileAtomic(md, renderCandidatesMd(ix, cands, scoutRel));
  return { candidates: cands, md, json };
}

export function footageSheets(cfg: Config, s: State, assetId: string, at: number, span = 6, fps = 4): string {
  if (!(span > 0 && span <= 15) || !(fps >= 1 && fps <= 10)) fail('--span 0–15 sn, --fps 1–10 olmalı');
  const p = loadParent(cfg, s, assetId, false);
  const a = Math.max(0, at - span);
  const n = Math.round(2 * span * fps);
  const cols = Math.ceil(Math.sqrt(n));
  const dir = join(libraryRoot(cfg, s.channel), p.row.sha256.slice(0, 12), 'refine');
  mkdirSync(dir, { recursive: true });
  const name = `at-${fmtKey(at)}-s${span}-f${fps}.jpg`;
  ffmpegIn(
    dir,
    ['-y', '-ss', String(a), '-t', String(2 * span), '-i', p.abs, '-an', '-sn', '-vf',
      `fps=${fps}:start_time=0,scale=360:-2,drawtext=${drawtextFont()}text='%{pts\\:hms\\:${a}}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=${cols}x${Math.ceil(n / cols)}:padding=3`,
      '-frames:v', '1', '-q:v', '4', name],
    'footage sheets',
  );
  return join(dir, name);
}

export interface CutOptions {
  in: number;
  out: number;
  as: string;
  fps?: 30 | 60;
  note?: string;
}

export interface CutResult {
  asset_id: string;
  file: string;
  sha256: string;
  duration: number;
  rights_status: string;
  overlaps: string[];
}

/** Türetilmiş klibin hak alanları: kaynaktan kopyalanır, durum kaynağınınkini aşamaz. */
export function derivedRights(parent: ManifestRow): Pick<ManifestRow, 'rights_status' | 'verified_by' | 'verified_at'> {
  if (parent.rights_status === 'VERIFIED' && parent.source_type === 'user_provided' && parent.verified_by === 'user') {
    return { rights_status: 'VERIFIED', verified_by: 'user', verified_at: parent.verified_at };
  }
  return { rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' };
}

/** `parent=<id>` ve `in=`/`out=` alanları kanıttan okunur. */
export function parseDerivedEvidence(ev: string): { parent: string; in: number; out: number } | null {
  const p = /(?:^|\s)parent=([A-Za-z0-9_-]+)/.exec(ev);
  const a = /(?:^|\s)in=([\d.]+)/.exec(ev);
  const b = /(?:^|\s)out=([\d.]+)/.exec(ev);
  if (!p) return null;
  return { parent: p[1]!, in: a ? Number(a[1]) : NaN, out: b ? Number(b[1]) : NaN };
}

export function footageCut(cfg: Config, s: State, assetId: string, o: CutOptions): CutResult {
  const fps = o.fps ?? 30;
  if (fps !== 30 && fps !== 60) fail('--fps 30 ya da 60');
  if (!ASSET_ID_RE.test(o.as)) fail(`--as geçersiz asset_id: '${o.as}'`);
  if (!(Number.isFinite(o.in) && Number.isFinite(o.out) && o.out > o.in)) fail('--in < --out olmalı (kaynak saniyesi)');
  if (o.out - o.in > 120) fail('kesim 120 sn ile sınırlı');
  const p = loadParent(cfg, s, assetId);
  const segA = Number(p.row.segment_start);
  const segB = Number(p.row.segment_end);
  if (!(o.in >= segA - 1e-6 && o.out <= segB + 1e-6)) fail(`${o.in}–${o.out}, ${assetId} satırının onaylı aralığının (${segA}–${segB}) dışında`);
  const prod = productionDir(cfg, s.channel, s.id);
  const m = readManifest(prod)!;
  if (m.rows.has(o.as)) fail(`${o.as} manifestte zaten var; yeni bir asset_id seçin.`);
  const media = requireMediaDir(cfg);
  const assetsDir = join(mediaProductionDir(media, s.channel, s.id), 'assets');
  const rel = `productions/${s.channel}/${s.id}/assets/${o.as}.mp4`;
  const dest = join(media, rel);
  if (fileExists(dest)) fail(`${rel} zaten var; üzerine yazılmaz.`);
  mkdirSync(assetsDir, { recursive: true });
  const dur = round3(o.out - o.in);
  ffmpegIn(
    assetsDir,
    ['-n', '-ss', o.in.toFixed(3), '-i', p.abs, '-t', dur.toFixed(3), '-map', '0:v:0', '-an', '-sn', '-dn',
      '-vf', `scale=-2:'min(1080,ih)':flags=lanczos,fps=${fps},format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-profile:v', 'high', '-fps_mode', 'cfr', '-r', String(fps),
      '-movflags', '+faststart', `${o.as}.mp4`],
    'footage cut',
  );
  const probe = ffprobe(dest);
  const outDur = Math.floor(Number(probe.format.duration ?? 0) * 100) / 100;
  if (!(outDur > 0)) fail(`kesim okunamadı: ${rel}`);
  const sha = sha256FileSync(dest);

  // Aynı kaynaktan önceki kesimlerle çakışma (uyarı; seçim EP'nin)
  const overlaps: string[] = [];
  for (const r of m.rows.values()) {
    if (r.acquisition_method !== DERIVED_CLIP_METHOD) continue;
    const d = parseDerivedEvidence(r.acquisition_evidence);
    if (d && d.parent === assetId && d.in < o.out && o.in < d.out) overlaps.push(r.asset_id);
  }

  const rights = derivedRights(p.row);
  const copy: (keyof ManifestRow)[] = ['source_type', 'source_title', 'source_url', 'uploader', 'rights_holder', 'license_type', 'game_title', 'game_publisher',
    'publisher_policy_url', 'publisher_policy_snapshot', 'uploader_authority', 'commercial_use_assessment', 'attribution_text', 'terms_url', 'terms_snapshot',
    'permission_evidence', 'restrictions'];
  const newRow = Object.fromEntries(MANIFEST_FIELDS.map((f) => [f, ''])) as ManifestRow;
  for (const f of copy) newRow[f] = p.row[f];
  Object.assign(newRow, {
    asset_id: o.as,
    file: rel,
    sha256: sha,
    segment_start: '0',
    segment_end: String(outDur),
    acquisition_method: DERIVED_CLIP_METHOD,
    acquisition_evidence: `parent=${assetId} parent_sha256=${p.row.sha256} in=${o.in.toFixed(3)} out=${o.out.toFixed(3)} fps=${fps} (cs footage cut)`,
    researched_at: todayIstanbul(),
    checked_at: todayIstanbul(),
    ...rights,
    reviewer_note: [`${assetId} kaynağından türetildi${rights.rights_status === 'VERIFIED' ? ' (açık karar 21)' : ''}`, o.note?.trim()].filter(Boolean).join('; '),
  });

  const mp = join(prod, MANIFEST_FILE);
  const table = parseCsv(readFileSync(mp, 'utf8'));
  const header = table[0]!.map((h) => h.trim());
  table.push(header.map((h) => (MANIFEST_FIELDS as readonly string[]).includes(h) ? newRow[h as keyof ManifestRow] : ''));
  writeFileAtomic(mp, toCsv(table));
  const after = readManifest(prod);
  const a = after?.rows.get(o.as);
  if (!after || after.problems.length || !a || a.sha256 !== sha) {
    rmSync(dest, { force: true });
    fail(`${MANIFEST_FILE} yazıldıktan sonra doğrulanamadı${after?.problems.length ? `:\n  - ${after.problems.join('\n  - ')}` : ''}`);
  }
  addEvent(s, 'footage-cut', `${o.as} ← ${assetId} ${o.in.toFixed(2)}–${o.out.toFixed(2)} · ${fps} fps · ${rights.rights_status}`);
  saveState(cfg, s);
  return { asset_id: o.as, file: rel, sha256: sha, duration: outDur, rights_status: rights.rights_status, overlaps };
}

/** index.json'daki kare sayısıyla kaynağın gerçekten örneklendiğini gösteren basit özet (rapor için). */
export function indexSummary(ix: FootageIndex): string {
  const hudFrames = ix.hud.filter((h) => h > HUD_PROFILE.threshold).length;
  const size = ix.sheets.length;
  return `${ix.key}: ${ix.frames} kare (her ${ix.step} sn), ${size} sayfa (${ix.sheet_grid}×${ix.sheet_grid}), ${ix.cuts.length} kesme, mini harita ${hudFrames}/${ix.frames} kare · ${ix.elapsed_s} sn`;
}

