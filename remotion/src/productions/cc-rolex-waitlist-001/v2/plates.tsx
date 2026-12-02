/**
 * Katman K: kod ışık plakaları (çelik, kenar, beyaz yüzey, cam, sergileme yüzeyi).
 * Saf CSS gradyan + sabit tohumlu feTurbulence. Saat, logo, rakam ya da bezel yazısı ÇİZİLMEZ.
 * Hepsi kare numarasından türeyen `t` (0..1) ile hareket eder; Math.random yok.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';

export const W = 1080;
export const H_PX = 1920;
/** Sabit eşleşme noktaları. */
export const P = { x: 540, y: 880 } as const;
export const L_X = 744;
export const H_Y = 1176;

const DEEP = '#1C2024';
const HILITE = '#D9DEE2';

const fill: React.CSSProperties = { position: 'absolute', left: -80, top: -80, width: W + 160, height: H_PX + 160 };

/** Üst-orta üçlüyü hafif aydınlatır (çok düşük anahtarlı plakalar için). Nesne/metin eklemez. */
export const Lift: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 900px 700px at 540px 760px, rgba(217,222,226,0.07), transparent)' }} />
);

export type Damp = { cx: number; cy: number; rx: number; ry: number; a: number };

export const Steel: React.FC<{ t: number; angle?: number; x0?: number; opacity?: number; seed?: number; horizontalY?: number; damp?: Damp }> = ({ t, angle = 38, x0 = 260, opacity = 0.55, seed = 3, horizontalY, damp }) => (
  <AbsoluteFill>
    <div style={{ ...fill, background: `linear-gradient(180deg, ${DEEP} 0%, #181B1F 100%)` }} />
    <svg style={{ ...fill }} width={W + 160} height={H_PX + 160}>
      <filter id={`brush${seed}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.002 0.6" numOctaves={2} seed={seed} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.64  0 0 0 0 0.68  0 0 0 0.9 -0.28" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#brush${seed})`} opacity={0.35} />
    </svg>
    <div style={{ ...fill, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px)' }} />
    <AbsoluteFill
      style={
        damp
          ? {
              WebkitMaskImage: `radial-gradient(ellipse ${damp.rx}px ${damp.ry}px at ${damp.cx}px ${damp.cy}px, rgba(0,0,0,${damp.a}) 0%, rgba(0,0,0,${damp.a}) 70%, rgba(0,0,0,1) 100%)`,
              maskImage: `radial-gradient(ellipse ${damp.rx}px ${damp.ry}px at ${damp.cx}px ${damp.cy}px, rgba(0,0,0,${damp.a}) 0%, rgba(0,0,0,${damp.a}) 70%, rgba(0,0,0,1) 100%)`,
            }
          : undefined
      }
    >
      <div style={{ position: 'absolute', left: horizontalY === undefined ? x0 + 160 * t : 450, top: horizontalY === undefined ? -600 : horizontalY - 1600 + 60 * t, width: 180, height: 3200, transform: `rotate(${horizontalY === undefined ? angle : 90}deg)`, background: `linear-gradient(90deg, rgba(217,222,226,0) 0%, ${HILITE} 50%, rgba(217,222,226,0) 100%)`, opacity, filter: 'blur(1.5px)' }} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Soluk açık yüzey, tam odak dışı. */
export const White: React.FC<{ cx?: number; cy?: number; size?: number; opacity?: number }> = ({ cx = P.x, cy = P.y, size = 720, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, opacity, filter: 'blur(18px)', background: 'radial-gradient(circle at 50% 50%, #E9E7E1 0%, #CFCCC4 55%, rgba(207,204,196,0) 72%)' }} />
);

/** Kadraj dışı merkezli, odak dışı siyah kenar kavisi. Bezel hissi, bezel değil. */
export const Edge: React.FC<{ cx: number; cy: number; r?: number; shift?: number; opacity?: number }> = ({ cx, cy, r = 1400, shift = 0, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute',
      left: cx - r + shift,
      top: cy - r + shift,
      width: r * 2,
      height: r * 2,
      boxSizing: 'border-box',
      borderRadius: '50%',
      border: '120px solid #0C0C0C',
      boxShadow: `inset 0 0 2px 3px ${HILITE}`,
      opacity,
      filter: 'blur(2px)',
    }}
  />
);

/** Düşey ışık çizgisi: üstten aşağı uzar, açıdan düşeye döner (S03 → L hattı). */
export const LightLine: React.FC<{ t: number; x: number }> = ({ t, x }) => (
  <div style={{ position: 'absolute', left: x, top: 0, width: 3, height: 2400 * Math.min(1, 0.15 + t), transformOrigin: '0 0', transform: `rotate(${(1 - t) * -9}deg)`, background: `linear-gradient(180deg, rgba(217,222,226,0.0), rgba(217,222,226,0.7) 35%, rgba(217,222,226,0.4))`, filter: 'blur(1.5px)' }} />
);

