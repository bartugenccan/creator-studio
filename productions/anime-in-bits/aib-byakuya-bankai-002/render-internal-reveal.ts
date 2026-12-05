/** Reproduce the restricted Byakuya dialogue cut. The normal preview and G2/G3 files stay intact. */
import { copyFileSync, constants, existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { animeLibrary } from '../../../tools/src/anime.ts';
import { gateValid } from '../../../tools/src/checks.ts';
import { loadWords, type Word } from '../../../tools/src/editplan.ts';
import { formatProfile } from '../../../tools/src/formats.ts';
import { readManifest } from '../../../tools/src/manifest.ts';
import { ffmpegOk, ffprobe } from '../../../tools/src/media.ts';
import { realMotionDeps } from '../../../tools/src/motion.ts';
import { loadConfig, mediaProductionDir, productionDir, requireMediaDir } from '../../../tools/src/paths.ts';
import { loadState } from '../../../tools/src/state.ts';
import { readJson, sha256FileSync, writeJson } from '../../../tools/src/util.ts';
import { type HookPlan, type Segment, v4Timeline } from './v4-timeline.ts';

type Reveal = {
  asset_id: string; file: string; sha256: string; intended_use: string; output: string;
  source_url: string; source_start_seconds: number; source_end_seconds: number; duration_seconds: number;
  narrator_cut: { before_word: number; through_word: number; start: number; end: number };
  clip_words: [Word, Word, Word];
  lead_seconds: number; tail_seconds: number; gain_db: number;
  motion: { sink_end: number; rows_start: number; rows_full: number };
  // script v4 (user, 2026-12-05): hook pauses, dialogue gain and SFX ducking for the r4+ internal cut
  v4?: { plan: HookPlan; gain_db: number; sfx_duck_db: number };
};

const id = 'aib-byakuya-bankai-002';
const channel = 'anime-in-bits';
const cfg = loadConfig();
const media = requireMediaDir(cfg);
const state = loadState(cfg, id);
const g3 = gateValid(cfg, state, 'G3');
if (!g3.ok) throw Error('The approved narrator binding changed: ' + g3.problems.join(', '));
const repoDir = productionDir(cfg, channel, id);
const work = mediaProductionDir(media, channel, id);
const spec = readJson<Reveal>(join(repoDir, 'internal-reveal.json'));
const row = readManifest(repoDir)?.rows.get(spec.asset_id);
if (spec.intended_use !== 'internal-review-only' || spec.file !== 'audio/byakuya-bankai.mp3' ||
    spec.output !== 'render/internal-review-bankai.mp4' || row?.rights_status !== 'PENDING RIGHTS REVIEW' ||
    row.sha256 !== spec.sha256) {
  throw Error('The internal-only audio registration must match the restricted review record.');
}
// r1 (no flag) reproduces the first review copy. `--rev r2` writes a new copy next to it with the
// neck-r3 close-up art and, when present, the synthesized release SFX bed (audio/sfx/bankai-release-<rev>.wav).
const revArg = process.argv.indexOf('--rev');
const rev = revArg > 0 ? process.argv[revArg + 1]! : '';
if (rev && !/^r[2-9]$/.test(rev)) throw Error('--rev must be r2..r9');
const suffix = rev ? '-' + rev : '';
const clip = join(work, spec.file);
const output = join(work, spec.output.replace(/\.mp4$/, suffix + '.mp4'));
// r3 changes only the scenes around the release (pose-first motion, open decision 34); the release itself and its
// SFX timing are unchanged, so without its own bed r3 reuses the r2 bed.
const sfxName = !rev ? '' : ['bankai-release-' + rev + '.wav', 'bankai-release-r2.wav']
  .find((name) => existsSync(join(work, 'audio/sfx', name))) ?? '';
const sfxBed = sfxName ? join(work, 'audio/sfx', sfxName) : '';
const withSfx = Boolean(sfxBed);
const poseMotion = Boolean(rev && rev >= 'r3');
const publicPreview = join(work, 'render/preview.mp4');
const revertHash = sha256FileSync(publicPreview);
if (existsSync(output)) throw Error('Internal review output already exists; keep that review copy and choose a new revision.');
const measuredClip = Number(ffprobe(clip).format.duration);
if (sha256FileSync(clip) !== spec.sha256 || !Number.isFinite(measuredClip) ||
    Math.abs(measuredClip - spec.duration_seconds) > .015) throw Error('Original dialogue media no longer matches its record.');

const received = loadWords(repoDir);
if (!received.words) throw Error('Approved provider alignment unavailable.');
const canonical = received.words.words;
const isV4 = canonical.length === 106;
if (isV4 && (!rev || rev < 'r4' || !spec.v4)) throw Error('Script v4 narration renders only as r4 or later with the v4 mix record.');
const profile = formatProfile(channel, state.format);
let words: Word[], clipAt: number, cues: { bankai: Word; sinkEnd: number; rowsStart: number; rowsFull: number };
let segments: Segment[] = [], v4Extra: Record<string, unknown> = {};
const { start, end, before_word, through_word } = spec.narrator_cut;
if (isV4) {
  const v4 = v4Timeline(canonical, spec.clip_words, spec.duration_seconds, spec.v4!.plan);
  ({ segments, clipAt } = v4);
  words = v4.cueWords;
  cues = { bankai: v4.bankai, sinkEnd: clipAt + spec.motion.sink_end, rowsStart: clipAt + spec.motion.rows_start,
    rowsFull: clipAt + spec.motion.rows_full };
  v4Extra = { hook: v4.hook, captionWords: v4.captionWords };
  console.log('v4 pauses ' + JSON.stringify(v4.pauses) + ' · clip at ' + clipAt.toFixed(3));
} else {
  if (before_word !== 41 || through_word !== 42 || canonical[before_word]?.w !== 'Senbonzakura' ||
      canonical[through_word]?.w !== 'Kageyoshi.' || !(end > start) ||
      (canonical[before_word-1]?.end ?? Infinity) > start ||
      (canonical[through_word+1]?.start ?? 0) < end) {
    throw Error('Name substitution would affect approved narration outside the canonical name.');
  }
  clipAt = start + spec.lead_seconds;
  const returnAt = clipAt + spec.duration_seconds + spec.tail_seconds;
  const delta = returnAt - end;
  const shiftClipWord = (word: Word): Word => ({ w: word.w, start: clipAt + word.start, end: clipAt + word.end });
  words = canonical.map((word, index) => {
    if (index < before_word) return word;
    if (index <= through_word) return shiftClipWord(spec.clip_words[index - before_word + 1]!);
    return { ...word, start: word.start + delta, end: word.end + delta };
  });
  cues = {
    bankai: shiftClipWord(spec.clip_words[0]),
    sinkEnd: clipAt + spec.motion.sink_end,
    rowsStart: clipAt + spec.motion.rows_start,
    rowsFull: clipAt + spec.motion.rows_full,
  };
}
const lastWord = isV4 ? (v4Extra.captionWords as Word[]).at(-1)! : words.at(-1)!;
const frames = Math.round((lastWord.end + .62) * profile.fps);
const duration = frames / profile.fps;
const props = { assetRoot: 'bankai-002', words, duration, internalReveal: cues, ...(rev ? { release: 'r2' } : {}),
  ...(poseMotion ? { motion: 'r3' } : {}), ...v4Extra };
if (process.argv.includes('--props-only')) {
  writeFileSync(join(work, 'motion', 'internal-' + (rev || 'r1') + '.props.json'), JSON.stringify(props));
  console.log('props written'); process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), 'aib-byakuya-internal-'));
