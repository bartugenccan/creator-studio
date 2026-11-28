/**
 * Low-poly yapı taşları (FORMAT_KIT § K3). Düz gölgeleme (Lambert, flatShading), düşük segment, koyu kontur.
 * Kısma (x-ray/soluk): DimContext her model parçası için 0..1 kısma miktarı verir; renk gece mavisine doğru çekilir.
 * Değer ≥ 1 x-ray demektir: yüzey yarı saydam, kontur tam (Solid).
 * Kontur flaşı: FlashContext parça başına 0..1 verir; kontur ve yüzey o parçanın enstrüman rengine parlar.
 */
import React from 'react';
import * as THREE from 'three';
import { HTG } from '../tokens';

export const OUTLINE = '#141938';
export const CUT_FACE = '#EBA99C';
export const SHELL = HTG.cream;
export const SHELL_SHADE = '#DCD6C6';
export const METAL = '#B7BCCB';
export const METAL_DARK = '#7D8396';

export type ToneFn = (partId: string) => number;
export const DimContext = React.createContext<ToneFn>(() => 0);
export const FlashContext = React.createContext<ToneFn>(() => 0);
export const PartContext = React.createContext<string>('');

const NIGHT = new THREE.Color(HTG.night);
const WHITE = new THREE.Color('#FFFFFF');

export function tone(hex: string, dim: number, flash = 0, flashHex = '#FFFFFF'): string {
  const c = new THREE.Color(hex);
  if (dim > 0) c.lerp(NIGHT, Math.min(0.85, dim));
  if (flash > 0) c.lerp(new THREE.Color(flashHex).lerp(WHITE, 0.35), Math.min(1, flash) * 0.75);
  return `#${c.getHexString()}`;
}

/** Model parçası: altındaki her Solid bu kimlikle kısılır/parlar. */
export const Part: React.FC<{ id: string; children: React.ReactNode; flashColor?: string } & JSX3Group> = ({ id, children, flashColor, ...g }) => (
  <PartContext.Provider value={id}>
    <FlashColorContext.Provider value={flashColor ?? '#FFFFFF'}>
      <group {...g}>{children}</group>
    </FlashColorContext.Provider>
  </PartContext.Provider>
);
type JSX3Group = { position?: [number, number, number]; rotation?: [number, number, number]; scale?: number | [number, number, number] };
const FlashColorContext = React.createContext<string>('#FFFFFF');

export type Geo =
  | { box: [number, number, number] }
  | { cyl: [number, number, number, number] } // rTop, rBottom, h, seg
  | { cone: [number, number, number] } // r, h, seg
  | { torus: [number, number, number, number, number?] } // R, tube, radialSeg, tubularSeg, arc
  | { tetra: number }
  | { geometry: THREE.BufferGeometry };

const geoCache = new Map<string, THREE.BufferGeometry>();
export function makeGeo(g: Geo): THREE.BufferGeometry {
  if ('geometry' in g) return g.geometry;
  const key = JSON.stringify(g);
  const hit = geoCache.get(key);
  if (hit) return hit;
  let geo: THREE.BufferGeometry;
  if ('box' in g) geo = new THREE.BoxGeometry(...g.box);
  else if ('cyl' in g) geo = new THREE.CylinderGeometry(g.cyl[0], g.cyl[1], g.cyl[2], g.cyl[3]);
  else if ('cone' in g) geo = new THREE.ConeGeometry(g.cone[0], g.cone[1], g.cone[2]);
  else if ('torus' in g) geo = new THREE.TorusGeometry(g.torus[0], g.torus[1], g.torus[2], g.torus[3], g.torus[4] ?? Math.PI * 2);
  else geo = new THREE.TetrahedronGeometry(g.tetra, 0);
  geoCache.set(key, geo);
  return geo;
}
const edgeCache = new WeakMap<THREE.BufferGeometry, THREE.EdgesGeometry>();
function edgesOf(geo: THREE.BufferGeometry): THREE.EdgesGeometry {
  let e = edgeCache.get(geo);
  if (!e) {
    e = new THREE.EdgesGeometry(geo, 28);
    edgeCache.set(geo, e);
  }
  return e;
}

