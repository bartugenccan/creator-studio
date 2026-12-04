/**
 * Çıktı format profilleri (motion-implementation-plan C.2-6, C.3-4): boyut ve fps sabit 30/1920×1080 yerine
 * prodüksiyonun formatından gelir. Her format kendi fps'ini korur; zaman saniyede tutulur, kare = toFrame(s, fps).
 * Bugünkü değerler (uzun video 1920×1080@30, Short 1080×1920@30) mevcut davranışın aynısıdır.
 */
import type { Channel } from './paths.ts';

export type FormatKey = 'long-16x9' | 'short-9x16';

export interface FormatProfile {
  key: FormatKey;
  width: number;
  height: number;
  fps: number;
  /** Süre üst sınırı (sn); null = sınır yok. */
  maxDuration: number | null;
}

export const FORMAT_PROFILES: Record<FormatKey, FormatProfile> = {
  'long-16x9': { key: 'long-16x9', width: 1920, height: 1080, fps: 30, maxDuration: null },
  'short-9x16': { key: 'short-9x16', width: 1080, height: 1920, fps: 30, maxDuration: 60 },
};

/** Dikey formatlar (vault idea `format` alanı). Gerisi uzun 16:9'dur. */
const VERTICAL_FORMATS: Partial<Record<Channel, readonly string[]>> = {
  'cost-culture': ['narrated-short'],
  'anime-in-bits': ['anime-explainer'],
};

/** Prodüksiyonun (kanal + idea formatı) çıktı profili. Bilinmeyen format uzun 16:9'a düşer (mevcut davranış). */
export function formatProfile(channel: Channel, format?: string | null): FormatProfile {
  // Anime Shorts retain narration-led pacing within YouTube's three-minute vertical limit.
  if (channel === 'anime-in-bits' && format === 'anime-explainer') {
    return { ...FORMAT_PROFILES['short-9x16'], maxDuration: 180 };
  }
  return format && VERTICAL_FORMATS[channel]?.includes(format) ? FORMAT_PROFILES['short-9x16'] : FORMAT_PROFILES['long-16x9'];
}

/** Saniye → kare; remotion/src/shared/timing.ts `toFrame` ile aynı kural (round(s·fps)). */
export function toFrame(seconds: number, fps: number): number {
  return Math.round(seconds * fps);
}