const publicDir = join(tmp, 'public');
const save = (from: string, relative: string) => {
  const dest = join(publicDir, relative);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(from, dest, constants.COPYFILE_EXCL);
};
const saveStage = (file: string) => save(join(work, 'motion', 'release-proof', file), 'bankai-002/release/' + file);
const verified = animeLibrary(cfg).files;
const fromLibrary = (relative: string, dest: string) => {
  const source = verified.get(relative);
  if (!source) throw Error('Unregistered source art: ' + relative);
  save(source, 'bankai-002/' + dest);
};
const motion = realMotionDeps(cfg);
for (const name of ['sink-day.png', 'sink-indigo.png', 'row-ground.png', 'senbonzakura-point-down.png',
                    'giant-sword.png', 'blade-fragment.png', 'release-right-hand-grip.png', 'release-right-hand-open.png']) {
  saveStage(name);
}
fromLibrary('revisions/byakuya-neck-' + (rev ? 'r3' : 'r2') + '/byakuya.png', 'release/byakuya.png');
fromLibrary('pilot/sokyoku-background.png', 'hill.png');
for (let i = 0; i < 4; i++) {
  fromLibrary('revisions/byakuya-neck-r2/byakuya_f' + i + '.png', 'byakuya-' + i + '.png');
  fromLibrary('pilot/sprites/idle/ichigo-shikai_f' + i + '.png', 'shikai-' + i + '.png');
  fromLibrary('pilot/sprites/idle/ichigo-bankai_f' + i + '.png', 'ichigo-bankai-' + i + '.png');
}
if (poseMotion) {
  const poses = [...verified.keys()].filter((relative) => relative.startsWith('poses/aib-byakuya-bankai-002/'));
  if (poses.length < 15) throw Error('Episode r3 poses are not registered in the channel library.');
  for (const relative of poses) fromLibrary(relative, 'poses/' + relative.split('/').at(-1));
}
const font = join(motion.remotionDir, 'public', 'fonts', 'pressstart2p', 'PressStart2P-Regular.ttf');
save(font, 'fonts/pressstart2p/PressStart2P-Regular.ttf');
const propsPath = join(tmp, 'props.json');
writeFileSync(propsPath, JSON.stringify(props));
const picture = join(tmp, 'picture.mp4');
console.log('Rendering internal dialogue picture · ' + frames + ' frames');
const rendered = motion.exec(process.execPath, [
  motion.remotionCli, 'render', 'src/index.ts', 'AIBByakuyaBankaiVisual', picture,
  '--public-dir=' + publicDir, '--props=' + propsPath, '--codec=h264', '--crf=15',
  '--pixel-format=yuv420p', '--color-space=bt709', '--concurrency=5', '--log=warn',
], { cwd: motion.remotionDir });
if (rendered.code !== 0) throw Error('Remotion failed: ' + rendered.stderr.slice(-3000));

