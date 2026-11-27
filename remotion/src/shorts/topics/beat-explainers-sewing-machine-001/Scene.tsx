/**
 * beat-explainers-sewing-machine-001 — low-poly ev tipi dikiş makinesi (kesit gövde) ve tetikleri.
 * EP elle yazar (FORMAT_KIT § K1–K4). Bütün hareket `phase` (makine fazı) ve `frame`in saf fonksiyonudur.
 */
import React from 'react';
import { HTG } from '../../tokens';
import { BoxMM, CUT_FACE, METAL, METAL_DARK, OUTLINE, Part, Polyline, SHELL, SHELL_SHADE, Solid, ThickPath, frac } from '../../kit';
import { LowPolyParticles, type Burst } from '../../particles/LowPolyParticles';
import type { SceneProps } from '../../scene';
import { GEO, fabricShift, feedDog, hookAngle, hookPoint, needleTipY, takeupAngle, takeupEye, wheelAngle } from './mechanics';

type V3 = [number, number, number];
const UPPER = HTG.spectrum.magenta;
const LOWER = '#5BE37D';
const FABRIC = '#8FB8E0';
const FABRIC_DARK = '#6F98C4';

const Lights: React.FC = () => (
  <>
    <hemisphereLight args={['#FFF7E8', '#2A2F66', 1.25]} />
    <directionalLight position={[4, 7, 6]} intensity={1.7} />
    <directionalLight position={[-6, 2, 3]} intensity={0.45} color="#9FB8FF" />
  </>
);

/** Kesit yatak: sol ön çeyrek açık (kanca ve bobin görünsün), kesilmiş yüzler kapak renginde. */
const Bed: React.FC = () => (
  <Part id="bed">
    {/* sağ tam gövde */}
    <BoxMM min={[-1.5, 0, -1.1]} max={[3.3, 0.6, 1.1]} color={SHELL} />
    {/* sol arka blok + kesit yüzü */}
    <BoxMM min={[-3.35, 0, -1.1]} max={[-1.5, 0.52, -0.1]} color={SHELL_SHADE} />
    <BoxMM min={[-3.25, 0.06, -0.11]} max={[-1.5, 0.5, -0.09]} color={CUT_FACE} outline={false} />
    {/* taban, uç duvarı */}
    <BoxMM min={[-3.35, 0, -0.1]} max={[-1.5, 0.06, 1.1]} color={SHELL_SHADE} />
    <BoxMM min={[-3.35, 0, -0.1]} max={[-3.25, 0.52, 1.1]} color={SHELL_SHADE} />
    <BoxMM min={[-3.36, 0.06, 1.0]} max={[-3.24, 0.52, 1.1]} color={CUT_FACE} outline={false} />
    {/* sağ gövdenin kesit yüzü (x = −1.5) */}
    <BoxMM min={[-1.52, 0.06, -0.1]} max={[-1.49, 0.56, 1.1]} color={CUT_FACE} outline={false} />
    {/* ayaklar */}
    {[-3.0, 2.9].map((x) => [-0.8, 0.8].map((z) => <Solid key={`${x}${z}`} geo={{ cyl: [0.14, 0.16, 0.12, 6] }} color={METAL_DARK} position={[x, -0.06, z]} />))}
    {/* civatalar */}
    {[-1.1, 0.4, 1.9].map((x) => (
      <Solid key={x} geo={{ cyl: [0.06, 0.06, 0.03, 6] }} color={METAL} position={[x, 0.3, 1.115]} rotation={[Math.PI / 2, 0, 0]} />
    ))}
  </Part>
);

