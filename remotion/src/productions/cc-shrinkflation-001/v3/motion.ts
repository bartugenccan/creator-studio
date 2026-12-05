/**
 * v3 motion helpers. Curves come from the channel easing roles (brand tokens).
 * No spring anywhere: nothing in this cut hangs or falls freely (T1 is clipped to the lip, not hung).
 */
import { Easing } from 'remotion';
import { EASE } from '../../../cost-culture/kit/motion';
import { ENTER, EXIT } from './cues';

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
/** Linear 0→1 between frames a and b (at least 1 frame long). */
export const lin = (f: number, a: number, b: number): number => clamp01((f - a) / Math.max(1, b - a));
export const arrive = (f: number, a: number, b: number): number => EASE.arrive(lin(f, a, b));
export const cam = (f: number, a: number, b: number): number => EASE.camera(lin(f, a, b));
export const count = (f: number, a: number, b: number): number => EASE.counter(lin(f, a, b));
export const colr = (f: number, a: number, b: number): number => EASE.color(lin(f, a, b));
export const inCubic = (f: number, a: number, b: number): number => Easing.in(Easing.cubic)(lin(f, a, b));
export const inExp = (f: number, a: number, b: number): number => Easing.in(Easing.exp)(lin(f, a, b));
export const lerp = (p: number, a: number, b: number): number => a + (b - a) * p;

/** Label visibility: arrives so it is fully in at `land`, exits over 0.2 s from `out` (if given). */
export const labelIn = (f: number, land: number, out?: number): number => {
  const i = arrive(f, land - ENTER, land);
  const o = out === undefined ? 1 : 1 - EASE.exit(lin(f, out, out + EXIT));
  return Math.min(i, o);
};
