/** seq() koreografi yardımcısı ve saniye tabanlı zamanlama (motion-implementation-plan C.2-1/2). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seq } from '../../remotion/src/shared/seq.ts';
import { toFrame } from '../../remotion/src/shared/timing.ts';

const words = [
  { w: 'Costco', start: 0.2, end: 0.6 },
  { w: 'hot', start: 0.7, end: 0.9 },
  { w: 'dog', start: 1.0, end: 1.4 },
];

const steps = [
  { id: 'kicker', at: 0, dur: 0.333 },
  { id: 'head', after: 'kicker', offset: -0.1, dur: 0.4 },
  { id: 'price', atWord: 2, dur: 0.267 },
] as const;

test('seq: at / after / atWord çapaları 30 fps’te beklenen karelere düşer', () => {
  const s = seq(steps, { fps: 30, words });
  assert.deepEqual(s.spans, [
    { id: 'kicker', start: 0, dur: 10, end: 10 },
    { id: 'head', start: 7, dur: 12, end: 19 },
    { id: 'price', start: 30, dur: 8, end: 38 },
  ]);
  assert.equal(s.progress('head', 6), 0);
  assert.equal(s.progress('head', 19), 1);
  assert.ok(s.progress('head', 13) > 0 && s.progress('head', 13) < 1);
});

test('seq fps bağımsız: 30 ve 60 fps’te her adım aynı saniyede başlar/biter (≤ yarım kare farkı)', () => {
  const a = seq(steps, { fps: 30, words });
  const b = seq(steps, { fps: 60, words });
  for (const sp of a.spans) {
    const o = b.spans.find((x) => x.id === sp.id)!;
    assert.ok(Math.abs(o.start / 60 - sp.start / 30) <= 1 / 30, `${sp.id} start`);
    assert.ok(Math.abs(o.end / 60 - sp.end / 30) <= 1 / 30, `${sp.id} end`);
  }
  assert.equal(b.start('kicker'), 0);
  assert.equal(b.end('kicker'), 20);
});

test('seq: ease uygulanır; geçersiz girişler hata fırlatır (sessizce kaymaz)', () => {
  const sq = seq([{ id: 'a', at: 0, dur: 1, ease: (t) => t * t }], { fps: 30 });
  assert.equal(sq.progress('a', 15), 0.25);
  assert.throws(() => seq([{ id: 'a', dur: 1 }, { id: 'a', dur: 1 }], { fps: 30 }), /id tekrar/);
  assert.throws(() => seq([{ id: 'a', at: 0, after: 'x', dur: 1 }], { fps: 30 }), /yalnız biri/);
  assert.throws(() => seq([{ id: 'a', dur: 0 }], { fps: 30 }), /dur > 0/);
  assert.throws(() => seq([{ id: 'a', after: 'b', dur: 1 }], { fps: 30 }), /önce tanımlanmalı/);
  assert.throws(() => seq([{ id: 'a', at: 0, offset: -1, dur: 1 }], { fps: 30 }), /0'dan önce/);
  assert.throws(() => seq([{ id: 'a', dur: 1 }], { fps: 0 }), /fps/);
  assert.throws(() => seq([{ id: 'a', dur: 1 }], { fps: 30 }).start('zz'), /bilinmeyen/);
});

test('toFrame = floor(x+0.5) (tek yuvarlama kuralı)', () => {
  for (const fps of [30, 60]) {
    for (let i = 0; i <= 2000; i++) {
      const sec = i * 0.0137;
      assert.equal(toFrame(sec, fps), Math.floor(sec * fps + 0.5));
    }
  }
});

test('saniye literal tablosu: 30 fps’te eski kare sabitlerini birebir verir (framemd5 eşitliğinin önkoşulu)', () => {
  const table: [number, number][] = [
    [0.033, 1], [0.067, 2], [0.1, 3], [0.133, 4], [0.167, 5], [0.2, 6], [0.267, 8], [0.333, 10], [0.4, 12],
    [0.467, 14], [0.5, 15], [0.533, 16], [0.6, 18], [0.667, 20], [0.8, 24], [0.933, 28], [1.2, 36], [1.6, 48], [2, 60], [3.5, 105], [20, 600],
  ];
  for (const [s, f] of table) assert.equal(toFrame(s, 30), f, `${s} sn`);
});
