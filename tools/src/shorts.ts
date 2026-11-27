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
 * Zaman çizelgesi kodu tek kaynaktır: remotion/src/shorts/timeline.ts (Remotion ile aynı dosya).
 * Kanal kimliği CHANNELS listesinde değildir (uzun video hattının kapıları Short'lara uygulanmaz); yollar burada kurulur.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { type Config, requireMediaDir } from './paths.ts';
import { type MotionDeps, realMotionDeps } from './motion.ts';
import type { RunResult } from './media.ts';
import { fail, nowIso, sha256FileSync, toPosix, writeJson } from './util.ts';
import { type CloseUp, type ShortSpec, checkK2, validateShort } from '../../remotion/src/shorts/timeline.ts';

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
