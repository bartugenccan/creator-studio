/** Opt-in efekt matematiği (remotion/src/shared/fx/math.ts; saf, DOM'suz; kaynak: video-shotcraft, Apache-2.0):
 *  hız, gecikme, paralaks, gren ofseti, mürekkep sızması yarıçapları ve keçeli kalem yolu — deterministik ve sınırlı. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cleanId,
  coverRadius,
  grainOffset,
  inkBleedRadii,
  lagged,
  markerStrokePath,
  parallaxOffset,
  velocity,
  velocityAt,
} from '../../remotion/src/shared/fx/math.ts';

test('fx: velocity sabit hızda doğru, durağanda 0', () => {
  assert.equal(velocity((f) => 12 * f + 3, 40), 12);
  assert.equal(velocity(() => 500, 40), 0);
  const v = velocityAt((f) => ({ x: 3 * f, y: -4 * f }), 10);
  assert.equal(v.vx, 3);
  assert.equal(v.vy, -4);
  assert.equal(v.speed, 5);
});

test('fx: lagged = stateAt(frame − delay)', () => {
  const at = (f: number) => ({ x: f * 2 });
  assert.deepEqual(lagged(at, 30, 3), { x: 54 });
  assert.deepEqual(lagged(at, 30, 0), at(30));
});

test('fx: parallaxOffset derinlik 1 → sürüş, 0 → sabit', () => {
  assert.equal(parallaxOffset(-420, 1), -420);
  assert.equal(parallaxOffset(-420, 0), -0);
  assert.equal(parallaxOffset(100, 1.4), 140);
});

test('fx: grainOffset deterministik ve [0, tile) içinde tam sayı', () => {
  for (let k = 0; k < 500; k++) {
    const a = grainOffset(k, 256);
    assert.deepEqual(a, grainOffset(k, 256));
    for (const v of [a.ox, a.oy]) assert.ok(Number.isInteger(v) && v >= 0 && v < 256, `k=${k} v=${v}`);
  }
});

test('fx: inkBleedRadii başta kapalı, sonda settled, ortada sınırlı ve kaplar', () => {
  const maxR = coverRadius(1080, 1920, [0.5, 0.45]);
  const r0 = inkBleedRadii(0, maxR);
  assert.equal(r0.r, 0);
  assert.equal(r0.rHalo, 0);
  assert.equal(r0.settled, false);
  assert.equal(inkBleedRadii(1, maxR).settled, true);
  assert.equal(inkBleedRadii(0.999, maxR).settled, false);
  // İçerik yarıçapı tüm aralıkta monoton (geri çekilme yok) ve sonda kadrajı kaplar.
  let prev = -1;
  for (let i = 0; i <= 1000; i++) {
    const R = inkBleedRadii(i / 1000, maxR);
    assert.ok(R.r >= prev, `p=${i / 1000}`);
    prev = R.r;
  }
  assert.ok(inkBleedRadii(1, maxR).r >= maxR - 1e-9);
  // Katman sırası: içerik ≤ çekirdek ≤ kenar ≤ hale; develop 1.035 → 1.
  for (let i = 1; i < 100; i++) {
    const R = inkBleedRadii(i / 100, maxR);
    assert.ok(R.r <= R.rCore && R.rCore <= R.rInk && R.rInk <= R.rHalo);
    assert.ok(R.develop >= 1 && R.develop <= 1.035 + 1e-9);
  }
  assert.equal(inkBleedRadii(1, maxR).develop, 1);
});

test('fx: coverRadius köşeye uzaklığı aşar', () => {
  const R = coverRadius(1080, 1920, [0.5, 0.45]);
  assert.ok(R > Math.hypot(540, 1920 * 0.55));
});

test('fx: markerStrokePath aynı tohumda aynı, farklı tohumda farklı, kapalı yol', () => {
  const a = markerStrokePath(252, 40, 20, 77);
  assert.equal(a, markerStrokePath(252, 40, 20, 77));
  assert.notEqual(a, markerStrokePath(252, 40, 20, 78));
  assert.ok(a.startsWith('M') && a.endsWith('Z'));
  assert.ok(!/NaN|Infinity/.test(a));
});

test('fx: cleanId SVG url() için güvenli', () => {
  assert.equal(cleanId(':r1a:'), 'r1a');
});
