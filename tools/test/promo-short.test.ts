/** Tanıtım Short'u (açık karar 25): çıktı profili, dikey filtre, QC süre sınırı, cs derive ve türetilmiş G2/G3 feragati. */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { gateValid } from '../src/checks.ts';
import { deriveProduction, parseWordRange, sliceBounds, waiveDerivedGate } from '../src/derive.ts';
import { EDIT_PLAN_SCHEMA, OUTPUT_PROFILES, loadEditPlan } from '../src/editplan.ts';
import { readManifest } from '../src/manifest.ts';
import { ffmpegOk, ffprobe, hasFfmpeg } from '../src/media.ts';
import { productionDir } from '../src/paths.ts';
import { type Measurements, evaluate } from '../src/qc.ts';
import { sceneFilter } from '../src/render.ts';
import { DERIVED_FILE, type DerivedInfo, loadState, saveState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox, write } from './helpers.ts';
import { CH, WORDS, approvedProduction, media, row, writeManifest, writeMediaFile, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());
const skip = hasFfmpeg() ? false : 'ffmpeg yok';

// --- render: yatay regresyon + dikey sarma

test('yatay sceneFilter değişmedi (regresyon: pilot render grafiği)', () => {
  assert.equal(
    sceneFilter({ type: 'clip', asset_id: 'A', in: 5.44 }, 674),
    'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=30,format=yuv420p,tpad=stop_mode=clone:stop_duration=0.2,trim=end_frame=674,setpts=PTS-STARTPTS',
  );
  assert.equal(
    sceneFilter({ type: 'color', color: '#101010' }, 60),
    'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=30,format=yuv420p,tpad=stop_mode=clone:stop_duration=0.2,trim=end_frame=60,setpts=PTS-STARTPTS',
  );
  assert.equal(sceneFilter({ type: 'color', color: '#101010' }, 60, { vertical: false }), sceneFilter({ type: 'color', color: '#101010' }, 60));
});

test('dikey sceneFilter: yatay kare + bulanık dolgu sarması (kırpma/zoom yok, ön plan 1080 genişlik)', () => {
  const land = sceneFilter({ type: 'clip', asset_id: 'A', in: 5.44 }, 674);
  const vert = sceneFilter({ type: 'clip', asset_id: 'A', in: 5.44 }, 674, { vertical: true, tag: 'b3' });
  assert.ok(vert.startsWith(`${land},`), 'dikey grafik yatay grafiğin üstüne kurulur');
  for (const part of ['split', 'gblur', 'scale=1080:-2:flags=lanczos', 'overlay=(W-w)/2:(H-h)/2', 'format=yuv420p']) assert.ok(vert.includes(part), part);
  assert.ok(vert.includes('b3'), 'etiketler sahneye özgü');
});

test('dikey sceneFilter ffmpeg ile 1080×1920 üretir', { skip }, () => {
  sb = sandbox();
  const out = join(sb.root, 'v.mp4');
  const vf = sceneFilter({ type: 'color', color: '#101010' }, 15, { vertical: true, tag: 'bx' });
  ffmpegOk(['-f', 'lavfi', '-i', 'testsrc=size=1280x720:rate=30:duration=1', '-filter_complex', `[0:v]${vf}[v]`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'ultrafast', out], 'dikey duman testi');
  const v = ffprobe(out).streams.find((s) => s.codec_type === 'video')!;
  assert.equal(v.width, 1080);
  assert.equal(v.height, 1920);
});

// --- QC

