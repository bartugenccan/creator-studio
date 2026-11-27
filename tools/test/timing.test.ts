/** cs timing: elle yazılmış olaylardan aşama / kapı / tur süreleri; salt okunur (yalnız timing.md). */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { productionDir } from '../src/paths.ts';
import { loadState, newState, saveState, type State } from '../src/state.ts';
import { TIMING_FILE, duration, gateWaits, renderTiming, stageSpans, timingRun } from '../src/timing.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

const run = (agent: string, start: string, end: string, result: 'accepted' | 'rejected' = 'accepted') => ({ agent, snapshot_id: 'x', started_at: start, ended_at: end, result, changed: [], violations: [] });

function fixture(): State {
  const s = newState({ id: 'gaming-fixture-001', channel: 'gaming-entertainment', title: 'Fixture', format: 'video-essay', stage: 4 });
  s.events = [
    { at: '2026-11-25T09:00:00.000Z', type: 'created' },
    { at: '2026-11-25T09:00:00.000Z', type: 'started', detail: 'stage 4' },
    { at: '2026-11-25T11:00:00.000Z', type: 'advance', detail: '4 → 5 story-development' },
    { at: '2026-11-25T11:30:00.000Z', type: 'advance', detail: '5 → 6 script-draft' },
    { at: '2026-11-25T11:30:01.000Z', type: 'advance', detail: '6 → 7 script-review' },
    { at: '2026-11-25T12:30:00.000Z', type: 'advance', detail: '7 → 8 user-script-approval' },
    { at: '2026-11-25T14:30:00.000Z', type: 'gate', detail: 'G2 script.v2.md abcdef123456' },
    { at: '2026-11-25T14:31:00.000Z', type: 'advance', detail: '8 → 9 creative-direction' },
  ];
  s.runs = [
    run('research-agent', '2026-11-25T09:05:00.000Z', '2026-11-25T09:35:00.000Z'),
    run('research-agent', '2026-11-25T10:00:00.000Z', '2026-11-25T10:10:00.000Z', 'rejected'),
    run('scriptwriter', '2026-11-25T11:05:00.000Z', '2026-11-25T11:25:00.000Z'),
    run('viewer-critic', '2026-11-25T11:40:00.000Z', '2026-11-25T11:50:00.000Z'),
    run('skeptic', '2026-11-25T11:50:00.000Z', '2026-11-25T12:05:00.000Z'),
    run('scriptwriter', '2026-11-25T13:00:00.000Z', '2026-11-25T13:20:00.000Z'),
  ];
  s.stage = 9;
  return s;
}

test('duration: sn / dk / sa / gün', () => {
  assert.equal(duration(1000), '1 sn');
  assert.equal(duration(59_000), '59 sn');
  assert.equal(duration(30 * 60_000), '30 dk');
  assert.equal(duration((2 * 60 + 5) * 60_000), '2 sa 5 dk');
  assert.equal(duration((49 * 60) * 60_000), '2 g 1 sa');
  assert.equal(duration(-1), '?');
});

test('stageSpans: giriş, çıkış, aşama penceresindeki ajan çalıştırmaları; mevcut aşama sürüyor', () => {
  const sp = stageSpans(fixture());
  const g = (n: number) => sp.find((x) => x.n === n)!;
  assert.equal(g(3).enteredAt, null);
  assert.equal(g(4).enteredAt, '2026-11-25T09:00:00.000Z');
  assert.equal(g(4).leftAt, '2026-11-25T11:00:00.000Z');
  assert.deepEqual(g(4).runs.map((r) => r.result), ['accepted', 'rejected']);
  assert.equal(g(6).leftAt, '2026-11-25T11:30:01.000Z');
  assert.deepEqual(g(7).runs.map((r) => r.agent), ['viewer-critic', 'skeptic']);
  assert.deepEqual(g(8).runs.map((r) => r.agent), ['scriptwriter']);
  assert.equal(g(9).leftAt, null); // mevcut aşama
  assert.equal(g(10).enteredAt, null);
});