/** Düz gölgeli katı + kontur. `x` = 'box' kesit yüzü vb. için renk. */
export const Solid: React.FC<
  {
    geo: Geo;
    color: string;
    outline?: boolean | string;
    emissive?: number;
  } & JSX3Group
> = ({ geo, color, outline = true, emissive = 0, ...t }) => {
  const id = React.useContext(PartContext);
  const dim = React.useContext(DimContext)(id);
  const flash = React.useContext(FlashContext)(id);
  const fc = React.useContext(FlashColorContext);
  const g = makeGeo(geo);
  // dim ≥ 1 = x-ray: yüzey yarı saydam, kontur kısılmadan kalır (arkadaki tetik parçası görünür)
  const xray = dim >= 1;
  const col = tone(color, xray ? 0 : dim, flash, fc);
  const lineCol = flash > 0.05 ? tone(fc, 0, 0.3) : tone(typeof outline === 'string' ? outline : OUTLINE, xray ? 0 : dim * 0.6);
  return (
    <group {...t}>
      <mesh geometry={g} renderOrder={xray ? 2 : 0}>
        <meshLambertMaterial color={col} flatShading emissive={col} emissiveIntensity={0.18 + emissive + flash * 0.5} transparent={xray} opacity={xray ? 0.18 : 1} depthWrite={!xray} />
      </mesh>
      {outline ? (
        <lineSegments geometry={edgesOf(g)}>
          <lineBasicMaterial color={lineCol} />
        </lineSegments>
      ) : null}
    </group>
  );
};

/** Eksen hizalı kutu: köşelerden (min, max). */
export const BoxMM: React.FC<{ min: [number, number, number]; max: [number, number, number]; color: string; outline?: boolean | string; emissive?: number }> = ({ min, max, ...r }) => (
  <Solid
    geo={{ box: [max[0] - min[0], max[1] - min[1], max[2] - min[2]] }}
    position={[(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2]}
    {...r}
  />
);

/** İplik vb. çizgi: 1 sahne pikseli = 3 çıktı pikseli (360→1080). Noktalar her karede yeniden yazılır. */
export const Polyline: React.FC<{ points: [number, number, number][]; color: string }> = ({ points, color }) => {
  const id = React.useContext(PartContext);
  const dim = React.useContext(DimContext)(id);
  const obj = React.useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 256), 3));
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color }));
  }, [color]);
  React.useLayoutEffect(() => {
    const attr = obj.geometry.getAttribute('position') as THREE.BufferAttribute;
    const n = Math.min(points.length, 256);
    for (let i = 0; i < n; i++) attr.setXYZ(i, points[i]![0], points[i]![1], points[i]![2]);
    attr.needsUpdate = true;
    obj.geometry.setDrawRange(0, n);
    obj.geometry.computeBoundingSphere();
    (obj.material as THREE.LineBasicMaterial).color.set(tone(color, dim * 0.7));
  });
  return <primitive object={obj} />;
};

/** Kalın iplik: kısa kutu zinciri (≥2 sahne pikseli kalınlık gereken yakın planlar için). */
export const ThickPath: React.FC<{ points: [number, number, number][]; color: string; r: number }> = ({ points, color, r }) => {
  const segs: React.ReactNode[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = new THREE.Vector3(...points[i]!);
    const b = new THREE.Vector3(...points[i + 1]!);
    const len = a.distanceTo(b);
    if (len < 1e-4) continue;
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    segs.push(<Solid key={i} geo={{ cyl: [r, r, len + r, 4] }} color={color} outline={false} emissive={0.25} position={[mid.x, mid.y, mid.z]} rotation={[e.x, e.y, e.z]} />);
  }
  return <>{segs}</>;
};

// ---------- saf yardımcılar ----------
export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
export const frac = (x: number): number => x - Math.floor(x);
/** Tohumlu rastgele [0,1): mulberry32 tek adım. */
export function rand(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
