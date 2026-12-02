/**
 * CC-009 V4 zamanlama: kelime zamanları v3/words.json'dan (G3'teki words.json ile aynı içerik).
 * `cue(i)` = i. kelimenin başlangıç karesi, `cueEnd(i)` = bitiş karesi (30 fps).
 */
import data from '../v3/words.json';
import { toFrame } from '../../../shared/timing';

export const FPS = 30;
export const WORDS = (data as { words: { w: string; start: number; end: number }[] }).words;
export const NARRATION_END_S = 42.82;
export const TOTAL_FRAMES = 1350; // 45,0 sn
export const cue = (i: number): number => toFrame(WORDS[i]!.start, FPS);
export const cueEnd = (i: number): number => toFrame(WORDS[i]!.end, FPS);

/** Kelime indeksleri (words.json). */
export const W = {
  daytona: 3, two: 5, prices: 6, the1: 7, n17: 11, n000: 12, retail: 14, second: 16, roughly: 17, double: 18, that: 19,
  based: 20, estimated: 23, resale: 24, white: 28, dial: 29, version: 30,
  so: 31, everyone: 34, pay: 36, first: 38, price: 39,
  in2021: 40, y2021: 41, rolex: 42, official: 45, retailers: 46, independently: 47, manage: 48, the: 49, allocation: 50, of: 51, watches: 52, to: 53, customers: 54,
  inOther: 55, having: 58, enough: 59, money: 60, doesnt: 61, guarantee: 62, access: 63,
  and: 64, access2: 66, economic: 68, value: 69,
  on: 71, paper: 72, gap: 74, between: 75, twoPrices: 77, roughly2: 80, buy: 83, another: 84, daytona2: 85, atRetail: 86, retail2: 87,
  thats: 88, estimate: 90, not: 91, guaranteed: 93, profit: 94,
  so2: 95, paying: 96, n17b: 97, easy: 101, part: 102, hard: 104, being: 107, chosen: 108, payIt: 110, it: 111,
} as const;
