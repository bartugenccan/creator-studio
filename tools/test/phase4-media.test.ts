/**
 * Faz 4 — ffmpeg ile uçtan uca: test tonu (gerçek anlatım değil) → narration-diff → G3 → audio-post →
 * render → QC → G4 → export-final; ayrıca kasıtlı bozuk dosyada QC. ffmpeg yoksa atlanır.
 */
import assert from 'node:assert/strict';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { runAudioPost } from '../src/audiopost.ts';
import { gateValid } from '../src/checks.ts';
import { ffmpegOk, ffprobe, hasFfmpeg } from '../src/media.ts';
import { narrationDiff } from '../src/narration.ts';
import { approveG3, approveG4 } from '../src/ops.ts';
import { productionDir } from '../src/paths.ts';
import { MEASUREMENTS_FILE, runQc } from '../src/qc.ts';
import { exportFinal, renderPreview } from '../src/render.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { AI_ID, GAMING_ID, type Sandbox, sandbox, startedProduction } from './helpers.ts';
import { CH, WORDS, approvedProduction, media, row, setStage, writeManifest, writePlan, writeWords } from './phase4-fixtures.ts';

const skip = hasFfmpeg() ? false : 'ffmpeg yok';
let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const fx = (args: string[]): void => void ffmpegOk(['-nostats', '-y', ...args], 'fikstür');

function writeQcReport(id: string): void {
  const dir = productionDir(sb!.cfg, CH, id);
  const prev = sha256FileSync(media(sb!.cfg, id, 'render/preview.mp4'));
  const meas = sha256FileSync(media(sb!.cfg, id, MEASUREMENTS_FILE));
  writeFileSync(join(dir, 'qc-report.md'), `---\nrender_sha256: ${prev}\nmeasurements_sha256: ${meas}\nopen_critical: 0\n---\n\n# QC\n`);
}

