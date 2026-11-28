/**
 * shots[] → kamera (FORMAT_KIT § K2). Saf fonksiyon: vuruş → kamera parametreleri.
 * glide: önceki çekimin bitiş kamerasından hedefe `ease` vuruşta yumuşak kayma · cut: aynı karede atlama ·
 * hero: geniş plan + periyodik sürüklenme (periyot = toplam vuruş, döngü başa oturur).
 */
import type { CloseUp, ShortSpec } from './timeline';
import { shotAt, totalBeats } from './timeline';

export interface CamParams {
  target: [number, number, number];
  distance: number;
  yaw: number;
  pitch: number;
  fov: number;
}

const DEFAULT_FOV = 40;
const toParams = (c: CloseUp): CamParams => ({ target: [...c.target], distance: c.distance, yaw: c.yaw, pitch: c.pitch, fov: c.fov ?? DEFAULT_FOV });

const smooth = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpCam = (a: CamParams, b: CamParams, t: number): CamParams => ({
  target: [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)],
  distance: lerp(a.distance, b.distance, t),
  yaw: lerp(a.yaw, b.yaw, t),
  pitch: lerp(a.pitch, b.pitch, t),
  fov: lerp(a.fov, b.fov, t),
});

/** Geniş plan: periyodik yalpalama (sin, periyot toplam vuruş). */
export function heroAt(s: ShortSpec, beat: number): CamParams {
  const w = toParams(s.camera.wide);
  const T = totalBeats(s);
  const ph = (2 * Math.PI * beat) / T;
  return { ...w, yaw: w.yaw + 7 * Math.sin(ph), pitch: w.pitch + 2 * Math.sin(2 * ph), distance: w.distance * (1 + 0.03 * Math.cos(ph)) };
}

function shotTarget(s: ShortSpec, index: number, beat: number): CamParams {
  const sh = s.shots[index]!;
  if (sh.kind === 'hero') return heroAt(s, beat);
  const part = s.parts.find((p) => p.id === sh.target);
  if (!part) throw new Error(`shot hedefi yok: ${sh.target}`);
  const c = toParams(part.closeup);
  // yakın planda çok hafif nefes (kesmelerde bile canlı kalsın)
  const t = beat - sh.from;
  return { ...c, distance: c.distance * (1 - 0.015 * Math.min(t, 4)) };
}

function camInShot(s: ShortSpec, index: number, beat: number, depth: number): CamParams {
  const sh = s.shots[index]!;
  const tgt = shotTarget(s, index, beat);
  const ease = sh.ease ?? (sh.kind === 'cut' ? 0 : 1);
  if (ease <= 0 || index === 0 || depth > 64) return tgt;
  const t = (beat - sh.from) / ease;
  if (t >= 1) return tgt;
  const prev = camInShot(s, index - 1, sh.from - 1e-6, depth + 1);
  return lerpCam(prev, tgt, smooth(t));
}

export function cameraAt(s: ShortSpec, beat: number): CamParams {
  const { index } = shotAt(s, beat);
  return camInShot(s, index, beat, 0);
}

/** Kamera konumu (dünya koordinatı): hedef + küresel ofset. yaw 0 = +z (ön). */
export function camPosition(c: CamParams): [number, number, number] {
  const y = (c.yaw * Math.PI) / 180;
  const p = (c.pitch * Math.PI) / 180;
  return [c.target[0] + c.distance * Math.cos(p) * Math.sin(y), c.target[1] + c.distance * Math.sin(p), c.target[2] + c.distance * Math.cos(p) * Math.cos(y)];
}

/** Şu anki çekimin odak parçası (hero → null). Diğer parçalar kısılır. */
export function focusAt(s: ShortSpec, beat: number): string | null {
  const { shot } = shotAt(s, beat);
  return shot.kind === 'hero' ? null : shot.target;
}
