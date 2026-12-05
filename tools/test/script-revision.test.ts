import assert from 'node:assert/strict';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { test } from 'node:test';
import { gateValid } from '../src/checks.ts';
import { narrationDiff } from '../src/narration.ts';
import { advance, approveG2, approveG3, approveG4, reopenScriptReview } from '../src/ops.ts';
import { type Channel, type Config } from '../src/paths.ts';
import { MEASUREMENTS_FILE } from '../src/qc.ts';
import { PREVIEW } from '../src/render.ts';
import { REVIEWS } from '../src/stages.ts';
import { loadState, saveState, statePath } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { AI_ID, CC_ID, sandbox, startedProduction, write } from './helpers.ts';
import { setStage, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

function review(cfg: Config, ch: Channel, id: string, script: string): void {
  const sha = sha256FileSync(script);
  const hashes = REVIEWS[ch].map(({ agent, file }) => {
    const path = write(cfg, ch, id, file, `---\nreviewer: ${agent}\nscript: ${basename(script)}\nscript_sha256: ${sha}\n---\n`);
    return `  ${file}: ${sha256FileSync(path)}`;
  });
  write(cfg, ch, id, 'script-review.md', `---\nscript_sha256: ${sha}\nreviews:\n${hashes.join('\n')}\n---\n`);
}

function approved(cfg: Config, ch: Channel, id: string): string {
  startedProduction(cfg, id, ch);
  setStage(cfg, id, 7);
  const old = write(cfg, ch, id, 'script.v1.md', '# Old\nOld narration.\n');
  review(cfg, ch, id, old);
  advance(cfg, id);
  approveG2(cfg, id, 'user');
  return old;
}

for (const [ch, id] of [['cost-culture', CC_ID], ['ai-product-building', AI_ID]] as const) {
  test(`${ch}: script reopen arşivler, aşama 8 için yeni inceleme ister ve G2 kaydetmez`, (t) => {
    const { cfg, cleanup } = sandbox();
    t.after(cleanup);
    const old = approved(cfg, ch, id);
    setStage(cfg, id, 14);
    const before = loadState(cfg, id);
    assert.equal(before.script_revisions, undefined);
    assert.throws(() => reopenScriptReview(cfg, id), /daha yeni/);
    assert.deepEqual(loadState(cfg, id), before);
    const next = write(cfg, ch, id, 'script.v2.md', '# New\nNew narration.\n');
    const reopened = reopenScriptReview(cfg, id);
    assert.equal(reopened.stage, 7);
    assert.deepEqual(reopened.gates, { G1: before.gates.G1 });
    assert.deepEqual(reopened.script_revisions?.[0]?.gates.G2, before.gates.G2);
    assert.equal(sha256FileSync(old), before.gates.G2?.files['script.v1.md']);
    assert.deepEqual(reopened.events.slice(0, -1), before.events);
    const stateFile = statePath(cfg, ch, id);
    const bytes = readFileSync(stateFile);
    assert.throws(() => reopenScriptReview(cfg, id), /aşama 8–21/);
    assert.deepEqual(readFileSync(stateFile), bytes);
    assert.throws(() => advance(cfg, id), /script_sha256/);
    unlinkSync(next);
    assert.throws(() => advance(cfg, id), /script\.v2\.md veya daha yeni/);
    write(cfg, ch, id, 'script.v2.md', '# New\nNew narration.\n');
    review(cfg, ch, id, next);
    assert.equal(advance(cfg, id).stage, 8);
    assert.equal(gateValid(cfg, loadState(cfg, id), 'G2').ok, false);
    assert.equal(approveG2(cfg, id, 'user').gates.G2?.files['script.v2.md'], sha256FileSync(next));
  });
}

test('script reopen: yayın durumu ve yarım kalan durum dosyası', (t) => {
  const { cfg, cleanup } = sandbox();
  t.after(cleanup);
  approved(cfg, 'cost-culture', CC_ID);
  const path = statePath(cfg, 'cost-culture', CC_ID);
  write(cfg, 'cost-culture', CC_ID, 'script.v2.md', 'New narration.\n');
  const state = loadState(cfg, CC_ID);
  for (const change of [{ publish_status: 'uploading' as const }, { upload_id: 'old-upload' }, { stage: 22 }, { paused: true }]) {
    saveState(cfg, { ...state, ...change });
    const bytes = readFileSync(path);
    assert.throws(() => reopenScriptReview(cfg, CC_ID), /yayın aşamasından önce|duraklatılmış/);
    assert.deepEqual(readFileSync(path), bytes);
  }
  saveState(cfg, state);
  writeFileSync(`${path}.tmp-${process.pid}`, '{"stage":');
  assert.deepEqual(loadState(cfg, CC_ID), state);
  assert.equal(reopenScriptReview(cfg, CC_ID).script_revisions?.length, 1);
});

test('revizyon G3 ve G4 için yeni anlatımı ve yeni önizlemeyi gerektirir', (t) => {
  const { cfg, cleanup } = sandbox();
  t.after(cleanup);
  const ch = 'cost-culture';
  const id = CC_ID;
  approved(cfg, ch, id);
  setStage(cfg, id, 13);
  const oldAudio = writeMediaFile(cfg, id, 'audio/raw/take1.wav', 'old narration audio');
  writeWords(cfg, id);
  narrationDiff(cfg, loadState(cfg, id));
  const oldG3 = approveG3(cfg, id, 'user').gates.G3;
  setStage(cfg, id, 20);
  const preview = writeMediaFile(cfg, id, PREVIEW, 'old preview');
  const oldSha = sha256FileSync(preview);
  const next = write(cfg, ch, id, 'script.v2.md', 'New narration.\n');
  const reopened = reopenScriptReview(cfg, id);
  assert.deepEqual(reopened.script_revisions?.[0]?.gates.G3, oldG3);
  assert.equal(reopened.script_revisions?.[0]?.preview_sha256, oldSha);
  assert.equal(readFileSync(oldAudio, 'utf8'), 'old narration audio');
  assert.equal(sha256FileSync(preview), oldSha);
  review(cfg, ch, id, next);
  advance(cfg, id);
  approveG2(cfg, id, 'user');
  setStage(cfg, id, 13);
  assert.throws(() => approveG3(cfg, id, 'user'), /narration-deviations\.md güncel değil/);
  narrationDiff(cfg, loadState(cfg, id));
  assert.throws(() => approveG3(cfg, id, 'user'), /Önceki senaryonun kaydı/);

  writeMediaFile(cfg, id, 'audio/raw/take2.wav', 'new narration audio');
  writeWords(cfg, id, 'audio/raw/take2.wav');
  narrationDiff(cfg, loadState(cfg, id));
  assert.ok(approveG3(cfg, id, 'user').gates.G3);
  setStage(cfg, id, 20);
  writeMediaFile(cfg, id, MEASUREMENTS_FILE, JSON.stringify({ sha256: oldSha, file: PREVIEW, open_critical: 0 }));
  assert.throws(() => approveG4(cfg, id, 'user'), /yeni bir önizleme/);

  writeMediaFile(cfg, id, PREVIEW, 'new preview');
  const newSha = sha256FileSync(preview);
  const measures = writeMediaFile(cfg, id, MEASUREMENTS_FILE, JSON.stringify({ sha256: newSha, file: PREVIEW, open_critical: 0 }));
  write(cfg, ch, id, 'qc-report.md', `---\nrender_sha256: ${newSha}\nmeasurements_sha256: ${sha256FileSync(measures)}\nopen_critical: 0\n---\n`);
  writePlan(cfg, id, [{ id: 's1', words: [0, 9], visual: { type: 'color', color: '#000000' } }]);
  assert.equal(approveG4(cfg, id, 'user').gates.G4?.files[`media:${PREVIEW}`], newSha);
});
