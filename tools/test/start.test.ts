import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { advance, approveG1, startProduction } from '../src/ops.ts';
import { mediaProductionDir, productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { readIdea } from '../src/vault.ts';
import { GAMING_ID, type Sandbox, evaluatedIdea, sandbox, startedProduction, write } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const CH = 'gaming-entertainment' as const;

test('start olmadan prodüksiyon klasörü oluşmaz; G1 başlatma değildir', () => {
  sb = sandbox();
  evaluatedIdea(sb.cfg, GAMING_ID, CH);
  assert.throws(() => startProduction(sb!.cfg, GAMING_ID), /selected/);
  approveG1(sb.cfg, GAMING_ID);
  assert.equal(existsSync(productionDir(sb.cfg, CH, GAMING_ID)), false);
  assert.equal(readIdea(sb.cfg, GAMING_ID).fm.status, 'selected');
});

test('start: klasörler, state.json, vault in-production; ikinci start reddedilir', () => {
  sb = sandbox();
  const s = startedProduction(sb.cfg, GAMING_ID, CH);
  assert.equal(s.stage, 4);
  assert.equal(s.gates.G1?.vault_selected_at, readIdea(sb.cfg, GAMING_ID).fm.selected_at);
  assert.ok(existsSync(join(productionDir(sb.cfg, CH, GAMING_ID), 'state.json')));
  assert.ok(existsSync(join(mediaProductionDir(sb.cfg.mediaDir!, CH, GAMING_ID), 'audio', 'raw')));
  const n = readIdea(sb.cfg, GAMING_ID);
  assert.equal(n.fm.status, 'in-production');
  assert.equal(n.fm.production_path, `productions/${CH}/${GAMING_ID}`);
  assert.throws(() => startProduction(sb!.cfg, GAMING_ID), /selected|zaten/);
});

test('MEDIA_DIR tanımsızsa start durur ve hiçbir şey oluşmaz', () => {
  sb = sandbox({ media: false });
  evaluatedIdea(sb.cfg, GAMING_ID, CH);
  approveG1(sb.cfg, GAMING_ID);
  assert.throws(() => startProduction(sb!.cfg, GAMING_ID), /MEDIA_DIR/);
  assert.equal(existsSync(productionDir(sb.cfg, CH, GAMING_ID)), false);
  assert.equal(readIdea(sb.cfg, GAMING_ID).fm.status, 'selected');
});

test('advance: araştırma dosyaları ve açık CRITICAL kontrolü', () => {
  sb = sandbox();
  startedProduction(sb.cfg, GAMING_ID, CH);
  assert.throws(() => advance(sb!.cfg, GAMING_ID), /research\.md/);
  write(sb.cfg, CH, GAMING_ID, 'research.md', '---\nopen_critical_gaps: 1\n---\n');
  write(sb.cfg, CH, GAMING_ID, 'sources.csv', 'id,url\n');
  write(sb.cfg, CH, GAMING_ID, 'claim-ledger.md', '# c\n');
  assert.throws(() => advance(sb!.cfg, GAMING_ID), /CRITICAL/);
  write(sb.cfg, CH, GAMING_ID, 'research.md', '---\nopen_critical_gaps: 0\n---\n');
  assert.equal(advance(sb.cfg, GAMING_ID).stage, 5);
  assert.equal(loadState(sb.cfg, GAMING_ID).events.at(-1)?.type, 'advance');
});
