/**
 * Dikiş makinesi mekaniği: makine fazının (döngü sayısı) saf fonksiyonları.
 * Faz noktaları short.json → parts[].phases ile aynıdır:
 *   0     iğne ucu kumaşı deler (kick)
 *   0.25  kanca ucu iğneyi geçer, ilmeği yakalar (hats, 1. tur)
 *   0.5   iplik çekme kolu tepede (clap)
 *   0.625 transport dişlisi kumaşı ısırır (bass)
 *   0.75  kanca ucu iğneyi yine geçer (hats, 2. tur — boşta tur)
 *   0.875 dikiş kilitlenir (stab)
 * Koordinat: y yukarı, ön +z, volan +x, iğne −x. Birim ≈ 4 cm.
 */
import { frac, smooth } from '../../kit';

type V3 = [number, number, number];

export const GEO = {
  bedTop: 0.6,
  fabricY: 0.625,
  needleX: -2.4,
  needleZ: 0.35,
  hookC: [-2.1, 0.3, 0.35] as V3,
  hookR: 0.3,
  stitch: 0.25,
  takeupPivot: [-2.45, 2.95, 0.66] as V3,
  takeupLen: 0.5,
  headBottom: 1.55,
};

/** İğne ucu yüksekliği: f=0 kumaş seviyesinde iniyor, 0.25 alt ölü nokta, 0.75 üst ölü nokta. */
export const needleTipY = (p: number): number => GEO.fabricY - 0.55 * Math.cos(2 * Math.PI * (frac(p) - 0.25));

/** Kanca açısı (y ekseni): uç 0.25 ve 0.75'te iğnede (−x yönü). Döngü başına 2 tur. */
export const hookAngle = (p: number): number => Math.PI + 4 * Math.PI * (p - 0.25);
export const hookPoint = (p: number): V3 => {
  const a = hookAngle(p);
  return [GEO.hookC[0] + GEO.hookR * Math.cos(a), GEO.hookC[1] + 0.06, GEO.hookC[2] - GEO.hookR * Math.sin(a)];
};

/** İplik çekme kolu: −1 alt, +1 üst. Yukarı 1/3 döngüde (hızlı), aşağı 2/3 döngüde (patent: yukarı iniş hızının iki katı). */
export function takeupLevel(p: number): number {
  const f = frac(p);
  if (f >= 1 / 6 && f <= 0.5) return -1 + 2 * smooth((f - 1 / 6) / (1 / 3));
  const d = ((f - 0.5 + 1) % 1) / (2 / 3);
  return 1 - 2 * smooth(d);
}
export const takeupAngle = (p: number): number => (takeupLevel(p) * 48 * Math.PI) / 180;
export function takeupEye(p: number): V3 {
  const a = takeupAngle(p);
  const [x, y, z] = GEO.takeupPivot;
  return [x - GEO.takeupLen * Math.cos(a), y + GEO.takeupLen * Math.sin(a), z + 0.06];
}

/** Transport dişlisi: yükselme (−0.12..+0.04) ve z ötelemesi (+L/2 → −L/2 kumaşla birlikte). */
export function feedDog(p: number): { rise: number; dz: number } {
  const f = frac(p);
  const L = GEO.stitch;
  let rise = -0.12;
  let dz = L / 2;
  if (f >= 0.55 && f < 0.625) rise = -0.12 + 0.16 * smooth((f - 0.55) / 0.075);
  else if (f >= 0.625 && f < 0.875) {
    rise = 0.04;
    dz = L / 2 - L * smooth((f - 0.625) / 0.25);
  } else if (f >= 0.875 && f < 0.95) {
    rise = 0.04 - 0.16 * smooth((f - 0.875) / 0.075);
    dz = -L / 2;
  } else {
    const g = ((f - 0.95 + 1) % 1) / 0.6;
    dz = -L / 2 + L * smooth(g);
  }
  return { rise, dz };
}

/** Kumaş ötelemesi (−z): her döngüde bir dikiş boyu; dişli kumaşı ısırdığı aralıkta. */
export function fabricShift(p: number): number {
  const f = frac(p);
  const k = Math.floor(p);
  const s = f >= 0.625 ? smooth(Math.min(1, (f - 0.625) / 0.25)) : 0;
  return -GEO.stitch * (k + s);
}

/** Volan açısı (x ekseni): döngü başına bir tur. */
export const wheelAngle = (p: number): number => -2 * Math.PI * p;

/** HUD yazılarının bağlanacağı parça noktaları (dünya koordinatı). */
export function anchors(p: number): Record<string, V3> {
  const tip = needleTipY(p);
  return {
    needle: [GEO.needleX, tip + 0.35, GEO.needleZ],
    hook: hookPoint(p),
    takeup: takeupEye(p),
    feed: [GEO.needleX, GEO.bedTop + feedDog(p).rise, GEO.needleZ + 0.05],
    lock: [GEO.needleX, GEO.fabricY + 0.02, GEO.needleZ - 0.05],
  };
}
