import assert from 'node:assert/strict';
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { manifestViolations, repoExcluded, resolveTarget, runAudit, takeSnapshot } from '../src/audit.ts';
import { parseCsv } from '../src/csv.ts';
import { ideaPath, mediaProductionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { globToRegExp } from '../src/util.ts';
import { createIdea } from '../src/vault.ts';
import { GAMING_ID, type Sandbox, sandbox, startedProduction, write } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());
const CH = 'gaming-entertainment' as const;

test('izinli yazma kabul edilir ve state.json\'a kaydedilir', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  takeSnapshot(sb.cfg, 'research-agent', resolveTarget(sb.cfg, { production: GAMING_ID }));
  write(sb.cfg, CH, GAMING_ID, 'research.md', '# r\n');
  write(sb.cfg, CH, GAMING_ID, 'sources.csv', 'a\n');
  const r = runAudit(sb.cfg);
  assert.deepEqual(r.violations, []);
  assert.equal(r.changed.length, 2);
  const s = loadState(sb.cfg, GAMING_ID);
  assert.equal(s.runs.at(-1)?.result, 'accepted');
  assert.equal(existsSync(join(sb.cfg.repoRoot, '.cs-local', 'snapshots', 'current.json')), false);
});

test('izin dışı repo, vault ve medya yazmaları ihlaldir', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  takeSnapshot(sb.cfg, 'research-agent', resolveTarget(sb.cfg, { production: GAMING_ID }));
  write(sb.cfg, CH, GAMING_ID, 'outline.md', '# not mine\n');
  writeFileSync(ideaPath(sb.cfg, GAMING_ID), 'tampered');
  writeFileSync(join(mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID), 'render', 'x.mp4'), 'x');
  write(sb.cfg, CH, GAMING_ID, 'state.json', '{}');
  const r = runAudit(sb.cfg);
  const all = r.violations.join('\n');
  assert.match(all, /outline\.md/);
  assert.match(all, /vault:icerik\/fikirler\/gaming-test-story-001\.md/);
  assert.match(all, /media:productions\/gaming-entertainment\/gaming-test-story-001\/render\/x\.mp4/);
  assert.match(all, /state\.json/);
});

test('alt ajan VERIFIED yazarsa ya da PENDING satır silerse ihlal', () => {
  const header = 'asset_id,rights_status,source_url\n';
  const before = { a1: JSON.stringify({ asset_id: 'a1', rights_status: 'PENDING RIGHTS REVIEW', source_url: 'x' }) };
  const after = { a2: JSON.stringify({ asset_id: 'a2', rights_status: 'VERIFIED', source_url: 'y' }) };
  const v = manifestViolations(before, after);
  assert.equal(v.length, 2);
  assert.match(v.join(' '), /VERIFIED/);
  assert.match(v.join(' '), /silindi: a1/);

  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  write(sb.cfg, CH, GAMING_ID, 'asset-manifest.csv', header + 'a1,PENDING RIGHTS REVIEW,x\n');
  takeSnapshot(sb.cfg, 'gameplay-researcher', resolveTarget(sb.cfg, { production: GAMING_ID }));
  write(sb.cfg, CH, GAMING_ID, 'asset-manifest.csv', header + 'a1,VERIFIED,x\n');
  mkdirSync(join(mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID), 'assets'), { recursive: true });
  writeFileSync(join(mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID), 'assets', 'clip.mp4'), 'c');
  const r = runAudit(sb.cfg);
  // Faz 4'ten beri gameplay-researcher medya yazamaz: indirme de ayrı ihlal.
  assert.equal(r.violations.length, 2, r.violations.join('\n'));
  assert.ok(r.violations.some((v) => /VERIFIED/.test(v)));
  assert.ok(r.violations.some((v) => /izin dışı değişiklik: media:.*assets\/clip\.mp4/.test(v)));
  assert.equal(loadState(sb.cfg, GAMING_ID).runs.at(-1)?.result, 'rejected');
});

test('idea-evaluator: yalnız kendi değerlendirme dosyası; audit olmadan ikinci snapshot yok', () => {
  sb = sandbox();
  createIdea(sb.cfg, { id: GAMING_ID, title: 't', channel: CH, format: 'cinematic-entertainment-essay' });
  const t = resolveTarget(sb.cfg, { idea: GAMING_ID });
  assert.throws(() => takeSnapshot(sb!.cfg, 'research-agent', t), /--production/);
  takeSnapshot(sb.cfg, 'idea-evaluator', t);
  assert.throws(() => takeSnapshot(sb!.cfg, 'idea-evaluator', t), /Denetlenmemiş/);
  mkdirSync(join(sb.cfg.repoRoot, 'evaluations', CH), { recursive: true });
  writeFileSync(join(sb.cfg.repoRoot, 'evaluations', CH, `${GAMING_ID}.md`), '---\nverdict: ACCEPT\n---\n');
  writeFileSync(join(sb.cfg.repoRoot, 'evaluations', CH, `other-001.md`), 'x');
  const r = runAudit(sb.cfg);
  assert.equal(r.violations.length, 1);
  assert.match(r.violations[0]!, /other-001/);
  assert.ok(existsSync(join(sb.cfg.repoRoot, '.cs-local', 'runs.jsonl')));
});

test('silinen dosya da değişiklik sayılır', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  const p = write(sb.cfg, CH, GAMING_ID, 'outline.md', '# o\n');
  takeSnapshot(sb.cfg, 'research-agent', resolveTarget(sb.cfg, { production: GAMING_ID }));
  unlinkSync(p);
  assert.match(runAudit(sb.cfg).violations.join(' '), /outline\.md/);
});

test('glob, dışlama ve csv', () => {
  assert.ok(globToRegExp('repo:productions/g/x/script.v*.md').test('repo:productions/g/x/script.v12.md'));
  assert.ok(!globToRegExp('repo:productions/g/x/script.v*.md').test('repo:productions/g/x/sub/script.v1.md'));
  assert.ok(globToRegExp('media:p/assets/**').test('media:p/assets/a/b.mp4'));
  assert.ok(globToRegExp('repo:remotion/src/shared/**').test('REPO:remotion/src/shared/X.tsx'));
  assert.ok(repoExcluded('node_modules/yaml/index.js'));
  assert.ok(repoExcluded('remotion/node_modules/a.js'));
  assert.ok(repoExcluded('tools/transcribe/.venv/Lib/site-packages/x.py'));
  assert.ok(!repoExcluded('tools/transcribe/transcribe.py'));
  assert.ok(!repoExcluded('tools/transcribe/uv.lock'));
  assert.ok(repoExcluded('.cs-local/snapshots/current.json'));
  assert.ok(!repoExcluded('.cs-local/tokens.json'));
  assert.ok(!repoExcluded('outline.md'));
  assert.deepEqual(parseCsv('a,"b,c","d ""q"""\r\n1,"x\ny",3\n'), [['a', 'b,c', 'd "q"'], ['1', 'x\ny', '3']]);
});
