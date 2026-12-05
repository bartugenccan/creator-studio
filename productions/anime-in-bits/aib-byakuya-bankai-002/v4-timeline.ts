/**
 * Script v4 timeline for the internal review cut (user, 2026-12-05): hook → silence → original dialogue → explanation.
 *
 * The narration take is cut at three word gaps and silence is inserted: a short beat after "surrender.", a deliberate
 * pause after "Byakuya...", and the dramatic silence after "power." that runs into the original clip. Gaps the voice
 * already holds long enough are not lengthened; nothing is time-stretched.
 *
 * The picture and the SFX bed index cues by the v3 word layout (134 words). Sections 3–6 of v4 are word-identical to
 * v3 words 43–133, so those keep their indices; 36–40 carry the release cues (sink start, sink end) and 41–42 the
 * clip's name words, exactly as the v3 internal reveal does. 0–14 are the hook words; 15–35 and 37–39 are unused fillers at 0 s (they must not fall after the release start).
 */
export type Word = { w: string; start: number; end: number };
export type HookPlan = {
  pause_after_surrender: number; // minimum gap (s) between "surrender." and "For"
  pause_after_byakuya: number;   // minimum gap (s) between "Byakuya..." and "it's"
  power_to_bankai: number;       // silence (s) from the end of "power." to the spoken "Bankai." in the clip
  sink_after_declaration: number; // the release cuts to the sinking blade this long after "declaration" starts
  sink_end_before_bankai: number; // the sink sound and image stop this long before "Bankai." (v3: 0.9 s of silence)
  tail_seconds: number;           // after the clip, before "Two rows…"
};
export type Segment = { kind: 'narration'; from: number; to: number } | { kind: 'silence'; seconds: number } | { kind: 'clip' };

const HOOK = ['In', 'most', 'battles,', 'dropping', 'your', 'weapon', 'means', 'surrender.', 'For', 'Byakuya...', 'it’s',
  'a', 'declaration', 'of', 'power.'];
const norm = (w: string) => w.replace(/[’']/g, '’').replace(/…/g, '...').toLowerCase();

export function v4Timeline(narration: Word[], clipWords: [Word, Word, Word], clipSeconds: number, plan: HookPlan) {
  if (narration.length !== 106 || HOOK.some((w, i) => norm(narration[i]!.w) !== norm(w)) || narration[15]!.w !== 'Two') {
    throw Error('Narration does not match the v4 hook and explanation word layout.');
  }
  // cut points sit just after the word before each pause (inside the existing gap)
  const cutAfter = (i: number) => Math.min(narration[i]!.end + .03, narration[i + 1]!.start);
  const extra = (i: number, min: number) => Math.max(0, min - (narration[i + 1]!.start - narration[i]!.end));
  const p1 = extra(7, plan.pause_after_surrender), p2 = extra(9, plan.pause_after_byakuya);
  const cut1 = cutAfter(7), cut2 = cutAfter(9), cut3 = cutAfter(14);
  // silence between the end of "power." and the clip start, so that "Bankai." lands power_to_bankai later
  const lead = Math.max(0, plan.power_to_bankai - (cut3 - narration[14]!.end) - clipWords[0].start);
  const segments: Segment[] = [
    { kind: 'narration', from: 0, to: cut1 }, { kind: 'silence', seconds: p1 },
    { kind: 'narration', from: cut1, to: cut2 }, { kind: 'silence', seconds: p2 },
    { kind: 'narration', from: cut2, to: cut3 }, { kind: 'silence', seconds: lead },
    { kind: 'clip' }, { kind: 'silence', seconds: plan.tail_seconds },
    { kind: 'narration', from: cut3, to: Infinity },
  ];
  const shiftAt = (t: number) => t < cut1 ? 0 : t < cut2 ? p1 : t < cut3 ? p1 + p2 : p1 + p2 + lead + clipSeconds + plan.tail_seconds;
  const moved = narration.map((w) => ({ w: w.w, start: w.start + shiftAt(w.start), end: w.end + shiftAt(w.start) }));
  const clipAt = cut3 + p1 + p2 + lead;
  const clip = clipWords.map((w) => ({ w: w.w, start: clipAt + w.start, end: clipAt + w.end })) as [Word, Word, Word];
  const hook = moved.slice(0, 15);
  const sinkStart = hook[12]!.start + plan.sink_after_declaration;
  const sinkEnd = clip[0].start - plan.sink_end_before_bankai;
  if (!(sinkEnd > sinkStart + .6)) throw Error('The sink would be shorter than 0.6 s; lengthen power_to_bankai.');
  const filler = (t: number, i: number): Word => ({ w: '·' + i, start: t, end: t });
  const cueWords: Word[] = [
    ...hook,
    ...Array.from({ length: 21 }, (_, i) => filler(0, 15 + i)),
    { w: '·sink', start: sinkStart, end: sinkStart },
    filler(0, 37), filler(0, 38), filler(0, 39),
    { w: '·sink-end', start: sinkEnd, end: sinkEnd },
    clip[1], clip[2],
    ...moved.slice(15),
  ];
  if (cueWords.length !== 134) throw Error('Cue layout must keep the v3 indices.');
  return {
    segments, clipAt, cueWords, hook, bankai: clip[0],
    captionWords: [...hook, ...clip, ...moved.slice(15)],
    pauses: { after_surrender: p1, after_byakuya: p2, before_clip: lead },
  };
}
