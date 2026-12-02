/**
 * C&C kit efektleri — opt-in, marka token'larına bağlı ince sarmalayıcılar (shared/fx üstünde).
 * Hiçbiri kendiliğinden uygulanmaz: SceneStack yalnız sahne/blok `texture` ve blok `transitionIn` verilince çizer;
 * PlaneStack ve hız/gecikme yardımcıları bileşen yazan tarafından çağrılır.
 * Kaynak/lisans: ../../shared/fx/THIRD_PARTY_NOTICES.md (video-shotcraft, Apache-2.0).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { InkBleed } from '../../shared/fx/InkBleed';
import { parallaxOffset, velocity } from '../../shared/fx/math';
import { SpeedBlur } from '../../shared/fx/SpeedBlur';
import { Grain, Vignette } from '../../shared/fx/texture';
import { ramp, toFrame } from '../../shared/timing';
import { P, surfaceColors, type Surface } from '../tokens';
import { EASE } from './motion';
import type { Texture, TransitionIn } from './types';

export { lagged, velocity, velocityAt, parallaxOffset } from '../../shared/fx/math';
export { SpeedBlur } from '../../shared/fx/SpeedBlur';
export { MarkerStroke } from '../../shared/fx/Marker';

/** Varsayılan ink-bleed süresi (sn). */
export const INK_BLEED_S = 0.8;

/**
 * Baskı dokusu: kâğıtta multiply gren + ink vinyet (lif/baskı hissi), ink zeminde overlay gren + koyu vinyet.
 * Gren durağandır (step büyük) — kaynaşan film greni değil, kâğıt lifi; hareket dikkat çekmez.
 */
export const PrintTexture: React.FC<{ surface: Surface; texture: Texture }> = ({ surface, texture }) => {
  const paper = surface === 'paper';
  return (
    <>
      {texture.vignette ? <Vignette color={P.ink} strength={texture.vignette} inner={paper ? 0.55 : 0.45} /> : null}
      {texture.grain ? <Grain opacity={texture.grain} step={1e6} blend={paper ? 'multiply' : 'overlay'} freq={paper ? 0.9 : 0.85} /> : null}
    </>
  );
};

/** Mürekkep rengi: gelen yüzeyin zemini; kök zeminle aynıysa (görünmez kenar) metin rengi. */
export const inkColorFor = (incoming: Surface, under: Surface): string =>
  incoming !== under ? surfaceColors(incoming).bg : surfaceColors(incoming).text;

/** Blok girişini mürekkep sızmasıyla açar (Sequence içinde; yerel kare 0'dan). */
export const InkBleedIn: React.FC<{ spec: TransitionIn; fps: number; surface: Surface; under: Surface; children: React.ReactNode }> = ({
  spec,
  fps,
  surface,
  under,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 0, toFrame(spec.seconds ?? INK_BLEED_S, fps));
  return (
    <InkBleed progress={p} origin={spec.origin} inkColor={inkColorFor(surface, under)} ease={EASE.arrive}>
      <AbsoluteFill>{children}</AbsoluteFill>
    </InkBleed>
  );
};

export type Plane = {
  /** Derinlik çarpanı: uzak ~0.35, orta ~0.7, yakın ~1.4; 0 = kadraja sabit. */
  depth: number;
  /** Yakın katmanda (depth > 1) hıza bağlı yönlü bulanıklık. */
  blur?: boolean;
  children: React.ReactNode;
};

/**
 * Çok katmanlı paralaks: tek sürüş eğrisi (`drive(frame)` px) × katman derinliği. Katmanlar dizideki sırayla
 * (ilk = en arka) üst üste. Yalnız transform; düzen değişmez.
 */
export const PlaneStack: React.FC<{ drive: (frame: number) => number; axis?: 'x' | 'y'; layers: Plane[] }> = ({ drive, axis = 'x', layers }) => {
  const frame = useCurrentFrame();
  const d = drive(frame);
  const v = velocity(drive, frame);
  return (
    <AbsoluteFill>
      {layers.map((l, i) => {
        const off = parallaxOffset(d, l.depth);
        const tr = axis === 'x' ? `translate3d(${off.toFixed(2)}px,0,0)` : `translate3d(0,${off.toFixed(2)}px,0)`;
        const lv = v * l.depth;
        const inner = l.blur && l.depth > 1 ? (
          <SpeedBlur vx={axis === 'x' ? lv : 0} vy={axis === 'y' ? lv : 0} amount={0.2} max={10}>
            {l.children}
          </SpeedBlur>
        ) : (
          l.children
        );
        return (
          <AbsoluteFill key={i} style={{ transform: tr }}>
            {inner}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
