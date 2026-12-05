/**
 * CC-021 v2 timing. Every event frame is derived from ./words.json (G3, 93 words) at 30 fps.
 * cue(i) = round(words[i].start × 30). Labels land LEAD (−3) frames before their word.
 * Duration = round((last word end 41.22 s + TAIL_SECONDS) × 30) = 1313 frames.
 */
import data from './words.json';
import { cueFrame, toFrame, totalFrames, type Word } from '../../../shared/timing';
import { SHORT_CLOSE_SECONDS } from '../../../cost-culture/channel/ChannelArt';

export const FPS = 30;
/** 41.749 s audio end − 41.22 s last word end (0.53 s) + 2 s CCShortClose ≈ 2.55 s. */
export const TAIL_SECONDS = 2.55;
export const WORDS: readonly Word[] = (data as { words: Word[] }).words;
export const TOTAL_FRAMES = totalFrames(WORDS, TAIL_SECONDS, FPS);
export const cue = (i: number): number => cueFrame(WORDS, i, FPS);
export const LEAD = -3;

/** Word indices (0-based) in words.json. */
export const W = {
  price: 1,
  number: 5,
  did: 9,
  In: 10,
  UK: 12,
  y2015: 16,
  y2017: 18,
  when: 19,
  size: 23,
  price2: 25,
  usually: 26,
  month: 29,
  An: 30,
  illustrative: 31,
  still: 33,
  four: 34,
  but: 35,
  n400: 36,
  becomes: 38,
  n360: 39,
  ten: 40,
  each: 45,
  costs: 47,
  eleven: 49,
  official: 52,
  treat: 54,
  that: 55,
  america: 60,
  adjust: 61,
  britain: 69,
  through: 70,
  quality: 71,
  my: 73,
  one: 75,
  inflation: 78,
  headline: 80,
  so: 85,
  price4: 89,
  divided: 90,
  quantity: 92,
} as const;

/** Scene boundaries (scenes.json start_s → frame). */
export const S02_IN = cue(W.In); // 116
export const S03_IN = cue(W.when); // 272
export const S04_IN = cue(W.An); // 397
export const S05_IN = cue(W.but); // 478
export const S06_IN = cue(W.ten); // 584
export const S07_IN = cue(W.official); // 745
export const S08_IN = cue(W.america); // 811
export const S09_IN = cue(W.my); // 988
export const S10_IN = cue(W.so); // 1162
/** Close signature starts after the narration (audio 41.749 s → 1253 incl. the 0.5 s silent tail). */
export const CLOSE_IN = TOTAL_FRAMES - toFrame(SHORT_CLOSE_SECONDS, FPS); // 1253

/** Derived event windows (art-direction.md §8). */
export const EV = {
  tagDrop: [0, cue(W.price) - 1] as const, // 0–4
  q1Lime: cue(W.number) - 2, // 45
  roll1: [cue(W.did) - 10, cue(W.did) - 2] as const, // 62–70
  truck: [S02_IN, 330] as const,
  cursor: [cue(W.y2015) + LEAD, cue(W.y2017)] as const, // 187–226
  slideIn: [S03_IN, S03_IN + 15] as const, // 272–287
  plateDrop: [S04_IN - 10, S04_IN + 5] as const, // 387–402 (REA #7)
  shadowSwap: [S04_IN - 5, S04_IN + 5] as const, // 392–402
  qbarDraw: [S05_IN, cue(W.n400)] as const, // 478–485
  roll2: [cue(W.becomes), cue(W.n360) - 2] as const, // 514–531 (REA #26)
  isolate: cue(W.each) + LEAD, // 639 (REA #36l)
  push: [cue(W.each) + LEAD, cue(W.each) + LEAD + 30] as const, // 639–669
  counter: [cue(W.costs), cue(W.eleven) + LEAD] as const, // 662–682 (REA #26)
  zoom: [S07_IN - 10, S07_IN - 1] as const, // 735–744 (REA #16)
  wipe: [cue(W.britain), cue(W.britain) + 18] as const, // 920–938 (REA #18)
  pullBack: [cue(W.inflation), cue(W.inflation) + 30] as const, // 1045–1075 (REA #36i)
  dotSwap: [cue(W.inflation) + 18, cue(W.inflation) + 24] as const, // 1063–1069
  gridIn: cue(W.headline) + LEAD, // 1076
  pushIn: [S10_IN, S10_IN + 30] as const, // 1162–1192
  dotBack: [S10_IN + 18, S10_IN + 24] as const, // 1180–1186
} as const;
