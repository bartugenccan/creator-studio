import { Easing } from 'remotion';
import type { Data } from '../shared/data';

/**
 * Bindirme öğesi bileşenlerinin ortak props'u.
 * start/end mutlak karedir (timing.ts); bileşen useCurrentFrame() ile mutlak kareyi okur.
 * full = opak G-C zemin üstünde tam kare biçim (zemini çağıran katman çizer).
 */
export type CardProps = { data: Data; start: number; end: number; full: boolean };

/** İsteğe bağlı kelime ipucu: verilmişse o kelimenin karesi, yoksa fallback (çoğunlukla öğe başlangıcı). */
export const cueOr = (cue: (at: number) => number, at: number | undefined, fallback: number): number =>
  at === undefined ? fallback : cue(at);

export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
