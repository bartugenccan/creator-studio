/** Faz 4 CLI kablolaması: gerçek `cli.ts` süreci sandbox'a karşı çalışır (kütüphane çağrısı değil). */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { parseCsvObjects } from '../src/csv.ts';
import { ffmpegOk, hasFfmpeg } from '../src/media.ts';
import { productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction, media, row, setStage, writeManifest, writeMediaFile, writeWords } from './phase4-fixtures.ts';

const entry = join(import.meta.dirname, '..', 'src', 'cli.ts');
let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

function cs(args: string[], extraEnv: Record<string, string> = {}): { status: number | null; out: string } {
  const env = { ...process.env, CS_REPO_ROOT: sb!.cfg.repoRoot, CS_VAULT_DIR: sb!.cfg.vaultDir, MEDIA_DIR: sb!.cfg.mediaDir, ...extraEnv };
  const r = spawnSync(process.execPath, [entry, ...args], { env, encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

test('CLI: aşama alt sınırları reddeder, bayraklar ayrıştırılır (çıkış 2)', () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID); // aşama 13
  for (const [args, min] of [
    [['audio-post', GAMING_ID, '--denoise'], 17],
    [['render', GAMING_ID], 18],
    [['qc', GAMING_ID, '--file', 'render/x.mp4'], 19],
    [['export-final', GAMING_ID], 21],
  ] as const) {
    const r = cs([...args]);
    assert.equal(r.status, 2, r.out);
    assert.match(r.out, new RegExp(`aşama ${min}`), r.out);
  }
  const bad = cs(['audio-post', GAMING_ID, '--bilinmeyen']);
  assert.equal(bad.status, 2, bad.out);
});

test('CLI: narration-diff → gate approve G3 kaydı; G4 yanlış aşamada reddedilir', () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  writeMediaFile(sb.cfg, GAMING_ID, 'audio/raw/take1.wav', 'RIFF-test');
  writeWords(sb.cfg, GAMING_ID);
  const nd = cs(['narration-diff', GAMING_ID]);
  assert.equal(nd.status, 0, nd.out);
  assert.match(nd.out, /narration-deviations\.md/);
  const g3 = cs(['gate', 'approve', 'G3', GAMING_ID]);
  assert.equal(g3.status, 0, g3.out);
  assert.ok(loadState(sb.cfg, GAMING_ID).gates.G3, 'G3 kaydı state.json içinde olmalı');
  const g4 = cs(['gate', 'approve', 'G4', GAMING_ID]);
  assert.equal(g4.status, 2, g4.out);
  assert.match(g4.out, /G4 yalnız aşama 20/);
});

test('CLI: transcribe aşama 13 alt sınırı ve kayıt yokken çıkış 2', () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  setStage(sb.cfg, GAMING_ID, 12);
  const early = cs(['transcribe', GAMING_ID]);
  assert.equal(early.status, 2, early.out);
  assert.match(early.out, /aşama 13/);
  setStage(sb.cfg, GAMING_ID, 13);
  const none = cs(['transcribe', GAMING_ID, '--model', 'small.en']);
  assert.equal(none.status, 2, none.out);
  assert.match(none.out, /kayıt yok/);
});

const WAV = process.env.CS_TEST_WHISPER_WAV;
test('CLI: transcribe gerçek faster-whisper → narration-diff', { skip: WAV ? false : 'CS_TEST_WHISPER_WAV verilmedi', timeout: 300_000 }, () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  const realProject = join(import.meta.dirname, '..', 'transcribe');
  // Sandbox repo'suna Python projesini kopyala; venv olarak gerçek repodakini kullan (UV_PROJECT_ENVIRONMENT).
  const proj = join(sb.cfg.repoRoot, 'tools', 'transcribe');
  mkdirSync(proj, { recursive: true });
  for (const f of ['pyproject.toml', 'uv.lock', 'transcribe.py']) copyFileSync(join(realProject, f), join(proj, f));
  const dest = media(sb.cfg, GAMING_ID, 'audio/raw/take1.wav');
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(WAV!, dest);
  const r = cs(['transcribe', GAMING_ID], { UV_PROJECT_ENVIRONMENT: join(realProject, '.venv') });
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /words\.json · \d+ kelime · faster-whisper/);
  const nd = cs(['narration-diff', GAMING_ID]);
  assert.equal(nd.status, 0, nd.out);
  console.log(`CLI gerçek transkripsiyon: ${r.out.split('\n')[0]} | ${nd.out.trim()}`);
});

test('CLI: asset add satıra dosyayı bağlar, aşama 14 alt sınırı', () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  writeManifest(sb.cfg, GAMING_ID, [row(GAMING_ID, { file: '', sha256: '', rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' })]);
  const asset = parseCsvObjects(readFileSync(join(productionDir(sb.cfg, CH, GAMING_ID), 'asset-manifest.csv'), 'utf8'))[0]!.asset_id!;
  const src = join(sb.root, 'downloads', 'clip.mp4');
  mkdirSync(dirname(src), { recursive: true });
  writeFileSync(src, 'clip-bytes');
  const args = ['asset', 'add', GAMING_ID, '--asset', asset, '--from', src, '--method', 'publisher-press-kit', '--evidence', 'press kit terms, 2026-11-25'];
  const early = cs(args);
  assert.equal(early.status, 2, early.out);
  assert.match(early.out, /aşama 14/);
  setStage(sb.cfg, GAMING_ID, 14);
  const ok = cs(args);
  assert.equal(ok.status, 0, ok.out);
  assert.match(ok.out, /rights_status değişmedi/);
  const r = parseCsvObjects(readFileSync(join(productionDir(sb.cfg, CH, GAMING_ID), 'asset-manifest.csv'), 'utf8'))[0]!;
  assert.equal(r.rights_status, 'PENDING RIGHTS REVIEW');
  assert.equal(r.sha256, sha256FileSync(src));
  const noEvidence = cs(args.slice(0, -2));
  assert.equal(noEvidence.status, 2, noEvidence.out);
});

test('CLI: qc CRITICAL bulguda çıkış 1 döner', { skip: hasFfmpeg() ? false : 'ffmpeg yok', timeout: 120_000 }, () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  setStage(sb.cfg, GAMING_ID, 19);
  writeMediaFile(sb.cfg, GAMING_ID, 'render/.keep', '');
  ffmpegOk(['-nostats', '-y',
    '-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=25:duration=2',
    '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=2',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest',
    media(sb.cfg, GAMING_ID, 'render/bad.mp4')], 'fikstür');
  const r = cs(['qc', GAMING_ID, '--file', 'render/bad.mp4']);
  assert.equal(r.status, 1, r.out);
  const outside = cs(['qc', GAMING_ID, '--file', '../state.json']);
  assert.equal(outside.status, 2, outside.out);
});
