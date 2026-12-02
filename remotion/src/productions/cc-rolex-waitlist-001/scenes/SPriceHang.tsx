/**
 * S02 (kelime 7–14) ve S10 (kelime 95–102) — aynı yerleşim: saat üstte yatay (12 solda), kordondan inen ip kit
 * katmanındaki PriceTag'in deliğine bağlı. İp ucu PriceTag düşüş formülüyle (geom.priceTagDrop) aynı karede iner.
 * S02 — "ağırlık": etiket düşerken saat ipin çekişiyle sola-aşağı oturur (neden → sonuç, 3 kare gecikmeli).
 * S10 — "geri dönüş": saat durgun; delik etrafında %3 itme (ip ucu kit etiketinde sabit kalır).
 * Boş bölge: PriceTag kolonu (x 91–911, y ~576–1165), alt şerit (y 1420–1500, KineticCaption), üst şerit (y 240–300).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SpeedBlur, velocity } from '../../../cost-culture/kit/fx';
import { lerp, motionAt } from '../../../cost-culture/kit/motion';
import { Cord, Daytona, rowPoint, type Bracelet, type Pose } from '../vectors';
import { cueL, Plate, Push, Rig, Svg, type SceneProps } from './common';
import { priceTagDrop, priceTagHole } from './geom';

const POSE: Pose = { cx: 600, cy: 440, R: 100, rot: -90 };
const BR: Bracelet = { up: 18, down: 14 };
const PULL = { x: 26, y: -12 };

export const SPriceHang: React.FC<SceneProps & { mode: 'S02' | 'S10' }> = (p) => {
  const f = useCurrentFrame();
  const m = motionAt(p.fps);
  const dur = p.end - p.start;
  // S02: PriceTag landAtWord = 11 ("$17"). S10: PriceTag landAtWord/revealSeconds VERİLMEZ → kit varsayılanı 0.8 sn.
  const landLocal = p.mode === 'S02' ? cueL(p, 11) : m.s(0.8);
  const drop = (fr: number) => priceTagDrop(m, fr, landLocal);
  const hole = priceTagHole(drop(f));
  const lag = m.s(0.1);
  const pullX = (fr: number) => (p.mode === 'S02' ? (1 - drop(fr - lag)) * PULL.x : 0);
  const pullY = (fr: number) => (p.mode === 'S02' ? (1 - drop(fr - lag)) * PULL.y : 0);
  const dx = pullX(f);
  const dy = pullY(f);
  const anchor = rowPoint(POSE, BR, -1, 3, -1);
  const rest = priceTagHole(1);
  const push = p.mode === 'S10' ? lerp(m.progInOut(f, 0, dur), 1, 1.03) : 1;

  return (
    <Plate surface="ink">
      <Push k={push} ox={rest.x} oy={rest.y}>
        <Svg>
          <Cord x1={anchor.x + dx} y1={anchor.y + dy} x2={hole.x} y2={hole.y} w={2.6} />
        </Svg>
        <SpeedBlur vx={velocity(pullX, f)} vy={velocity(pullY, f)} amount={0.4} max={10}>
          <Rig tx={dx} ty={dy}>
            <Svg>
              <Daytona pose={POSE} bracelet={BR} />
            </Svg>
          </Rig>
        </SpeedBlur>
      </Push>
    </Plate>
  );
};
