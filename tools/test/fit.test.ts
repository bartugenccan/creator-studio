/** C.3-5b metin sığdırma kararı (remotion/src/shared/fit.ts; saf, DOM'suz): sığar → aynı boy; sığmaz → rol tabanına
 *  kadar küçült; tabanda da sığmaz → içerik azalt hatası (boy tabanın altına inmez). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contentReductionError, decideFit } from '../../remotion/src/shared/fit.ts';

test('fit: sığan metin boyu değişmez', () => {
  const d = decideFit({ widthAtSize: 700, size: 132, maxWidth: 858, minSize: 96 });
  assert.deepEqual(d, { ok: true, size: 132, shrunk: false });
});

test('fit: taşan metin doğrusal küçülür ve sığar, tabanın altına inmez', () => {
  const d = decideFit({ widthAtSize: 1000, size: 132, maxWidth: 858, minSize: 96 });
  assert.equal(d.ok, true);
  if (!d.ok) return;
  assert.equal(d.shrunk, true);
  assert.ok(d.size < 132 && d.size >= 96, `boy ${d.size}`);
  assert.ok((1000 * d.size) / 132 <= 858 + 1e-9, 'küçültülmüş genişlik maxWidth içinde');
});

test('fit: rol tabanında da sığmıyorsa içerik azalt (boy küçültülmez)', () => {
  const d = decideFit({ widthAtSize: 1500, size: 132, maxWidth: 858, minSize: 96 });
  assert.equal(d.ok, false);
  if (d.ok) return;
  assert.equal(d.needsContentReduction, true);
  assert.equal(d.minSize, 96);
  assert.ok(d.overBy > 0);
  const e = contentReductionError('DepthHeadline satır 0', 'An extremely long headline', d);
  assert.match(e.message, /içerik azalt/);
  assert.match(e.message, /96px/);
});

test('fit: istenen boy tabandan küçükse taban istenen boydur (büyütme yok); geçersiz girdi hata', () => {
  const d = decideFit({ widthAtSize: 500, size: 30, maxWidth: 858, minSize: 46 });
  assert.deepEqual(d, { ok: true, size: 30, shrunk: false });
  assert.throws(() => decideFit({ widthAtSize: -1, size: 30, maxWidth: 858, minSize: 30 }));
  assert.throws(() => decideFit({ widthAtSize: 10, size: 30, maxWidth: 0, minSize: 30 }));
});
