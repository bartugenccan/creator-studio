/** v2 motion helpers. Curves come from the channel easing roles (no spring/bounce; nothing here hangs or falls freely). */
import { EASE } from '../../../cost-culture/kit/motion';

export { EASE };
export const ENTER = 10; // 0.333 s
export const EXIT = 6; // 0.2 s

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
/** Linear 0→1 between frames a and b (at least 1 frame long). */
export const lin = (f: number, a: number, b: number): number => clamp01((f - a) / Math.max(1, b - a));
export const arrive = (f: number, a: number, b: number): number => EASE.arrive(lin(f, a, b));
export const cam = (f: number, a: number, b: number): number => EASE.camera(lin(f, a, b));
export const count = (f: number, a: number, b: number): number => EASE.counter(lin(f, a, b));
export const colr = (f: number, a: number, b: number): number => EASE.color(lin(f, a, b));
/** 1 → 0 exit starting at frame a. */
export const exitOut = (f: number, a: number, dur: number = EXIT): number => 1 - EASE.exit(lin(f, a, a + dur));
export const lerp = (p: number, a: number, b: number): number => a + (b - a) * p;
