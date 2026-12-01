/**
 * Faz 2 uçtan uca: fixtures/ai-toy-fixture-001 ile
 * inbox → evaluated → selected (G1) → cs start --fixture → RESEARCH → STORY → SCRIPT
 * → kanal paneli sıralı inceleme (her biri snapshot → yazma → audit) → EP sentezi → G2 → aşama 9.
 * Geçici sandbox; gerçek vault'a dokunmaz.
 */
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { resolveTarget, runAudit, takeSnapshot } from '../src/audit.ts';
import { reviewsComplete } from '../src/checks.ts';
import { advance, approveG1, approveG2, reviewInfo, startProduction } from '../src/ops.ts';
import { type Config, productionDir } from '../src/paths.ts';
import { ALL_REVIEW_FILES, REVIEWS } from '../src/stages.ts';
import { loadState } from '../src/state.ts';
import { createIdea, readIdea, readVerdict, recordEvaluation } from '../src/vault.ts';
import { type Sandbox, sandbox } from './helpers.ts';

const REPO = join(import.meta.dirname, '..', '..');
const FX = join(REPO, 'fixtures', 'ai-toy-fixture-001');
const fx = (f: string) => readFileSync(join(FX, f), 'utf8');

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

/** Bir alt ajan çalıştırmasını taklit eder: snapshot → dosyaları yaz → audit (ihlal yok beklenir). */
function agentRun(cfg: Config, agent: string, target: { production?: string; idea?: string }, writeFiles: () => void): void {
  takeSnapshot(cfg, agent, resolveTarget(cfg, target));
  writeFiles();
  const r = runAudit(cfg);
  assert.deepEqual(r.violations, [], `${agent} denetimi: ${r.violations.join('; ')}`);
  assert.ok(r.changed.length > 0, `${agent} hiçbir şey yazmadı`);
}

test('e2e Faz 2: fixture fikirden G2 ve aşama 9a', () => {
  sb = sandbox();
  const cfg = sb.cfg;
  const idea = JSON.parse(fx('idea.json')) as { id: string; title: string; channel: 'ai-product-building'; format: string };
  const { id, channel } = idea;
  const prod = productionDir(cfg, channel, id);
  const copy = (...files: string[]) => () => {
    mkdirSync(prod, { recursive: true });
    for (const f of files) copyFileSync(join(FX, f), join(prod, f));
  };

  // 1 — inbox
  createIdea(cfg, { ...idea, date: '2026-11-25' });
  assert.equal(readIdea(cfg, id).fm.status, 'inbox');

  // 2 — idea-evaluator (fikir hedefli snapshot)
  agentRun(cfg, 'idea-evaluator', { idea: id }, () => {
    const dir = join(cfg.repoRoot, 'evaluations', channel);
    mkdirSync(dir, { recursive: true });
    copyFileSync(join(FX, 'evaluation.md'), join(dir, `${id}.md`));
  });
  const verdict = readVerdict(fx('evaluation.md'));
  recordEvaluation(cfg, id, verdict, `evaluations/${channel}/${id}.md`, '2026-11-25');
  assert.equal(readIdea(cfg, id).fm.status, 'evaluated');

  // 3 — G1 (kullanıcı) ve ayrı başlatma
  approveG1(cfg, id);
  assert.equal(readIdea(cfg, id).fm.status, 'selected');
  const started = startProduction(cfg, id, { fixture: true });
  assert.equal(started.stage, 4);
  assert.equal(started.fixture, true);
  assert.equal(readIdea(cfg, id).fm.status, 'in-production');

  // 4 — RESEARCH
  assert.throws(() => advance(cfg, id), /research\.md/);
  agentRun(cfg, 'research-agent', { production: id }, copy('research.md', 'sources.csv', 'claim-ledger.md'));
  assert.equal(advance(cfg, id).stage, 5);

  // 5–6 — scriptwriter (iki ayrı çalıştırma)
  agentRun(cfg, 'scriptwriter', { production: id }, copy('story-analysis.md', 'outline.md'));
  assert.equal(advance(cfg, id).stage, 6);
  agentRun(cfg, 'scriptwriter', { production: id }, copy('script.v1.md', 'CHANGELOG.md'));
  assert.equal(advance(cfg, id).stage, 7);

  // 7 — incelemeler: EP review-info'dan hash'i alır, eleştirmenleri sırayla çalıştırır
  const info = reviewInfo(cfg, id);
  assert.equal(info.script, 'script.v1.md');
  assert.ok(info.reviews.every((r) => r.sha === null));
  assert.throws(() => advance(cfg, id), /yok/);
  for (const r of REVIEWS[channel]) {
    agentRun(cfg, r.agent, { production: id }, () => {
      const body = fx('review.md')
        .replaceAll('{{REVIEWER}}', r.agent)
        .replaceAll('{{ROLE}}', r.role)
        .replaceAll('{{SCRIPT}}', info.script!)
        .replaceAll('{{SCRIPT_SHA256}}', info.sha!);
      writeFileSync(join(prod, r.file), body);
    });
  }
  // Sentez öncesi G2 koşulu sağlanmaz
  assert.match(reviewsComplete(cfg, loadState(cfg, id)).problems.join(' '), /script-review\.md \(EP sentezi\) yok/);

  // EP sentezi (EP yazar; alt ajan değil)
  const after = reviewInfo(cfg, id);
  assert.ok(after.reviews.every((r) => r.sha));
  const map = after.reviews.map((r) => `  ${r.file}: ${r.sha}`).join('\n');
  writeFileSync(join(prod, 'script-review.md'), fx('script-review.md').replaceAll('{{SCRIPT_SHA256}}', after.sha!).replace('{{REVIEWS}}', map));

  // 8 — G2 (kullanıcı)
  assert.equal(advance(cfg, id).stage, 8);
  const s = approveG2(cfg, id, 'user');
  assert.equal(s.gates.G2?.files['script.v1.md'], after.sha);
  assert.equal(Object.keys(s.gates.G2!.files).length, 1 + REVIEWS[channel].length + 1);
  assert.equal(advance(cfg, id).stage, 9);

  // Her ajan çalıştırması state'e işlendi
  const runs = loadState(cfg, id).runs.map((r) => r.agent);
  for (const a of ['research-agent', 'scriptwriter', ...REVIEWS[channel].map((r) => r.agent)]) assert.ok(runs.includes(a), `run kaydı yok: ${a}`);
});

