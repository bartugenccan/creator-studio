/**
 * CC-009 V4 birleştirici: dört bölüm tek küresel karede çalışır (Sequence kaydırması yok; her bölüm kelime cue'larını doğrudan okur).
 * Bölüm geçişleri:
 *   1→2 (444–476) ip boyunca yukarı tilt: etiket I'in ipi belgeye çıkar (SpeedBlur vy).
 *   2→3 (792–814) kapıdan içeri zoom-through (Act2 içinde), Act3 karanlıktan çıkar.
 *   3→4 (1126–1152) sayfa kalkışı: kâğıt dünya yukarı kalkar, altında ink dünya.
 * Görseller: assets.json (defaultProps; --props ile değiştirilebilir).
 */
import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { CCFontLoader } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { velocity } from '../../../shared/fx/math';
import { SpeedBlur } from '../../../shared/fx/SpeedBlur';
import { Grain, Vignette } from '../../../shared/fx/texture';
import { Act1 } from './Act1';
import { Act2, V4Assets, ZOOM_THROUGH, PAN_DOWN } from './Act2';
import { Act3, EMERGE, PAGE_LIFT } from './Act3';
import { Act4, ACT4_IN } from './Act4';
import { Bed, Sfx } from './audio';
import { cue, W } from './cues';
import { ramp } from './motion';

const TILT = [446, 474] as const;

const tiltP = (x: number) => ramp(x, TILT[0], TILT[1], Easing.inOut(Easing.cubic));
const liftP = (x: number) => ramp(x, PAGE_LIFT[0], PAGE_LIFT[1], Easing.in(Easing.cubic));

export const V4: React.FC<V4Assets> = (props) => {
  const fr = useCurrentFrame();
  const t = tiltP(fr);
  const tVy = velocity((x) => 1920 * tiltP(x), fr);
  const l = liftP(fr);
  const lVy = velocity((x) => -2100 * liftP(x), fr);

  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
        {/* 4 (altta: sayfa kalkınca görünür) */}
        {fr >= ACT4_IN ? (
          <AbsoluteFill style={{ transform: `scale(${1.05 - 0.05 * l})` }}>
            <Act4 {...props} />
          </AbsoluteFill>
        ) : null}
        {/* 3 */}
        {fr >= EMERGE && fr < PAGE_LIFT[1] ? (
          <SpeedBlur vx={0} vy={lVy} amount={0.25} max={36}>
            <AbsoluteFill style={{ transformOrigin: '0 1920px', transform: `translateY(${-2100 * l}px) rotate(${-5 * l}deg)`, boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}>
              <Act3 {...props} />
            </AbsoluteFill>
          </SpeedBlur>
        ) : null}
        {/* 2 */}
        {fr >= TILT[0] - 2 && fr < ZOOM_THROUGH[1] && fr < EMERGE + 1 ? (
          <SpeedBlur vx={0} vy={tVy} amount={0.3} max={40}>
            <AbsoluteFill style={{ transform: `translateY(${-1920 * (1 - t)}px)` }}>
              <Act2 {...props} />
            </AbsoluteFill>
          </SpeedBlur>
        ) : null}
        {/* 1 */}
        {fr < TILT[1] + 2 ? (
          <SpeedBlur vx={0} vy={tVy} amount={0.3} max={40}>
            <AbsoluteFill style={{ transform: `translateY(${1920 * t}px)` }}>
              <Act1 {...props} />
            </AbsoluteFill>
          </SpeedBlur>
        ) : null}
        <Vignette color={P.ink} strength={0.5} inner={0.45} />
        <Grain opacity={0.05} />
      </AbsoluteFill>

      <Bed />
      {/* Bölüm 1 (proto-ref ile aynı olaylar, kareye çevrilmiş) */}
      <Sfx at={cue(W.daytona) - 12} file="sfx/whoosh-crash.wav" vol={0.32} />
      <Sfx at={cue(W.daytona) + 3} file="sub-hit.wav" vol={0.8} />
      <Sfx at={cue(W.two)} file="sfx/glass-slide.wav" vol={0.1} />
      <Sfx at={cue(W.prices) + 3} file="sfx/paper-slide.wav" vol={0.22} />
      <Sfx at={cue(W.prices) + 8} file="sfx/paper-slide.wav" vol={0.16} />
      <Sfx at={90} file="sfx/whoosh-pan.wav" vol={0.3} />
      <Sfx at={cue(W.n17) - 3} file="sfx/paper-slide.wav" vol={0.2} />
      <Sfx at={cue(W.n000)} file="sfx/tick.wav" vol={0.22} />
      <Sfx at={178} file="sfx/whoosh-pan.wav" vol={0.34} />
      <Sfx at={cue(W.second)} file="sfx/page-settle.wav" vol={0.16} />
      <Sfx at={cue(W.roughly)} file="sfx/tag-split.wav" vol={0.18} />
      <Sfx at={cue(W.double)} file="sfx/glass-tone.wav" vol={0.12} />
      <Sfx at={cue(W.white)} file="sfx/glass-tone.wav" vol={0.07} />
      {/* Bölüm 2 */}
      <Sfx at={TILT[0]} file="sfx/whoosh-pan.wav" vol={0.24} />
      <Sfx at={cue(W.y2021)} file="sfx/paper-slide.wav" vol={0.18} />
      <Sfx at={PAN_DOWN[0] - 2} file="sfx/whoosh-pan.wav" vol={0.26} />
      <Sfx at={cue(W.access) + 6} file="sfx/deck-set-down.wav" vol={0.3} />
      <Sfx at={ZOOM_THROUGH[0] - 2} file="sfx/whoosh-crash.wav" vol={0.28} />
      {/* Bölüm 3 */}
      <Sfx at={EMERGE + 2} file="sub-hit.wav" vol={0.45} />
      <Sfx at={cue(W.paper) - 4} file="sfx/paper-slide.wav" vol={0.24} />
      <Sfx at={cue(W.between)} file="sfx/tag-split.wav" vol={0.2} />
      <Sfx at={cue(W.another)} file="sfx/paper-slide.wav" vol={0.18} />
      <Sfx at={cue(W.estimate) + 6} file="sfx/deck-set-down.wav" vol={0.34} />
      {/* Bölüm 4 */}
      <Sfx at={PAGE_LIFT[0]} file="sfx/paper-slide.wav" vol={0.22} />
      <Sfx at={PAGE_LIFT[1] - 2} file="sfx/page-settle.wav" vol={0.14} />
      <Sfx at={cue(W.chosen)} file="sfx/glass-tone.wav" vol={0.13} />
    </CCFontLoader>
  );
};
