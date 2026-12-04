import { spawnSync } from 'node:child_process';
import { constants, copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { ffmpegOk, ffprobe } from './media.ts';
import { realMotionDeps } from './motion.ts';
import { type MotionRecord, validateMotionRecords } from './motion-registry.ts';
import { type Config, CHANNELS, isWithinOrEqual, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { addEvent, findProduction, loadState, newState, saveState } from './state.ts';
import { fail, fileExists, readJson, sha256FileSync } from './util.ts';

const CHANNEL = 'anime-in-bits';
export const ANIME_PILOT = 'aib-ichigo-first-bankai-001';
const REPRODUCTION = 'render/internal-reproduction-v3.mp4';
const REVIEW = 'render/internal-review-v3.mp4';

interface HashedFile {
  path: string;
  sha256: string;
}
interface Item extends HashedFile {
  id: string;
  kind: string;
  approval: string;
  rights: { status: string; usage: string };
  frames?: HashedFile[];
  layers?: HashedFile[];
  provider?: { project?: HashedFile };
}
interface Pilot {
  id: string;
  channel: string;
  title: string;
  format: string;
  approval: string;
  publication: string;
  inputs: Record<'approved_video' | 'narration' | 'alignment' | 'props' | 'original_audio' | 'master_reference', HashedFile>;
  reproduction: { composition: string; gain_db: number; clip_start_seconds: number; narration_seconds: number };
  video: { width: number; height: number; fps: number; frames: number; duration: number };
}

function verifiedFile(root: string, record: HashedFile): string {
  if (!/^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(record.path) || record.path.split('/').some((s) => s === '.' || s === '..')) {
    fail('Invalid registry path: ' + record.path);
  }
  const file = join(root, record.path);
  if (!fileExists(file)) fail('Registered local media is missing: ' + record.path);
  const resolved = realpathSync(file);
  if (!isWithinOrEqual(resolved, root)) fail('Registered media resolves outside its root: ' + record.path);
  if (sha256FileSync(resolved) !== record.sha256) fail('Registered media hash mismatch: ' + record.path);
  return resolved;
}

export function animeLibrary(cfg: Config): { items: Item[]; files: Map<string, string> } {
  const root = join(requireMediaDir(cfg), 'library', CHANNEL);
  const doc = readJson<{ channel: string; items: Item[] }>(join(cfg.repoRoot, 'channels', CHANNEL, 'library.json'));
  if (doc.channel !== CHANNEL || !Array.isArray(doc.items) || new Set(doc.items.map((i) => i.id)).size !== doc.items.length) {
    fail('Anime library has an invalid channel or duplicate asset IDs.');
  }
  const files = new Map<string, string>();
  for (const item of doc.items) {
    if (!item.approval || !item.rights?.status) fail('Missing asset approval or rights: ' + item.id);
    const project = item.kind === 'rig' && item.provider?.project ? [item.provider.project] : [];
    const own = ['rig', 'clip', 'motion'].includes(item.kind) ? [] : [item];   // rigs/motions are file lists; clips live in the repo
    for (const file of [...own, ...project, ...(item.frames ?? []), ...(item.layers ?? [])]) {
      files.set(file.path, verifiedFile(root, file));
    }
  }
  const profiles = Object.keys(readJson<{ profiles: Record<string, unknown> }>(join(cfg.repoRoot, 'channels', CHANNEL, 'motion-profiles.json')).profiles);
  validateMotionRecords(doc.items as unknown as MotionRecord[], profiles);
  return { items: doc.items, files };
}

function pilot(cfg: Config): Pilot {
  const r = readJson<Pilot>(join(productionDir(cfg, CHANNEL, ANIME_PILOT), 'pilot-review.json'));
  if (r.id !== ANIME_PILOT || r.channel !== CHANNEL || r.approval !== 'approved_internal' || r.publication !== 'not_uploaded') {
    fail('The pilot record must describe an approved internal review copy.');
  }
  return r;
}

export function registerAnimePilot(cfg: Config) {
  const r = pilot(cfg);
  const media = requireMediaDir(cfg);
  const video = verifiedFile(media, r.inputs.approved_video);
  const dir = productionDir(cfg, CHANNEL, r.id);
  const target = join(mediaProductionDir(media, CHANNEL, r.id), REVIEW);
  const existing = CHANNELS.some((c) => fileExists(join(productionDir(cfg, c, r.id), 'state.json')));
  if (existing) {
    const hit = findProduction(cfg, r.id);
    if (hit.channel !== CHANNEL || !fileExists(target) || sha256FileSync(target) !== r.inputs.approved_video.sha256) {
      fail('Existing pilot registration or review file does not match.');
    }
    return loadState(cfg, r.id);
  }
  mkdirSync(dirname(target), { recursive: true });
  if (fileExists(target) && sha256FileSync(target) !== r.inputs.approved_video.sha256) fail('Existing review copy differs.');
  if (!fileExists(target)) copyFileSync(video, target, constants.COPYFILE_EXCL);
  mkdirSync(dir, { recursive: true });
  const s = newState({ id: r.id, channel: CHANNEL, title: r.title, format: r.format, stage: 19 });
  s.paused = true;
  addEvent(s, 'internal_review_imported', 'User approved the pilot as a production format. Approved internal V3: ' + r.inputs.approved_video.sha256 + '. Original episode audio is internal-only. No retrospective publishing gate entries.');
  saveState(cfg, s);
  return s;
}

/** Exact pilot edit, retained solely as an internal review reproduction. */
export function renderAnimePilot(cfg: Config, dryRun: boolean) {
  const r = pilot(cfg);
  const media = requireMediaDir(cfg);
  const components = Object.fromEntries(Object.entries(r.inputs).map(([k, v]) => [k, verifiedFile(media, v)]));
  const assets = animeLibrary(cfg);
  const d = realMotionDeps(cfg);
  const font = join(d.remotionDir, 'public', 'fonts', 'pressstart2p', 'PressStart2P-Regular.ttf');
  if (!fileExists(font)) fail('Install the locally licensed Press Start 2P font before rendering.');
  if (r.reproduction.composition !== 'AIBIchigoBankaiInternal') fail('The pilot uses the internal-only composition.');
  const target = join(mediaProductionDir(media, CHANNEL, r.id), REPRODUCTION);
  if (dryRun) return { target, assets: assets.files.size, duration: r.video.duration, sha256: r.inputs.approved_video.sha256 };
  if (fileExists(target)) fail('Internal reproduction already exists: ' + basename(target));

  const parent = realpathSync(tmpdir());
  const tmp = mkdtempSync(join(parent, 'aib-pilot-'));
  try {
    const publicDir = join(tmp, 'public');
    const copy = (from: string, to: string) => {
      const dest = join(publicDir, to);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(from, dest);
    };
    copy(font, 'fonts/pressstart2p/PressStart2P-Regular.ttf');
    for (const [relative, file] of assets.files) {
      if (relative.startsWith('pilot/sprites/')) copy(file, 'aepoc2/' + relative.slice('pilot/sprites/'.length));
      if (relative === 'pilot/sokyoku-background.png') copy(file, 'aepoc2/sokyoku-background.png');
    }
    for (const [key, name] of [['narration', 'narration.wav'], ['original_audio', 'ichigo-bankai.wav']]) {
      ffmpegOk(['-nostdin', '-n', '-i', components[key]!, '-ar', '48000', '-ac', '2', join(publicDir, 'aepoc2', name!)], 'Anime pilot source audio');
    }
    const raw = join(tmp, 'raw.mp4');
    const result = d.exec(process.execPath, [
      d.remotionCli, 'render', 'src/index.ts', r.reproduction.composition, raw,
      '--public-dir=' + publicDir, '--props=' + components.props, '--codec=h264', '--crf=16',
      '--pixel-format=yuv420p', '--color-space=bt709', '--audio-codec=aac', '--concurrency=4', '--log=warn',
    ], { cwd: d.remotionDir });
    if (result.code !== 0) fail('Anime pilot Remotion render failed:\n' + result.stderr.slice(-2500));
    const mastered = join(tmp, 'internal.mp4');
    ffmpegOk(['-nostdin', '-n', '-i', raw, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy',
      '-af', 'volume=' + r.reproduction.gain_db + 'dB', '-c:a', 'aac', '-b:a', '320k',
      '-ar', '48000', '-ac', '2', '-movflags', '+faststart', mastered], 'Anime pilot constant gain');
    const out = ffprobe(mastered);
    const video = out.streams.find((t) => t.codec_type === 'video');
    if (video?.width !== r.video.width || video.height !== r.video.height ||
        Math.abs(Number(out.format.duration) - r.video.duration) > 0.1) fail('Reproduction does not match the reviewed dimensions or duration.');
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(mastered, target, constants.COPYFILE_EXCL);
    return { target, assets: assets.files.size, duration: Number(out.format.duration), sha256: sha256FileSync(target) };
  } finally {
    const resolved = realpathSync(tmp);
    if (dirname(resolved) === parent && basename(resolved).startsWith('aib-pilot-')) rmSync(resolved, { recursive: true, force: true });
  }
}

/** Review sheets + loop for one registered motion (docs/character-motion.md § Review). Read-only on the library. */
export function animeMotionPreview(cfg: Config, id: string): { out: string; frames: number } {
  const lib = animeLibrary(cfg);
  const item = lib.items.find((i) => i.id === id);
  if (!item || item.kind !== 'motion' || !item.frames?.length) fail('Not a registered motion: ' + id);
  const fps = (item as unknown as { fps: number }).fps;
  const stage = mkdtempSync(join(tmpdir(), 'cs-motion-'));
  try {
    item!.frames!.forEach((f, i) => copyFileSync(lib.files.get(f.path)!, join(stage, `m_${String(i).padStart(4, '0')}.png`), constants.COPYFILE_EXCL));
    const out = join(requireMediaDir(cfg), 'review', CHANNEL, 'motion', id);
    const py = process.env.PYTHON || 'python';
    const r = spawnSync(py, [join(cfg.repoRoot, 'channels', CHANNEL, 'assets', 'rig', 'motion_preview.py'),
      '--frames', stage, '--name', 'm', '--fps', String(fps), '--out', out, '--zoom', '3'], { encoding: 'utf8' });
    if (r.status !== 0) fail('motion preview failed: ' + (r.stderr || r.error?.message || '').slice(-800));
    return { out, frames: item!.frames!.length };
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