const post = join(work, 'audio/post/narration.wav');
const pictureTrack = ffprobe(picture).streams.find((s) => s.codec_type === 'video');
const videoCodec = pictureTrack?.pix_fmt === 'yuv420p'
  ? ['-c:v', 'copy']
  : ['-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast',
     '-crf', '16', '-profile:v', 'high', '-color_range', 'tv',
     '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709'];
const tempOutput = join(tmp, 'review.mp4');
const gainDb = isV4 ? spec.v4!.gain_db : spec.gain_db;
const clipChain = '[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration=' + spec.duration_seconds +
  ',asetpts=PTS-STARTPTS,afade=t=in:d=0.018,afade=t=out:st=4.93:d=0.07,volume=' + gainDb + 'dB';
const narrationParts = isV4 ? segments.filter((x) => x.kind === 'narration').length : 2;
const parts: string[] = ['[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=' + narrationParts +
  Array.from({ length: narrationParts }, (_, i) => '[n' + i + ']').join('')];
const order: string[] = [];
if (isV4) {
  let n = 0;
  segments.forEach((seg, i) => {
    if (seg.kind === 'narration') {
      parts.push('[n' + n++ + ']atrim=start=' + seg.from + (Number.isFinite(seg.to) ? ':end=' + seg.to : '') + ',asetpts=PTS-STARTPTS[g' + i + ']');
    } else if (seg.kind === 'clip') {
      parts.push(clipChain + '[g' + i + ']');
    } else {
      parts.push('anullsrc=r=48000:cl=stereo,atrim=duration=' + seg.seconds.toFixed(4) + '[g' + i + ']');
    }
    order.push('[g' + i + ']');
  });
} else {
  parts.push('[n0]atrim=end=' + start + ',asetpts=PTS-STARTPTS[before]', '[n1]atrim=start=' + end + ',asetpts=PTS-STARTPTS[after]',
    'anullsrc=r=48000:cl=stereo,atrim=duration=' + spec.lead_seconds + '[lead]', clipChain + '[voice]',
    'anullsrc=r=48000:cl=stereo,atrim=duration=' + spec.tail_seconds + '[tail]');
  order.push('[before]', '[lead]', '[voice]', '[tail]', '[after]');
}
// v4: competing SFX dip under the original dialogue (ramped, from just before "Bankai." to after "Kageyoshi.")
const duck = isV4 ? (() => {
  const a0 = cues.bankai.start - .2, a1 = clipAt + spec.clip_words[2].end + .3, r = .12;
  const g = Math.pow(10, spec.v4!.sfx_duck_db / 20);
  return ",volume='1-(1-" + g.toFixed(4) + ")*max(0,min(1,min((t-" + a0.toFixed(3) + ")/" + r + ",(" + a1.toFixed(3) + "-t)/" + r + ")))':eval=frame";
})() : '';
const audioFilter = [
  ...parts,
  order.join('') + 'concat=n=' + order.length + ':v=0:a=1,apad,atrim=duration=' + duration +
    (withSfx ? '[dry];[3:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=duration=' + duration + duck +
      '[sfx];[dry][sfx]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=disabled[a]' : '[a]'),
].join(';');
ffmpegOk(['-nostdin', '-n', '-i', picture, '-i', post, '-i', clip, ...(withSfx ? ['-i', sfxBed] : []), '-filter_complex', audioFilter,
  '-map', '0:v:0', '-map', '[a]', ...videoCodec, '-c:a', 'aac', '-profile:a', 'aac_low', '-b:a', '384k',
  '-ar', '48000', '-ac', '2', '-movflags', '+faststart', tempOutput], 'Byakuya internal dialogue mix');
