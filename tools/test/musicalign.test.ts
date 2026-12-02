/** cs music align: yer-gerçeği (100 BPM, ilk vuruş 0.365 sn) ve düşük güven durumları. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type BeatMap, alignMusic } from '../src/musicalign.ts';

const grid = (bpm: number, first: number, n: number): number[] => Array.from({ length: n }, (_, i) => Math.round((first + (i * 60) / bpm) * 1000) / 1000);
const map = (conf = 1): BeatMap => ({ bpm: 100, confidence: conf, beats: grid(100, 0.365, 40), downbeats: grid(100, 0.365, 40).filter((_, i) => i % 4 === 0) });

test('kesimler ortak bir faz taşıyorsa müzik kayarak hizalanır; kesimler değişmez', () => {
  // beat periyodu 0.6 sn; kesimler ızgaranın 0.2 sn kaymışı + ±10 ms oynama
  const cuts = [3.0, 7.2, 11.4, 17.4].map((c, i) => c + 0.2 + (i % 2 ? 0.01 : -0.01));
  const r = alignMusic(map(), cuts);
  assert.equal(r.usable, true);
  assert.ok(r.mean_abs_off_ms! <= 25, `ortalama sapma ${r.mean_abs_off_ms}`);
  assert.deepEqual(r.fits.map((f) => f.cut_s), cuts); // kesim zamanları aynen döner
});

test('rastgele fazlı kesimler hizalanamaz ama hizalama taban çizgisinden kötü olmaz', () => {
  const r = alignMusic(map(), [3.0, 7.1, 11.9, 17.2]);
  assert.ok(r.mean_abs_off_ms! <= r.baseline_mean_abs_off_ms!);
});

test('parça kesimlerden kısaysa ızgara sabit tempoyla uzatılır', () => {
  const r = alignMusic(map(), [30.0, 33.2]); // beat haritası ≈ 24 sn'de biter
  assert.equal(r.usable, true);
  assert.ok(r.mean_abs_off_ms! < 400);
});

test('düşük beat güveni: hizalama önerilmez (ritim uydurulmaz)', () => {
  const r = alignMusic(map(0.215), [3, 7]);
  assert.equal(r.usable, false);
  assert.match(r.reason!, /önerilmez/);
  assert.equal(r.music_in_s, null);
});

test('kesim yok: öneri yok', () => {
  assert.equal(alignMusic(map(), []).usable, false);
});
