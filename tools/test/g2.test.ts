import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { gateValid, reviewsComplete } from '../src/checks.ts';
import { advance, approveG2, waiveG2 } from '../src/ops.ts';
import { type Channel, type Config } from '../src/paths.ts';
import { REVIEWS } from '../src/stages.ts';
import { loadState, saveState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { AI_ID, GAMING_ID, type Sandbox, sandbox, startedProduction, write, writeReview } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

function atStage(cfg: Config, id: string, stage: number): void {
  const s = loadState(cfg, id);
  s.stage = stage;
  saveState(cfg, s);
}

/** Senaryo + kanalın tüm incelemeleri + EP sentezi. */
function fullReview(cfg: Config, ch: Channel, id: string): string {
  const script = write(cfg, ch, id, 'script.v1.md', '# Script v1\nHello.\n');
  for (const r of REVIEWS[ch]) writeReview(cfg, ch, id, r.file, r.agent, script);
  writeSynthesis(cfg, ch, id, script);
  return script;
}

function writeSynthesis(cfg: Config, ch: Channel, id: string, script: string): void {
  const dir = script.slice(0, -'script.v1.md'.length);
  const lines = REVIEWS[ch].map((r) => `  ${r.file}: ${sha256FileSync(dir + r.file)}`).join('\n');
  write(cfg, ch, id, 'script-review.md', `---\nscript_sha256: ${sha256FileSync(script)}\nreviews:\n${lines}\n---\n\n# Sentez\n`);
}

test('gaming: beş inceleme + sentez → G2; senaryo değişince G2 geçersiz', () => {
  sb = sandbox();
  const ch = 'gaming-entertainment';
  startedProduction(sb.cfg, GAMING_ID, ch);
  atStage(sb.cfg, GAMING_ID, 7);
  const script = fullReview(sb.cfg, ch, GAMING_ID);
  assert.equal(advance(sb.cfg, GAMING_ID).stage, 8);
  const s = approveG2(sb.cfg, GAMING_ID, 'user');
  assert.equal(s.gates.G2?.files['script.v1.md'], sha256FileSync(script));
  assert.ok(gateValid(sb.cfg, loadState(sb.cfg, GAMING_ID), 'G2').ok);
  assert.equal(advance(sb.cfg, GAMING_ID).stage, 9);

  write(sb.cfg, ch, GAMING_ID, 'script.v1.md', '# Script v1\nEdited after approval.\n');
  const v = gateValid(sb.cfg, loadState(sb.cfg, GAMING_ID), 'G2');
  assert.equal(v.ok, false);
  assert.match(v.problems.join(' '), /değişti/);
});

test('yeni senaryo sürümü G2yi geçersiz kılar', () => {
  sb = sandbox();
  const ch = 'ai-product-building';
  startedProduction(sb.cfg, AI_ID, ch);
  atStage(sb.cfg, AI_ID, 7);
  fullReview(sb.cfg, ch, AI_ID);
  advance(sb.cfg, AI_ID);
  approveG2(sb.cfg, AI_ID, 'user');
  write(sb.cfg, ch, AI_ID, 'script.v2.md', '# v2\n');
  const v = gateValid(sb.cfg, loadState(sb.cfg, AI_ID), 'G2');
  assert.equal(v.ok, false);
  assert.match(v.problems.join(' '), /script\.v2\.md/);
});

test('AI kanalı yalnız iki inceleme ister', () => {
  sb = sandbox();
  const ch = 'ai-product-building';
  startedProduction(sb.cfg, AI_ID, ch);
  fullReview(sb.cfg, ch, AI_ID);
  assert.deepEqual(REVIEWS[ch].map((r) => r.agent), ['script-doctor', 'viewer-critic']);
  assert.ok(reviewsComplete(sb.cfg, loadState(sb.cfg, AI_ID)).ok);
});

test('eksik inceleme, eksik sentez, yanlış aşama', () => {
  sb = sandbox();
  const ch = 'gaming-entertainment';
  startedProduction(sb.cfg, GAMING_ID, ch);
  const script = write(sb.cfg, ch, GAMING_ID, 'script.v1.md', '# s\n');
  writeReview(sb.cfg, ch, GAMING_ID, 'review-viewer.md', 'viewer-critic', script);
  const r = reviewsComplete(sb.cfg, loadState(sb.cfg, GAMING_ID));
  assert.equal(r.ok, false);
  assert.match(r.problems.join('\n'), /review-skeptic\.md yok/);
  assert.match(r.problems.join('\n'), /script-review\.md/);
  assert.throws(() => approveG2(sb!.cfg, GAMING_ID, 'user'), /aşama 8/);
});

test('başka incelemeye atıf yapan inceleme bağımsızlık ihlalidir', () => {
  sb = sandbox();
  const ch = 'gaming-entertainment';
  startedProduction(sb.cfg, GAMING_ID, ch);
  const script = fullReview(sb.cfg, ch, GAMING_ID);
  writeReview(sb.cfg, ch, GAMING_ID, 'review-skeptic.md', 'skeptic', script, 'As review-viewer.md said, ...');
  writeSynthesis(sb.cfg, ch, GAMING_ID, script);
  const r = reviewsComplete(sb.cfg, loadState(sb.cfg, GAMING_ID));
  assert.equal(r.ok, false);
  assert.match(r.problems.join(' '), /bağımsızlık/);
});

test('eski senaryo hash\'li inceleme reddedilir; feragat yalnız o hash için geçerli', () => {
  sb = sandbox();
  const ch = 'ai-product-building';
  startedProduction(sb.cfg, AI_ID, ch);
  const script = fullReview(sb.cfg, ch, AI_ID);
  write(sb.cfg, ch, AI_ID, 'script.v1.md', '# changed\n');
  const st = () => loadState(sb!.cfg, AI_ID);
  assert.match(reviewsComplete(sb.cfg, st()).problems.join(' '), /script_sha256/);
  waiveG2(sb.cfg, AI_ID, 'yalnız yazım düzeltmesi', 'user');
  writeSynthesis(sb.cfg, ch, AI_ID, script);
  // sentez hash'i yeni senaryoya göre yazıldı; incelemeler eski hash'li ama feragat var
  assert.ok(reviewsComplete(sb.cfg, st()).ok, reviewsComplete(sb.cfg, st()).problems.join('\n'));
  write(sb.cfg, ch, AI_ID, 'script.v1.md', '# changed again\n');
  assert.equal(reviewsComplete(sb.cfg, st()).ok, false);
});
