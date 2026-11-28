/**
 * Low-poly partiküller (FORMAT_KIT § K4): InstancedMesh, tohumlu, kare-saf.
 * - burst: verilen tetik karelerinde (yalnız çalan olaylar) patlar; konum kapalı biçimde hesaplanır (birikimli durum yok).
 * - path: bir çoklu çizgi boyunca akar; konum = (tohum + akış) mod 1.
 * Her partikül tanımlı hacme (box) kıstırılır. Gerçek hızda (trail > 0) geriye doğru hayalet kopyalar iz bırakır.
 */
import React from 'react';
import * as THREE from 'three';
import { DimContext, PartContext, rand, tone } from '../kit';
import { PRESETS, type ParticlePreset, type ParticleShape } from './presets';

type V3 = [number, number, number];
export interface Burst {
  /** Doğum karesi (olayın karesi). */
  frame: number;
  origin: V3;
  /** Ana yön (normalize edilmesi gerekmez). */
  dir: V3;
  seed: number;
}
export interface Volume {
  min: V3;
  max: V3;
}

const MAX = 600;
const shapeGeo: Record<ParticleShape, () => THREE.BufferGeometry> = {
  tetra: () => new THREE.TetrahedronGeometry(1, 0),
  octa: () => new THREE.OctahedronGeometry(1, 0),
  ico: () => new THREE.IcosahedronGeometry(1, 0),
  shard: () => {
    const g = new THREE.TetrahedronGeometry(1, 0);
    g.scale(0.45, 1.6, 0.45);
    return g;
  },
};

function rampAt(p: ParticlePreset, t: number): THREE.Color {
  const r = p.ramp;
  const x = Math.max(0, Math.min(0.9999, t)) * (r.length - 1);
  const i = Math.floor(x);
  return new THREE.Color(r[i]!).lerp(new THREE.Color(r[Math.min(i + 1, r.length - 1)]!), x - i);
}

const clampV = (v: THREE.Vector3, vol?: Volume): THREE.Vector3 => {
  if (!vol) return v;
  v.x = Math.max(vol.min[0], Math.min(vol.max[0], v.x));
  v.y = Math.max(vol.min[1], Math.min(vol.max[1], v.y));
  v.z = Math.max(vol.min[2], Math.min(vol.max[2], v.z));
  return v;
};

interface Inst {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  color: THREE.Color;
}

/** Kapalı biçim sürüklemeli hareket: Σ drag^k = (1−d^t)/(1−d). */
function burstInstances(p: ParticlePreset, b: Burst, count: number, age: number, vol: Volume | undefined, density: number): Inst[] {
  const out: Inst[] = [];
  const n = Math.max(1, Math.round(count * density));
  const dir = new THREE.Vector3(...b.dir).normalize();
  const basis = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const travel = p.drag < 1 ? (1 - Math.pow(p.drag, age)) / (1 - p.drag) : age;
  for (let i = 0; i < n; i++) {
    const s = b.seed * 7919 + i * 104729;
    const sp = (p.spread * Math.PI) / 180;
    const th = rand(s + 1) * sp;
    const ph = rand(s + 2) * Math.PI * 2;
    const v = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)).applyQuaternion(basis);
    const speed = p.speed * (0.55 + 0.9 * rand(s + 3));
    const pos = new THREE.Vector3(...b.origin).addScaledVector(v, speed * travel);
    pos.y += 0.5 * p.gravity * age * age;
    clampV(pos, vol);
    const life = p.life * (0.7 + 0.6 * rand(s + 4));
    const t = age / life;
    if (t >= 1) continue;
    const spin = p.spin * (rand(s + 5) - 0.5) * 2;
    out.push({
      pos,
      rot: new THREE.Euler(rand(s + 6) * 6.28 + spin * age, rand(s + 7) * 6.28 + spin * age * 0.7, rand(s + 8) * 6.28),
      scale: p.size * (0.7 + 0.6 * rand(s + 9)) * (1 - 0.6 * t),
      color: rampAt(p, t),
    });
  }
  return out;
}

export const LowPolyParticles: React.FC<{
  preset: string;
  frame: number;
  bursts?: Burst[];
  count: number;
  /** Akış yolu (path modu) ve akış konumu (0..∞, mod 1). */
  path?: V3[];
  flow?: number;
  volume?: Volume;
  /** Yoğunluk çarpanı (hız basamağıyla artar). */
  density?: number;
  /** Gerçek hız izi: hayalet kopya sayısı. */
  trail?: number;
}> = ({ preset, frame, bursts = [], count, path, flow = 0, volume, density = 1, trail = 0 }) => {
  const p = PRESETS[preset];
  if (!p) throw new Error(`partikül hazır ayarı yok: ${preset}`);
  const id = React.useContext(PartContext);
  const dim = React.useContext(DimContext)(id);
  const mesh = React.useMemo(() => {
    const m = new THREE.InstancedMesh(shapeGeo[p.shape](), new THREE.MeshLambertMaterial({ flatShading: true }), MAX);
    m.frustumCulled = false;
    return m;
  }, [p.shape]);

  React.useLayoutEffect(() => {
    const list: Inst[] = [];
    for (const b of bursts) {
      const age = frame - b.frame;
      if (age < 0 || age > p.life * 1.4) continue;
      list.push(...burstInstances(p, b, count, age, volume, density));
      for (let k = 1; k <= trail; k++) {
        if (age - k < 0) break;
        for (const g of burstInstances(p, b, count, age - k, volume, density)) {
          g.scale *= 1 - k / (trail + 1.5);
          g.color.lerp(new THREE.Color('#0B1030'), k / (trail + 2));
          list.push(g);
        }
      }
    }
    if (path && path.length > 1) {
      const lens: number[] = [0];
      for (let i = 1; i < path.length; i++) lens.push(lens[i - 1]! + new THREE.Vector3(...path[i]!).distanceTo(new THREE.Vector3(...path[i - 1]!)));
      const L = lens[lens.length - 1]!;
      const n = Math.round(count * density);
      for (let i = 0; i < n; i++) {
        const u = (((rand(i * 31 + 7) + flow) % 1) + 1) % 1;
        const d = u * L;
        let j = 1;
        while (j < lens.length - 1 && lens[j]! < d) j++;
        const a = new THREE.Vector3(...path[j - 1]!);
        const b = new THREE.Vector3(...path[j]!);
        const seg = lens[j]! - lens[j - 1]!;
        const pos = a.lerp(b, seg > 0 ? (d - lens[j - 1]!) / seg : 0);
        pos.x += (rand(i * 31 + 8) - 0.5) * 0.08;
        pos.y += (rand(i * 31 + 9) - 0.5) * 0.08;
        pos.z += (rand(i * 31 + 10) - 0.5) * 0.08;
        clampV(pos, volume);
        list.push({ pos, rot: new THREE.Euler(rand(i) * 6.28 + flow * 9, rand(i + 1) * 6.28, flow * 4), scale: p.size * (0.6 + 0.5 * rand(i + 2)), color: rampAt(p, rand(i + 3) * 0.6) });
      }
    }
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const n = Math.min(list.length, MAX);
    for (let i = 0; i < n; i++) {
      const it = list[i]!;
      m4.compose(it.pos, q.setFromEuler(it.rot), new THREE.Vector3(it.scale, it.scale, it.scale));
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, new THREE.Color(tone(`#${it.color.getHexString()}`, dim)));
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });
  return <primitive object={mesh} />;
};
