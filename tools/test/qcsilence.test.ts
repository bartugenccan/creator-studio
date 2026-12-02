/** QC — planlı sessizlik (edit-plan'da beyan edilen intro / es / kuyruk) HIGH'tan ayrılır; beyansız sessizlik aynen HIGH kalır. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORMAT_PROFILES } from '../src/formats.ts';
import { type Measurements, evaluate, plannedSilenceWindows } from '../src/qc.ts';

const base: Omit<Measurements, 'findings' | 'open_critical'> = {
  schema: 'creator-studio/qc-measurements@1',
  production: 'x',
  file: 'render/preview.mp4',
  sha256: 'a'.repeat(64),
  measured_at: '',
  duration: 12,
  expected_duration: 12,
  video: { codec: 'h264', profile: 'High', pix_fmt: 'yuv420p', width: 1920, height: 1080, fps: 30 },
  audio: { codec: 'aac', profile: 'LC', sample_rate: 48000, channels: 2, bit_rate: 384000 },
  faststart: true,
  loudness: { integrated: -14.2, lra: 3, true_peak: -1.6 },
  black: [],
  silence: [],
};
const P = FORMAT_PROFILES['long-16x9'];
const iv = (start: number, end: number) => ({ start, end, duration: Math.round((end - start) * 1000) / 1000 });
const codes = (f: ReturnType<typeof evaluate>) => f.map((x) => `${x.severity}:${x.code}`);

// words.json: 4 kelime; 1 sn intro, 2. kelimeden önce 2 sn es, 2 sn kuyruk.
const WORDS = [
  { w: 'one', start: 0.0, end: 0.5 },
  { w: 'two', start: 0.6, end: 1.0 },
  { w: 'three', start: 1.1, end: 1.5 },
  { w: 'four', start: 1.6, end: 2.0 },
];
const PLAN = { intro_seconds: 1, tail_seconds: 2, pauses: [{ before_word: 2, seconds: 2 }] };

test('planlı pencereler video zamanında: intro, es, kuyruk', () => {
  const win = plannedSilenceWindows(PLAN, WORDS, 7.5);
  assert.deepEqual(win.map((w) => [w.why, w.start, w.end]), [
    ['intro', 0, 1],
    ['pause', 2, 4.1],
    ['tail', 5, 7.5],
  ]);
});

test('beyan yoksa pencere yok; kuyruk yalnız tail_seconds > 0 ise', () => {
  assert.deepEqual(plannedSilenceWindows({}, WORDS, 10), []);
  assert.deepEqual(plannedSilenceWindows({ intro_seconds: 0, tail_seconds: 0 }, WORDS, 10), []);
  assert.deepEqual(plannedSilenceWindows({ pauses: [{ before_word: 9, seconds: 2 }] }, WORDS, 10), [], 'geçersiz es → pencere yok (HIGH korunur)');
});

test('planlı pencere içindeki sessizlik INFO; beyansız sessizlik HIGH ve mesajı değişmez', () => {
  const win = plannedSilenceWindows(PLAN, WORDS, 7.5);
  const f = evaluate({ ...base, duration: 7.5, expected_duration: 7.5, silence: [iv(2.05, 4.0)] }, [], P, win);
  assert.deepEqual(codes(f), ['INFO:silence-planned']);
  assert.match(f[0]!.message, /beyan edilmiş pause penceresinde/);

  const undeclared = { ...base, silence: [iv(1, 2.5)] };
  assert.deepEqual(evaluate(undeclared, [], P, []), evaluate(undeclared, [], P), 'planned boşken çıktı birebir aynı');
  assert.deepEqual(evaluate(undeclared, [], P), [{ severity: 'HIGH', code: 'silence', message: 'sessizlik 1–2.5 sn (1.5 sn) — kasıtlı mı?', at: 1 }]);
});

test('anlatıma taşan sessizlik (kayıp anlatım) planlı pencere olsa da HIGH kalır', () => {
  const win = plannedSilenceWindows(PLAN, WORDS, 7.5);
  // es penceresi 2–4.1; sessizlik 4.6'ya kadar sürüyor → 'three' (4.1–4.5) kaybolmuş olabilir.
  const f = evaluate({ ...base, duration: 7.5, expected_duration: 7.5, silence: [iv(2.0, 4.6)] }, [], P, win);
  assert.deepEqual(codes(f), ['HIGH:silence']);
  // iki pencereyi birden kaplayan sessizlik de tek pencereye sığmadığı için HIGH.
  const g = evaluate({ ...base, duration: 7.5, expected_duration: 7.5, silence: [iv(0, 4.1)] }, [], P, win);
  assert.deepEqual(codes(g), ['HIGH:silence']);
});