const measured = ffprobe(tempOutput);
const video = measured.streams.find((s) => s.codec_type === 'video');
if (video?.width !== profile.width || video.height !== profile.height || video.pix_fmt !== 'yuv420p' ||
    Math.abs(Number(measured.format.duration) - duration) > .06 ||
    sha256FileSync(publicPreview) !== revertHash || !gateValid(cfg, state, 'G3').ok) {
  throw Error('Internal review failed its output or preserved-master checks.');
}
copyFileSync(tempOutput, output, constants.COPYFILE_EXCL);
writeJson(join(work, 'render/internal-review-bankai' + suffix + '.json'), {
  output: spec.output.replace(/\.mp4$/, suffix + '.mp4'), revision: rev || 'r1', internal_review_only: true,
  sfx_bed: withSfx ? { file: 'audio/sfx/' + sfxName, sha256: sha256FileSync(sfxBed) } : null, publishable: false, rights_status: row.rights_status,
  output_sha256: sha256FileSync(output), source_sha256: spec.sha256, narration_sha256: received.words.audio_sha256,
  public_preview_sha256: revertHash, source_seconds: [spec.source_start_seconds, spec.source_end_seconds],
  replacement: isV4
    ? { script: Object.keys(state.gates.G2?.files ?? {}).find((f) => /^script\.v\d+\.md$/.test(f)) ?? null, segments, clip_starts: clipAt, clip_ends: clipAt + spec.duration_seconds,
        sink_end: cues.sinkEnd, rows_start: cues.rowsStart, rows_full: cues.rowsFull, sfx_duck_db: spec.v4!.sfx_duck_db }
    : { narrator_removed: [start, end], clip_starts: clipAt, clip_ends: clipAt + spec.duration_seconds,
        narration_resumes: clipAt + spec.duration_seconds + spec.tail_seconds,
        timing_offset: clipAt + spec.duration_seconds + spec.tail_seconds - end, sink_end: cues.sinkEnd,
        rows_start: cues.rowsStart, rows_full: cues.rowsFull },
  gain_db: gainDb, background_music: false, duration, temporary_picture: picture,
});
console.log(output);
