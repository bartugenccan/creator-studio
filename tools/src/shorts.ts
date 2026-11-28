/**
 * cs shorts: How Things Groove dikey Short hattı (channels/beat-explainers/FORMAT_KIT.md).
 *
 * - `check <id>`: short.json şeması (validateShort), K2 yakın çekim denetimi (checkK2) ve iddia eşlemesi
 *   (her ekran yazısının `claim` kodu claims.md "## İddialar" tablosunda satır olarak var mı). Salt okunur.
 * - `new <id>`: productions/beat-explainers/<id>/short.json + claims.md ve remotion/src/shorts/topics/<id>/Scene.tsx
 *   iskeleti. Var olan dosyanın üzerine yazmaz. Sahne kaydı (topics/index.ts) EP'nin elle eklediği bir satırdır.
 * - `stills <id>`: model onayı durağı (K3). `model.views` görünüşleri (front, threeq, cutaway) HUD'suz ve kısmasız,
 *   ayrıca hook karesi (kare 0, HUD'lu) → MEDIA_DIR/productions/beat-explainers/<id>/stills/*.png + sheet.png +
 *   stills.json (sha256). Render bayrağı --gl=angle (WebGL; genel Remotion ayarı değişmez).
 *
 * - `audio <id>`: timeline.ts `audioTimeline()` → audio/events.json; tools/shorts/beatengine.py (uv) → stem'ler + mix.wav.
 *   Kazanç ebur128 ölçümüyle −14 LUFS'a yaklaştırılır (en çok 4 tur); TP > −1 dBTP ise durur. audio/audio.json (sha256).
 * - `render <id>`: Remotion sessiz render (--gl=angle, --muted) + mix.wav mux → MEDIA_DIR/…/<id>/short.mp4, render/render.json.
 *   audio.json'daki events sha256'sı güncel short.json ile tutmazsa durur (önce yeniden audio).
 * - `qc <id>`: short.mp4 ölçümleri (1080×1920, 30 fps, ≤60 sn, 48 kHz, −14 ±1 LUFS, TP ≤ −1 dBTP), check (şema/K2/iddia),
 *   onset ↔ tetik karesi tablosu (mp4'ten çözülen ses, ±1 kare) ve yakın plan kare sayfası → qc/. Drop öncesi kasıtlı
 *   sessizlik nedeniyle sessizlik denetimi yapılmaz.
 * Yükleme yok: Short'u kullanıcı elle paylaşır; paylaşım klasörü kullanıcı render'ı izledikten sonra EP'nin işidir.
 *
 * Zaman çizelgesi kodu tek kaynaktır: remotion/src/shorts/timeline.ts (Remotion ile aynı dosya).
 * Kanal kimliği CHANNELS listesinde değildir (uzun video hattının kapıları Short'lara uygulanmaz); yollar burada kurulur.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { type Config, requireMediaDir } from './paths.ts';
import { type MotionDeps, realMotionDeps } from './motion.ts';
import { type Probe, type RunResult, frameRate, parseEbur128 } from './media.ts';
import { fail, nowIso, sha256FileSync, sha256Text, toPosix, writeJson } from './util.ts';
import {
  type CloseUp,
  type ShortSpec,
  audioTimeline,
  beatToFrame,
  checkK2,
  expandEvents,
  introEvents,
  totalFrames,
  validateShort,
} from '../../remotion/src/shorts/timeline.ts';

export const SHORTS_CHANNEL = 'beat-explainers';
export const STILL_VIEWS = ['front', 'threeq', 'cutaway'] as const;
const ID_RE = /^beat-explainers-[a-z0-9]+(?:-[a-z0-9]+)*-\d{3}$/;

export function shortDir(cfg: Config, id: string): string {
  return join(cfg.repoRoot, 'productions', SHORTS_CHANNEL, id);
}
export function shortMediaDir(media: string, id: string): string {
  return join(media, 'productions', SHORTS_CHANNEL, id);
}

function checkId(id: string | undefined): string {
  if (!id || !ID_RE.test(id)) fail(`Short kimliği beat-explainers-<konu>-NNN biçiminde olmalı: ${id ?? '(yok)'}`);
  return id;
}

/** claims.md "## İddialar" tablosundaki satır kodları (| C1 | …). */
export function claimCodes(md: string): Set<string> {
  const out = new Set<string>();
  const sec = /^## İddialar\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(md);
  if (!sec) return out;
  for (const line of sec[1]!.split('\n')) {
    const m = /^\|\s*([A-Z][A-Z0-9-]*\d)\s*\|/.exec(line.trim());
    if (m) out.add(m[1]!);
  }
  return out;
}

