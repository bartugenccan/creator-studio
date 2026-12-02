/** cs review locate: kullanıcı notu → kelime/blok/niyet/storyboard/kaynak dosya. Sentetik, küçük bağlam. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type LocateCtx, locate, parsePlates, parseStoryboard } from '../src/locate.ts';

const words = Array.from({ length: 30 }, (_, i) => ({ w: `w${i}`, start: i * 0.5, end: i * 0.5 + 0.45 }));
const ctx: LocateCtx = {
  fps: 30,
  words,
  blocks: [
    { kind: 'DepthHeadline', span: { from: 0, to: 5 } },
    { kind: 'PriceTag', span: { from: 4, to: 12 } },
    { kind: 'PriceTag', span: { from: 14, to: 20 } },
  ],
  intents: [
    { id: 'i01', beat_id: 'b01', block: 'DepthHeadline', nth: 0, region: 'middle' },
    { id: 'i02', beat_id: 'b02', block: 'PriceTag', nth: 0, region: 'top' },
    { id: 'i03', beat_id: 'b03', block: 'PriceTag', nth: 1, region: 'bottom' },
  ],
  storyboard: [
    { id: 'S01', beat_id: 'b01' },
    { id: 'S02', beat_id: 'b02' },
    { id: 'S03', beat_id: 'b03' },
  ],
  plates: [
    { scene: 'S01', words: [0, 6], frames: [0, 98] },
    { scene: 'S02', words: [7, 14], frames: [98, 197] },
  ],
  plateFiles: ['remotion/src/productions/p/scenes/S01Split.tsx', 'remotion/src/productions/p/scenes/S02S03.tsx'],
  kitBlockDir: 'remotion/src/cost-culture/kit/blocks',
};

test('tek aktif blok → block güveni, niyet, storyboard ve kaynak dosya zinciri', () => {
  const r = locate({ t: 8.0 }, ctx); // kelime 16: yalnız PriceTag#1
  assert.equal(r.word?.index, 16);
  assert.equal(r.confidence, 'block');
  assert.equal(r.candidates[0]!.kind, 'PriceTag');
  assert.equal(r.candidates[0]!.nth, 1);
  assert.equal(r.candidates[0]!.intent_id, 'i03');
  assert.equal(r.candidates[0]!.storyboard, 'S03');
  assert.equal(r.candidates[0]!.source_file, 'remotion/src/cost-culture/kit/blocks/PriceTag.tsx');
  assert.equal(r.candidates[0]!.scene_list_ptr, '/blocks/2');
});

test('iki blok aynı anda aktif: pin yoksa ambiguous (tahmin yok); pin bölgesi niyet bölgesiyle tek adayı seçer', () => {
  const t = 2.3; // kelime 4: DepthHeadline + PriceTag#0
  assert.equal(locate({ t }, ctx).confidence, 'ambiguous');
  const top = locate({ t, y: 0.1 }, ctx);
  assert.equal(top.confidence, 'block');
  assert.equal(top.candidates[0]!.kind, 'PriceTag');
  const mid = locate({ t, y: 0.5 }, ctx);
  assert.equal(mid.candidates[0]!.kind, 'DepthHeadline');
});

test('aktif blok yok ama plaka sahnesi var → scene; plaka dosyası S-kimliğinden', () => {
  const r = locate({ t: 6.7 }, ctx); // kelime 13 değil: 6.7/0.5=13.4 → w13 (PriceTag#0 span 4-12'de değil)
  assert.equal(r.confidence, 'scene');
  assert.equal(r.plate?.scene, 'S02');
  assert.equal(r.plate?.file, 'remotion/src/productions/p/scenes/S02S03.tsx');
});

test('stale not: farklı önizleme sha256 → eşleme yapılmaz', () => {
  const r = locate({ t: 2.3, cut_sha256: 'a', current_sha256: 'b' }, ctx);
  assert.equal(r.confidence, 'stale');
  assert.equal(r.candidates.length, 0);
});

test('parseStoryboard ve parsePlates gerçek biçimleri okur', () => {
  const sb = parseStoryboard('## S01 · §1 Two prices\n| `beat_id` | b01 |\n\n## S02 · x\n| `beat_id` | b02 |\n');
  assert.deepEqual(sb, [{ id: 'S01', beat_id: 'b01' }, { id: 'S02', beat_id: 'b02' }]);
  const pl = parsePlates('| Sahne | Kelimeler | Kareler | x |\n|---|---|---|---|\n| S07 | 64–69 (70 yok) | 793–886 | cam |\n| S11 | 103–END | 1220–1304 | y |\n');
  assert.deepEqual(pl, [
    { scene: 'S07', words: [64, 69], frames: [793, 886] },
    { scene: 'S11', words: [103, 9999], frames: [1220, 1304] },
  ]);
});