/** İğne plakası: transport dişlisi yuvaları ve iğne deliği açık. */
const Plate: React.FC = () => {
  const y0 = 0.52;
  const y1 = GEO.bedTop;
  return (
    <Part id="plate">
      <BoxMM min={[-3.35, y0, -0.1]} max={[-2.62, y1, 1.1]} color={METAL} />
      <BoxMM min={[-2.18, y0, -0.1]} max={[-1.5, y1, 1.1]} color={METAL} />
      <BoxMM min={[-2.52, y0, -0.1]} max={[-2.28, y1, 0.3]} color={METAL} />
      <BoxMM min={[-2.52, y0, 0.4]} max={[-2.28, y1, 1.1]} color={METAL} />
      {[-2.62, -2.28].map((x) => (
        <React.Fragment key={x}>
          <BoxMM min={[x, y0, -0.1]} max={[x + 0.1, y1, 0.08]} color={METAL} />
          <BoxMM min={[x, y0, 0.62]} max={[x + 0.1, y1, 1.1]} color={METAL} />
        </React.Fragment>
      ))}
      {/* plaka vidaları + ölçek çizgileri */}
      {[-3.1, -1.7].map((x) => (
        <Solid key={x} geo={{ cyl: [0.05, 0.05, 0.02, 6] }} color={METAL_DARK} position={[x, y1 + 0.01, 0.5]} />
      ))}
      {[0.7, 0.85, 1.0].map((z) => (
        <BoxMM key={z} min={[-2.05, y1, z - 0.008]} max={[-1.6, y1 + 0.004, z + 0.008]} color={METAL_DARK} outline={false} />
      ))}
    </Part>
  );
};

const Pillar: React.FC = () => (
  <Part id="pillar">
    <BoxMM min={[1.9, 0.6, -0.6]} max={[3.0, 2.75, 0.6]} color={SHELL} />
    <BoxMM min={[1.86, 0.6, -0.64]} max={[3.04, 0.75, 0.64]} color={SHELL_SHADE} />
    {/* model plakası */}
    <BoxMM min={[2.1, 1.3, 0.6]} max={[2.8, 1.75, 0.63]} color={HTG.spectrum.coral} />
  </Part>
);

const Arm: React.FC = () => (
  <Part id="arm">
    <BoxMM min={[-2.0, 2.7, -0.52]} max={[3.0, 3.4, 0.52]} color={SHELL} />
    <Solid geo={{ cyl: [0.52, 0.52, 5.0, 6] }} color={SHELL} position={[0.5, 3.4, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.55]} />
    {/* üst kapak çizgisi */}
    <BoxMM min={[-1.9, 3.38, -0.2]} max={[2.9, 3.72, 0.2]} color={SHELL_SHADE} />
    {/* hız dişlisi düğmeleri */}
    {[0.6, 1.0].map((x) => (
      <Solid key={x} geo={{ cyl: [0.12, 0.12, 0.08, 8] }} color={HTG.spectrum.sky} position={[x, 3.05, 0.55]} rotation={[Math.PI / 2, 0, 0]} />
    ))}
  </Part>
);

const Head: React.FC = () => (
  <Part id="head">
    <BoxMM min={[-3.0, GEO.headBottom, -0.62]} max={[-1.9, 3.85, 0.62]} color={SHELL} />
    {/* ön yüz plakası */}
    <BoxMM min={[-3.04, 1.7, 0.62]} max={[-1.95, 3.7, 0.66]} color={SHELL_SHADE} />
    {/* çekme kolu yuvası */}
    <BoxMM min={[-2.98, 2.45, 0.655]} max={[-2.88, 3.45, 0.67]} color={OUTLINE} outline={false} />
    {/* ışık */}
    <BoxMM min={[-2.9, GEO.headBottom - 0.04, -0.3]} max={[-2.6, GEO.headBottom, 0.0]} color={HTG.spectrum.yellow} outline={false} />
  </Part>
);

