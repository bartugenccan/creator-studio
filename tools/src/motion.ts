/**
 * cs motion render: prodüksiyonun Remotion kompozisyonlarını MEDIA_DIR prodüksiyon klasörüne render eder (EP adımı).
 *
 * Overlay (varsayılan):
 * - Kompozisyon `edit-plan.json` `overlay.composition` (ya da `--composition`), props `cs overlay-props` ile aynı
 *   (`buildOverlayProps`; render ile aynı zaman çizelgesi). Çıktı `overlay.file` PNG dizisi (motion/…/element-%05d.png).
 * - Remotion tam opak kareleri rgb24, diğerlerini rgba PNG yazar; bu karışık dizi `cs render`'da bgra/ffv1 ara dosyayla
 *   tek biçime çevrilir (render.ts overlay adımı). Burada ek dönüşüm yapılmaz, PNG'ler olduğu gibi kalır.
 * - Önce kardeş geçici klasöre yazılır; kareler 0'dan kesintisiz olmalı ve sayısı props'un kare sayısından az olmamalı.
 *   Sonra desene göre adlandırılıp yerine taşınır. Hedef klasör doluysa `--replace` olmadan durur (G4'e bağlı bir
 *   önizlemenin overlay'i sessizce değişmesin).
 * - Kayıt: `motion/<klasör>.render.json` (kompozisyon, props sha256, kare sayısı, dizi sha256'sı) ve
 *   `motion/<klasör>.props.json` (yeniden üretmek için).
 *
 * Küçük resimler (`--thumbnails`): `thumbnail.json` adayları.
 * - Arka plan: `background.asset_id` manifestte VERIFIED (verified_by/at dolu) ve diskteki sha256 satırla aynı olmalı;
 *   değilse durur. Kare `time_seconds` anından alınır, `ffmpeg_filter` uygulanır.
 * - Aday başına `candidates[].composition` (Remotion Still, saydam PNG) + `props` → `png`; ffmpeg PNG'yi arka plana
 *   bindirip `file` (JPG) yazar. sha256 ve bayt adaya yazılır (`cs publish --preview` `file_sha256`'yı karşılaştırır).
 * - Seçili aday (status selected) ve sha'sı yazılmış aday yeniden render edilmez; dosyası diskte olan ama sha'sı
 *   olmayan aday üzerine yazılmaz. Yeni deneme yeni varyant adıyla eklenir.
 *
 * Süreç çağrıları enjekte edilir (`MotionDeps.exec`); testler sahte çalıştırıcı kullanır.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { OVERLAY_SEQ_RE, loadEditPlan } from './editplan.ts';
import { readManifest } from './manifest.ts';
import type { RunResult } from './media.ts';
import { buildOverlayProps } from './overlayprops.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, nowIso, readJson, sha256FileSync, sha256Text, toPosix, writeJson } from './util.ts';

export const MOTION_RENDER_SCHEMA = 'motion-render/1';
export const THUMBNAIL_FILE = 'thumbnail.json';
/** YouTube küçük resim sınırı [resmi, thumbnails.set: "Maximum file size: 2MB"] — package.ts ile aynı. */
const THUMB_MAX_BYTES = 2 * 1024 * 1024;
const THUMB_PATH_RE = /^render\/thumbnail\/[A-Za-z0-9._-]+\.(jpg|png)$/;

export type Exec = (bin: string, args: string[], opts?: { cwd?: string }) => RunResult;

export interface MotionDeps {
  exec: Exec;
  /** remotion-cli.js yolu; node ile çalıştırılır (Windows'ta npx.cmd kabuksuz çağrılamaz). */
  remotionCli: string;
  /** remotion/ proje klasörü (cwd); bundle buradan alınır. */
  remotionDir: string;
}

