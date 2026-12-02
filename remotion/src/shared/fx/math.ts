/**
 * Saf hareket/doku matematiği (remotion importu yok → tools/test'ten doğrudan sınanır).
 *
 * Derived from video-shotcraft @ 28c4648da7ad101cfdce7dd0576d646dca8dc439
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/_fixtures/Polish.tsx (velocity, hash)
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/assets/lib/helpers/motion.ts (velocityAt, lagged)
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/transition/print-texture-transitions/InkBleedReveal.tsx (radius schedule)
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx (stroke path)
 *   https://github.com/Vincentwei1021/video-shotcraft/blob/28c4648da7ad101cfdce7dd0576d646dca8dc439/demos/camera/depth-layer-moves/MultiplaneReal.tsx (depth multipliers)
 * Copyright 2026 Wei Yihao. Licensed under the Apache License, Version 2.0 (see LICENSE-video-shotcraft.txt).
 * Modified by Creator Studio, 2026-12-01: extracted into pure functions; frame-number schedules replaced by a
 * normalised progress (0..1) and sizes scaled to the frame; marker stroke given width/thickness parameters;
 * dampedSettle and overshoot drop omitted (channel rule: no bounce/elastic); ink-bleed radius wobble moved from
 * the content radius to the ink-edge thickness so the reveal never retreats.
 */

/** Merkez farkla hız (birim/kare): f(frame+0.5) − f(frame−0.5). Durağanda 0. */
export const velocity = (f: (frame: number) => number, frame: number): number => f(frame + 0.5) - f(frame - 0.5);

/** 2B konum fonksiyonundan hız, sürat ve yön (radyan). */
export const velocityAt = (
  posAt: (f: number) => { x: number; y: number },
  frame: number,
  dt = 0.5,
): { vx: number; vy: number; speed: number; direction: number } => {
  const before = posAt(frame - dt);
  const after = posAt(frame + dt);
  const vx = (after.x - before.x) / (2 * dt);
  const vy = (after.y - before.y) / (2 * dt);
  return { vx, vy, speed: Math.hypot(vx, vy), direction: Math.atan2(vy, vx) };
};

/** Durumsuz takip: ikincil katman = birincil durumun `frame − delay` örneği (gölge 2 kare, iz 4 kare …). */
export const lagged = <T>(stateAt: (f: number) => T, frame: number, delayFrames: number): T => stateAt(frame - delayFrames);

/** Çok katmanlı paralaks: tek sürüş değeri × katman derinliği (uzak ~0.35, orta ~0.7, yakın ~1.4; 0 = kadraja sabit). */
export const parallaxOffset = (drive: number, depth: number): number => drive * depth;

/** Deterministik 0..1 karma (sin tabanlı; Math.random değil). */
export const hash01 = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Gren döşemesinin k. adımdaki ofseti: [0, tile) aralığında tam sayı. */
export const grainOffset = (k: number, tile: number): { ox: number; oy: number } => ({
  ox: Math.floor(hash01(k * 3 + 1) * tile) % tile,
  oy: Math.floor(hash01(k * 7 + 2) * tile) % tile,
});

const clamp01 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t);
const quadOut = (t: number) => 1 - (1 - t) * (1 - t);

export type InkBleedRadii = {
  /** İçerik maskesinin yarıçapı. */
  r: number;
  /** Mürekkep kenarının dış yarıçapı (yarı saydam, ağır yumuşatma). */
  rInk: number;
  /** Mürekkep çekirdeği (yoğun). */
  rCore: number;
  /** Islak hale (çok soluk). */
  rHalo: number;
  /** feDisplacementMap ölçeği (kenar pürüzü büyür). */
  disp: number;
  /** Gelen içeriğin ölçeği (1.035 → 1; "banyo" hissi). */
  develop: number;
  /** p ≥ 1: maske kalkar, son kare piksel olarak sabit. */
  settled: boolean;
};

/**
 * Mürekkep sızması zaman çizelgesi, normalize ilerleme p (0..1, doğrusal) ve kadrajı kaplayan maxR ile.
 * Kaynakta 1920×1080 için maxR=1450 idi; kenar/hale/pürüz değerleri maxR ile ölçeklenir.
 * `ease` yarıçapın eğrisi (varsayılan quad-out; kit marka `arrive` rolünü verir).
 */
export const inkBleedRadii = (p: number, maxR: number, ease: (t: number) => number = quadOut): InkBleedRadii => {
  const t = clamp01(p);
  const k = maxR / 1450;
  // İçerik yarıçapı monoton büyür (geri çekilme = sıçrama yok). Kaynaktaki düşük frekanslı dalgalanma yarıçaptan
  // mürekkep kenarının kalınlığına taşındı; son ~%25'te sönümlenir.
  const r = Math.max(0, maxR * ease(t));
  const env = 1 - clamp01((t - 0.744) / 0.256);
  const lead = (20 + 22 * Math.sin(Math.PI * t)) * k * (1 + 0.6 * Math.sin(t * 24.96) * env);
  const on = r > 0.5;
  return {
    r: on ? r : 0,
    rInk: on ? r + lead : 0,
    rCore: on ? r + lead * 0.45 : 0,
    rHalo: on ? r + lead + 110 * k : 0,
    disp: (60 + 100 * t) * k,
    develop: 1 + 0.035 * (1 - quadOut(t)),
    settled: p >= 1,
  };
};

/** Kadrajı origin'den (0..1 normalize) tamamen kaplayan yarıçap + pürüz payı. */
export const coverRadius = (width: number, height: number, origin: readonly [number, number]): number => {
  const cx = origin[0] * width;
  const cy = origin[1] * height;
  const far = Math.max(Math.hypot(cx, cy), Math.hypot(width - cx, cy), Math.hypot(cx, height - cy), Math.hypot(width - cx, height - cy));
  return far * 1.12 + 150;
};

const mulberry32 = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Keçeli kalem çizgisi: hafif eğimli orta eksen + değişken kalınlık (ince giriş, dolgun orta, sivri çıkış).
 * `len` × `height` kutusunda kapalı SVG yolu; `thickness` orta kalınlık (kaynakta ~20). Aynı tohum → aynı yol.
 */
export const markerStrokePath = (len: number, height: number, thickness: number, seed: number): string => {
  const rand = mulberry32(seed);
  const N = 40;
  const k = thickness / 20;
  const cy = height / 2;
  const wob = Array.from({ length: N + 1 }, () => rand() - 0.5);
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = t * len;
    const mid = cy + (4.5 - t * 9) * k + Math.sin(t * Math.PI * 1.6 + 0.4) * 2.6 * k + wob[i]! * 1.6 * k;
    const wBase = 14 + Math.sin(t * Math.PI) * 6 - Math.max(0, t - 0.86) * 46 - Math.max(0, 0.06 - t) * 70;
    const w = Math.max(2.2, wBase + wob[i]! * 3) * k;
    top.push(`${x.toFixed(1)},${(mid - w / 2).toFixed(1)}`);
    bot.push(`${x.toFixed(1)},${(mid + w / 2).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
};

/** SVG id'si için React useId çıktısını temizler (`:` url() içinde geçersiz). */
export const cleanId = (id: string): string => id.replace(/[^a-zA-Z0-9]/g, '');