test('e2e Faz 2: eleştirmen başka bir incelemeyi düzenlerse audit ihlal verir', () => {
  sb = sandbox();
  const cfg = sb.cfg;
  const idea = JSON.parse(fx('idea.json')) as { id: string; title: string; channel: 'ai-product-building'; format: string };
  createIdea(cfg, { ...idea, date: '2026-11-25' });
  mkdirSync(join(cfg.repoRoot, 'evaluations', idea.channel), { recursive: true });
  copyFileSync(join(FX, 'evaluation.md'), join(cfg.repoRoot, 'evaluations', idea.channel, `${idea.id}.md`));
  recordEvaluation(cfg, idea.id, 'ACCEPT', `evaluations/${idea.channel}/${idea.id}.md`, '2026-11-25');
  approveG1(cfg, idea.id);
  startProduction(cfg, idea.id, { fixture: true });
  const prod = productionDir(cfg, idea.channel, idea.id);
  takeSnapshot(cfg, 'script-doctor', resolveTarget(cfg, { production: idea.id }));
  writeFileSync(join(prod, 'review-script-doctor.md'), '---\nreviewer: script-doctor\n---\n');
  writeFileSync(join(prod, 'review-viewer.md'), '---\nreviewer: viewer-critic\n---\n');
  const r = runAudit(cfg);
  assert.ok(r.violations.some((v) => v.includes('review-viewer.md')), r.violations.join('; '));
  assert.ok(!r.violations.some((v) => v.includes('review-script-doctor.md')));
});

test('şablonlar ve fixture incelemesi başka inceleme dosya adı içermez (bağımsızlık)', () => {
  for (const raw of [readFileSync(join(REPO, 'templates', 'review.md'), 'utf8'), fx('review.md')]) {
    for (const f of [...ALL_REVIEW_FILES, 'script-review.md']) assert.ok(!raw.includes(f), `şablonda ${f} geçiyor`);
  }
});

test('fixture senaryosunun word_count değeri gerçek kelime sayısıyla tutarlı', () => {
  const raw = fx('script.v1.md');
  const body = raw.split(/^---$/m).slice(2).join('---');
  const spoken = body
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#') && !l.startsWith('<!--') && !l.startsWith('[VISUAL'))
    .join(' ');
  const words = spoken.split(/\s+/).filter(Boolean).length;
  const declared = Number(/^word_count: (\d+)$/m.exec(raw)![1]);
  assert.equal(declared, words);
  assert.equal(Number(/^estimated_seconds: (\d+)$/m.exec(raw)![1]), Math.round((words / 150) * 60));
});
