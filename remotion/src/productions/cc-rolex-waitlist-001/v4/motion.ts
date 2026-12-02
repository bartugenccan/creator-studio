/** V4 ortak hareket yardımcıları (proto-ref/RefOpen.tsx ile aynı eğriler). */
import { Easing, interpolate } from 'remotion';

export const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const IO = Easing.bezier(0.45, 0, 0.2, 1);
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** Parçalı anahtar kare: [kare, değer, (önceki anahtardan bu anahtara) easing]. */
export type Key = [number, number, ((t: number) => number)?];
export const keys = (frame: number, ks: Key[]): number => {
  if (frame <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1, e] = ks[i]!;
    const [f0, v0] = ks[i - 1]!;
    if (frame <= f1) return interpolate(frame, [f0, f1], [v0, v1], { ...C, easing: e ?? ((t) => t) });
  }
  return ks[ks.length - 1]![1];
};

/** Sönümlü sarkaç (derece): her itki kendi karesinden başlar. */
export const swing = (frame: number, kicks: [number, number][]): number =>
  kicks.reduce((acc, [at, amp]) => {
    const t = frame - at;
    return t < 0 ? acc : acc + amp * Math.exp(-t / 16) * Math.sin((2 * Math.PI * t) / 34);
  }, 0);

/** a..b karelerinde 0→1 (easing'li). */
export const ramp = (frame: number, a: number, b: number, e: (t: number) => number = IO) => interpolate(frame, [a, b], [0, 1], { ...C, easing: e });
