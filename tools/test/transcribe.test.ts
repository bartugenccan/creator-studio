/** cs transcribe — sahte runner ile birim testi; gerçek faster-whisper yalnız CS_TEST_WHISPER_WAV verilirse. */
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { loadWords } from '../src/editplan.ts';
import { narrationDiff } from '../src/narration.ts';
import { approveG3 } from '../src/ops.ts';
import { productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { type WhisperRunner, runWhisper, transcribe } from '../src/transcribe.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, WORDS, approvedProduction, media, writeMediaFile } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const fake: (words?: typeof WORDS) => WhisperRunner & { calls: string[] } = (words = WORDS) => {
  const calls: string[] = [];
  const fn = ((_cfg, abs, model) => {
    calls.push(`${abs}|${model}`);
    return { model: `fake ${model}`, language: 'en', words };
  }) as WhisperRunner & { calls: string[] };
  fn.calls = calls;
  return fn;
};

function setup(): string {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  return GAMING_ID;
}

test('transcribe: tek kayıt → words.json (schema, audio_sha256, model); narration-diff okur', () => {
  const id = setup();
  writeMediaFile(sb!.cfg, id, 'audio/raw/take1.wav', 'fake-wav');
  const run = fake();
  const r = transcribe(sb!.cfg, loadState(sb!.cfg, id), {}, run);
  assert.equal(r.file, 'audio/raw/take1.wav');
  assert.equal(r.words, WORDS.length);
  assert.equal(run.calls.length, 1);
  assert.match(run.calls[0]!, /take1\.wav\|small\.en$/);
  const prod = productionDir(sb!.cfg, CH, id);
  const w = loadWords(prod);
  assert.deepEqual(w.problems, []);
  assert.equal(w.words!.audio_sha256, sha256FileSync(media(sb!.cfg, id, 'audio/raw/take1.wav')));
  assert.equal(w.words!.model, 'fake small.en');
  assert.equal(loadState(sb!.cfg, id).events.at(-1)!.type, 'transcribe');
  assert.ok(narrationDiff(sb!.cfg, loadState(sb!.cfg, id)).deviations.length > 0);
});

test('transcribe: kayıt seçimi, geçersiz çıktı ve G3 sonrası ret', () => {
  const id = setup();
  assert.throws(() => transcribe(sb!.cfg, loadState(sb!.cfg, id), {}, fake()), /kayıt yok/);
  writeMediaFile(sb!.cfg, id, 'audio/raw/take1.wav', 'a');
  writeMediaFile(sb!.cfg, id, 'audio/raw/take2.wav', 'b');
  assert.throws(() => transcribe(sb!.cfg, loadState(sb!.cfg, id), {}, fake()), /birden çok kayıt/);
  assert.throws(() => transcribe(sb!.cfg, loadState(sb!.cfg, id), { file: 'audio/raw/../x.wav' }, fake()), /audio\/raw\/<dosya>/);
  assert.throws(() => transcribe(sb!.cfg, loadState(sb!.cfg, id), { file: 'audio/raw/take1.wav', model: 'x;rm' }, fake()), /--model geçersiz/);
  assert.throws(() => transcribe(sb!.cfg, loadState(sb!.cfg, id), { file: 'audio/raw/take1.wav' }, fake([])), /words boş/);
  assert.throws(
    () => transcribe(sb!.cfg, loadState(sb!.cfg, id), { file: 'audio/raw/take1.wav' }, fake([{ w: 'a', start: 2, end: 1 }])),
    /kelime 0 geçersiz/,
  );
  assert.equal(existsSync(join(productionDir(sb!.cfg, CH, id), 'words.json')), false, 'geçersiz çıktı words.json bırakmaz');

  transcribe(sb!.cfg, loadState(sb!.cfg, id), { file: 'audio/raw/take2.wav' }, fake());
  narrationDiff(sb!.cfg, loadState(sb!.cfg, id));
  approveG3(sb!.cfg, id, 'user');
  const before = readFileSync(join(productionDir(sb!.cfg, CH, id), 'words.json'), 'utf8');
  assert.throws(() => transcribe(sb!.cfg, loadState(sb!.cfg, id), { file: 'audio/raw/take2.wav' }, fake()), /G3 onaylı/);
  assert.equal(readFileSync(join(productionDir(sb!.cfg, CH, id), 'words.json'), 'utf8'), before);
});

const WAV = process.env.CS_TEST_WHISPER_WAV;
test('transcribe: gerçek faster-whisper (CPU int8) → narration-diff', { skip: WAV ? false : 'CS_TEST_WHISPER_WAV verilmedi' }, () => {
  const id = setup();
  const dest = media(sb!.cfg, id, 'audio/raw/take1.wav');
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(WAV!, dest);
  // Prodüksiyon sandbox repo'sunda; Python projesi (tools/transcribe) gerçek repodan çalışır.
  const realRepo = join(import.meta.dirname, '..', '..');
  const r = transcribe(sb!.cfg, loadState(sb!.cfg, id), {}, (cfg, abs, model) => runWhisper({ ...cfg, repoRoot: realRepo }, abs, model));
  assert.ok(r.words >= 5, `kelime sayısı: ${r.words}`);
  const d = narrationDiff(sb!.cfg, loadState(sb!.cfg, id));
  console.log(`gerçek transkripsiyon: ${r.words} kelime, ${d.deviations.length} sapma`);
});