/** Yumuşak, kadraj dışına taşan yansıma bantları (köşe/uç görünmez). */
const bands = (o: number, y: number) => (
  <div style={{ position: 'absolute', inset: 0, filter: 'blur(28px)' }}>
    <div style={{ position: 'absolute', left: -1300, top: y, width: 3200, height: 220, transform: 'rotate(30deg)', background: `rgba(255,255,255,${o})` }} />
    <div style={{ position: 'absolute', left: -1200, top: y + 560, width: 3200, height: 340, transform: 'rotate(30deg)', background: `rgba(255,255,255,${o})` }} />
  </div>
);

/** Cam levha kesiti. edgeX: kenar x; thick: kenar kalınlığı çarpanı; edgeless: kenarsız cephe. */
export const Glass: React.FC<{ edgeX?: number; refl?: number; blur?: number; thick?: number; edgeless?: boolean; band?: number; bandY?: number }> = ({
  edgeX = L_X,
  refl = 0.06,
  blur = 0,
  thick = 1,
  edgeless = false,
  band = 0,
  bandY = 880,
}) => (
  <AbsoluteFill style={{ filter: blur > 0 ? `blur(${blur}px)` : undefined }}>
    <div style={{ ...fill, background: edgeless ? `linear-gradient(180deg, ${DEEP} 0%, #141414 100%)` : `linear-gradient(180deg, #141414 0%, ${DEEP} 100%)` }} />
    {!edgeless ? (
      <>
        <div style={{ position: 'absolute', left: edgeX, top: -80, width: W - edgeX + 80, height: H_PX + 160, background: `linear-gradient(180deg, #141414 0%, ${DEEP} 100%)`, filter: 'brightness(1.35)', transform: 'translateX(8px)' }} />
        <div style={{ position: 'absolute', left: edgeX - 24 * thick, top: -80, width: 24 * thick, height: H_PX + 160, background: 'linear-gradient(90deg, rgba(169,194,201,0), rgba(169,194,201,0.12))' }} />
        <div style={{ position: 'absolute', left: edgeX, top: -80, width: 2 * thick, height: H_PX + 160, background: 'rgba(169,194,201,0.35)' }} />
      </>
    ) : null}
    {bands(refl, 100)}
    {band > 0 ? <div style={{ position: 'absolute', left: -80, top: bandY - 30, width: W + 160, height: 60, background: `linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,${band}) 30%, rgba(255,255,255,${band}) 70%, rgba(255,255,255,0))`, filter: 'blur(20px)' }} /> : null}
  </AbsoluteFill>
);

/** Boş sergileme yüzeyi: ufuk H'de, üstü cam, altı koyu düzlem, tek ışık havuzu. */
export const Surface: React.FC<{ surfBlur: number; frontBlur: number; glow: number; lineOpacity: number }> = ({ surfBlur, frontBlur, glow, lineOpacity }) => (
  <AbsoluteFill>
    <div style={{ position: 'absolute', inset: 0, filter: surfBlur > 0 ? `blur(${surfBlur}px)` : undefined }}>
      <div style={{ ...fill, height: H_Y + 80, background: `linear-gradient(180deg, #141414 0%, ${DEEP} 100%)` }} />
      <div style={{ position: 'absolute', left: -80, top: H_Y, width: W + 160, height: H_PX - H_Y + 80, background: 'linear-gradient(180deg, #16191C 0%, #0F1113 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, opacity: glow, background: 'radial-gradient(ellipse 420px 120px at 540px 1260px, rgba(217,222,226,0.26), rgba(217,222,226,0) 100%)' }} />
      <div style={{ position: 'absolute', left: -80, top: H_Y - 1, width: W + 160, height: 3, background: `rgba(217,222,226,${lineOpacity})` }} />
    </div>
    <div style={{ position: 'absolute', inset: 0, filter: frontBlur > 0 ? `blur(${frontBlur}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 160, top: -80, width: 2, height: H_PX + 160, background: 'rgba(169,194,201,0.4)' }} />
      <div style={{ position: 'absolute', left: 136, top: -80, width: 24, height: H_PX + 160, background: 'linear-gradient(90deg, rgba(169,194,201,0), rgba(169,194,201,0.14))' }} />
      <div style={{ position: 'absolute', left: -1200, top: 200, width: 3000, height: 200, transform: 'rotate(30deg)', background: 'rgba(255,255,255,0.05)', filter: 'blur(20px)' }} />
    </div>
  </AbsoluteFill>
);

/** Metin bloğu arkasında yerel karartma (art-direction §4). */
export const Spot: React.FC<{ cx: number; cy: number; w?: number; h?: number }> = ({ cx, cy, w = 1000, h = 620 }) => (
  <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, background: 'radial-gradient(ellipse at 50% 50%, rgba(20,20,20,0.72) 0%, rgba(20,20,20,0) 70%)' }} />
);

/** Sabit gren + vinyet. Metinlerin ALTINDA durur. */
export const Texture: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <svg width={W} height={H_PX} style={{ position: 'absolute', left: 0, top: 0, opacity: 0.12, mixBlendMode: 'overlay' }}>
      <filter id="cc9grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={11} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#cc9grain)" />
    </svg>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(20,20,20,0) 45%, rgba(20,20,20,0.35) 100%)' }} />
  </AbsoluteFill>
);
