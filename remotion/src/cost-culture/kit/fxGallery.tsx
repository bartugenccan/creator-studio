/**
 * CCKitFx — opt-in efekt araçlarının görsel doğrulama galerisi (dikey; her bölüm 3,5 sn). Prodüksiyon değildir.
 * 1 SpeedBlur + lagged gölge · 2 PlaneStack paralaks · 3 SerifEmphasis marker (ink) ·
 * 4 transitionIn ink-bleed → paper SerifEmphasis marker · 5 DataCard + texture (paper).
 * Tüm metin ve rakamlar ÖRNEKTİR — veri değildir.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { withAlpha } from '../../shared/color';
import { ramp, toFrame } from '../../shared/timing';
import { CCFontLoader, FONT } from '../fonts';
import { CC, P } from '../tokens';
import { lagged, PlaneStack, SpeedBlur, velocity } from './fx';
import { EASE, lerp } from './motion';
import { SceneStack } from './SceneStack';
import type { SceneList } from './types';

const fps = CC.motion.fps;
export const FX_SECTION = toFrame(3.5, fps);
export const FX_FRAMES = FX_SECTION * 5;
const SAMPLE = 'Sample — not data';

const Caption: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 260, textAlign: 'center', fontFamily: FONT.mono, fontSize: 30, color }}>{children}</div>
);

/** 1: kart soldan gelir, durur, sağa çıkar; hız → yönlü blur; gölge 3 kare geriden (lagged). */
const SpeedSection: React.FC = () => {
  const f = useCurrentFrame();
  const xAt = (t: number) => {
    const inP = EASE.arrive(ramp(t, 12, 20));
    const outP = EASE.exit(ramp(t, 68, 16));
    return lerp(inP, -900, 0) + lerp(outP, 0, 900);
  };
  const x = xAt(f);
  const sx = lagged(xAt, f, 3);
  const card: React.CSSProperties = { position: 'absolute', left: 540 - 320, top: 960 - 170, width: 640, height: 340, borderRadius: 18 };
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper }}>
      <div style={{ ...card, transform: `translate3d(${(sx + 18).toFixed(2)}px, 22px, 0)`, backgroundColor: withAlpha(P.ink, 0.18) }} />
      <SpeedBlur vx={velocity(xAt, f)} amount={0.3} max={24}>
        <div style={{ ...card, transform: `translate3d(${x.toFixed(2)}px,0,0)`, backgroundColor: P.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 96, color: P.ink }}>
          $4.85
        </div>
      </SpeedBlur>
      <Caption color={P.ink}>SpeedBlur · lagged · {SAMPLE}</Caption>
    </AbsoluteFill>
  );
};

const Row: React.FC<{ n: number; y: number; w: number; h: number; gap: number; color: string; border?: string }> = ({ n, y, w, h, gap, color, border }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ position: 'absolute', top: y, left: 60 + i * (w + gap), width: w, height: h, borderRadius: 12, backgroundColor: color, border }} />
    ))}
  </>
);

/** 2: tek sürüş eğrisi, üç derinlik (0.35 / 0.7 / 1.4); yakın katman hızla bulanır. */
const PlaneSection: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: P.paper }}>
    <PlaneStack
      drive={(t) => lerp(EASE.camera(ramp(t, 10, 70)), 0, -420)}
      layers={[
        { depth: 0.35, children: <Row n={9} y={520} w={120} h={220} gap={40} color={withAlpha(P.ink, 0.12)} /> },
        { depth: 0.7, children: <Row n={7} y={720} w={180} h={340} gap={50} color="transparent" border={`6px solid ${P.ink}`} /> },
        { depth: 1.4, blur: true, children: <Row n={4} y={1000} w={300} h={480} gap={80} color={P.lime} /> },
      ]}
    />
    <Caption color={P.ink}>PlaneStack · {SAMPLE}</Caption>
  </AbsoluteFill>
);

const S = FX_SECTION;
const SCENE: SceneList = {
  layout: 'vertical',
  surface: 'ink',
  durationInFrames: S * 3,
  blocks: [
    { kind: 'SerifEmphasis', surface: 'ink', start: 0, end: S, props: { lead: 'Sample line\nwith a', word: 'marker', underline: 'marker' } },
    {
      kind: 'SerifEmphasis',
      surface: 'paper',
      start: S,
      end: S * 2,
      transitionIn: { kind: 'ink-bleed', origin: [0.5, 0.45], seconds: 0.8 },
      props: { lead: 'Ink-bleed into\na paper', word: 'sample.', underline: 'marker' },
    },
    {
      kind: 'DataCard',
      surface: 'paper',
      start: S * 2,
      end: S * 3,
      texture: { grain: 0.1, vignette: 0.14 },
      props: { value: 4.85, decimals: 2, prefix: '$', label: 'Texture · sample', unit: 'per cup', source: SAMPLE, claimId: 'C-000' },
    },
  ],
};

export const KitFx: React.FC = () => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <Sequence from={0} durationInFrames={S} name="SpeedBlur" layout="none">
        <SpeedSection />
      </Sequence>
      <Sequence from={S} durationInFrames={S} name="PlaneStack" layout="none">
        <PlaneSection />
      </Sequence>
      <Sequence from={S * 2} durationInFrames={S * 3} name="SceneStack fx" layout="none">
        <SceneStack scene={SCENE} />
      </Sequence>
    </AbsoluteFill>
  </CCFontLoader>
);
