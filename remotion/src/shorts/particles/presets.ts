/**
 * Low-poly partikül hazır ayarları (FORMAT_KIT § K4). Faceted geometri, düz gölgeleme, tema rampası.
 * Birimler: sahne birimi, kare. Ömür kare cinsinden (render kare-saf: yaş = kare − doğum karesi).
 */
export type ParticleShape = 'tetra' | 'octa' | 'shard' | 'ico';
export interface ParticlePreset {
  shape: ParticleShape;
  /** Renk rampası: yaşa göre baştan sona. */
  ramp: string[];
  /** Taban boy (sahne birimi); hız basamağıyla değişmez. */
  size: number;
  /** Patlama hızı (birim/kare). */
  speed: number;
  /** Yerçekimi (birim/kare²), negatif = aşağı. */
  gravity: number;
  /** Ömür (kare). */
  life: number;
  /** Yayılma koni yarı açısı (derece). */
  spread: number;
  /** Dönme hızı (rad/kare). */
  spin: number;
  /** Hava sürtünmesi (kare başı çarpan). */
  drag: number;
}

export const PRESETS: Record<string, ParticlePreset> = {
  air: { shape: 'tetra', ramp: ['#CFEFFF', '#7EC8FF', '#3B6FB0'], size: 0.06, speed: 0.06, gravity: 0, life: 24, spread: 25, spin: 0.15, drag: 0.97 },
  'fuel-mist': { shape: 'octa', ramp: ['#FFF3B0', '#FFE45C', '#FF7A2F'], size: 0.05, speed: 0.05, gravity: 0, life: 18, spread: 35, spin: 0.2, drag: 0.94 },
  fire: { shape: 'tetra', ramp: ['#FFF6C8', '#FFE45C', '#FF7A2F', '#FF5D73', '#5A1E3A'], size: 0.08, speed: 0.05, gravity: 0.002, life: 20, spread: 40, spin: 0.25, drag: 0.93 },
  smoke: { shape: 'ico', ramp: ['#8D93AE', '#5B6183', '#2A2F55'], size: 0.12, speed: 0.025, gravity: 0.0015, life: 40, spread: 50, spin: 0.05, drag: 0.96 },
  spark: { shape: 'shard', ramp: ['#FFFFFF', '#FFE45C', '#FF7A2F'], size: 0.035, speed: 0.07, gravity: -0.004, life: 12, spread: 70, spin: 0.4, drag: 0.92 },
  fiber: { shape: 'shard', ramp: ['#FFD3F4', '#FF4FD8', '#A47BEA'], size: 0.04, speed: 0.035, gravity: -0.0015, life: 22, spread: 80, spin: 0.3, drag: 0.93 },
  dust: { shape: 'tetra', ramp: ['#F4F1E8', '#C9BFA6', '#8A7F6A'], size: 0.035, speed: 0.03, gravity: -0.002, life: 20, spread: 60, spin: 0.2, drag: 0.9 },
  liquid: { shape: 'ico', ramp: ['#BFF4FF', '#3DE3FF', '#2E7FB8'], size: 0.05, speed: 0.05, gravity: -0.004, life: 18, spread: 45, spin: 0.1, drag: 0.97 },
  cell: { shape: 'ico', ramp: ['#FFC2CB', '#FF5D73', '#9C2443'], size: 0.07, speed: 0.03, gravity: 0, life: 30, spread: 30, spin: 0.08, drag: 0.98 },
};

export const PRESET_NAMES = Object.keys(PRESETS);