const Handwheel: React.FC<{ p: number }> = ({ p }) => (
  <Part id="handwheel" position={[3.22, 2.95, 0]} rotation={[wheelAngle(p), 0, 0]}>
    <Solid geo={{ cyl: [0.95, 0.95, 0.24, 14] }} color={SHELL_SHADE} rotation={[0, 0, Math.PI / 2]} />
    <Solid geo={{ cyl: [0.4, 0.4, 0.3, 10] }} color={METAL} position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
    {/* dönüşü okutan işaret */}
    <BoxMM min={[0.1, 0.65, -0.08]} max={[0.14, 0.93, 0.08]} color={HTG.spectrum.coral} outline={false} />
    {[0, 1, 2, 3].map((k) => (
      <Solid key={k} geo={{ cyl: [0.11, 0.11, 0.26, 6] }} color={METAL_DARK} position={[0.02, 0.62 * Math.cos((k * Math.PI) / 2 + 0.78), 0.62 * Math.sin((k * Math.PI) / 2 + 0.78)]} rotation={[0, 0, Math.PI / 2]} />
    ))}
  </Part>
);

const SPOOL: V3 = [1.3, 4.05, 0];
const GUIDE_A: V3 = [0.1, 3.82, 0];
const GUIDE_B: V3 = [-2.25, 3.95, 0.3];
const TENSION: V3 = [-2.25, 3.15, 0.7];
const GUIDE_C: V3 = [-2.4, 1.75, 0.68];

const ThreadPath: React.FC = () => (
  <>
    <Part id="spool">
      <Solid geo={{ cyl: [0.04, 0.04, 0.85, 6] }} color={METAL} position={[SPOOL[0], 3.95, 0]} />
      <Solid geo={{ cyl: [0.34, 0.34, 0.06, 10] }} color={SHELL_SHADE} position={[SPOOL[0], 3.78, 0]} />
      <Solid geo={{ cyl: [0.29, 0.29, 0.44, 10] }} color={UPPER} position={[SPOOL[0], 4.03, 0]} />
      <Solid geo={{ cyl: [0.34, 0.34, 0.06, 10] }} color={SHELL_SHADE} position={[SPOOL[0], 4.28, 0]} />
    </Part>
    <Part id="guides">
      <Solid geo={{ torus: [0.07, 0.02, 4, 8] }} color={METAL} position={[GUIDE_A[0], GUIDE_A[1], GUIDE_A[2]]} />
      <Solid geo={{ box: [0.04, 0.2, 0.04] }} color={METAL} position={[GUIDE_A[0], 3.72, 0]} />
      <Solid geo={{ torus: [0.07, 0.02, 4, 8] }} color={METAL} position={GUIDE_B} rotation={[Math.PI / 2, 0, 0]} />
      <Solid geo={{ torus: [0.06, 0.02, 4, 8] }} color={METAL} position={GUIDE_C} rotation={[Math.PI / 2, 0, 0]} />
    </Part>
    <Part id="tension">
      <Solid geo={{ cyl: [0.17, 0.17, 0.04, 10] }} color={METAL} position={[TENSION[0], TENSION[1], 0.68]} rotation={[Math.PI / 2, 0, 0]} />
      <Solid geo={{ cyl: [0.17, 0.17, 0.04, 10] }} color={METAL} position={[TENSION[0], TENSION[1], 0.74]} rotation={[Math.PI / 2, 0, 0]} />
      <Solid geo={{ cyl: [0.11, 0.11, 0.1, 8] }} color={HTG.spectrum.coral} position={[TENSION[0], TENSION[1], 0.82]} rotation={[Math.PI / 2, 0, 0]} />
    </Part>
  </>
);

const TakeUp: React.FC<{ p: number }> = ({ p }) => {
  const a = takeupAngle(p);
  const [x, y, z] = GEO.takeupPivot;
  const L = GEO.takeupLen;
  return (
    <Part id="takeup" flashColor={HTG.stems.clap}>
      <Solid geo={{ cyl: [0.08, 0.08, 0.08, 8] }} color={METAL_DARK} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} />
      <Solid geo={{ box: [L, 0.09, 0.06] }} color={HTG.stems.clap} position={[x - (L / 2) * Math.cos(a), y + (L / 2) * Math.sin(a), z + 0.03]} rotation={[0, 0, -a]} />
      <Solid geo={{ torus: [0.06, 0.025, 4, 8] }} color={HTG.stems.clap} position={takeupEye(p)} />
    </Part>
  );
};

