/** cs qc visual (C.3-8/9): sentetik probe raporlarıyla sınıflar, niyet doğrulama ve G4 kuralı.
 *  ADVISORY hiçbir koşulda G4'ü durdurmaz; CRITICAL her zaman durdurur; HIGH yalnız kullanıcı kabulüyle geçer. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  analyzeVisual,
  contrastRatio,
  localMediaSrcs,
  needsVisualQc,
  parseIntents,
  type ProbeBlock,
  type ProbeComp,
  type ProbeToken,
  VISUAL_SCHEMA,
  type VisualContext,
  type VisualRecord,
  visualGate,
} from '../src/visualqc.ts';

const INK = '#141414';
const PAPER = '#F4F1E8';
const ctx: VisualContext = {
  layout: 'vertical',
  width: 1080,
  height: 1920,
  fps: 30,
  safe: { top: 240, bottom: 420, left: 72, right: 150 },
  minPx: 30,
  surfaceBg: { ink: INK, paper: PAPER },
  words: ['The', 'hot', 'dog', 'still', 'costs', '$1.50'].map((w, i) => ({ w, start: i * 0.5, end: i * 0.5 + 0.4 })),
  dataBlocks: [],
};
const tok = (o: Partial<ProbeToken> = {}): ProbeToken => ({ box: [100, 800, 400, 120], size: 96, color: 'rgb(244, 241, 232)', bg: null, text: 'Price', overflow: false, firstVisible: 0, ...o });
const blk = (o: Partial<ProbeBlock> & { block: string }): ProbeBlock => ({ frames: 90, first: 0, last: 89, tokens: 1, layoutVariants: 1, meta: { surface: 'ink', onMedia: false }, tokensDetail: [tok()], ...o });
const comp = (blocks: ProbeBlock[], durationInFrames = 90): ProbeComp => ({ durationInFrames, fontsOk: true, blocks });
const codes = (r: ReturnType<typeof analyzeVisual>) => r.findings.map((f) => `${f.severity}:${f.code}`).sort();

test('visual: temiz kare → bulgu yok; kontrast hesabı WCAG', () => {
  const r = analyzeVisual(comp([blk({ block: 'DepthHeadline@0 -' })]), ctx);
  assert.deepEqual(r.findings, []);
  assert.ok(Math.abs(contrastRatio('#000000', '#ffffff')! - 21) < 1e-9);
  assert.ok(contrastRatio('rgb(244, 241, 232)', INK)! > 4.5);
});

test('visual: güvenli kutu, taşma, kırpılma, marka minimumu, yerleşim kayması → CRITICAL', () => {
  const r = analyzeVisual(
    comp([
      blk({ block: 'SourceStamp@0 -', tokensDetail: [tok({ box: [72, 1600, 300, 40], size: 30 })] }), // alt güvenli alanda
      blk({ block: 'PriceTag@0 -', tokensDetail: [tok({ box: [900, 300, 400, 100] })] }), // kare dışına
      blk({ block: 'DataCard@0 -', tokensDetail: [tok({ box: [100, 300, 300, 60], overflow: true, size: 20 })] }),
      blk({ block: 'KineticCaption@0 p0', layoutVariants: 3, tokensDetail: [tok({ box: [100, 1100, 300, 60] })] }),
    ]),
    ctx,
  );
  const c = codes(r);
  for (const k of ['CRITICAL:safe-area', 'CRITICAL:overflow', 'CRITICAL:clipped', 'CRITICAL:min-font', 'CRITICAL:layout-shift']) assert.ok(c.includes(k), `${k} yok: ${c.join(',')}`);
});

test('visual: iki bloğun metin kutusu çakışması CRITICAL; çıkış payı kadar örtüşme serbest', () => {
  const a = blk({ block: 'DepthHeadline@0 -', first: 0, last: 60 });
  const b = blk({ block: 'SerifEmphasis@55 -', first: 55, last: 89 }); // 6 kare örtüşme = 0,2 sn pay
  assert.ok(!codes(analyzeVisual(comp([a, b]), ctx)).includes('CRITICAL:collision'));
  const b2 = blk({ block: 'SerifEmphasis@30 -', first: 30, last: 89 });
  assert.ok(codes(analyzeVisual(comp([a, b2]), ctx)).includes('CRITICAL:collision'));
});

test('visual: düşük kontrast ve okuma tabanı → HIGH; medya üstü kontrast → ADVISORY', () => {
  const r = analyzeVisual(
    comp([
      blk({ block: 'DepthHeadline@0 -', tokensDetail: [tok({ color: 'rgb(60, 60, 60)' })] }),
      blk({ block: 'SerifEmphasis@0 -', first: 0, last: 20, tokensDetail: [tok({ text: 'one two three four five', box: [100, 1200, 400, 100] })] }),
      blk({ block: 'MediaFill@0 -', meta: { surface: 'ink', onMedia: true }, tokensDetail: [tok({ box: [100, 300, 200, 60] })] }),
    ]),
    ctx,
  );
  const c = codes(r);
  assert.ok(c.includes('HIGH:contrast'));
  assert.ok(c.includes('HIGH:reading-floor'));
  assert.ok(r.advisory.some((a) => a.code === 'contrast-unmeasured'));
  assert.ok(!c.some((x) => x.startsWith('CRITICAL')));
});

test('visual: claimId taşımayan veri bloğu CRITICAL; ölçülemeyen blok CRITICAL', () => {
  const r = analyzeVisual(comp([blk({ block: 'PriceTag@0 -', tokens: 0, tokensDetail: [] })]), { ...ctx, dataBlocks: [{ kind: 'PriceTag', index: 0 }, { kind: 'DataCard', claimId: 'c1', index: 1 }] });
  const c = codes(r);
  assert.ok(c.includes('CRITICAL:claim-missing'));
  assert.ok(c.includes('CRITICAL:unmeasured'));
  assert.equal(r.findings.filter((f) => f.code === 'claim-missing').length, 1);
});

test('niyet: zaman/bölge/tutma/sabitlik doğrulanır; his ADVISORY; uyuşmazlık HIGH', () => {
  const price = blk({ block: 'PriceTag@75 -', first: 75, last: 119, tokensDetail: [tok({ box: [100, 300, 400, 120] })] });
  const ok = analyzeVisual(comp([price], 120), ctx, [{ id: 'i1', block: 'PriceTag', at_word: 5, region: 'upper', stable: true, feel: 'confident' }]);
  assert.deepEqual(ok.intents, { total: 1, verified: 1, failed: 0, feel: 1 });
  assert.ok(ok.advisory.some((a) => a.code === 'intent-feel'));
  assert.equal(ok.findings.length, 0);

  const bad = analyzeVisual(comp([price], 120), ctx, [
    { id: 'i2', block: 'PriceTag', at_word: 2, region: 'lower', hold_s: 3 },
    { id: 'i3', block: 'DataCard', at_s: 1 },
  ]);
  const c = codes(bad);
  for (const k of ['HIGH:intent-timing', 'HIGH:intent-region', 'HIGH:intent-hold', 'HIGH:intent-missing']) assert.ok(c.includes(k), `${k} yok: ${c.join(',')}`);
  assert.equal(bad.intents.failed, 2);
});

test('niyet: vurgu onset words.json karesine ±1 kare; fazlası HIGH', () => {
  const mk = (fv: number) =>
    blk({ block: 'SerifEmphasis@0 -', tokensDetail: [tok({ text: 'The', firstVisible: 0, box: [100, 800, 200, 100] }), tok({ text: 'still', firstVisible: fv, box: [320, 800, 200, 100] })] });
  const it = [{ id: 'e1', block: 'SerifEmphasis', emphasis: 'still', at_word: 3 }]; // 1,5 sn = 45. kare
  assert.equal(analyzeVisual(comp([mk(46)]), ctx, it).intents.verified, 1);
  const late = analyzeVisual(comp([mk(50)]), ctx, it);
  assert.ok(codes(late).includes('HIGH:emphasis-onset'));
});

test('visual: ölü süre ADVISORY; eşik seçenekle değişir', () => {
  const r = analyzeVisual(comp([blk({ block: 'DepthHeadline@0 -' })], 300), ctx);
  assert.ok(r.advisory.some((a) => a.code === 'dead-time'));
  const r2 = analyzeVisual(comp([blk({ block: 'DepthHeadline@0 -' })], 300), ctx, [], { readBaseS: 0.5, readPerWordS: 0.3, minContrast: 4.5, deadTimeS: 20, heroArea: 0.4, collisionGraceS: 0.2, collisionPx: 2, intentToleranceFrames: 1 });
  assert.ok(!r2.advisory.some((a) => a.code === 'dead-time'));
});

const rec = (o: Partial<VisualRecord> = {}): VisualRecord => ({
  schema: VISUAL_SCHEMA,
  composition: 'CCNarratedShort',
  props_sha256: 'p',
  preview_sha256: 'abc',
  intents_sha256: null,
  measured_at: '2026-11-30T00:00:00Z',
  frames: 90,
  blocks: 1,
  findings: [],
  advisory: [],
  intents: { total: 0, verified: 0, failed: 0, feel: 0 },
  open_critical: 0,
  note: '',
  ...o,
});

test('G4 kuralı: ADVISORY durdurmaz; CRITICAL durdurur; HIGH yalnız visual:code@at kabulüyle geçer; sha bağı', () => {
  const adv = visualGate(rec({ advisory: [{ code: 'dead-time', message: 'x', at: 0 }, { code: 'intent-feel', message: 'y' }] }), 'abc', []);
  assert.deepEqual(adv.problems, []);
  assert.ok(adv.notes.some((n) => /ADVISORY: 2/.test(n)));

  const crit = visualGate(rec({ findings: [{ severity: 'CRITICAL', code: 'safe-area', message: 'm', at: 1 }], open_critical: 1 }), 'abc', ['visual:safe-area@1']);
  assert.equal(crit.problems.length, 1, 'CRITICAL kabul listesiyle geçmez');

  const high = rec({ findings: [{ severity: 'HIGH', code: 'contrast', message: 'm', at: 2.5 }] });
  assert.equal(visualGate(high, 'abc', []).problems.length, 1);
  assert.equal(visualGate(high, 'abc', ['contrast@2.5']).problems.length, 1, 'ses QC anahtarıyla karışmaz');
  assert.deepEqual(visualGate(high, 'abc', ['visual:contrast@2.5']).problems, []);

  assert.ok(visualGate(rec(), 'zzz', []).problems.some((p) => /güncel önizlemeye ait değil/.test(p)));
  assert.ok(visualGate(null, 'abc', []).problems.some((p) => /yok/.test(p)));
});

test('kapsam: görsel QC yalnız cost-culture narrated-short için zorunlu; medya src toplama', () => {
  assert.equal(needsVisualQc({ channel: 'cost-culture', format: 'narrated-short' }), true);
  assert.equal(needsVisualQc({ channel: 'cost-culture', format: 'long-16x9' }), false);
  const s = localMediaSrcs({ media: [{ src: '/assets/a.png' }, { src: 'https://x/y.png' }], blocks: [{ props: { object: { src: 'assets/cut.png' } } }] });
  assert.deepEqual([...s].sort(), ['assets/a.png', 'assets/cut.png']);
});

test('motion-intents.json doğrulaması: geçerli dosya okunur; bilinmeyen alan, tür, yinelenen id, ölçüsüz niyet hata', () => {
  const ok = parseIntents({ intents: [{ id: 'i1', beat_id: 'b1', block: 'PriceTag', at_word: 5, region: 'upper', hold_s: 3, stable: true }, { id: 'i2', block: 'DepthHeadline', feel: 'calm' }] });
  assert.equal(ok.length, 2);
  assert.throws(() => parseIntents({}), /intents/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag', at_word: 1, colour: 'red' }] }), /bilinmeyen alan/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag', at_word: '1' }] }), /number olmalı/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag', at_word: 1.5 }] }), /tamsayı/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag', at_word: 1 }, { id: 'a', block: 'DataCard', at_s: 2 }] }), /yinelenen/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag' }] }), /ölçülebilir/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag', at_word: 1, at_s: 1 }] }), /birlikte/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'SerifEmphasis', emphasis: 'still' }] }), /emphasis için/);
  assert.throws(() => parseIntents({ intents: [{ id: 'a', block: 'PriceTag', region: 'top' }] }), /upper\|middle\|lower/);
});