export interface ShortCheck {
  ok: boolean;
  schema: string[];
  k2: string[];
  claims: string[];
}

/** Saf denetim: şema → (geçerse) K2 + iddia eşlemesi. */
export function checkShort(raw: unknown, claimsMd: string | null): ShortCheck {
  const schema = validateShort(raw);
  if (schema.length) return { ok: false, schema, k2: [], claims: [] };
  const s = raw as ShortSpec;
  const k2 = checkK2(s);
  const claims: string[] = [];
  if (claimsMd === null) claims.push('claims.md yok (her ekran yazısının kanıt satırı olur)');
  else {
    const codes = claimCodes(claimsMd);
    for (const t of s.texts) if (!codes.has(t.claim)) claims.push(`text ${t.id} ("${t.text}"): ${t.claim} claims.md İddialar tablosunda yok`);
  }
  return { ok: !k2.length && !claims.length, schema, k2, claims };
}

export function loadShort(cfg: Config, id: string): { spec: unknown; claimsMd: string | null; dir: string } {
  const dir = shortDir(cfg, checkId(id));
  const f = join(dir, 'short.json');
  if (!existsSync(f)) fail(`short.json yok: ${toPosix(f)} (önce cs shorts new ${id})`);
  let spec: unknown;
  try {
    spec = JSON.parse(readFileSync(f, 'utf8'));
  } catch (e) {
    fail(`short.json okunamadı: ${(e as Error).message}`);
  }
  const c = join(dir, 'claims.md');
  return { spec, claimsMd: existsSync(c) ? readFileSync(c, 'utf8') : null, dir };
}

export function shortsCheckText(r: ShortCheck): string {
  if (r.ok) return 'short.json geçerli · K2 temiz · her ekran yazısının iddia satırı var.';
  const out: string[] = [];
  if (r.schema.length) out.push(`Şema (${r.schema.length}):`, ...r.schema.map((x) => `  - ${x}`));
  if (r.k2.length) out.push(`K2 yakın çekim (${r.k2.length}):`, ...r.k2.map((x) => `  - ${x}`));
  if (r.claims.length) out.push(`İddialar (${r.claims.length}):`, ...r.claims.map((x) => `  - ${x}`));
  return out.join('\n');
}

export function shortsCheck(cfg: Config, id: string): ShortCheck {
  const { spec, claimsMd } = loadShort(cfg, id);
  return checkShort(spec, claimsMd);
}

// ---------- new ----------

export function shortsNew(cfg: Config, id: string, title?: string): string[] {
  checkId(id);
  const dir = shortDir(cfg, id);
  const scene = join(cfg.repoRoot, 'remotion', 'src', 'shorts', 'topics', id, 'Scene.tsx');
  const files: [string, string][] = [
    [join(dir, 'short.json'), JSON.stringify(skeletonSpec(id, title ?? id), null, 2) + '\n'],
    [join(dir, 'claims.md'), skeletonClaims(title ?? id)],
    [scene, skeletonScene(id)],
  ];
  const exists = files.filter(([f]) => existsSync(f)).map(([f]) => toPosix(f));
  if (exists.length) fail(`Üzerine yazılmaz; zaten var:\n  - ${exists.join('\n  - ')}`);
  for (const [f, text] of files) {
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, text, 'utf8');
  }
  return files.map(([f]) => toPosix(f));
}

const W: CloseUp = { target: [0, 1.5, 0], distance: 16, yaw: 30, pitch: 11, fov: 40 };

function skeletonSpec(id: string, title: string): Record<string, unknown> {
  return {
    schema: 'beat-short/1',
    id,
    topic: 'TODO: konu (niş belgesi satırı)',
    title,
    fps: 30,
    bpm: 128,
    beatsPerBar: 4,
    bars: 22,
    dropBeat: 48,
    sections: [],
    speed: [],
    parts: [],
    shots: [],
    texts: [],
    particles: [],
    camera: { wide: W },
    model: {
      parts: [],
      views: { front: { ...W, yaw: 0, pitch: 6 }, threeq: { ...W, yaw: 35, pitch: 14 }, cutaway: { ...W, distance: 8, yaw: -28, pitch: 10 } },
    },
  };
}

