/** Anime in Bits episode template: plan resolution (remotion/src/anime-in-bits/episodePlan.ts). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actorFrame, cueSeconds, type EpisodePlan, type LibraryArt, planAssets, resolveEpisode } from '../../remotion/src/anime-in-bits/episodePlan.ts';

const words = ['In', 'most', 'battles', 'dropping', 'your', 'weapon', 'means', 'surrender.'].map((w, i) => ({ w, start: i * 0.5, end: i * 0.5 + 0.4 }));
const lib = new Map<string, LibraryArt>([
  ['hill', { id: 'hill', kind: 'environment', size: [941, 1672], baseline: 1672, frames: ['lib/hill.png'] }],
  ['byakuya', { id: 'byakuya', kind: 'form', size: [213, 422], baseline: 411, frames: ['lib/b0.png', 'lib/b1.png', 'lib/b2.png', 'lib/b3.png'] }],
  ['b-release', { id: 'b-release', kind: 'pose', size: [293, 428], baseline: 420, frames: ['lib/r.png'] }],
]);
const plan = (): EpisodePlan => ({
  schema: 'anime-in-bits/episode-plan@1', id: 'aib-x-003', tail: 0.8, captionsTop: 1450,
  scenes: [
    { id: 'context', beat: 'context', at: { s: 0 }, bg: { asset: 'hill', push: 1, pushTo: 1.1 }, tag: { text: 'SOUL SOCIETY ARC', until: { word: 1, edge: 'end' } },
      actors: [{ asset: 'byakuya', x: 120, floor: 236, height: 110, poses: [{ asset: 'b-release', at: { word: 1 } }] }] },
    { id: 'reveal', beat: 'reveal', at: { word: 2 }, fx: [{ kind: 'petals', at: { word: 3 }, x: 90, y: 180 }] },
    { id: 'mechanics', beat: 'mechanics', at: { word: 4 } },
    { id: 'demo', beat: 'demonstration', at: { word: 5, offset: 0.1 }, shake: 2 },
    { id: 'end', beat: 'takeaway', at: { word: 7 } },
  ],
});

test('cueSeconds: word start/end, offset, seconds; out of range fails', () => {
  assert.equal(cueSeconds({ word: 2 }, words), 1);
  assert.equal(cueSeconds({ word: 2, edge: 'end', offset: 0.05 }, words), 1.45);
  assert.equal(cueSeconds({ s: 3.2 }, words), 3.2);
  assert.throws(() => cueSeconds({ word: 99 }, words), /outside the narration/);
});

test('resolveEpisode: scenes tile the narration plus tail; poses switch at cues', () => {
  const r = resolveEpisode(plan(), words, lib);
  assert.equal(r.duration, 3.5 + 0.4 + 0.8);
  assert.deepEqual(r.scenes.map((s) => [s.start, s.end]), [[0, 1], [1, 2], [2, 2.6], [2.6, 3.5], [3.5, r.duration]]);
  assert.equal(r.scenes[0]!.tag!.end, 0.9);
  assert.equal(r.scenes[3]!.captionsTop, 1450);
  const actor = r.scenes[0]!.actors[0]!;
  assert.equal(actorFrame(actor, 0.25).frame, 'lib/b1.png');   // idles at 5 drawings/s
  assert.equal(actorFrame(actor, 0.6).frame, 'lib/r.png');      // pose from word 1
  assert.deepEqual(planAssets(plan()).sort(), ['b-release', 'byakuya', 'hill']);
});

test('resolveEpisode: rejects unknown assets, non-character actors, missing beats and cues outside a scene', () => {
  const p1 = plan(); p1.scenes[0]!.actors![0]!.asset = 'nobody';
  assert.throws(() => resolveEpisode(p1, words, lib), /not in the library/);
  const p2 = plan(); p2.scenes[0]!.actors![0]!.asset = 'hill';
  assert.throws(() => resolveEpisode(p2, words, lib), /not a character drawing/);
  const p3 = plan(); p3.scenes = p3.scenes.filter((s) => s.beat !== 'mechanics');
  assert.throws(() => resolveEpisode(p3, words, lib), /missing beats mechanics/);
  const p4 = plan(); p4.scenes[1]!.fx![0]!.at = { word: 6 };
  assert.throws(() => resolveEpisode(p4, words, lib), /outside the scene/);
  const p5 = plan(); p5.scenes[0]!.at = { word: 1 };
  assert.throws(() => resolveEpisode(p5, words, lib), /first scene must start at 0/);
});

test('resolveEpisode: an actor flips only drawings whose catalog allows mirroring', () => {
  const flipped = (): EpisodePlan => { const p = plan(); p.scenes[0]!.actors![0]!.flip = true; return p; };
  assert.throws(() => resolveEpisode(flipped(), words, lib), /flips byakuya.*catalog\.mirror/);
  const allowed = new Map([...lib].map(([k, v]): [string, LibraryArt] => [k, { ...v, mirror: 'allowed' }]));
  assert.equal(resolveEpisode(flipped(), words, allowed).scenes[0]!.actors[0]!.flip, true);
  const posesUnreviewed = new Map(allowed);
  posesUnreviewed.set('b-release', { ...lib.get('b-release')!, mirror: 'unreviewed' });
  assert.throws(() => resolveEpisode(flipped(), words, posesUnreviewed), /flips b-release/);
});
