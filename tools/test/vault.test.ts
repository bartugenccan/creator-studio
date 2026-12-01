import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import { approveG1 } from '../src/ops.ts';
import { ideaPath } from '../src/paths.ts';
import { createIdea, deferIdea, readIdea, recordEvaluation, rejectIdea, reopenIdea, selectIdea } from '../src/vault.ts';
import { CC_ID, type Sandbox, evaluatedIdea, sandbox } from './helpers.ts';

let sb: Sandbox;
beforeEach(() => (sb = sandbox()));
afterEach(() => sb.cleanup());

test('yeni not yalnız inbox ile oluşturulur', () => {
  assert.throws(() => createIdea(sb.cfg, { id: CC_ID, title: 't', channel: 'cost-culture', format: 'long-explainer', status: 'selected' }), /inbox/);
  const n = createIdea(sb.cfg, { id: CC_ID, title: 't', channel: 'cost-culture', format: 'long-explainer' });
  assert.equal(n.fm.status, 'inbox');
  assert.throws(() => createIdea(sb.cfg, { id: CC_ID, title: 't', channel: 'cost-culture', format: 'long-explainer' }), /zaten var/);
});

test('id/kanal/format doğrulaması', () => {
  assert.throws(() => createIdea(sb.cfg, { id: 'ai-x-001', title: 't', channel: 'cost-culture', format: 'long-explainer' }), /Geçersiz/);
  assert.throws(() => createIdea(sb.cfg, { id: 'cc-x-1', title: 't', channel: 'cost-culture', format: 'long-explainer' }), /Geçersiz/);
  assert.throws(() => createIdea(sb.cfg, { id: 'cc-x-001', title: 't', channel: 'cost-culture', format: 'how-to' }), /Geçersiz/);
  // 60 sn pilot formatı kaldırıldı (açık karar 20, 2026-11-25).
  assert.throws(() => createIdea(sb.cfg, { id: 'cc-x-001', title: 't', channel: 'cost-culture', format: 'pilot-short' }), /Geçersiz/);
});

test('G1 yalnız evaluated durumundan', () => {
  createIdea(sb.cfg, { id: CC_ID, title: 't', channel: 'cost-culture', format: 'long-explainer' });
  assert.throws(() => selectIdea(sb.cfg, CC_ID, 'ACCEPT', undefined), /evaluated/);
  assert.equal(readIdea(sb.cfg, CC_ID).fm.status, 'inbox');
});

test('REJECT/DEFER hükmünde G1 feragat ister', () => {
  evaluatedIdea(sb.cfg, CC_ID, 'cost-culture', 'REJECT');
  assert.throws(() => approveG1(sb.cfg, CC_ID), /feragat/);
  const n = approveG1(sb.cfg, CC_ID, 'kullanıcı yine de denemek istiyor');
  assert.equal(n.fm.status, 'selected');
  assert.match(n.body, /feragat: kullanıcı yine de/);
});

test('değerlendirme ve günlük satırları; yorumlar korunur', () => {
  createIdea(sb.cfg, { id: CC_ID, title: 't', channel: 'cost-culture', format: 'long-explainer' });
  const p = ideaPath(sb.cfg, CC_ID);
  writeFileSync(p, readFileSync(p, 'utf8').replace('priority:', '# kullanıcı yorumu\npriority:'));
  const n = recordEvaluation(sb.cfg, CC_ID, 'DEVELOP FURTHER', 'evaluations/cost-culture/x.md', '2026-11-25');
  assert.equal(n.fm.status, 'evaluated');
  assert.equal(n.fm.evaluated_at, '2026-11-25');
  assert.match(n.raw, /# kullanıcı yorumu/);
  assert.match(n.body, /## Değerlendirme[\s\S]*DEVELOP FURTHER/);
  assert.match(n.body, /## Karar günlüğü[\s\S]*inbox → evaluated/);
});

test('erteleme, yeniden açma, ret ve yasak geçiş', () => {
  createIdea(sb.cfg, { id: CC_ID, title: 't', channel: 'cost-culture', format: 'long-explainer' });
  assert.throws(() => deferIdea(sb.cfg, CC_ID, ' '), /gerekçe/);
  deferIdea(sb.cfg, CC_ID, 'sonra');
  assert.equal(reopenIdea(sb.cfg, CC_ID, '').fm.status, 'inbox');
  rejectIdea(sb.cfg, CC_ID, 'uygun değil');
  assert.throws(() => reopenIdea(sb.cfg, CC_ID, ''), /deferred/);
  assert.throws(() => recordEvaluation(sb.cfg, CC_ID, 'ACCEPT', 'x'), /geçiş|Geçiş|izin/i);
});