const NeedleBar: React.FC<{ p: number }> = ({ p }) => {
  const tip = needleTipY(p);
  const clamp = tip + 0.62;
  return (
    <>
      <Part id="needle" flashColor={HTG.stems.kick}>
        <Solid geo={{ cyl: [0.065, 0.065, 1.3, 8] }} color={METAL} position={[GEO.needleX, clamp + 0.7, GEO.needleZ]} />
        <BoxMM min={[GEO.needleX - 0.1, clamp - 0.05, GEO.needleZ - 0.09]} max={[GEO.needleX + 0.1, clamp + 0.08, GEO.needleZ + 0.09]} color={METAL_DARK} />
        <Solid geo={{ cyl: [0.032, 0.032, 0.48, 6] }} color={HTG.stems.kick} position={[GEO.needleX, tip + 0.36, GEO.needleZ]} emissive={0.2} />
        <Solid geo={{ cone: [0.032, 0.12, 6] }} color={HTG.stems.kick} position={[GEO.needleX, tip + 0.06, GEO.needleZ]} rotation={[Math.PI, 0, 0]} emissive={0.2} />
      </Part>
      <Part id="presser">
        <Solid geo={{ cyl: [0.05, 0.05, GEO.headBottom - 0.75, 6] }} color={METAL} position={[-2.12, (GEO.headBottom + 0.75) / 2, GEO.needleZ - 0.12]} />
        <BoxMM min={[-2.22, 0.72, 0.12]} max={[-2.05, 0.92, 0.32]} color={METAL_DARK} />
        <BoxMM min={[-2.68, GEO.fabricY + 0.015, 0.1]} max={[-2.46, GEO.fabricY + 0.07, 0.68]} color={METAL} />
        <BoxMM min={[-2.34, GEO.fabricY + 0.015, 0.1]} max={[-2.1, GEO.fabricY + 0.07, 0.68]} color={METAL} />
        <BoxMM min={[-2.68, GEO.fabricY + 0.07, 0.1]} max={[-2.1, 0.74, 0.24]} color={METAL} />
      </Part>
    </>
  );
};

const FeedDog: React.FC<{ p: number }> = ({ p }) => {
  const { rise, dz } = feedDog(p);
  const top = GEO.bedTop + rise;
  return (
    <Part id="feed" flashColor={HTG.stems.bass}>
      {[-2.61, -2.27].map((x) => (
        <React.Fragment key={x}>
          <BoxMM min={[x, top - 0.18, 0.12 + dz]} max={[x + 0.08, top - 0.03, 0.56 + dz]} color={HTG.stems.bass} />
          {[0.16, 0.28, 0.4, 0.52].map((z) => (
            <Solid key={z} geo={{ cone: [0.045, 0.06, 4] }} color={HTG.stems.bass} position={[x + 0.04, top - 0.01, z + dz]} rotation={[-0.5, Math.PI / 4, 0]} outline={false} />
          ))}
        </React.Fragment>
      ))}
      <BoxMM min={[-2.63, top - 0.28, 0.14 + dz]} max={[-2.17, top - 0.18, 0.54 + dz]} color={HTG.stems.bass} />
    </Part>
  );
};