const good: Omit<Measurements, 'findings' | 'open_critical'> = {
  schema: 'creator-studio/qc-measurements@1',
  production: 'x',
  file: 'render/preview.mp4',
  sha256: 'a'.repeat(64),
  measured_at: '',
  duration: 35,
  expected_duration: 35,
  video: { codec: 'h264', profile: 'High', pix_fmt: 'yuv420p', width: 1080, height: 1920, fps: 30 },
  audio: { codec: 'aac', profile: 'LC', sample_rate: 48000, channels: 2, bit_rate: 384000 },
  faststart: true,
  loudness: { integrated: -14.2, lra: 3, true_peak: -1.6 },
  black: [],
  silence: [],
};
const V = OUTPUT_PROFILES['vertical-1080x1920'];
const codes = (f: ReturnType<typeof evaluate>, sev = 'CRITICAL') => f.filter((x) => x.severity === sev).map((x) => x.code);

test('QC dikey profil: 1080×1920 temiz, 1920×1080 CRITICAL, 60 sn üstü max-duration CRITICAL', () => {
  assert.deepEqual(evaluate(good, [], V), []);
  assert.ok(codes(evaluate({ ...good, video: { ...good.video, width: 1920, height: 1080 } }, [], V)).length > 0);
  assert.deepEqual(codes(evaluate({ ...good, duration: 60 }, [], V)), []);
  assert.deepEqual(codes(evaluate({ ...good, duration: 60.5, expected_duration: 60.5 }, [], V)), ['max-duration']);
  // yatay varsayılan değişmedi: dikey çözünürlük yatayda hata, süre sınırı yok
  assert.ok(codes(evaluate(good, [])).length > 0);
  assert.deepEqual(codes(evaluate({ ...good, duration: 600, expected_duration: 600, video: { ...good.video, width: 1920, height: 1080 } }, [])), []);
});

// --- edit-plan output.profile

function planWith(output: unknown): string[] {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  write(sb.cfg, CH, GAMING_ID, 'edit-plan.json', JSON.stringify({ schema: EDIT_PLAN_SCHEMA, production: GAMING_ID, narration: 'audio/post/narration.wav', output, scenes: [{ id: 's1', words: [0, 9], visual: { type: 'color', color: '#000000' } }] }));
  writeMediaFile(sb.cfg, GAMING_ID, 'audio/raw/take1.wav', 'x');
  writeWords(sb.cfg, GAMING_ID);
  return loadEditPlan(productionDir(sb.cfg, CH, GAMING_ID)).problems.filter((p) => p.includes('output'));
}

test('edit-plan output.profile: dikey kabul, bilinmeyen değer ve fazla alan reddedilir', () => {
  assert.deepEqual(planWith({ profile: 'vertical-1080x1920' }), []);
  sb!.cleanup();
  assert.equal(planWith({ profile: 'square' }).length, 1);
  sb!.cleanup();
  assert.equal(planWith({ profile: 'vertical-1080x1920', fps: 60 }).length, 1);
});

// --- cs derive

test('parseWordRange ve sliceBounds: duraklama payı, sonraki kelimeye taşmaz', () => {
  assert.deepEqual(parseWordRange('0-76'), [0, 76]);
  assert.throws(() => parseWordRange('5-2'));
  assert.throws(() => parseWordRange('a-b'));
  const b = sliceBounds(WORDS, 0, 3);
  assert.equal(b.start, 0.45);
  assert.equal(b.end, 1.53); // min(1.5+0.35, 1.55-0.02)
  assert.equal(sliceBounds(WORDS, 9, 9).end, 5.85);
  assert.throws(() => sliceBounds(WORDS, 0, 10));
});

