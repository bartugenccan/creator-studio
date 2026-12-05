import { spawnSync } from 'node:child_process';
import { constants, copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { ffmpegOk, ffprobe } from './media.ts';
import { realMotionDeps } from './motion.ts';
import { type MotionRecord, validateMotionRecords } from './motion-registry.ts';
import { type Config, CHANNELS, isWithinOrEqual, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { addEvent, findProduction, loadState, newState, saveState } from './state.ts';
import { fail, fileExists, readJson, sha256FileSync, writeJson } from './util.ts';
import { type EpisodePlan, type EpisodeProps, type LibraryArt, type Word, planAssets, resolveEpisode } from '../../remotion/src/anime-in-bits/episodePlan.ts';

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
  /** a master/pose id on character drawings; motions record an object here */
  derived_from?: string | Record<string, unknown>;
  catalog?: Catalog;
}

// ── Character asset catalog (docs/character-motion.md § Character asset library) ─────────────────────────────────

/** Lookup keys for a character drawing. Franchise, character, approval, master (derived_from/style_version) and hash
 *  are the item's existing fields. `form_key` names the form's pose-set recipe; forms never share drawings. */
export interface Catalog {
  form_key: string;
  costume: string;
  weapon_state: string;
  facing: 'left' | 'right' | 'front' | 'back' | 'n/a';
  pose_category: string;
  action: string;
  /** flip in an episode plan only when `allowed` (asymmetric costume/weapon details reviewed) */
  mirror: 'allowed' | 'forbidden' | 'unreviewed';
}
export const CHARACTER_KINDS = new Set(['form', 'pose', 'expression', 'special-movement']);
const FACINGS = new Set(['left', 'right', 'front', 'back', 'n/a']);
const MIRRORS = new Set(['allowed', 'forbidden', 'unreviewed']);
type Recipe = { kind: string; id: string; slots?: Record<string, string | null> | string[]; missing?: string[] };

/** Every character drawing carries a catalog; pose-set slots hold only drawings of that form. Throws on the first error. */
export function validateCatalog(items: readonly Item[], recipes: readonly Recipe[]): void {
  const byId = new Map(items.map((i) => [i.id, i]));
  const sets = new Map(recipes.filter((r) => r.kind === 'pose-set').map((r) => [r.id, r]));
  for (const it of items) {
    if (typeof it.derived_from === 'string' && !byId.has(it.derived_from)) throw Error(`${it.id}: derived_from ${it.derived_from} is not in the library`);
    if (!CHARACTER_KINDS.has(it.kind)) continue;
    const c = it.catalog;
    if (!c) throw Error(`${it.id}: character ${it.kind} has no catalog`);
    for (const k of ['form_key', 'costume', 'weapon_state', 'pose_category', 'action'] as const) {
      if (typeof c[k] !== 'string' || !c[k].trim()) throw Error(`${it.id}: catalog.${k} is missing`);
    }
    if (!sets.has(c.form_key)) throw Error(`${it.id}: catalog.form_key ${c.form_key} has no pose-set recipe`);
    if (!FACINGS.has(c.facing)) throw Error(`${it.id}: catalog.facing ${String(c.facing)} is not one of ${[...FACINGS].join(', ')}`);
    if (!MIRRORS.has(c.mirror)) throw Error(`${it.id}: catalog.mirror ${String(c.mirror)} is not one of ${[...MIRRORS].join(', ')}`);
  }
  for (const r of sets.values()) {
    const slots = r.slots && !Array.isArray(r.slots) ? r.slots : {};
    const empty = Object.entries(slots).filter(([, v]) => v === null).map(([k]) => k).sort();
    if (JSON.stringify(empty) !== JSON.stringify([...(r.missing ?? [])].sort())) throw Error(`pose-set ${r.id}: missing does not match its empty slots`);
    for (const [slot, id] of Object.entries(slots)) {
      if (id === null) continue;
      const it = byId.get(id);
      if (!it) throw Error(`pose-set ${r.id}.${slot}: ${id} is not in the library`);
      if (it.catalog?.form_key !== r.id) throw Error(`pose-set ${r.id}.${slot}: ${id} belongs to form ${String(it.catalog?.form_key)}; forms do not share drawings`);
    }
  }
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
  const doc = readJson<{ channel: string; items: Item[]; recipes?: Recipe[] }>(join(cfg.repoRoot, 'channels', CHANNEL, 'library.json'));
  if (doc.channel !== CHANNEL || !Array.isArray(doc.items) || new Set(doc.items.map((i) => i.id)).size !== doc.items.length) {
    fail('Anime library has an invalid channel or duplicate asset IDs.');
  }
  try {
    validateCatalog(doc.items, doc.recipes ?? []);
  } catch (e) {
    fail('Anime library catalog: ' + (e as Error).message);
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

// ── Episode template (channels/anime-in-bits/WORKFLOW.md § Daily cadence) ──────────────────────────────────────────

export const EPISODE_PLAN = 'episode-plan.json';
const EPISODE_VISUAL = 'motion/episode-visual.mp4';

/** Library items as drawable art for the template; staticFile paths are `lib/<registry path>`. */
export function episodeLibrary(items: Item[]): Map<string, LibraryArt> {
  const out = new Map<string, LibraryArt>();
  for (const it of items) {
    const x = it as Item & { dimensions?: [number, number]; anchors?: { baseline?: number } };
    if (!x.dimensions) continue;
    const files = x.frames?.length ? x.frames : x.path ? [x] : [];
    out.set(it.id, { id: it.id, kind: it.kind, size: x.dimensions, baseline: x.anchors?.baseline ?? x.dimensions[1], frames: files.map((f) => 'lib/' + f.path),
      ...(it.catalog ? { mirror: it.catalog.mirror } : {}) });
  }
  return out;
}

function readWords(dir: string): Word[] {
  const file = join(dir, 'words.json');
  if (!fileExists(file)) fail('words.json is missing; align the narration first (cs voice align / cs transcribe).');
  const doc = readJson<{ words?: Word[] }>(file);
  if (!Array.isArray(doc.words) || !doc.words.length) fail('words.json has no words.');
  return doc.words;
}

/** Resolves episode-plan.json against words.json and the verified library (no rendering). */
export function animeEpisodeProps(cfg: Config, id: string) {
  const { channel, dir } = findProduction(cfg, id);
  if (channel !== CHANNEL) fail(`${id} is not an Anime in Bits production.`);
  const planFile = join(dir, EPISODE_PLAN);
  if (!fileExists(planFile)) fail(`${EPISODE_PLAN} is missing; run cs anime scaffold ${id}.`);
  const plan = readJson<EpisodePlan>(planFile);
  if (plan.id !== id) fail(`${EPISODE_PLAN} belongs to ${plan.id}, not ${id}.`);
  const lib = animeLibrary(cfg);
  let props: EpisodeProps;
  try {
    props = resolveEpisode(plan, readWords(dir), episodeLibrary(lib.items));
  } catch (e) {
    fail((e as Error).message);
  }
  return { plan, planFile, props, lib, dir };
}

/** cs anime render <id>: silent AIBEpisode picture into MEDIA_DIR/productions/anime-in-bits/<id>/motion/. */
export function animeEpisodeRender(cfg: Config, id: string, opts: { replace?: boolean; dryRun?: boolean } = {}) {
  const { plan, planFile, props, lib } = animeEpisodeProps(cfg, id);
  const assets = planAssets(plan);
  const files = new Set<string>();
  for (const a of assets) for (const f of episodeLibrary(lib.items).get(a)!.frames) files.add(f.slice('lib/'.length));
  const media = requireMediaDir(cfg);
  const out = join(mediaProductionDir(media, CHANNEL, id), EPISODE_VISUAL);
  const summary = { composition: 'AIBEpisode', scenes: props.scenes.length, seconds: Number(props.duration.toFixed(3)), assets, out };
  if (opts.dryRun) return summary;
  if (fileExists(out) && !opts.replace) fail(`${EPISODE_VISUAL} exists; pass --replace to render a new one.`);
  const d = realMotionDeps(cfg);
  const tmp = mkdtempSync(join(tmpdir(), 'cs-aib-episode-'));
  try {
    const pub = join(tmp, 'public');
    const save = (from: string, rel: string) => {
      const dest = join(pub, rel);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(from, dest, constants.COPYFILE_EXCL);
    };
    for (const rel of files) save(lib.files.get(rel) ?? fail('Unverified library file: ' + rel), 'lib/' + rel);
    save(join(d.remotionDir, 'public', 'fonts', 'pressstart2p', 'PressStart2P-Regular.ttf'), 'fonts/pressstart2p/PressStart2P-Regular.ttf');
    const propsFile = join(tmp, 'props.json');
    writeFileSync(propsFile, JSON.stringify(props));
    const picture = join(tmp, 'episode.mp4');
    const r = d.exec(process.execPath, [d.remotionCli, 'render', 'src/index.ts', 'AIBEpisode', picture, '--public-dir=' + pub,
      '--props=' + propsFile, '--codec=h264', '--crf=15', '--pixel-format=yuv420p', '--color-space=bt709', '--log=warn'], { cwd: d.remotionDir });
    if (r.code !== 0) fail('Remotion failed: ' + r.stderr.slice(-3000));
    mkdirSync(dirname(out), { recursive: true });
    copyFileSync(picture, out);
    const record = { schema: 'anime-in-bits/episode-render@1', id, composition: 'AIBEpisode', plan_sha256: sha256FileSync(planFile),
      sha256: sha256FileSync(out), seconds: summary.seconds, assets: assets.map((a) => ({ id: a, rights: lib.items.find((i) => i.id === a)!.rights.status })) };
    writeJson(out.replace(/\.mp4$/, '.json'), record);
    const s = loadState(cfg, id);
    addEvent(s, 'anime_episode_render', `${EPISODE_VISUAL} ${record.sha256} from ${EPISODE_PLAN} ${record.plan_sha256}`);
    saveState(cfg, s);
    return { ...summary, sha256: record.sha256 };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** cs anime scaffold <id>: six-beat episode-plan.json + pronunciation files, never overwriting. */
export function animeScaffold(cfg: Config, id: string): string[] {
  const { channel, dir } = findProduction(cfg, id);
  if (channel !== CHANNEL) fail(`${id} is not an Anime in Bits production.`);
  const written: string[] = [];
  const put = (name: string, body: string) => {
    const file = join(dir, name);
    if (fileExists(file)) return;
    writeFileSync(file, body, { flag: 'wx' });
    written.push(name);
  };
  const scene = (beat: string, word: number) => ({ id: beat, beat, at: { word }, bg: { asset: 'sokyoku-hill', push: 1.03 }, actors: [] });
  const plan: EpisodePlan = {
    schema: 'anime-in-bits/episode-plan@1', id, tail: 0.8, captionsTop: 1450,
    scenes: [scene('context', 0), scene('reveal', 1), scene('appearance', 2), scene('mechanics', 3), scene('demonstration', 4), scene('takeaway', 5)] as EpisodePlan['scenes'],
  };
  put(EPISODE_PLAN, JSON.stringify(plan, null, 2) + '\n');
  put('pronunciation.json', JSON.stringify({ aliases: [] }, null, 2) + '\n');
  put('pronunciation-test.txt', '');
  return written;
}