const Hook: React.FC<{ p: number }> = ({ p }) => {
  const [cx, cy, cz] = GEO.hookC;
  return (
    <>
      <Part id="hook" flashColor={HTG.stems.hats} position={[cx, cy, cz]} rotation={[0, hookAngle(p), 0]}>
        <Solid geo={{ torus: [GEO.hookR, 0.045, 4, 14, Math.PI * 1.75] }} color={HTG.stems.hats} rotation={[Math.PI / 2, 0, 0]} />
        {/* kanca ucu: halkanın açık ucundan teğet çıkan sivri kama */}
        <Solid geo={{ cone: [0.05, 0.22, 4] }} color={HTG.stems.hats} position={[GEO.hookR, 0.06, -0.08]} rotation={[-Math.PI / 2, 0, 0]} emissive={0.25} />
        <Solid geo={{ cyl: [0.32, 0.32, 0.05, 14] }} color={HTG.stems.hats} position={[0, -0.12, 0]} />
        <Solid geo={{ cyl: [0.05, 0.05, 0.3, 6] }} color={METAL_DARK} position={[0, -0.28, 0]} />
      </Part>
      <Part id="bobbin" position={[cx, cy, cz]}>
        <Solid geo={{ cyl: [0.24, 0.24, 0.16, 12] }} color={METAL} position={[0, -0.01, 0]} />
        <Solid geo={{ cyl: [0.17, 0.17, 0.13, 10] }} color={LOWER} position={[0, 0.02, 0]} emissive={0.15} />
        <Solid geo={{ cyl: [0.05, 0.05, 0.15, 6] }} color={METAL_DARK} position={[0, 0.03, 0]} />
      </Part>
    </>
  );
};

const Fabric: React.FC<{ p: number }> = ({ p }) => {
  const shift = fabricShift(p);
  const L = GEO.stitch;
  const off = ((shift % L) + L) % L; // 0..L, döngü sonunda tam sayıya oturur
  const y = GEO.fabricY;
  const stripes: React.ReactNode[] = [];
  for (let k = -8; k <= 8; k++) {
    const z = k * 2 * L + ((((shift % (2 * L)) + 2 * L) % (2 * L)) - L);
    if (z < -1.55 || z > 1.55) continue;
    stripes.push(<BoxMM key={k} min={[-3.65, y + 0.011, z - 0.03]} max={[-1.25, y + 0.014, z + 0.03]} color={FABRIC_DARK} outline={false} />);
  }
  const stitches: React.ReactNode[] = [];
  for (let k = 0; k < 14; k++) {
    const z1 = GEO.needleZ - off - k * L;
    const z0 = z1 - L;
    if (z0 < -1.6) break;
    stitches.push(
      <React.Fragment key={k}>
        <BoxMM min={[GEO.needleX - 0.025, y + 0.014, z0 + 0.03]} max={[GEO.needleX + 0.025, y + 0.04, z1 - 0.03]} color={UPPER} outline={false} />
        <BoxMM min={[GEO.needleX - 0.03, y - 0.02, z0 - 0.03]} max={[GEO.needleX + 0.03, y + 0.02, z0 + 0.03]} color={HTG.stems.stab} outline={false} emissive={0.3} />
      </React.Fragment>,
    );
  }
  return (
    <>
      <Part id="fabric">
        <BoxMM min={[-3.65, y - 0.02, -1.6]} max={[-1.25, y + 0.01, 1.6]} color={FABRIC} />
        {stripes}
      </Part>
      <Part id="lock" flashColor={HTG.stems.stab}>
        {stitches}
      </Part>
    </>
  );
};

/** Üst iplik yolu: makara → kılavuzlar → gerginlik diskleri → çekme kolu gözü → kılavuz → iğne gözü → kumaş / kanca ilmeği. */
export function upperThreadPath(p: number): V3[] {
  const tip = needleTipY(p);
  const eye: V3 = [GEO.needleX, tip + 0.1, GEO.needleZ + 0.01];
  const pts: V3[] = [[SPOOL[0], 4.2, 0.29], GUIDE_A, GUIDE_B, [TENSION[0], TENSION[1] + 0.05, 0.71], [TENSION[0] - 0.2, 2.6, 0.72], takeupEye(p), GUIDE_C, [GEO.needleX, tip + 0.66, GEO.needleZ + 0.1], eye];
  const f = frac(p);
  // kanca ilmeği yakaladıktan sonra (0.25..0.5) ilmek kanca ucunu izler, bobin kutusunun çevresinden dolanır
  if (f > 0.22 && f < 0.5) {
    const [cx, cy, cz] = GEO.hookC;
    const a0 = Math.PI;
    const a1 = hookAngle(p);
    const steps = 12;
    pts.push([GEO.needleX, Math.min(tip, cy), GEO.needleZ]);
    for (let i = 1; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const r = GEO.hookR * 0.95;
      pts.push([cx + r * Math.cos(a), cy + 0.05, cz - r * Math.sin(a)]);
    }
    pts.push([GEO.needleX + 0.02, GEO.fabricY - 0.02, GEO.needleZ]);
  } else {
    pts.push([GEO.needleX, Math.min(GEO.fabricY, tip + 0.05), GEO.needleZ]);
  }
  pts.push([GEO.needleX, GEO.fabricY + 0.03, GEO.needleZ - 0.04]);
  return pts;
}