/** Yayınlanmış ebeveyn: G2 (script.v1.md), G3 (ham kayıt + words.json), G4/G5 kayıtları, VERIFIED bir klip, müzik. */
function publishedParent(withG5 = true): void {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const raw = media(sb.cfg, id, 'audio/raw/take1.wav');
  mkdirSync(join(raw, '..'), { recursive: true });
  ffmpegOk(['-f', 'lavfi', '-i', 'sine=frequency=440:duration=6:sample_rate=48000', '-c:a', 'pcm_s24le', raw], 'test tonu');
  writeWords(sb.cfg, id);
  const clip = writeMediaFile(sb.cfg, id, 'assets/clip1.mp4', 'clip-bytes');
  writeManifest(sb.cfg, id, [row(id, { sha256: sha256FileSync(clip), reviewer_note: 'kullanıcı verdi' }), row(id, { asset_id: 'other', file: `productions/${CH}/${id}/assets/other.mp4` })]);
  writeMediaFile(sb.cfg, id, 'audio/music/bed.mp3', 'music-bytes');
  const s = loadState(sb.cfg, id);
  const at = '2026-11-26T00:00:00Z';
  s.gates.G3 = { gate: 'G3', approved_at: at, approved_by: 'user', recorded_by: 'EP', files: { 'media:audio/raw/take1.wav': sha256FileSync(raw), 'words.json': sha256FileSync(join(productionDir(sb.cfg, CH, id), 'words.json')) } };
  s.gates.G4 = { gate: 'G4', approved_at: at, approved_by: 'user', recorded_by: 'EP', files: {} };
  if (withG5) s.gates.G5 = { gate: 'G5', approved_at: at, approved_by: 'user', recorded_by: 'user', files: {} };
  s.stage = 23;
  saveState(sb.cfg, s);
}

const OPTS = { suffix: 'short01', words: [0, 3] as [number, number], assets: ['clip1'], media: ['audio/music/bed.mp3'] };
const DID = `${GAMING_ID}-short01`;

test('cs derive: ebeveynde G5 yoksa türetilmez', { skip }, () => {
  publishedParent(false);
  assert.throws(() => deriveProduction(sb!.cfg, GAMING_ID, OPTS), /G5 kaydı yok/);
});

test('cs derive: dilim, words, manifest ve kopya sha’ları; aşama 15; ebeveyn değişmez', { skip }, () => {
  publishedParent();
  const pManifest = readFileSync(join(productionDir(sb!.cfg, CH, GAMING_ID), 'asset-manifest.csv'), 'utf8');
  const s = deriveProduction(sb!.cfg, GAMING_ID, OPTS);
  assert.equal(s.id, DID);
  assert.equal(s.stage, 15);
  assert.equal(s.format, 'promo-short');
  assert.deepEqual(s.parent, { id: GAMING_ID, channel: CH });
  assert.deepEqual(s.gates, {});

  const dir = productionDir(sb!.cfg, CH, DID);
  const info = JSON.parse(readFileSync(join(dir, DERIVED_FILE), 'utf8')) as DerivedInfo;
  const slice = media(sb!.cfg, DID, info.narration.file);
  assert.equal(info.narration.file, 'audio/raw/narration-w0-3.wav');
  assert.equal(sha256FileSync(slice), info.narration.sha256);
  assert.deepEqual([info.words.cut_start, info.words.cut_end], [0.45, 1.53]);
  const dur = Number(ffprobe(slice).format.duration);
  assert.ok(Math.abs(dur - (1.53 - 0.45)) < 0.01, `dilim süresi ${dur}`);

  const w = JSON.parse(readFileSync(join(dir, 'words.json'), 'utf8'));
  assert.equal(w.audio, info.narration.file);
  assert.equal(w.audio_sha256, info.narration.sha256);
  assert.equal(w.words.length, 4);
  assert.deepEqual([w.words[0].start, w.words[0].end], [0.05, 0.35]);
  assert.equal(sha256FileSync(join(dir, 'words.json')), info.words_sha256);

  const m = readManifest(dir)!;
  assert.deepEqual([...m.rows.keys()], ['clip1']);
  const r = m.rows.get('clip1')!;
  assert.equal(r.file, `productions/${CH}/${DID}/assets/clip1.mp4`);
  assert.equal(r.rights_status, 'VERIFIED');
  assert.equal(r.verified_by, 'user');
  assert.match(r.reviewer_note, /^kullanıcı verdi; türetildi: gaming-test-story-001/);
  assert.equal(sha256FileSync(join(sb!.cfg.mediaDir!, r.file)), r.sha256);
  assert.equal(sha256FileSync(media(sb!.cfg, DID, 'audio/music/bed.mp3')), info.media['audio/music/bed.mp3']);

  assert.equal(readFileSync(join(productionDir(sb!.cfg, CH, GAMING_ID), 'asset-manifest.csv'), 'utf8'), pManifest);
  assert.throws(() => deriveProduction(sb!.cfg, GAMING_ID, OPTS), /zaten var/);
  assert.throws(() => deriveProduction(sb!.cfg, DID, { ...OPTS, suffix: 'x' }), /Türetilmiş prodüksiyondan/);
});

