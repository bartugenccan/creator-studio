/**
 * CC-009 açılış prototipi (A/B/C) — ortak zamanlama.
 * Kelime zamanları v3/words.json'dan (anlatımın ilk 8,55 sn'si). Saniye cinsinden; kare = toFrame(s, FPS).
 * Prototip; tam V4 değil. V1/V2/V3 dosyalarına dokunmaz.
 */
import { toFrame } from '../../../shared/timing';

export const FPS = 30;
export const NARRATION_END = 8.55;
export const DURATION_S = 9.2;
export const TOTAL_FRAMES = toFrame(DURATION_S, FPS); // 276

/** words.json sözcük başlangıçları (sn). */
export const T = {
  this: 0,
  rolex: 0.54,
  daytona: 1.04,
  has: 1.38,
  two: 1.86,
  prices: 2.12,
  pricesEnd: 2.54,
  the1: 3.28,
  first: 3.32,
  around: 3.74,
  n17: 4.06,
  n000: 4.58,
  at: 5.04,
  retail: 5.58,
  retailEnd: 6.0,
  the2: 6.58,
  second: 6.66,
  roughly: 7.46,
  double: 7.82,
  that: 8.12,
  thatEnd: 8.48,
} as const;

export const f = (s: number): number => toFrame(s, FPS);
