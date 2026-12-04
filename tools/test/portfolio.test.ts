import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHANNELS, isChannel } from '../src/paths.ts';

test('three active channels are registered and archived channels stay inactive', () => {
  assert.deepEqual([...CHANNELS], ['ai-product-building', 'cost-culture', 'anime-in-bits']);
  for (const c of CHANNELS) assert.ok(isChannel(c));
  for (const c of ['gaming-entertainment', 'beat-explainers', 'bilinmeyen']) assert.equal(isChannel(c), false);
});
