/**
 * Adlı easing rolleri (motion-playbook §6/§11; motion-implementation-plan C.2-3).
 * Bileşen ham eğri seçmez, rol seçer: arrive (giriş), exit (çıkış), camera (sürekli kayma/zoom),
 * color (renk/opaklık geçişi), counter (sayaç). Eğrinin kendisi kanal token'ından gelir;
 * kanal kendi rol haritasını kurar (ör. C&C kit/motion.ts).
 */
import { Easing } from 'remotion';

export type EasingRole = 'arrive' | 'exit' | 'camera' | 'color' | 'counter';
export const EASING_ROLES: readonly EasingRole[] = ['arrive', 'exit', 'camera', 'color', 'counter'];
export type EasingFn = (t: number) => number;
export type Bezier = readonly [number, number, number, number];

export const bezier = (b: Bezier): EasingFn => Easing.bezier(b[0], b[1], b[2], b[3]);

/** Her rol için bir eğri zorunludur (eksik rol derleme hatası; çalışma anında da denetlenir). */
export const easingRoles = (map: Record<EasingRole, Bezier | EasingFn>): Record<EasingRole, EasingFn> => {
  const out = {} as Record<EasingRole, EasingFn>;
  for (const r of EASING_ROLES) {
    const v = map[r];
    if (v === undefined) throw new Error(`[easing] rol eksik: ${r}`);
    out[r] = typeof v === 'function' ? v : bezier(v);
  }
  return out;
};