test('gateWaits: hazır = onay aşamasına giriş; yeniden onay işaretlenir', () => {
  const s = fixture();
  s.events.push({ at: '2026-11-25T15:00:00.000Z', type: 'gate', detail: 'G2 script.v3.md 0123456789ab' });
  const w = gateWaits(s, stageSpans(s));
  assert.deepEqual(w.map((x) => [x.gate, x.readyAt, x.repeat]), [
    ['G2', '2026-11-25T12:30:00.000Z', false],
    ['G2', '2026-11-25T12:30:00.000Z', true],
  ]);
  const md = renderTiming(s);
  assert.match(md, /\| G2 \| 2026-11-25 15:30 \| 2026-11-25 17:30 \| 2 sa 0 dk \|/);
  assert.match(md, /\| G2 \(yeniden\) \| 2026-11-25 17:30 \| 2026-11-25 18:00 \| 30 dk \|/);
});

test('renderTiming: tablo, turlar, ölçülmedi satırları, yayın yoksa not', () => {
  const md = renderTiming(fixture());
  assert.match(md, /\| 4 \| research \| 2026-11-25 12:00 \| 2 sa 0 dk \| 2 \(1 \/ 1\) \| 40 dk \|/);
  assert.match(md, /\| 6 \| script-draft \| 2026-11-25 14:30 \| 1 sn \| — \| — \|/);
  assert.match(md, /\| 9 \| creative-direction \| 2026-11-25 17:31 \| sürüyor \|/);
  assert.match(md, /\| 1 \| idea-inbox \| — \| ölçülmedi \|/);
  assert.match(md, /\| 23 \| published \| — \| ölçülmedi \|/);
  assert.match(md, /Ajan çalıştırması \(snapshot → audit\): 6; reddedilen: 1\./);
  assert.match(md, /Araştırma turu \(research-agent\): 2\./);
  assert.match(md, /Eleştirmen incelemesi \([^)]*\): 2\./);
  assert.match(md, /Senaryo yazımı \(scriptwriter\): 2\./);
  assert.match(md, /Yayın olayı yok\./);
  assert.match(md, /## Ölçülmeyenler/);
});

test('renderTiming: olaysız (yalnız created) prodüksiyonda her şey ölçülmedi', () => {
  const s = newState({ id: 'gaming-empty-001', channel: 'gaming-entertainment', title: 'Empty', format: 'video-essay', stage: 4 });
  const md = renderTiming(s);
  assert.equal((md.match(/ölçülmedi \| — \| — \|/g) ?? []).length, 23);
  assert.match(md, /\| — \| — \| — \| ölçülmedi \| kapı olayı yok \|/);
  assert.match(md, /\| — \| 0 \| 0 \| — \|/);
});

test('renderTiming: yayın olayı varsa ilk olay → yayın', () => {
  const s = fixture();
  s.events.push({ at: '2026-11-26T09:00:00.000Z', type: 'publish', detail: 'published · public · paket 12345678' });
  assert.match(renderTiming(s), /İlk olay → yayın \(`publish published`\): 1 g 0 sa/);
});

test('timingRun: yalnız timing.md yazar; state.json değişmez', () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  const st = join(productionDir(sb.cfg, CH, GAMING_ID), 'state.json');
  const s = loadState(sb.cfg, GAMING_ID);
  s.events.push({ at: new Date().toISOString(), type: 'advance', detail: '12 → 13 transcription' });
  saveState(sb.cfg, s);
  const before = sha256FileSync(st);
  const logs: string[] = [];
  assert.equal(timingRun(sb.cfg, GAMING_ID, (l) => logs.push(l)), 0);
  assert.equal(sha256FileSync(st), before);
  assert.match(logs[0]!, /timing\.md/);
  assert.match(readFileSync(join(productionDir(sb.cfg, CH, GAMING_ID), TIMING_FILE), 'utf8'), /\| 13 \| transcription \|.*\| sürüyor \|/);
});
