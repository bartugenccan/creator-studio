import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import { approveG1 } from '../src/ops.ts';
import { ideaPath } from '../src/paths.ts';
import { createIdea, deferIdea, readIdea, recordEvaluation, rejectIdea, reopenIdea, selectIdea } from '../src/vault.ts';
import { GAMING_ID, type Sandbox, evaluatedIdea, sandbox } from './helpers.ts';

let sb: Sandbox;
beforeEach(() => (sb = sandbox()));
afterEach(() => sb.cleanup());

test('yeni not yalnız inbox ile oluşturulur', () => {
  assert.throws(() => createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay', status: 'selected' }), /inbox/);
  const n = createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' });
  assert.equal(n.fm.status, 'inbox');
  assert.throws(() => createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' }), /zaten var/);
});

test('id/kanal/format doğrulaması', () => {
  assert.throws(() => createIdea(sb.cfg, { id: 'ai-x-001', title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' }), /Geçersiz/);
  assert.throws(() => createIdea(sb.cfg, { id: 'gaming-x-1', title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' }), /Geçersiz/);
  assert.throws(() => createIdea(sb.cfg, { id: 'gaming-x-001', title: 't', channel: 'gaming-entertainment', format: 'how-to' }), /Geçersiz/);
  // 60 sn pilot formatı kaldırıldı (açık karar 20, 2026-11-25).
  assert.throws(() => createIdea(sb.cfg, { id: 'gaming-x-001', title: 't', channel: 'gaming-entertainment', format: 'pilot-short' }), /Geçersiz/);
});

test('G1 yalnız evaluated durumundan', () => {
  createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' });
  assert.throws(() => selectIdea(sb.cfg, GAMING_ID, 'ACCEPT', undefined), /evaluated/);
  assert.equal(readIdea(sb.cfg, GAMING_ID).fm.status, 'inbox');
});

test('REJECT/DEFER hükmünde G1 feragat ister', () => {
  evaluatedIdea(sb.cfg, GAMING_ID, 'gaming-entertainment', 'REJECT');
  assert.throws(() => approveG1(sb.cfg, GAMING_ID), /feragat/);
  const n = approveG1(sb.cfg, GAMING_ID, 'kullanıcı yine de denemek istiyor');
  assert.equal(n.fm.status, 'selected');
  assert.match(n.body, /feragat: kullanıcı yine de/);
});

test('değerlendirme ve günlük satırları; yorumlar korunur', () => {
  createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' });
  const p = ideaPath(sb.cfg, GAMING_ID);
  writeFileSync(p, readFileSync(p, 'utf8').replace('priority:', '# kullanıcı yorumu\npriority:'));
  const n = recordEvaluation(sb.cfg, GAMING_ID, 'DEVELOP FURTHER', 'evaluations/gaming-entertainment/x.md', '2026-11-25');
  assert.equal(n.fm.status, 'evaluated');
  assert.equal(n.fm.evaluated_at, '2026-11-25');
  assert.match(n.raw, /# kullanıcı yorumu/);
  assert.match(n.body, /## Değerlendirme[\s\S]*DEVELOP FURTHER/);
  assert.match(n.body, /## Karar günlüğü[\s\S]*inbox → evaluated/);
});

test('erteleme, yeniden açma, ret ve yasak geçiş', () => {
  createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: 'gaming-entertainment', format: 'cinematic-entertainment-essay' });
  assert.throws(() => deferIdea(sb.cfg, GAMING_ID, ' '), /gerekçe/);
  deferIdea(sb.cfg, GAMING_ID, 'sonra');
  assert.equal(reopenIdea(sb.cfg, GAMING_ID, '').fm.status, 'inbox');
  rejectIdea(sb.cfg, GAMING_ID, 'uygun değil');
  assert.throws(() => reopenIdea(sb.cfg, GAMING_ID, ''), /deferred/);
  assert.throws(() => recordEvaluation(sb.cfg, GAMING_ID, 'ACCEPT', 'x'), /geçiş|Geçiş|izin/i);
});
