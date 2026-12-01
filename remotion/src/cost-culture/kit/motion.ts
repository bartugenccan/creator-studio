/**
 * Kit hareket yardımcıları — tüm değerler brand-tokens.json motion alanından. Sıçrama/elastik yok.
 * Süreler SANİYEDE; kare yalnız `toFrame(s, fps)` ile, fps composition'dan (useVideoConfig) okunur
 * → aynı blok 30 ve 60 fps'te aynı zamana düşer (motion-playbook §11, C.2). 30 fps'te kareler eskisiyle özdeştir.
 */
import { useVideoConfig } from 'remotion';
import { type Bezier, easingRoles } from '../../shared/easing';
import { ramp, toFrame } from '../../shared/timing';
import { CC, type Layout } from '../tokens';

export const M = CC.motion;
const curve = (name: string): Bezier => {
  const v = (M as unknown as Record<string, Bezier | undefined>)[name];
  if (!v) throw new Error(`[motion] easing token yok: ${name}`);
  return v;
};
const roles = M.easing_roles;
/** Adlı easing rolleri (shared/easing.ts): arrive/exit = ease-out, camera/color/counter = ease-in-out (token). */
export const EASE = easingRoles({
  arrive: curve(roles.arrive),
  exit: curve(roles.exit),
  camera: curve(roles.camera),
  color: curve(roles.color),
  counter: curve(roles.counter),
});

export type Motion = {
  fps: number;
  /** saniye → kare (bu composition'ın fps'inde) */
  s: (seconds: number) => number;
  enter: number;
  exit: number;
  wordReveal: number;
  underline: number;
  /** 0→1, arrive, `start` karesinden `dur` kare (varsayılan giriş süresi). */
  prog: (f: number, start: number, dur?: number) => number;
  /** 0→1, camera (sürekli kayma/zoom). */
  progInOut: (f: number, start: number, dur: number) => number;
  /** 0→1, counter (sayaç). */
  progCount: (f: number, start: number, dur: number) => number;
  /** 1 → 0 çıkış (bloğun son `exit` karesi). */
  exitOut: (f: number, duration: number) => number;
};

const cache = new Map<number, Motion>();
export const motionAt = (fps: number): Motion => {
  const hit = cache.get(fps);
  if (hit) return hit;
  const s = (seconds: number) => toFrame(seconds, fps);
  const enter = s(M.enter_s);
  const exit = s(M.exit_s);
  const prog = (f: number, start: number, dur: number = enter) => EASE.arrive(ramp(f, start, dur));
  const m: Motion = {
    fps,
    s,
    enter,
    exit,
    wordReveal: s(M.word_reveal_s),
    underline: s(M.underline_draw_s),
    prog,
    progInOut: (f, start, dur) => EASE.camera(ramp(f, start, dur)),
    progCount: (f, start, dur) => EASE.counter(ramp(f, start, dur)),
    exitOut: (f, duration) => 1 - EASE.exit(ramp(f, duration - exit, exit)),
  };
  cache.set(fps, m);
  return m;
};
/** Bileşen içinde: composition fps'iyle hareket yardımcıları. */
export const useMotion = (): Motion => motionAt(useVideoConfig().fps);

export const lerp = (p: number, from: number, to: number): number => from + (to - from) * p;

/** Sabit ayrımlı sayı biçimi (Intl'e bağlı değil → deterministik). */
export const formatNumber = (v: number, decimals = 0): string => {
  const neg = v < 0;
  const fixed = Math.abs(v).toFixed(decimals);
  const [int, frac] = fixed.split('.');
  const grouped = (int ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg ? '−' : ''}${grouped}${frac ? `.${frac}` : ''}`;
};

export const frameSize = (layout: Layout) => (layout === 'vertical' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 });