test('uçtan uca: narration-diff → G3 → audio-post → render → QC → G4 → export-final', { skip, timeout: 240_000 }, () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const m = (rel: string) => media(sb!.cfg, id, rel);

  // Ham "kayıt": 6 sn test tonu, düşük seviye (audio-post yükseltmeli).
  fx(['-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=6', '-af', 'volume=-24dB', '-c:a', 'pcm_s16le', m('audio/raw/take1.wav')]);
  writeWords(sb.cfg, id);

  // G3 anlatım farkı olmadan verilmez.
  assert.throws(() => approveG3(sb!.cfg, id, 'user'), /narration-deviations\.md yok/);
  const d = narrationDiff(sb.cfg, loadState(sb.cfg, id));
  assert.deepEqual(d.deviations.map((x) => x.kind).sort(), ['eksik', 'tekrar']);
  // words.json diff'ten sonra değişirse rapor bayatlar.
  writeWords(sb.cfg, id, 'audio/raw/take1.wav', WORDS.map((x) => ({ ...x, p: 0.9 })));
  assert.throws(() => approveG3(sb!.cfg, id, 'user'), /words_sha256/);
  narrationDiff(sb.cfg, loadState(sb.cfg, id));
  const g3 = approveG3(sb.cfg, id, 'user').gates.G3!;
  assert.ok('media:audio/raw/take1.wav' in g3.files);
  assert.ok(gateValid(sb.cfg, loadState(sb.cfg, id), 'G3').ok);

  // Görseller: kendi grafik kartı + VERIFIED dış klip (test deseni).
  mkdirSync(m('graphics'), { recursive: true });
  fx(['-f', 'lavfi', '-i', 'color=c=0x3050a0:s=1920x1080', '-frames:v', '1', '-update', '1', m('graphics/card.png')]);
  fx(['-f', 'lavfi', '-i', 'testsrc=size=1280x720:rate=30:duration=10', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', m('assets/clip1.mp4')]);
  writePlan(sb.cfg, id);
  writeManifest(sb.cfg, id, [row(id, { sha256: sha256FileSync(m('assets/clip1.mp4')) })]);

  // PENDING klip render'ı durdurur.
  writeManifest(sb.cfg, id, [row(id, { sha256: sha256FileSync(m('assets/clip1.mp4')), rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' })]);
  setStage(sb.cfg, id, 18);
  assert.throws(() => renderPreview(sb!.cfg, loadState(sb!.cfg, id), { preset: 'veryfast' }), /yalnız VERIFIED/);
  writeManifest(sb.cfg, id, [row(id, { sha256: sha256FileSync(m('assets/clip1.mp4')) })]);

  const ap = runAudioPost(sb.cfg, loadState(sb.cfg, id));
  assert.ok(Math.abs(ap.second_pass.output_i! - -14) <= 1, `audio-post ${ap.second_pass.output_i} LUFS`);
  assert.ok(Math.abs(ap.input_duration - ap.output_duration) < 0.05);

  const r = renderPreview(sb.cfg, loadState(sb.cfg, id), { preset: 'veryfast' });
  assert.equal(r.frames, 180);
  assert.deepEqual(r.scenes.map((x) => x.frames), [35, 39, 106]);

  setStage(sb.cfg, id, 19);
  const q = runQc(sb.cfg, loadState(sb.cfg, id));
  assert.equal(q.open_critical, 0, JSON.stringify(q.findings, null, 1));
  assert.ok(q.findings.some((f) => f.code === 'black-intended'), 'koyu renk sahnesi kasıtlı siyah sayılmalı');
  assert.equal(q.faststart, true);
  assert.equal(q.video.profile, 'High');
  assert.ok(Math.abs(q.duration - 6) < 0.05);

  // G4: QC raporu olmadan ve bayat ölçümle verilmez.
  setStage(sb.cfg, id, 20);
  assert.throws(() => approveG4(sb!.cfg, id, 'user'), /qc-report\.md yok/);
  writeQcReport(id);
  const g4 = approveG4(sb.cfg, id, 'user').gates.G4!;
  assert.equal(g4.files['media:render/preview.mp4'], r.sha256);

  setStage(sb.cfg, id, 21);
  const fin = exportFinal(sb.cfg, loadState(sb.cfg, id));
  assert.equal(fin.sha256, r.sha256);

  // Önizleme değişirse G4 geçersiz, export-final reddedilir.
  appendFileSync(m('render/preview.mp4'), Buffer.from([0]));
  assert.equal(gateValid(sb.cfg, loadState(sb.cfg, id), 'G4').ok, false);
  assert.throws(() => exportFinal(sb!.cfg, loadState(sb!.cfg, id)), /G4 geçerli değil/);
  setStage(sb.cfg, id, 20);
  assert.throws(() => approveG4(sb!.cfg, id, 'user'), /QC ölçümü güncel önizlemeye ait değil/);
});

test('QC kasıtlı bozuk dosyayı yakalar: siyah kare, düşük loudness, 25 fps, faststart yok', { skip, timeout: 120_000 }, () => {
  sb = sandbox();
  const ch = 'ai-product-building';
  const s0 = startedProduction(sb.cfg, AI_ID, ch);
  const bad = join(sb.cfg.mediaDir!, 'productions', ch, AI_ID, 'render', 'bad.mp4');
  fx([
    '-f', 'lavfi', '-i', 'testsrc=size=1920x1080:rate=25:duration=6',
    '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=6',
    '-filter_complex', '[0:v]drawbox=x=0:y=0:w=iw:h=ih:color=black:t=fill:enable=between(t\\,2\\,3)[v];[1:a]volume=-30dB[a]',
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-ac', '2', bad,
  ]);
  assert.equal(ffprobe(bad).streams.length, 2);
  const q = runQc(sb.cfg, { channel: ch, id: s0.id }, 'render/bad.mp4');
  const codes = q.findings.filter((f) => f.severity === 'CRITICAL').map((f) => f.code);
  for (const c of ['black', 'loudness', 'fps', 'faststart']) assert.ok(codes.includes(c), `${c} bekleniyordu: ${codes.join(', ')}`);
  assert.ok(q.open_critical >= 4);
  assert.throws(() => runQc(sb!.cfg, { channel: ch, id: s0.id }, '../state.json'), /yalnız render\//);
});
