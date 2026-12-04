/** Character Motion System: playback math (remotion/src/anime-in-bits/motionFrame.ts) and registry rules (motion-registry.ts). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anchoredOffset, integerScale, motionDuration, motionFrame } from '../../remotion/src/anime-in-bits/motionFrame.ts';
import { type MotionRecord, validateMotionRecords } from '../src/motion-registry.ts';

test('motionFrame: stepped hold, once clamps, loop wraps, pingpong reflects', () => {
  const t = { fps: 12, frames: 4, hold: 3 };
  assert.deepEqual([0, 1, 2, 3, 5, 6, 11, 12, 40].map((f) => motionFrame(f, 30, t)), [0, 0, 0, 1, 1, 2, 3, 3, 3]);
  assert.deepEqual([0, 3, 9, 12, 15].map((f) => motionFrame(f, 30, { ...t, mode: 'loop' })), [0, 1, 3, 0, 1]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((f) => motionFrame(f, 30, { fps: 12, frames: 4, hold: 1, mode: 'pingpong' })), [0, 1, 2, 3, 2, 1, 0, 1]);
  assert.equal(motionFrame(-5, 30, t), 0);
});

test('motionFrame: without hold it follows the drawing rate and never interpolates', () => {
  const t = { fps: 12, frames: 24 };
  assert.deepEqual([0, 2, 3, 5, 30, 59, 60].map((f) => motionFrame(f, 30, t)), [0, 0, 1, 2, 12, 23, 23]);
  assert.equal(motionDuration(30, t), 60);
  assert.equal(motionDuration(30, { ...t, hold: 2 }), 48);
  assert.throws(() => motionFrame(0, 30, { fps: 0, frames: 1 }));
});

test('integerScale rejects mixed pixel density; anchors pin the foot', () => {
  assert.equal(integerScale(6), 6);
  for (const bad of [0, 1.5, -2, 6.01]) assert.throws(() => integerScale(bad), /whole number/);
  assert.deepEqual(anchoredOffset([10, 140], [540, 1800], 6), [480, 960]);
  assert.deepEqual(anchoredOffset(undefined, [5, 7], 3), [5, 7]);
});

const rig: MotionRecord = { id: 'r', kind: 'rig', provider: { name: 'rigby2d', version: '0.6.2', commit: 'abc', project: { path: 'p', sha256: 'x' } }, layers: [{ path: 'a', sha256: 'b' }], joints: { neck: [1, 2] } };
const clip: MotionRecord = { id: 'c', kind: 'clip', category: 'dodge', source: { file: 'f.py', animation: 'dodge' }, timing: { anticipation: 0.1, action: 0.1, follow_through: 0.2, recovery: 0.5 } };
const motion: MotionRecord = { id: 'm', kind: 'motion', fps: 12, hold: 2, frames: [{ path: 'f0', sha256: 's' }], derived_from: { rig: 'r', clip: 'c', profile: 'ichigo' } };

test('validateMotionRecords accepts a complete rig → clip → motion chain and ignores other kinds', () => {
  validateMotionRecords([rig, clip, motion, { id: 'x', kind: 'form' }], ['ichigo']);
});

test('validateMotionRecords rejects broken records', () => {
  const bad: [MotionRecord[], RegExp][] = [
    [[{ ...rig, provider: { ...rig.provider, commit: undefined } }], /provider/],
    [[{ ...rig, layers: [] }], /layers/],
    [[{ ...clip, category: 'moonwalk' }], /category/],
    [[{ ...clip, timing: { anticipation: 0.1 } }], /timing/],
    [[rig, clip, { ...motion, frames: [] }], /frames/],
    [[rig, clip, { ...motion, fps: 120 }], /fps/],
    [[rig, clip, { ...motion, hold: 1.5 }], /hold/],
    [[clip, { ...motion }], /derived_from.rig/],
    [[rig, { ...motion, derived_from: { rig: 'r', clip: 'r' } }], /derived_from.clip/],
    [[rig, clip, motion], /profile/],
  ];
  for (const [items, re] of bad) assert.throws(() => validateMotionRecords(items, items.length === 3 && re.source === 'profile' ? ['byakuya'] : ['ichigo']), re);
});