export const SewingMachineScene: React.FC<SceneProps> = ({ phase: p, frame, sounded, rate, sectionKind }) => {
  const tip = needleTipY(p);
  const bursts = (part: string, origin: (ph: number) => V3, dir: V3): Burst[] =>
    sounded.filter((e) => e.part === part && e.frame <= frame && frame - e.frame < 40).map((e, i) => ({ frame: e.frame, origin: origin(e.cycle + 0), dir, seed: e.frame * 13 + i }));
  const realSpeed = sectionKind === 'drop' || sectionKind === 'outro' || sectionKind === 'hook';
  const density = Math.min(2, 0.8 + rate * 2);
  const trail = realSpeed ? 2 : 0;
  const upper = upperThreadPath(p);
  return (
    <>
      <color attach="background" args={[HTG.night]} />
      <Lights />
      {/* zemin gölge plakası */}
      <mesh position={[0, -0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.6, 10]} />
        <meshBasicMaterial color="#141A44" />
      </mesh>
      <Bed />
      <Plate />
      <Pillar />
      <Arm />
      <Head />
      <Handwheel p={p} />
      <ThreadPath />
      <TakeUp p={p} />
      <NeedleBar p={p} />
      <FeedDog p={p} />
      <Hook p={p} />
      <Fabric p={p} />
      <Part id="threads">
        <Polyline points={upper} color={UPPER} />
        <ThickPath points={upper.slice(-4)} color={UPPER} r={0.012} />
        <ThickPath points={[[GEO.hookC[0] - 0.17, GEO.hookC[1] + 0.06, GEO.hookC[2]], [GEO.needleX + 0.02, GEO.fabricY - 0.02, GEO.needleZ - 0.02]]} color={LOWER} r={0.012} />
      </Part>
      <Part id="needle">
        <LowPolyParticles preset="fiber" frame={frame} count={14} density={density} trail={trail} bursts={bursts('needle', () => [GEO.needleX, GEO.fabricY + 0.04, GEO.needleZ], [0, 1, 0.3])} volume={{ min: [-3.3, GEO.fabricY, -1], max: [-1.5, 1.4, 1.2] }} />
      </Part>
      <Part id="hook">
        <LowPolyParticles preset="spark" frame={frame} count={10} density={density} trail={trail} bursts={bursts('hook', (ph) => hookPoint(ph + 0.25), [0, 0.4, 1])} volume={{ min: [-3.25, 0.08, -0.1], max: [-1.55, 0.55, 1.1] }} />
      </Part>
      <Part id="feed">
        <LowPolyParticles preset="dust" frame={frame} count={12} density={density} trail={trail} bursts={bursts('feed', () => [GEO.needleX, GEO.fabricY + 0.03, GEO.needleZ + 0.15], [0, 1, -0.6])} volume={{ min: [-3.3, GEO.fabricY, -1.4], max: [-1.5, 1.2, 1.2] }} />
      </Part>
      <Part id="threads">
        <LowPolyParticles preset="fiber" frame={frame} count={18} density={density} path={upper.slice(0, 8)} flow={p * 0.5} />
      </Part>
      {/* görünmez: iğne ucu yüksekliğini hata ayıklamada okutmak için */}
      <group userData={{ tip }} />
    </>
  );
};
