import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { resolveTarget, runAudit, takeSnapshot } from '../src/audit.ts';
import { guard, guardCommand, guardWrite, rootedPath } from '../src/guard.ts';
import { ideaPath, mediaProductionDir, productionDir } from '../src/paths.ts';
import { GAMING_ID, type Sandbox, sandbox, startedProduction } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());
const CH = 'gaming-entertainment' as const;

const w = (agent: string | undefined, file_path: string, tool = 'Write') => ({ tool_name: tool, tool_input: { file_path, content: 'x' }, ...(agent ? { agent_type: agent, agent_id: 'a1' } : {}) });

test('ana oturum serbest; yasak medya yolu herkese kapalı', () => {
  sb = sandbox();
  assert.equal(guardWrite(sb.cfg, w(undefined, join(sb.cfg.repoRoot, 'any.md'))).allow, true);
  assert.equal(guardWrite(sb.cfg, w(undefined, 'D:\\creator-studio-media\\x.mp4')).allow, false);
  assert.equal(guardWrite(sb.cfg, { tool_name: 'Read', tool_input: {}, agent_type: 'skeptic' }).allow, true);
});

test('proje ajanı: snapshot şart, ajan eşleşmeli, yalnız kendi yolları', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  const prod = productionDir(sb.cfg, CH, GAMING_ID);
  assert.match(guardWrite(sb.cfg, w('research-agent', join(prod, 'research.md'))).reason, /cs snapshot/);

  takeSnapshot(sb.cfg, 'research-agent', resolveTarget(sb.cfg, { production: GAMING_ID }));
  assert.equal(guardWrite(sb.cfg, w('research-agent', join(prod, 'research.md'))).allow, true);
  assert.equal(guardWrite(sb.cfg, w('research-agent', join(prod, 'sources.csv'), 'Edit')).allow, true);
  for (const bad of [join(prod, 'outline.md'), join(prod, 'state.json'), ideaPath(sb.cfg, GAMING_ID), join(sb.root, 'elsewhere.md')]) {
    assert.equal(guardWrite(sb.cfg, w('research-agent', bad)).allow, false, bad);
  }
  assert.match(guardWrite(sb.cfg, w('skeptic', join(prod, 'review-skeptic.md'))).reason, /research-agent için/);
  runAudit(sb.cfg);
});

test('medya yolları kök önekiyle eşlenir', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  const media = mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID);
  assert.equal(rootedPath(sb.cfg, join(media, 'assets', 'a.mp4')), `media:productions/${CH}/${GAMING_ID}/assets/a.mp4`);
  takeSnapshot(sb.cfg, 'gameplay-researcher', resolveTarget(sb.cfg, { production: GAMING_ID }));
  assert.equal(guardWrite(sb.cfg, w('gameplay-researcher', join(productionDir(sb.cfg, CH, GAMING_ID), 'footage-plan.md'))).allow, true);
  assert.equal(guardWrite(sb.cfg, w('gameplay-researcher', join(media, 'assets', 'a.mp4'))).allow, false); // indirme EP'nin
  assert.equal(guardWrite(sb.cfg, w('gameplay-researcher', join(media, 'render', 'a.mp4'))).allow, false);
});

test('Faz 4: video-editor ve quality-control cs çıktılarını yazamaz (EP modeli)', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  const prod = productionDir(sb.cfg, CH, GAMING_ID);
  const media = mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID);
  takeSnapshot(sb.cfg, 'video-editor', resolveTarget(sb.cfg, { production: GAMING_ID }));
  assert.equal(guardWrite(sb.cfg, w('video-editor', join(prod, 'edit-plan.json'))).allow, true);
  for (const bad of [join(prod, 'narration-deviations.md'), join(prod, 'transcript.md'), join(prod, 'words.json'), join(media, 'render', 'preview.mp4')]) {
    assert.equal(guardWrite(sb.cfg, w('video-editor', bad)).allow, false, bad);
  }
  runAudit(sb.cfg);
  takeSnapshot(sb.cfg, 'quality-control', resolveTarget(sb.cfg, { production: GAMING_ID }));
  assert.equal(guardWrite(sb.cfg, w('quality-control', join(prod, 'qc-report.md'))).allow, true);
  assert.equal(guardWrite(sb.cfg, w('quality-control', join(media, 'qc', 'measurements.json'))).allow, false);
});