export function realMotionDeps(cfg: Config): MotionDeps {
  const remotionDir = join(cfg.repoRoot, 'remotion');
  const remotionCli = join(remotionDir, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  if (!fileExists(remotionCli)) fail(`Remotion CLI yok: ${remotionCli} (remotion/ içinde npm ci).`);
  const exec: Exec = (bin, args, opts) => {
    const r = spawnSync(bin, args, { cwd: opts?.cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });
    if (r.error) fail(`${bin} çalıştırılamadı: ${r.error.message}`);
    return { code: r.status ?? -1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
  };
  return { exec, remotionCli, remotionDir };
}

function tail(r: RunResult): string {
  return (r.stderr || r.stdout).split('\n').filter(Boolean).slice(-12).join('\n');
}

function remotion(d: MotionDeps, args: string[], what: string): void {
  const r = d.exec(process.execPath, [d.remotionCli, ...args, '--log=error'], { cwd: d.remotionDir });
  if (r.code !== 0) fail(`remotion (${what}) başarısız (çıkış ${r.code}):\n${tail(r)}`);
}

function ffmpeg(d: MotionDeps, args: string[], what: string): void {
  const r = d.exec('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', ...args]);
  if (r.code !== 0) fail(`ffmpeg (${what}) başarısız (çıkış ${r.code}):\n${tail(r)}`);
}

/** Bundle bir kez alınır (remotion/out altında; snapshot/audit ve git dışı). */
function bundle(d: MotionDeps): string {
  const out = join(d.remotionDir, 'out', `.cs-bundle-${process.pid}`);
  rmSync(out, { recursive: true, force: true });
  remotion(d, ['bundle', 'src/index.ts', '--out-dir', out], 'bundle');
  return out;
}

function sprintfSeq(pattern: string, n: number): string {
  return pattern.replace(/%0([1-9])d/, (_, w: string) => String(n).padStart(Number(w), '0'));
}

/** Dizinin sha256'sı: sıralı `ad sha256` satırlarının sha256'sı (dosya adı + içerik). */
export function sequenceSha(dir: string): { sha256: string; frames: number } {
  const names = readdirSync(dir).filter((f) => f.endsWith('.png')).sort();
  const lines = names.map((n) => `${n} ${sha256FileSync(join(dir, n))}\n`).join('');
  return { sha256: sha256Text(lines), frames: names.length };
}

export interface OverlayRenderResult {
  composition: string;
  file: string;
  frames: number;
  sequence_sha256: string;
  record: string;
}

export function motionRenderOverlay(
  cfg: Config,
  s: Pick<State, 'channel' | 'id'>,
  opts: { composition?: string; replace?: boolean; concurrency?: number } = {},
  deps?: MotionDeps,
): OverlayRenderResult {
  const dir = productionDir(cfg, s.channel, s.id);
  const ep = loadEditPlan(dir);
  if (!ep.plan) fail(`edit-plan.json geçersiz:\n- ${ep.problems.join('\n- ')}`);
  const ov = ep.plan.overlay;
  if (!ov) fail('edit-plan.json overlay yok; render edilecek overlay kompozisyonu yok.');
  const comp = opts.composition ?? ov.composition;
  if (!comp) fail('Kompozisyon belirtilmemiş: edit-plan.json overlay.composition ya da --composition <Id>.');
  if (!OVERLAY_SEQ_RE.test(ov.file)) fail(`cs motion render yalnız PNG dizisi yazar (…%05d.png); overlay.file: ${ov.file}`);

  const media = requireMediaDir(cfg);
  const prodMedia = mediaProductionDir(media, s.channel, s.id);
  const target = join(prodMedia, dirname(ov.file));
  const pattern = basename(ov.file);
  if (existsSync(target) && readdirSync(target).length && !opts.replace)
    fail(`${toPosix(dirname(ov.file))}/ dolu; üzerine yazmak için --replace (önizleme bu overlay'le G4'e bağlıysa yeni render + yeni G4 gerekir).`);

  const { props, frames } = buildOverlayProps(cfg, s);
  const d = deps ?? realMotionDeps(cfg);
  const recBase = join(prodMedia, dirname(ov.file));
  const propsFile = `${recBase}.props.json`;
  const propsText = JSON.stringify(props);
  mkdirSync(dirname(propsFile), { recursive: true });
  writeFileSync(propsFile, propsText, 'utf8');

  // Noktasız ad: Remotion görüntü dizisi çıktı klasöründe uzantı görürse ("overlay.cs-tmp-N") render'ı reddeder.
  const tmp = `${target}-cs-tmp-${process.pid}`;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const b = bundle(d);
  try {
    remotion(d, ['render', b, comp, tmp, `--props=${propsFile}`, '--sequence', '--image-format=png',
      ...(opts.concurrency ? [`--concurrency=${opts.concurrency}`] : [])], `render ${comp}`);
    // Remotion'ın dosya adlandırması (dolgu genişliği) kare sayısına göre değişir; numaraya göre desene çevrilir.
    const got = readdirSync(tmp).filter((f) => f.endsWith('.png')).map((f) => ({ f, n: Number(/(\d+)\.png$/.exec(f)?.[1] ?? NaN) }));
    if (got.some((g) => !Number.isInteger(g.n))) fail(`render çıktısında numarasız PNG var: ${tmp}`);
    got.sort((x, y) => x.n - y.n);
    if (!got.length || got[0]!.n !== 0 || got.some((g, i) => g.n !== i)) fail(`render kareleri 0'dan kesintisiz değil (${got.length} dosya): ${tmp}`);
    if (got.length < frames) fail(`render ${got.length} kare üretti; props ${frames} kare istiyor (kompozisyon süresi props'la uyuşmuyor).`);
    for (const g of got) {
      const to = sprintfSeq(pattern, g.n);
      if (to !== g.f) renameSync(join(tmp, g.f), join(tmp, to));
    }
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
    renameSync(tmp, target);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    rmSync(b, { recursive: true, force: true });
  }
  const seq = sequenceSha(target);
  const record = `${recBase}.render.json`;
  writeJson(record, {
    schema: MOTION_RENDER_SCHEMA,
    composition: comp,
    file: ov.file,
    frames: seq.frames,
    props_file: toPosix(`${dirname(ov.file)}.props.json`),
    props_sha256: sha256Text(propsText),
    sequence_sha256: seq.sha256,
    rendered_at: nowIso(),
  });
  return { composition: comp, file: ov.file, frames: seq.frames, sequence_sha256: seq.sha256, record: toPosix(record) };
}

// ---------- küçük resimler ----------

export interface ThumbCandidate {
  variant: string;
  composition?: string;
  props?: Record<string, unknown>;
  text?: string;
  file: string;
  png?: string;
  file_sha256?: string;
  file_bytes?: number;
  png_sha256?: string;
  png_bytes?: number;
  rendered_at?: string;
}

export interface ThumbnailJson {
  status?: string;
  selected?: string;
  background?: { asset_id?: string; rights_status?: string; time_seconds?: number; ffmpeg_filter?: string };
  size?: { width?: number; height?: number };
  candidates?: ThumbCandidate[];
  [k: string]: unknown;
}

export interface ThumbRenderResult {
  rendered: string[];
  kept: { variant: string; why: string }[];
  warnings: string[];
}

export function motionRenderThumbnails(cfg: Config, s: Pick<State, 'channel' | 'id'>, deps?: MotionDeps): ThumbRenderResult {
  const dir = productionDir(cfg, s.channel, s.id);
  const tPath = join(dir, THUMBNAIL_FILE);
  if (!fileExists(tPath)) fail(`${THUMBNAIL_FILE} yok.`);
  const tj = readJson<ThumbnailJson>(tPath);
  const cands = tj.candidates ?? [];
  if (!cands.length) fail(`${THUMBNAIL_FILE}: candidates boş.`);
  const variants = cands.map((c) => c.variant);
  const dup = variants.filter((v, i) => variants.indexOf(v) !== i);
  if (dup.length) fail(`${THUMBNAIL_FILE}: tekrarlanan varyant: ${[...new Set(dup)].join(', ')}`);

  const media = requireMediaDir(cfg);
  const prodMedia = mediaProductionDir(media, s.channel, s.id);
  const kept: ThumbRenderResult['kept'] = [];
  const todo: ThumbCandidate[] = [];
  const problems: string[] = [];
  for (const c of cands) {
    if (tj.status === 'selected' && c.variant === tj.selected) { kept.push({ variant: c.variant, why: 'seçili aday' }); continue; }
    if (c.file_sha256) { kept.push({ variant: c.variant, why: 'render edilmiş (sha256 kayıtlı)' }); continue; }
    const png = c.png ?? c.file.replace(/\.jpg$/, '.png');
    if (!c.composition) problems.push(`${c.variant}: composition yok`);
    if (!THUMB_PATH_RE.test(c.file) || !c.file.endsWith('.jpg')) problems.push(`${c.variant}: file render/thumbnail/<ad>.jpg olmalı: ${c.file}`);
    if (!THUMB_PATH_RE.test(png) || !png.endsWith('.png')) problems.push(`${c.variant}: png render/thumbnail/<ad>.png olmalı: ${png}`);
    for (const f of [c.file, png]) if (fileExists(join(prodMedia, f))) problems.push(`${c.variant}: ${f} zaten var; üzerine yazılmaz (yeni varyant adı kullan)`);
    todo.push(c);
  }
  if (!todo.length) return { rendered: [], kept, warnings: [] };

  const bg = tj.background;
  if (!bg?.asset_id || typeof bg.time_seconds !== 'number' || bg.time_seconds < 0) problems.push('background.asset_id ve background.time_seconds (≥0) gerekli');
  const w = tj.size?.width, h = tj.size?.height;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w! < 640) problems.push('size.width/height tam sayı olmalı (genişlik ≥640)');
  const mf = readManifest(dir);
  const row = bg?.asset_id ? mf?.rows.get(bg.asset_id) : undefined;
  if (bg?.asset_id && !row) problems.push(`arka plan ${bg.asset_id} manifestte yok`);
  else if (row && (row.rights_status !== 'VERIFIED' || !row.verified_by || !row.verified_at))
    problems.push(`arka plan ${row.asset_id} VERIFIED değil (${row.rights_status || 'boş'}); küçük resimde kullanılamaz`);
  let srcAbs = '';
  if (row && !problems.length) {
    srcAbs = join(media, row.file);
    if (!fileExists(srcAbs)) problems.push(`arka plan dosyası yok: ${row.file}`);
    else if (sha256FileSync(srcAbs) !== row.sha256) problems.push(`arka plan ${row.asset_id} sha256 manifestle eşleşmiyor`);
  }
  if (problems.length) fail(`Küçük resim render edilmez:\n- ${problems.join('\n- ')}`);

  const d = deps ?? realMotionDeps(cfg);
  const outDir = join(prodMedia, 'render', 'thumbnail');
  mkdirSync(outDir, { recursive: true });
  const tmp = join(outDir, `.cs-tmp-${process.pid}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const b = bundle(d);
  const rendered: string[] = [];
  const warnings: string[] = [];
  try {
    const bgPng = join(tmp, 'background.png');
    const vf = [bg!.ffmpeg_filter, `scale=${w}:${h}:flags=lanczos`].filter(Boolean).join(',');
    ffmpeg(d, ['-ss', String(bg!.time_seconds), '-i', srcAbs, '-frames:v', '1', '-vf', vf, bgPng], 'arka plan karesi');
    for (const c of todo) {
      const png = c.png ?? c.file.replace(/\.jpg$/, '.png');
      const propsFile = join(tmp, `props-${c.variant}.json`);
      writeFileSync(propsFile, JSON.stringify(c.props ?? {}), 'utf8');
      const pngTmp = join(tmp, `${c.variant}.png`);
      const jpgTmp = join(tmp, `${c.variant}.jpg`);
      remotion(d, ['still', b, c.composition!, pngTmp, `--props=${propsFile}`, '--image-format=png'], `still ${c.composition}`);
      ffmpeg(d, ['-i', bgPng, '-i', pngTmp, '-filter_complex', '[0][1]overlay=0:0:format=auto', '-frames:v', '1', '-q:v', '2', jpgTmp], `küçük resim ${c.variant}`);
      for (const f of [pngTmp, jpgTmp]) if (!fileExists(f)) fail(`çıktı yazılmadı: ${basename(f)}`);
      renameSync(pngTmp, join(prodMedia, png));
      renameSync(jpgTmp, join(prodMedia, c.file));
      c.png = png;
      c.png_sha256 = sha256FileSync(join(prodMedia, png));
      c.png_bytes = statSync(join(prodMedia, png)).size;
      c.file_sha256 = sha256FileSync(join(prodMedia, c.file));
      c.file_bytes = statSync(join(prodMedia, c.file)).size;
      c.rendered_at = nowIso();
      if (c.file_bytes > THUMB_MAX_BYTES) warnings.push(`${c.variant}: ${c.file_bytes} bayt (YouTube sınırı 2 MB; publish --preview reddeder)`);
      rendered.push(c.variant);
      writeJson(tPath, tj); // her adaydan sonra: yarıda kalırsa yazılmış sha'lar korunur
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    rmSync(b, { recursive: true, force: true });
  }
  return { rendered, kept, warnings };
}