test('cs derive: ebeveyn ham kaydı değiştiyse ya da asset ebeveynin assets/ dışındaysa durur', { skip }, () => {
  publishedParent();
  writeManifest(sb!.cfg, GAMING_ID, [row(GAMING_ID, { file: `productions/${CH}/başka/assets/clip1.mp4` })]);
  assert.throws(() => deriveProduction(sb!.cfg, GAMING_ID, OPTS), /assets\/ klasöründe değil/);
  assert.throws(() => deriveProduction(sb!.cfg, GAMING_ID, { ...OPTS, assets: [], media: ['../x.mp3'] }), /--media yalnız/);
  writeFileSync(media(sb!.cfg, GAMING_ID, 'audio/raw/take1.wav'), 'bozuk');
  assert.throws(() => deriveProduction(sb!.cfg, GAMING_ID, { ...OPTS, assets: [] }), /G3: onaylanan dosya değişti|ham kaydı/);
  assert.equal(existsSync(productionDir(sb!.cfg, CH, DID)), false);
});

test('türetilmiş G2/G3 feragati: sıra, bağlar ve ebeveyn değişince geçersizlik', { skip }, () => {
  publishedParent();
  deriveProduction(sb!.cfg, GAMING_ID, OPTS);
  const cfg = sb!.cfg;
  assert.throws(() => waiveDerivedGate(cfg, DID, 'G3', 'ebeveynden', 'user'), /Önce G2/);
  assert.throws(() => waiveDerivedGate(cfg, DID, 'G4', 'x', 'user'), /yalnız G2 ve G3/);
  waiveDerivedGate(cfg, DID, 'G2', 'metin onaylı script.v1.md’den birebir', 'user');
  const s = waiveDerivedGate(cfg, DID, 'G3', 'anlatım ebeveynin G3 kaydının dilimi', 'user');
  assert.ok(s.gates.G3!.waiver);
  assert.ok('media:audio/raw/narration-w0-3.wav' in s.gates.G3!.files);
  assert.equal(s.waivers.length, 2);
  assert.throws(() => waiveDerivedGate(cfg, DID, 'G2', 'tekrar', 'user'), /zaten var/);
  assert.deepEqual(gateValid(cfg, s, 'G2').problems, []);
  assert.deepEqual(gateValid(cfg, s, 'G3').problems, []);

  // Dilimi değiştirmek G3'ü bozar
  const slice = media(cfg, DID, 'audio/raw/narration-w0-3.wav');
  const keep = readFileSync(slice);
  writeFileSync(slice, 'x');
  assert.equal(gateValid(cfg, loadState(cfg, DID), 'G3').ok, false);
  writeFileSync(slice, keep);
  assert.equal(gateValid(cfg, loadState(cfg, DID), 'G3').ok, true);

  // Ebeveyn senaryosu değişirse türetilmiş G2 de geçersiz
  write(cfg, CH, GAMING_ID, 'script.v1.md', 'değişti');
  const g2 = gateValid(cfg, loadState(cfg, DID), 'G2');
  assert.equal(g2.ok, false);
  assert.match(g2.problems.join('\n'), /script\.v1\.md/);
});

test('türetilmemiş prodüksiyonda G3 feragati yok', () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  assert.throws(() => waiveDerivedGate(sb!.cfg, GAMING_ID, 'G3', 'x', 'user'), /türetilmiş değil/);
});
