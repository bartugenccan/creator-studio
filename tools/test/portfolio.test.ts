import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHANNELS, isChannel } from '../src/paths.ts';

// Portföy (açık karar 27, 2026-12-01; arşiv kanalları repodan kaldırıldı): yalnız iki marka.
test('kanallar yalnız ai-product-building ve cost-culture', () => {
  assert.deepEqual([...CHANNELS], ['ai-product-building', 'cost-culture']);
  for (const c of CHANNELS) assert.ok(isChannel(c));
  for (const c of ['gaming-entertainment', 'beat-explainers', 'bilinmeyen']) assert.equal(isChannel(c), false);
});
