/** Artwork ingestion (channels/anime-in-bits/assets/rig/ingest_sheet.py, make_handoff.py, hybrid.py, poses.py) on the original test mannequin.
 *  Needs Python with Pillow: PYTHON env, else `python`. Skipped when unavailable. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const py = process.env.PYTHON || 'python';
const hasPillow = spawnSync(py, ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;

test('ingest_sheet: cells/loose/files pass, broken artwork fails, rig-ready keeps the master', { skip: !hasPillow && 'Python with Pillow not found', timeout: 600_000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'cs-ingest-'));
  try {
    const r = spawnSync(py, [join('channels', 'anime-in-bits', 'assets', 'rig', 'selftest_ingest.py'), join(dir, 'w')], { encoding: 'utf8' });
    const out = JSON.parse(r.stdout.trim().split('\n').at(-1) || '{}') as { ok?: boolean; checks?: Record<string, boolean> };
    assert.equal(r.status, 0, JSON.stringify(out.checks ?? r.stderr.slice(-500)));
    for (const k of ['cells', 'loose', 'files', 'missing', 'offpalette', 'gap', 'edit-historical', 'edit-rigready', 'handoff', 'cells_exact']) {
      assert.equal(out.checks?.[k], true, k);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('hybrid: master-first layers, generated pixels only in requested holes, unchanged ingest passes', { skip: !hasPillow && 'Python with Pillow not found', timeout: 600_000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'cs-hybrid-'));
  try {
    const r = spawnSync(py, [join('channels', 'anime-in-bits', 'assets', 'rig', 'selftest_hybrid.py'), join(dir, 'w')], { encoding: 'utf8' });
    const out = JSON.parse(r.stdout.trim().split('\n').at(-1) || '{}') as { ok?: boolean; checks?: Record<string, boolean> };
    assert.equal(r.status, 0, JSON.stringify(out.checks ?? r.stderr.slice(-500)));
    for (const k of ['check_ok', 'forecast_names_request', 'aligned', 'reconstruction', 'context_edit_discarded', 'master_pixels_kept',
      'rest_equals_master', 'pose_layer_on_base', 'masks_wait_for_base', 'alias', 'borrow_only_not_written', 'ingest_pass_unchanged_validation', 'rejects_unalignable']) {
      assert.equal(out.checks?.[k], true, k);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('poses: Tier 2 request package and normalisation (density, posture kept, ground, alpha)', { skip: !hasPillow && 'Python with Pillow not found', timeout: 300_000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'cs-poses-'));
  try {
    const r = spawnSync(py, [join('channels', 'anime-in-bits', 'assets', 'rig', 'selftest_poses.py'), dir], { encoding: 'utf8' });
    const out = JSON.parse(r.stdout.trim().split('\n').at(-1) || '{}') as { ok?: boolean; checks?: Record<string, boolean> };
    assert.equal(r.status, 0, JSON.stringify(out.checks ?? r.stderr.slice(-500)));
    for (const k of ['builds', 'request_meta', 'reference_scaled_on_green', 'prompt_filled', 'batch_and_generated',
      'refuses_unapproved', 'refuses_hash_mismatch', 'refuses_existing_out', 'refuses_missing_field',
      'normalize_density', 'normalize_keeps_posture', 'normalize_ground_and_alpha']) {
      assert.equal(out.checks?.[k], true, k);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
