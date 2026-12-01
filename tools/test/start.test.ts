import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { advance, approveG1, startProduction } from '../src/ops.ts';
import { mediaProductionDir, productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { readIdea } from '../src/vault.ts';
import { CC_ID, type Sandbox, evaluatedIdea, sandbox, startedProduction, write } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const CH = 'cost-culture' as const;

test('start olmadan prodüksiyon klasörü oluşmaz; G1 başlatma değildir', () => {
  sb = sandbox();
  evaluatedIdea(sb.cfg, CC_ID, CH);
  assert.throws(() => startProduction(sb!.cfg, CC_ID), /selected/);
  approveG1(sb.cfg, CC_ID);
  assert.equal(existsSync(productionDir(sb.cfg, CH, CC_ID)), false);
  assert.equal(readIdea(sb.cfg, CC_ID).fm.status, 'selected');
});

test('start: klasörler, state.json, vault in-production; ikinci start reddedilir', () => {
  sb = sandbox();
  const s = startedProduction(sb.cfg, CC_ID, CH);
  assert.equal(s.stage, 4);
  assert.equal(s.gates.G1?.vault_selected_at, readIdea(sb.cfg, CC_ID).fm.selected_at);
  assert.ok(existsSync(join(productionDir(sb.cfg, CH, CC_ID), 'state.json')));
  assert.ok(existsSync(join(mediaProductionDir(sb.cfg.mediaDir!, CH, CC_ID), 'audio', 'raw')));
  const n = readIdea(sb.cfg, CC_ID);
  assert.equal(n.fm.status, 'in-production');
  assert.equal(n.fm.production_path, `productions/${CH}/${CC_ID}`);
  assert.throws(() => startProduction(sb!.cfg, CC_ID), /selected|zaten/);
});

test('MEDIA_DIR tanımsızsa start durur ve hiçbir şey oluşmaz', () => {
  sb = sandbox({ media: false });
  evaluatedIdea(sb.cfg, CC_ID, CH);
  approveG1(sb.cfg, CC_ID);
  assert.throws(() => startProduction(sb!.cfg, CC_ID), /MEDIA_DIR/);
  assert.equal(existsSync(productionDir(sb.cfg, CH, CC_ID)), false);
  assert.equal(readIdea(sb.cfg, CC_ID).fm.status, 'selected');
});

test('advance: araştırma dosyaları ve açık CRITICAL kontrolü', () => {
  sb = sandbox();
  startedProduction(sb.cfg, CC_ID, CH);
  assert.throws(() => advance(sb!.cfg, CC_ID), /research\.md/);
  write(sb.cfg, CH, CC_ID, 'research.md', '---\nopen_critical_gaps: 1\n---\n');
  write(sb.cfg, CH, CC_ID, 'sources.csv', 'id,url\n');
  write(sb.cfg, CH, CC_ID, 'claim-ledger.md', '# c\n');
  assert.throws(() => advance(sb!.cfg, CC_ID), /CRITICAL/);
  write(sb.cfg, CH, CC_ID, 'research.md', '---\nopen_critical_gaps: 0\n---\n');
  assert.equal(advance(sb.cfg, CC_ID).stage, 5);
  assert.equal(loadState(sb.cfg, CC_ID).events.at(-1)?.type, 'advance');
});
