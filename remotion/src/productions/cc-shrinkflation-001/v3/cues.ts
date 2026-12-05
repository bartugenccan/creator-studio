/**
 * CC-021 v3 timing. Every event frame is derived from ./words.json (G3, 97 words, 0-based) at 30 fps.
 * cue(i) = round(words[i].start × 30). Labels land LEAD (3) frames before their word (art-direction §4).
 * Duration = round((last word end 34.72 s + TAIL_SECONDS 2.44) × 30) = 1115 frames
 *          = narration 35.155 s (≈1055 f) + CCShortClose 2 s (60 f).
 */
import data from './words.json';
import { cueFrame, totalFrames, toFrame, type Word } from '../../../shared/timing';
import { SHORT_CLOSE_SECONDS } from '../../../cost-culture/channel/ChannelArt';

export const FPS = 30;
export const TAIL_SECONDS = 2.44;
export const WORDS: readonly Word[] = (data as { words: Word[] }).words;
export const TOTAL_FRAMES = totalFrames(WORDS, TAIL_SECONDS, FPS);
export const cue = (i: number): number => cueFrame(WORDS, i, FPS);
/** Labels are fully in this many frames before their word. */
export const LEAD = 3;
/** Arrival 0.333 s, exit 0.2 s (brand motion tokens). */
export const ENTER = 10;
export const EXIT = 6;

/** Word indices (0-based) in words.json. */
export const W = {
  charge: 5,
  price: 10,
  picture: 13,
  four: 15,
  pack: 16,
  shape: 18,
  tag: 20,
  but: 21,
  drops: 24,
  n360: 29,
  ten: 30,
  eleven: 37,
  In: 42,
  chicago: 45,
  buyers: 48,
  higher: 52,
  smaller: 56,
  For: 58,
  brand: 60,
  smallerTub: 62,
  easier: 67,
  higherTag: 71,
  tagEnd: 73,
  When: 74,
  US: 75,
  record: 78,
  they: 83,
  count: 84,
  priceInc: 88,
  same: 93,
  fewer: 95,
} as const;

/** Scene boundaries (scenes.json word_start → frame). */
export const S02_IN = cue(W.picture); // 131
export const S03_IN = cue(W.but); // 251
export const S04_IN = cue(W.ten); // 378
export const S05_IN = cue(W.In); // 511
export const S06_IN = cue(W.For); // 689
export const S07_IN = cue(W.When); // 815
export const S08_IN = cue(W.they); // 914
export const S09_IN = cue(W.same); // 997
export const CLOSE_IN = TOTAL_FRAMES - toFrame(SHORT_CLOSE_SECONDS, FPS); // 1055

const land = (i: number): number => cue(i) - LEAD;

/** Event frames (art-direction.md §7). Pairs are [start, end]. */
export const EV = {
  // S01 (real-material opening event: camera settles 1.10 → 1.00 on T1, then a locked hold)
  open0: [0, 36] as const, // 0–36
  bracket: [land(W.price) - 12, land(W.price)] as const, // 76–88
  // S02 (#7: only the wide aisle plane drops; the freezer wall is revealed behind the unmoved lip/carriers)
  drop: [S02_IN, S02_IN + 14] as const, // 131–145
  strip: [S02_IN + 2, S02_IN + 18] as const, // 133–149 data strip rises 1920 → 1352
  qbarIn: [S02_IN + 15, S02_IN + 21] as const, // 146–152 row A draws (before "pack." 154)
  traceP1: [land(W.shape) - 12, land(W.shape)] as const, // 178–190
  traceT1: [land(W.tag) - 12, land(W.tag)] as const, // 207–219
  // S03 (#26)
  retract: [land(W.drops), land(W.drops) + 16] as const, // 263–279
  odometer: [land(W.n360) - 42, land(W.n360)] as const, // 290–332
  // S04 (#26)
  tenChip: land(W.ten), // 375
  perGram: [land(W.eleven) - 8, land(W.eleven)] as const, // 432–440
  push: [land(W.eleven) + 6, land(W.eleven) + 36] as const, // 446–476
  // S05 (#36f)
  relight: [S05_IN, S05_IN + 2] as const, // 511–513 G1 relights lime, extension → paper
  zoom: [S05_IN, S05_IN + 18] as const, // 511–529
  open: [S05_IN + 14, S05_IN + 18] as const, // 525–529
  chicago: land(W.chicago), // 550
  rack5: [cue(W.buyers) - 4, cue(W.buyers) + 14] as const, // 568–586
  priceChip: land(W.higher), // 609
  sizeChip: land(W.smaller), // 650
  // S06 (#36b)
  rack6: [S06_IN + 7, S06_IN + 25] as const, // 696–714
  retract6: [land(W.smallerTub) - 8, land(W.smallerTub)] as const, // 714–722 row A 680 → 612, G1 lime
  flick: [land(W.smallerTub) - 3, land(W.smallerTub)] as const, // 719–722 P1 band 400 g → 360 g
  easier: land(W.easier), // 755
  arrowIn: land(W.higherTag), // 785
  arrowSlide: [land(W.higherTag) + 1, land(W.higherTag) + 10] as const, // 786–795
  arrowRecoil: [land(W.higherTag) + 10, land(W.higherTag) + 13] as const, // 795–798
  arrowDelete: [cue(W.tagEnd) - 6, cue(W.tagEnd) - 3] as const, // 797–800
  g1Relight: cue(W.tagEnd) - 2, // 801
  // S07 (#16)
  zoomThrough: [S07_IN, S07_IN + 9] as const, // 815–824
  pan: [S07_IN + 9, S07_IN + 90] as const, // 824–905
  usBls: land(W.US), // 832
  recorded: land(W.record), // 868 chip lands
  tick: [cue(W.record) - 14, cue(W.record) - 4] as const, // 857–867 ruler tick slides onto G1
  // S08 (#18)
  wipe: [cue(W.count), cue(W.count) + 18] as const, // 920–938
  verdict: land(W.priceInc), // 940
  // S09
  serif: S09_IN + ENTER, // 1007: tagline fully in 1007–1055 (1.6 s) so 4 words stay readable; was 1022 (1.1 s)
  pulse: [cue(W.fewer) - 3, cue(W.fewer) + 2] as const, // 1022–1027 G1 pulse, peak on "fewer"
  pull: [cue(W.fewer), cue(W.fewer) + 25] as const, // 1025–1050
} as const;
