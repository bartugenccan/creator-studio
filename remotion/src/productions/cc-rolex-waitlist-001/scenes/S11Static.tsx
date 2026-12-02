/**
 * S11 (kelime 103–END) — "kapalı vitrin": önden, x = 501 eksenine simetrik durağan vitrin. Yastıkta yatay saat,
 * altında ipte etiket; cam kapalı. Kamera ve nesneler tamamen sabit (sahne < 3 sn, CC-02 sınırının altında).
 * Boş bölge: orta bant y 590–1150 (SerifEmphasis 4 satır ~601–1139).
 */
import React from 'react';
import { Cord, Counter, Cushion, Daytona, GlassPane, HangTag, MetalBar, tagGeom, toWorld, Wall, type Bracelet, type Pose } from '../vectors';
import { D, Plate, Svg, type SceneProps } from './common';

const CX = 501;
const POSE: Pose = { cx: CX, cy: 1300, R: 64, rot: -90 };
const BR: Bracelet = { up: 3, down: 3 };
const TAG_W = 72;
const GLASS = { x0: 124, x1: 878, y0: 286, y1: 1470 };

export const S11Static: React.FC<SceneProps> = () => {
  const caseBottom = toWorld(POSE, -104, 0);
  const g = tagGeom(TAG_W);
  const hole = { x: CX, y: caseBottom.y + 10 + g.holeY };
  return (
    <Plate surface="ink">
      <Svg>
        <Wall width={D.width} height={D.height} spot={{ cx: CX, cy: 1300, r: 560 }} />
        <Cushion cx={CX} cy={1335} w={330} h={150} />
        <Cord x1={caseBottom.x} y1={caseBottom.y} x2={hole.x} y2={hole.y} w={1.8} />
        <Daytona pose={POSE} bracelet={BR} />
        <HangTag x={hole.x} y={hole.y} W={TAG_W} />
        <GlassPane x={GLASS.x0} y={GLASS.y0} w={GLASS.x1 - GLASS.x0} h={GLASS.y1 - GLASS.y0} />
        <MetalBar x={GLASS.x0 - 28} y={250} w={28} h={1260} />
        <MetalBar x={GLASS.x1} y={250} w={28} h={1260} />
        <MetalBar x={GLASS.x0 - 28} y={250} w={GLASS.x1 - GLASS.x0 + 56} h={36} />
        <MetalBar x={GLASS.x0 - 28} y={GLASS.y1} w={GLASS.x1 - GLASS.x0 + 56} h={40} />
        <Counter x0={0} x1={D.width} top={GLASS.y1 + 40} depth={24} bottom={D.height + 40} />
      </Svg>
    </Plate>
  );
};