function skeletonClaims(title: string): string {
  return `# ${title} — iddia defteri

Durum: TODO (tarih, EP). Kapsam: short.json texts[] içindeki her ekran yazısının kanıtı; \`claim\` alanı bu tablodaki koda bağlanır.

## Kaynaklar
| Kod | Kaynak | Etiket |
|---|---|---|

## İddialar
| # | Ekran yazısı | İddia | Kanıt | Durum |
|---|---|---|---|---|

## Ekrana girmeyenler / hesap
`;
}

function skeletonScene(id: string): string {
  return `/**
 * ${id} sahnesi (EP yazar). FORMAT_KIT K1 (görünür tetik), K3 (≥12 adlandırılmış alt parça, kesit gövde),
 * K4 (low-poly partikül). Her şey SceneProps'tan kare-saf çizilir; useFrame yok.
 * Kayıt: remotion/src/shorts/topics/index.ts içine TOPICS['${id}'] satırı.
 */
import React from 'react';
import type { SceneProps } from '../../scene';
import { Part, Solid, SHELL } from '../../kit';

export const Scene: React.FC<SceneProps> = () => (
  <Part id="body">
    <Solid geo={{ box: [2, 1, 1] }} color={SHELL} />
  </Part>
);
`;
}

// ---------- stills ----------

export interface StillsResult {
  dir: string;
  files: { name: string; file: string; sha256: string }[];
  sheet: string;
}

function tail(r: RunResult): string {
  return (r.stderr || r.stdout).split('\n').filter(Boolean).slice(-12).join('\n');
}

export function shortsStills(cfg: Config, id: string, deps?: MotionDeps): StillsResult {
  const { spec } = loadShort(cfg, id);
  const schema = validateShort(spec);
  if (schema.length) fail(`short.json geçersiz:\n  - ${schema.join('\n  - ')}`);
  const s = spec as ShortSpec;
  const views = s.model.views ?? {};
  const missing = STILL_VIEWS.filter((v) => !views[v]);
  if (missing.length) fail(`model.views eksik: ${missing.join(', ')} (K3 model onayı: ön, 3/4, kesit)`);

  const media = requireMediaDir(cfg);
  const out = join(shortMediaDir(media, id), 'stills');
  mkdirSync(out, { recursive: true });
  const d = deps ?? realMotionDeps(cfg);
  const run = (args: string[], what: string): void => {
    const r = d.exec(process.execPath, [d.remotionCli, ...args, '--log=error'], { cwd: d.remotionDir });
    if (r.code !== 0) fail(`remotion (${what}) başarısız (çıkış ${r.code}):\n${tail(r)}`);
  };
  const jobs: { name: string; props: Record<string, unknown> }[] = [
    ...STILL_VIEWS.map((v) => ({ name: v, props: { spec: s, view: views[v], hud: false } })),
    { name: 'hook', props: { spec: s, view: null, hud: true } },
  ];
  const b = join(d.remotionDir, 'out', `.cs-bundle-${process.pid}`);
  rmSync(b, { recursive: true, force: true });
  const files: StillsResult['files'] = [];
  try {
    run(['bundle', 'src/index.ts', '--out-dir', b], 'bundle');
    for (const j of jobs) {
      const propsFile = join(out, `${j.name}.props.json`);
      writeFileSync(propsFile, JSON.stringify(j.props), 'utf8');
      const png = join(out, `${j.name}.png`);
      run(['still', b, 'BeatShort', png, `--props=${propsFile}`, '--frame=0', '--gl=angle'], `still ${j.name}`);
      rmSync(propsFile, { force: true });
      if (!existsSync(png)) fail(`still yazılmadı: ${toPosix(png)}`);
      files.push({ name: j.name, file: toPosix(png), sha256: sha256FileSync(png) });
    }
  } finally {
    rmSync(b, { recursive: true, force: true });
  }
  const sheet = join(out, 'sheet.png');
  const inputs = files.flatMap((f) => ['-i', f.file]);
  const scaled = files.map((_, i) => `[${i}]scale=540:-1[v${i}]`).join(';');
  const r = d.exec('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', ...inputs, '-filter_complex',
    `${scaled};${files.map((_, i) => `[v${i}]`).join('')}hstack=${files.length}`, sheet]);
  if (r.code !== 0) fail(`ffmpeg (kare sayfası) başarısız (çıkış ${r.code}):\n${tail(r)}`);
  writeJson(join(out, 'stills.json'), { schema: 'short-stills/1', id, rendered_at: nowIso(), files, sheet: toPosix(sheet) });
  return { dir: toPosix(out), files, sheet: toPosix(sheet) };
}