test('motion-graphics yalnız remotion/src altındaki kendi klasörlerine yazar', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  const r = (...p: string[]) => join(sb!.cfg.repoRoot, 'remotion', ...p);
  takeSnapshot(sb.cfg, 'motion-graphics', resolveTarget(sb.cfg, { production: GAMING_ID }));
  for (const ok of [r('src', 'productions', GAMING_ID, 'index.tsx'), r('src', 'shared', 'CaptionTrack.tsx'), r('src', 'gaming', 'RetroTitleCard.tsx'), r('src', 'ai', 'x.tsx')]) {
    assert.equal(guardWrite(sb.cfg, w('motion-graphics', ok)).allow, true, ok);
  }
  for (const bad of [
    r('src', 'productions', 'gaming-other-id', 'index.tsx'), // başka prodüksiyon
    r('src', 'Root.tsx'), r('package.json'), r('remotion.config.ts'), r('.env'), r('out', 'x.mp4'),
    join(sb.cfg.repoRoot, 'channels', CH, 'brand-tokens.json'), // marka token'ları EP/kullanıcının
    join(productionDir(sb.cfg, CH, GAMING_ID), 'edit-plan.json'),
    join(mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID), 'motion', 'a.mp4'), // render EP'nin
  ]) assert.equal(guardWrite(sb.cfg, w('motion-graphics', bad)).allow, false, bad);
  runAudit(sb.cfg);
});

test('proje dışı alt ajan izlenen köklere yazamaz, dışarıya yazabilir', () => {
  sb = sandbox();
  assert.equal(guardWrite(sb.cfg, w('general-purpose', join(sb.cfg.repoRoot, 'docs', 'x.md'))).allow, false);
  assert.equal(guardWrite(sb.cfg, w('general-purpose', join(sb.root, 'scratch', 'x.md'))).allow, true);
});

test('komut katmanı: G5 her biçimde red; alt ajan cs çalıştıramaz', () => {
  const b = (command: string, agent?: string) => guardCommand({ tool_name: 'Bash', tool_input: { command }, ...(agent ? { agent_type: agent } : {}) });
  for (const c of [
    'npm run cs -- gate approve G5 abc',
    'node ./tools/src/cli.ts gate approve g5 abc',
    'X=1 node tools/src/cli.ts   gate\tapprove  G5 x',
    'node tools\\src\\cli.ts "gate" \'approve\' G5 x',
    'cd tools && node src/cli.ts gate approve G5 x',
  ]) assert.equal(b(c).allow, false, c);
  assert.equal(b('npm run cs -- gate approve G2 x').allow, true);
  assert.equal(b('npm run cs -- status', 'research-agent').allow, false);
  assert.equal(b('node tools/src/cli.ts snapshot --agent x', 'general-purpose').allow, false);
  assert.equal(b('git status', 'research-agent').allow, true);
  sb = sandbox();
  assert.equal(guard(sb.cfg, { tool_name: 'PowerShell', tool_input: { command: 'node tools/src/cli.ts gate approve G5 x' } }).allow, false);
});

test('hook girişi: deny JSON döner; bozuk girdide kapalı başarısız', () => {
  sb = sandbox();
  const entry = fileURLToPath(new URL('../src/hook-guard.ts', import.meta.url));
  const env = { ...process.env, CS_REPO_ROOT: sb.cfg.repoRoot, CS_VAULT_DIR: sb.cfg.vaultDir, MEDIA_DIR: sb.cfg.mediaDir };
  const run = (input: string) => spawnSync(process.execPath, [entry], { input, env, encoding: 'utf8' });
  const denied = run(JSON.stringify(w('skeptic', join(sb.cfg.repoRoot, 'x.md'))));
  assert.equal(denied.status, 0);
  assert.equal(JSON.parse(denied.stdout).hookSpecificOutput.permissionDecision, 'deny');
  const ok = run(JSON.stringify(w(undefined, join(sb.cfg.repoRoot, 'x.md'))));
  assert.equal(ok.stdout, '');
  assert.equal(JSON.parse(run('not json').stdout).hookSpecificOutput.permissionDecision, 'deny');
});
