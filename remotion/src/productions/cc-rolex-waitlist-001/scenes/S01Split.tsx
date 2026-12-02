/**
 * S01 (kelime 0–6) — "bölünme": kordon kilidinden asılı TEK etiket, "two" (5) karesinde ikiye ayrılır.
 * Saat sağ üstte (12 solda, kurma kolu yukarıda), kordon kadrajı yatay keser. Kamera: sahne boyu %4 itme (saat merkezi).
 * Boş bölge: sol alt metin bandı (x ≤ ~730, y 680–1030) ve imza alanı (x 72–450, y 240–328).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SpeedBlur, velocity } from '../../../cost-culture/kit/fx';
import { lerp, motionAt } from '../../../cost-culture/kit/motion';
import { claspPoint, Cord, Daytona, HangTag, tagGeom, type Bracelet, type Pose } from '../vectors';
import { cueL, Plate, Push, Svg, type SceneProps } from './common';

const POSE: Pose = { cx: 620, cy: 480, R: 150, rot: -90 };
const BR: Bracelet = { up: 12, down: 5, claspAfter: 1 };
const TAG_W = 140;
const TAG_TOP = 880;
const X_ONE = 780;
const X_A = 700;
const X_B = 860;

export const S01Split: React.FC<SceneProps> = (p) => {
  const f = useCurrentFrame();
  const m = motionAt(p.fps);
  const dur = p.end - p.start;
  const push = lerp(m.progInOut(f, 0, dur), 1, 1.04);
  const tie = claspPoint(POSE, BR, -1);
  const g = tagGeom(TAG_W);
  const holeY = TAG_TOP + g.holeY;
  const splitAt = cueL(p, 5);
  const xA = (fr: number) => lerp(m.prog(fr, splitAt), X_ONE, X_A);
  const xB = (fr: number) => lerp(m.prog(fr, splitAt), X_ONE, X_B);
  // Etiket ipin doğrultusuna yarı yarıya hizalanır (ipe asılı ağırlık hissi; sıçrama yok).
  const lean = (hx: number) => (-Math.atan2(hx - tie.x, holeY - tie.y) * 180) / Math.PI * 0.5;
  const a = xA(f);
  const b = xB(f);

  return (
    <Plate surface="ink">
      <Push k={push} ox={POSE.cx} oy={POSE.cy}>
        <Svg>
          <Daytona pose={POSE} bracelet={BR} />
          <Cord x1={tie.x} y1={tie.y} x2={b} y2={holeY} />
          <Cord x1={tie.x} y1={tie.y} x2={a} y2={holeY} />
        </Svg>
        <SpeedBlur vx={velocity(xB, f)} amount={0.4} max={14}>
          <Svg>
            <HangTag x={b} y={holeY} W={TAG_W} rot={lean(b)} />
          </Svg>
        </SpeedBlur>
        <SpeedBlur vx={velocity(xA, f)} amount={0.4} max={14}>
          <Svg>
            <HangTag x={a} y={holeY} W={TAG_W} rot={lean(a)} />
          </Svg>
        </SpeedBlur>
      </Push>
    </Plate>
  );
};
