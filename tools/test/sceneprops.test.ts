/** cs scene-props (C.3-3): gerçek words.json → SceneStack props; kelimeler yalnız words.json'dan. */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { WORDS_SCHEMA } from '../src/editplan.ts';
import type { Config } from '../src/paths.ts';
import { buildSceneProps, SHORT_CLOSE_SECONDS } from '../src/sceneprops.ts';
import { AGENT_WRITES } from '../src/stages.ts';

const ID = 'cc-costco-hot-dog-001';
const S = { channel: 'cost-culture' as const, id: ID, format: 'narrated-short' };
const words = ['The', 'hot', 'dog', 'still', 'costs', '$1.50'].map((w, i) => ({ w, start: i * 0.5, end: i * 0.5 + 0.4 }));

function sandbox(sceneList: unknown, ws = words): { cfg: Config; done: () => void } {
  const root = mkdtempSync(join(tmpdir(), 'cs-sceneprops-'));
  const dir = join(root, 'productions', 'cost-culture', ID);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'words.json'), JSON.stringify({ schema: WORDS_SCHEMA, audio: 'audio/raw/take1.wav', audio_sha256: 'a'.repeat(64), words: ws }));
  writeFileSync(join(dir, 'scene-list.json'), JSON.stringify(sceneList));
  return { cfg: { repoRoot: root, vaultDir: root, ideasDir: root, mediaDir: undefined }, done: () => rmSync(root, { recursive: true, force: true }) };
}
const base = {
  surface: 'paper',
  tailSeconds: 0.6,
  blocks: [
    { kind: 'DepthHeadline', props: { lines: [{ text: 'STILL $1.50' }], object: 'cup' }, span: { from: 0, to: 2 } },
    { kind: 'PriceTag', props: { value: 1.5 }, span: { from: 3, to: 'END' } },
  ],
};

test('scene-props: gerçek words.json ile props; layout profilden, süre toFrame(son kelime + tail)', () => {
  const sb = sandbox(base);
  try {
    const r = buildSceneProps(sb.cfg, S);
    assert.equal(r.props.layout, 'vertical');
    assert.deepEqual(r.props.words, words);
    assert.equal(r.seconds, 2.5 + 0.4 + 0.6);
    assert.equal(r.frames, Math.round(3.5 * 30));
    assert.equal(r.props.durationInFrames, r.frames);
    assert.equal(r.props.blocks.length, 2);
  } finally {
    sb.done();
  }
});

test('scene-props: words/durationInFrames taşıyan, aralık dışı span ve yanlış layout reddedilir', () => {
  const bad = [
    [{ ...base, words: [{ w: 'x', start: 0, end: 1 }] }, /words taşıyamaz/],
    [{ ...base, durationInFrames: 99 }, /durationInFrames taşıyamaz/],
    [{ ...base, layout: 'landscape' }, /layout 'landscape'/],
    [{ ...base, blocks: [{ kind: 'PriceTag', props: {}, span: { from: 2, to: 9 } }] }, /span.to 9/],
    [{ ...base, blocks: [{ kind: 'PriceTag', props: {} }] }, /start\/end ya da span/],
  ] as const;
  for (const [sl, re] of bad) {
    const sb = sandbox(sl);
    try {
      assert.throws(() => buildSceneProps(sb.cfg, S), re);
    } finally {
      sb.done();
    }
  }
});

test('scene-props: 60 sn üstü Short reddedilir; video-editor scene-list.json yazabilir', () => {
  const long = [...words, { w: 'end', start: 59.8, end: 60.2 }];
  const sb = sandbox(base, long);
  try {
    assert.throws(() => buildSceneProps(sb.cfg, S), /> 60 sn/);
  } finally {
    sb.done();
  }
  assert.ok(AGENT_WRITES['video-editor']!.includes('repo:{prod}/scene-list.json'));
});

test('scene-props: dikeyde kapanış varsayılan açık; ≤60 sn denetimi sahne + kapanışa; close:false kapatır', () => {
  const sb = sandbox(base);
  try {
    assert.equal(buildSceneProps(sb.cfg, S).props.close, true);
  } finally {
    sb.done();
  }
  // Sahne 58,6 sn (≤60) ama + 2 sn kapanış = 60,6 > 60 → ret; close:false ile geçer.
  const near = [...words, { w: 'end', start: 57.6, end: 58.0 }];
  const sb2 = sandbox(base, near);
  try {
    assert.throws(() => buildSceneProps(sb2.cfg, S), /kapanış 2\) > 60 sn/);
  } finally {
    sb2.done();
  }
  const sb3 = sandbox({ ...base, close: false }, near);
  try {
    const r = buildSceneProps(sb3.cfg, S);
    assert.equal(r.props.close, false);
    assert.equal(r.frames, Math.round(58.6 * 30));
  } finally {
    sb3.done();
  }
  const sb4 = sandbox({ ...base, close: 'yes' });
  try {
    assert.throws(() => buildSceneProps(sb4.cfg, S), /close true\/false/);
  } finally {
    sb4.done();
  }
});

test('scene-props: kapanış süresi Remotion SHORT_CLOSE_SECONDS ile aynı', () => {
  const src = readFileSync(new URL('../../remotion/src/cost-culture/channel/ChannelArt.tsx', import.meta.url), 'utf8');
  const m = src.match(/export const SHORT_CLOSE_SECONDS = ([\d.]+);/);
  assert.ok(m, 'ChannelArt.tsx SHORT_CLOSE_SECONDS bulunamadı');
  assert.equal(Number(m[1]), SHORT_CLOSE_SECONDS);
});
