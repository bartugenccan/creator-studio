/** Format profilleri (C.2-6 / C.3-4) ve cost-culture kanal kaydı (C.3-1). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORMAT_PROFILES, formatProfile, toFrame } from '../src/formats.ts';
import { CHANNELS, isChannel } from '../src/paths.ts';
import { sheetCells } from '../src/previewsheets.ts';
import { type Measurements, evaluate } from '../src/qc.ts';
import { AGENT_WRITES, INTERIM_REVIEWS, REVIEWS } from '../src/stages.ts';
import { CHANNEL_PREFIX, FORMATS, ID_RE, validateIdea } from '../src/vault.ts';
import type { EditPlan } from '../src/editplan.ts';

const long: Omit<Measurements, 'findings' | 'open_critical'> = {
  schema: 'creator-studio/qc-measurements@1',
  production: 'x',
  file: 'render/preview.mp4',
  sha256: 'a'.repeat(64),
  measured_at: '',
  duration: 40,
  expected_duration: 40,
  video: { codec: 'h264', profile: 'High', pix_fmt: 'yuv420p', width: 1920, height: 1080, fps: 30 },
  audio: { codec: 'aac', profile: 'LC', sample_rate: 48000, channels: 2, bit_rate: 384000 },
  faststart: true,
  loudness: { integrated: -14.2, lra: 3, true_peak: -1.6 },
  black: [],
  silence: [],
};
const vertical = { ...long, video: { ...long.video, width: 1080, height: 1920 } };
const codes = (f: ReturnType<typeof evaluate>) => f.map((x) => `${x.severity}:${x.code}`);
const SHORT = FORMAT_PROFILES['short-9x16'];

test('format profilleri: uzun 16:9 1920×1080@30, dikey Short 1080×1920@30 ≤60 sn (mevcut değerler)', () => {
  assert.deepEqual(FORMAT_PROFILES['long-16x9'], { key: 'long-16x9', width: 1920, height: 1080, fps: 30, maxDuration: null });
  assert.deepEqual(SHORT, { key: 'short-9x16', width: 1080, height: 1920, fps: 30, maxDuration: 60 });
  assert.equal(formatProfile('cost-culture', 'narrated-short'), SHORT);
  assert.equal(formatProfile('cost-culture', 'long-explainer').key, 'long-16x9');
  assert.equal(formatProfile('ai-product-building', undefined).key, 'long-16x9');
  // başka kanalda aynı format adı dikey sayılmaz
  assert.equal(formatProfile('ai-product-building', 'narrated-short').key, 'long-16x9');
});

test('format bilinçli QC: 9:16 Short çözünürlük CRITICAL almaz; 16:9 davranışı değişmez; >60 sn Short CRITICAL', () => {
  assert.deepEqual(evaluate(long, []), []);
  assert.deepEqual(codes(evaluate(vertical, [])), ['CRITICAL:resolution'], 'profil verilmezse uzun 16:9 hedefi (eski davranış)');
  assert.deepEqual(evaluate(vertical, [], SHORT), []);
  assert.deepEqual(codes(evaluate(long, [], SHORT)), ['CRITICAL:resolution'], 'dikey prodüksiyonda yatay render yakalanır');
  assert.deepEqual(codes(evaluate({ ...vertical, duration: 61, expected_duration: 61 }, [], SHORT)), ['CRITICAL:max-duration']);
  assert.deepEqual(evaluate({ ...vertical, duration: 60.05, expected_duration: 60.05 }, [], SHORT), [], 'tolerans içinde');
  assert.deepEqual(evaluate({ ...long, duration: 700, expected_duration: 700 }, []), [], 'uzun videoda süre sınırı yok');
});

test('toFrame fps bağımsız: aynı saniye 30 ve 60 fps’de aynı zamana düşer', () => {
  for (const s of [0, 0.2, 0.333, 1, 2.5, 10.04, 59.99]) {
    assert.equal(toFrame(s, 30), Math.round(s * 30));
    assert.ok(Math.abs(toFrame(s, 60) / 60 - toFrame(s, 30) / 30) <= 1 / 30, `${s} sn`);
  }
  assert.equal(toFrame(1, 60), 2 * toFrame(1, 30));
});

test('sheetCells fps parametresi: 60 fps’de orta kare iki katı, zaman aynı', () => {
  const plan = { scenes: [{ id: 'a', visual: { type: 'color', color: '#000000' } }] } as unknown as EditPlan;
  const t = [{ id: 'a', start: 0, end: 4 }] as Parameters<typeof sheetCells>[1];
  const c30 = sheetCells(plan, t, 120);
  const c60 = sheetCells(plan, t, 240, 60);
  assert.equal(c30[0]!.frame, 60);
  assert.equal(c60[0]!.frame, 120);
  assert.equal(c30[0]!.t, c60[0]!.t);
});

test('cost-culture kanal kaydı: kanal, önek, format, inceleme paneli, motion-graphics yazma yolu', () => {
  assert.ok(isChannel('cost-culture'));
  assert.deepEqual([...CHANNELS], ['ai-product-building', 'cost-culture']);
  assert.equal(CHANNEL_PREFIX['cost-culture'], 'cc');
  assert.ok(ID_RE.test('cc-costco-hot-dog-001'));
  assert.ok(!ID_RE.test('cost-costco-hot-dog-001'));
  assert.deepEqual(FORMATS['cost-culture'], ['narrated-short', 'long-explainer']);
  assert.deepEqual(REVIEWS['cost-culture'].map((r) => r.agent), ['script-doctor', 'viewer-critic']);
  assert.deepEqual(INTERIM_REVIEWS['cost-culture'], ['script-doctor', 'viewer-critic']);
  assert.ok(AGENT_WRITES['motion-graphics']!.includes('repo:remotion/src/cost-culture/**'));
  const ok = { id: 'cc-costco-hot-dog-001', title: 'Why Costco Protects Its Hot Dog Price', channel: 'cost-culture' as const, format: 'narrated-short', status: 'inbox' as const, created_at: '2026-11-30' };
  assert.deepEqual(validateIdea(ok, ok.id), []);
  assert.ok(validateIdea({ ...ok, id: 'ai-costco-hot-dog-001' }).includes('id öneki kanalla uyuşmuyor'));
  assert.ok(validateIdea({ ...ok, format: 'beat-explainer' }).some((e) => e.startsWith('format geçersiz')));
  // diğer kanal değişmedi
  assert.deepEqual(FORMATS['ai-product-building'], ['how-to', 'fact-or-hype']);
  assert.equal(REVIEWS['ai-product-building'].length, 2);
});