// ---------- audio ----------

export const LOUD_TARGET = { I: -14, tol: 1, tp: -1 } as const;

function runFfmpeg(d: MotionDeps, args: string[], what: string): RunResult {
  const r = d.exec('ffmpeg', ['-hide_banner', '-nostdin', ...args]);
  if (r.code !== 0) fail(`ffmpeg (${what}) başarısız (çıkış ${r.code}):\n${tail(r)}`);
  return r;
}

function measure(d: MotionDeps, file: string): { integrated: number; true_peak: number; lra: number } {
  return parseEbur128(runFfmpeg(d, ['-nostats', '-i', file, '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], 'ebur128').stderr);
}

function validSpec(cfg: Config, id: string): ShortSpec {
  const { spec, claimsMd } = loadShort(cfg, id);
  const r = checkShort(spec, claimsMd);
  if (!r.ok) fail(`cs shorts check temiz değil:\n${shortsCheckText(r)}`);
  return spec as ShortSpec;
}

function eventsText(s: ShortSpec): string {
  return JSON.stringify(audioTimeline(s), null, 2) + '\n';
}

export interface AudioResult {
  dir: string;
  mix: string;
  gain_db: number;
  loudness: { integrated: number; true_peak: number; lra: number };
  rounds: number;
}

export function shortsAudio(cfg: Config, id: string, deps?: MotionDeps): AudioResult {
  const s = validSpec(cfg, id);
  const media = requireMediaDir(cfg);
  const dir = join(shortMediaDir(media, id), 'audio');
  mkdirSync(dir, { recursive: true });
  const ev = join(dir, 'events.json');
  const evText = eventsText(s);
  writeFileSync(ev, evText, 'utf8');
  const d = deps ?? realMotionDeps(cfg);
  const project = join(cfg.repoRoot, 'tools', 'shorts');
  const script = join(project, 'beatengine.py');
  if (!existsSync(script)) fail(`ses motoru yok: ${toPosix(script)}`);
  const mix = join(dir, 'mix.wav');

  let gain = 0;
  let engine: Record<string, unknown> = {};
  let loud = { integrated: NaN, true_peak: NaN, lra: NaN };
  let rounds = 0;
  while (rounds < 4) {
    rounds++;
    const r = d.exec('uv', ['run', '--frozen', '--project', project, 'python', script, '--events', ev, '--out-dir', dir, '--gain-db', gain.toFixed(2)]);
    if (r.code !== 0) fail(`beatengine başarısız (çıkış ${r.code}):\n${tail(r)}`);
    try {
      engine = JSON.parse(r.stdout.trim().split('\n').pop() ?? '') as Record<string, unknown>;
    } catch {
      fail(`beatengine çıktısı JSON değil:\n${r.stdout.slice(-400)}`);
    }
    loud = measure(d, mix);
    if (!Number.isFinite(loud.integrated)) fail(`mix.wav ölçülemedi (I=${loud.integrated})`);
    const err = LOUD_TARGET.I - loud.integrated;
    if (Math.abs(err) <= 0.3) break;
    gain = Math.round((gain + err) * 100) / 100;
  }
  if (Math.abs(loud.integrated - LOUD_TARGET.I) > LOUD_TARGET.tol) fail(`ses yüksekliği hedefe oturmadı: I=${loud.integrated} LUFS (${rounds} tur)`);
  if (!(loud.true_peak <= LOUD_TARGET.tp)) fail(`gerçek tepe ${loud.true_peak} dBTP > ${LOUD_TARGET.tp}`);

  const files = (engine.files ?? {}) as Record<string, string>;
  if (!files.mix) fail('beatengine özetinde mix yok');
  writeJson(join(dir, 'audio.json'), {
    schema: 'short-audio/1',
    id,
    made_at: nowIso(),
    events_sha256: sha256Text(evText),
    engine_sha256: sha256FileSync(script),
    lock_sha256: sha256FileSync(join(project, 'uv.lock')),
    gain_db: gain,
    rounds,
    loudness: loud,
    engine: { ...engine, files: undefined },
    files: Object.fromEntries(Object.entries(files).map(([k, f]) => [k, { file: toPosix(f), sha256: sha256FileSync(f) }])),
  });
  return { dir: toPosix(dir), mix: toPosix(mix), gain_db: gain, loudness: loud, rounds };
}

// ---------- render ----------

interface AudioJson {
  events_sha256: string;
  files: Record<string, { file: string; sha256: string }>;
}

function readAudioJson(s: ShortSpec, dir: string): AudioJson & { mix: string } {
  const f = join(dir, 'audio.json');
  if (!existsSync(f)) fail(`audio.json yok: önce cs shorts audio ${s.id}`);
  const a = JSON.parse(readFileSync(f, 'utf8')) as AudioJson;
  if (a.events_sha256 !== sha256Text(eventsText(s))) fail('audio.json eski: short.json zaman çizelgesi değişmiş (yeniden cs shorts audio).');
  const mix = a.files.mix;
  if (!mix || !existsSync(mix.file) || sha256FileSync(mix.file) !== mix.sha256) fail('mix.wav yok ya da audio.json sha256 ile tutmuyor (yeniden cs shorts audio).');
  return { ...a, mix: mix.file };
}

export interface RenderResult {
  file: string;
  sha256: string;
  frames: number;
}

export function shortsRender(cfg: Config, id: string, opts: { concurrency?: number } = {}, deps?: MotionDeps): RenderResult {
  const s = validSpec(cfg, id);
  const media = requireMediaDir(cfg);
  const mdir = shortMediaDir(media, id);
  const a = readAudioJson(s, join(mdir, 'audio'));
  const d = deps ?? realMotionDeps(cfg);
  const rdir = join(mdir, 'render');
  mkdirSync(rdir, { recursive: true });
  const props = join(rdir, 'props.json');
  writeFileSync(props, JSON.stringify({ spec: s, view: null, hud: true }), 'utf8');
  const silent = join(rdir, 'silent.mp4');
  const b = join(d.remotionDir, 'out', `.cs-bundle-${process.pid}`);
  rmSync(b, { recursive: true, force: true });
  const run = (args: string[], what: string): void => {
    const r = d.exec(process.execPath, [d.remotionCli, ...args, '--log=error'], { cwd: d.remotionDir });
    if (r.code !== 0) fail(`remotion (${what}) başarısız (çıkış ${r.code}):\n${tail(r)}`);
  };
  try {
    run(['bundle', 'src/index.ts', '--out-dir', b], 'bundle');
    const args = ['render', b, 'BeatShort', silent, `--props=${props}`, '--gl=angle', '--muted', '--codec=h264', '--crf=16', '--pixel-format=yuv420p', '--overwrite'];
    if (opts.concurrency) args.push(`--concurrency=${opts.concurrency}`);
    run(args, 'render');
  } finally {
    rmSync(b, { recursive: true, force: true });
    rmSync(props, { force: true });
  }
  if (!existsSync(silent)) fail(`sessiz render yazılmadı: ${toPosix(silent)}`);
  const out = join(mdir, 'short.mp4');
  runFfmpeg(d, ['-loglevel', 'error', '-y', '-i', silent, '-i', a.mix, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', out], 'mux');
  if (!existsSync(out)) fail(`short.mp4 yazılmadı: ${toPosix(out)}`);
  const sha = sha256FileSync(out);
  const frames = totalFrames(s);
  writeJson(join(rdir, 'render.json'), {
    schema: 'short-render/1',
    id,
    rendered_at: nowIso(),
    frames,
    silent: { file: toPosix(silent), sha256: sha256FileSync(silent) },
    mix_sha256: a.files.mix!.sha256,
    events_sha256: a.events_sha256,
    file: toPosix(out),
    sha256: sha,
  });
  return { file: toPosix(out), sha256: sha, frames };
}

// ---------- qc ----------

export interface OnsetRow {
  part: string;
  instrument: string;
  section: string;
  frame: number;
  onset_frame: number | null;
  delta_frames: number | null;
}

/**
 * Onset: olay zamanı çevresinde (−40 … +60 ms) 1 ms'lik tepe zarfı; taban = [−40, −10) ms medyanı;
 * onset = −10 ms'den sonra zarfın taban + %50 · (tepe − taban) eşiğini ilk aştığı blok. Saf fonksiyon.
 */
export function detectOnsets(
  pcm: Int16Array,
  sr: number,
  fps: number,
  events: { time: number; frame: number; part: string; instrument: string; section: string }[],
): OnsetRow[] {
  const blk = Math.round(sr / 1000);
  const env = (i: number): number => {
    let m = 0;
    for (let j = Math.max(0, i); j < Math.min(i + blk, pcm.length); j++) m = Math.max(m, Math.abs(pcm[j]!));
    return m;
  };
  return events.map((e) => {
    const c = Math.round(e.time * sr);
    const win: number[] = [];
    for (let ms = -40; ms <= 60; ms++) win.push(env(c + ms * blk));
    const pre = win.slice(0, 30).sort((x, y) => x - y);
    const base = pre[15] ?? 0;
    const peak = Math.max(...win.slice(30));
    let onset: number | null = null;
    if (peak > base * 1.5 + 50) {
      const th = base + 0.5 * (peak - base);
      const k = win.findIndex((v, i) => i >= 30 && v >= th);
      if (k >= 0) onset = (c + (k - 40) * blk) / sr;
    }
    const of = onset === null ? null : Math.round(onset * fps);
    return { part: e.part, instrument: e.instrument, section: e.section, frame: e.frame, onset_frame: of, delta_frames: of === null ? null : of - e.frame };
  });
}

export interface QcResult {
  ok: boolean;
  problems: string[];
  measurements: Record<string, unknown>;
  onsets: { checked: number; within: number; missing: number; worst: number };
  stems: { checked: number; within: number; missing: number; worst: number };
  sheet: string;
  report: string;
}

export function shortsQc(cfg: Config, id: string, deps?: MotionDeps): QcResult {
  const { spec, claimsMd } = loadShort(cfg, id);
  const chk = checkShort(spec, claimsMd);
  if (chk.schema.length) fail(`short.json geçersiz:\n${shortsCheckText(chk)}`);
  const problems: string[] = [];
  if (!chk.ok) problems.push(`check: ${shortsCheckText(chk).replace(/\n/g, ' | ')}`);
  const s = spec as ShortSpec;
  const media = requireMediaDir(cfg);
  const mdir = shortMediaDir(media, id);
  const file = join(mdir, 'short.mp4');
  if (!existsSync(file)) fail(`short.mp4 yok: önce cs shorts render ${id}`);
  const d = deps ?? realMotionDeps(cfg);
  const qdir = join(mdir, 'qc');
  mkdirSync(qdir, { recursive: true });

  const pr = d.exec('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]);
  if (pr.code !== 0) fail(`ffprobe başarısız: ${tail(pr)}`);
  const probe = JSON.parse(pr.stdout) as Probe;
  const v = probe.streams.find((x) => x.codec_type === 'video');
  const au = probe.streams.find((x) => x.codec_type === 'audio');
  const duration = Number(probe.format.duration);
  const fps = frameRate(v?.avg_frame_rate);
  if (!v || v.width !== 1080 || v.height !== 1920) problems.push(`çözünürlük ${v?.width}×${v?.height} (1080×1920 olmalı)`);
  if (!(Math.abs(fps - s.fps) <= 0.01)) problems.push(`kare hızı ${fps} (${s.fps} olmalı)`);
  if (!(duration <= 60)) problems.push(`süre ${duration} sn (≤60 olmalı)`);
  if (!au) problems.push('ses akışı yok');
  else if (Number(au.sample_rate) !== 48000) problems.push(`ses örnekleme ${au.sample_rate} (48000 olmalı)`);
  const loud = measure(d, file);
  if (!(Math.abs(loud.integrated - LOUD_TARGET.I) <= LOUD_TARGET.tol)) problems.push(`ses yüksekliği ${loud.integrated} LUFS (−14 ±1)`);
  if (!(loud.true_peak <= LOUD_TARGET.tp)) problems.push(`gerçek tepe ${loud.true_peak} dBTP (≤ −1)`);

  // Onset ↔ tetik karesi, iki ölçüm:
  // (1) stem: her enstrümanın kendi stem'inde her çalan olayı ±1 kare içinde (enstrüman başına zamanlama; yoğun
  //     karışımda maskelenme yok). (2) mp4: ses mp4'ten çözülür (AAC gecikmesi dahil); bulunan her onset ±1 kare
  //     içinde olmalı (mux/hizalama) ve olayların ≥%90'ı bulunmalı. Karışımda hats ve makine bölümleri sayılmaz.
  const decode = (src: string, what: string): Int16Array => {
    const out = join(qdir, 'decoded.s16le');
    runFfmpeg(d, ['-loglevel', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '48000', '-f', 's16le', out], what);
    const buf = existsSync(out) ? readFileSync(out) : Buffer.alloc(0);
    rmSync(out, { force: true });
    return new Int16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + Math.floor(buf.length / 2) * 2));
  };
  const stat = (rows: OnsetRow[]) => ({
    checked: rows.length,
    within: rows.filter((r) => r.delta_frames !== null && Math.abs(r.delta_frames) <= 1).length,
    missing: rows.filter((r) => r.delta_frames === null).length,
    worst: rows.reduce((m, r) => Math.max(m, r.delta_frames === null ? 0 : Math.abs(r.delta_frames)), 0),
  });
  const all = expandEvents(s);
  const sounded = all.filter((e) => e.sounded);
  const audio = readAudioJson(s, join(mdir, 'audio'));
  const stemRows: OnsetRow[] = [];
  for (const inst of [...new Set(sounded.map((e) => e.instrument))].sort()) {
    const stem = audio.files[inst];
    if (!stem) {
      problems.push(`stem yok: ${inst}`);
      continue;
    }
    stemRows.push(...detectOnsets(decode(stem.file, `stem ${inst}`), 48000, s.fps, sounded.filter((e) => e.instrument === inst)));
  }
  const rows = detectOnsets(decode(file, 'ses çözme'), 48000, s.fps, sounded.filter((e) => e.instrument !== 'hats'));
  const st = stat(stemRows);
  const mx = stat(rows);
  if (st.within !== st.checked) problems.push(`stem onset: ${st.checked - st.within}/${st.checked} olay ±1 kare dışında ya da bulunamadı (en kötü ${st.worst} kare, bulunamayan ${st.missing})`);
  if (mx.within !== mx.checked - mx.missing) problems.push(`mp4 onset: bulunan ${mx.checked - mx.missing - mx.within} olay ±1 kare dışında (en kötü ${mx.worst} kare)`);
  if (mx.checked && (mx.checked - mx.missing) / mx.checked < 0.9) problems.push(`mp4 onset: olayların yalnız ${mx.checked - mx.missing}/${mx.checked}'i bulundu (≥%90 olmalı)`);

  // Yakın plan kare sayfası: her parçanın tanıtım vuruşu (üst sıra) + drop'taki ilk kesmesi (alt sıra).
  const intro = introEvents(s, all);
  const drop = s.sections.find((x) => x.kind === 'drop');
  const shots: { label: string; frame: number }[] = [];
  for (const p of s.parts) {
    const ie = intro.get(p.id);
    if (ie) shots.push({ label: `${p.id}-intro`, frame: ie.frame });
  }
  for (const p of s.parts) {
    const cut = drop && s.shots.find((sh) => sh.kind === 'cut' && sh.target === p.id && sh.from >= drop.from && sh.from < drop.to);
    if (cut) shots.push({ label: `${p.id}-drop`, frame: beatToFrame(s, cut.from) });
  }
  const sheet = join(qdir, 'closeups.png');
  const sel = [...new Set(shots.map((x) => x.frame))].sort((x, y) => x - y).map((f) => `eq(n\\,${f})`).join('+');
  runFfmpeg(d, ['-loglevel', 'error', '-y', '-i', file, '-vf', `select=${sel},scale=270:-1,tile=${s.parts.length}x2`, '-fps_mode', 'passthrough', '-frames:v', '1', sheet], 'kare sayfası');

  const measurements = { width: v?.width, height: v?.height, fps, duration, audio_sample_rate: au?.sample_rate, loudness: loud, sha256: sha256FileSync(file) };
  const report = join(qdir, 'qc.json');
  writeJson(report, { schema: 'short-qc/1', id, measured_at: nowIso(), ok: problems.length === 0, problems, measurements, closeups: shots, onsets: rows, stem_onsets: stemRows });
  return { ok: problems.length === 0, problems, measurements, onsets: mx, stems: st, sheet: toPosix(sheet), report: toPosix(report) };
}
