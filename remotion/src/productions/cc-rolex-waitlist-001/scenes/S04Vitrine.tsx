/**
 * S04 (kelime 31–39) — "vitrin camı": katmanlı vitrin (duvar 0.35 · yastık+saat+etiket 0.7 · cam+çerçeve 1.4),
 * PlaneStack dikey paralaks + (501, 1390) etrafında %5 itme. Sahne sonunda cam kenarları x 98 / 904'e oturur →
 * S05 DocumentHighlight kâğıdının kenarlarıyla eşleşen kesme (match cut).
 * Boş bölge: orta bant y 520–1215 (SerifEmphasis 5 satır ~533–1207); yansımalar yalnız cam kenarlarında.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { PlaneStack } from '../../../cost-culture/kit/fx';
import { lerp, motionAt } from '../../../cost-culture/kit/motion';
import { Cord, Counter, Cushion, Daytona, GlassPane, HangTag, MetalBar, rowPoint, Wall, type Bracelet, type Pose } from '../vectors';
import { D, Plate, Push, Svg, type SceneProps } from './common';

const PUSH = 1.05;
const ORIGIN = { x: 501, y: 1390 };
/** Sahne sonu cam kenarları (itme sonrası) = S05 kâğıt kenarları. Başlangıç kenarı itmenin tersinden. */
const GLASS_END = { x0: 98, x1: 904 };
const gx0 = ORIGIN.x - (ORIGIN.x - GLASS_END.x0) / PUSH;
const gx1 = ORIGIN.x + (GLASS_END.x1 - ORIGIN.x) / PUSH;
const POSE: Pose = { cx: 400, cy: 1330, R: 56, rot: 0 };
const BR: Bracelet = { up: 1, down: 2 };

export const S04Vitrine: React.FC<SceneProps> = (p) => {
  const f = useCurrentFrame();
  const m = motionAt(p.fps);
  const dur = p.end - p.start;
  const cam = (fr: number) => m.progInOut(fr, 0, dur);
  const push = lerp(cam(f), 1, PUSH);
  const tie = rowPoint(POSE, BR, 1, 1, 1);
  const hole = { x: 515, y: 1340 };

  return (
    <Plate surface="ink">
      <Push k={push} ox={ORIGIN.x} oy={ORIGIN.y}>
        <PlaneStack
          axis="y"
          drive={(fr) => lerp(cam(fr), 0, -24)}
          layers={[
            {
              depth: 0.35,
              children: (
                <Svg>
                  <Wall width={D.width} height={D.height} spot={{ cx: 400, cy: 1300, r: 560 }} />
                </Svg>
              ),
            },
            {
              depth: 0.7,
              children: (
                <Svg>
                  <Cushion cx={400} cy={1368} w={270} h={150} />
                  <Cord x1={tie.x} y1={tie.y} x2={hole.x} y2={hole.y} w={1.8} />
                  <Daytona pose={POSE} bracelet={BR} />
                  <HangTag x={hole.x} y={hole.y} W={80} rot={-12} />
                </Svg>
              ),
            },
            {
              depth: 1.4,
              blur: true,
              children: (
                <Svg>
                  <GlassPane x={gx0} y={250} w={gx1 - gx0} h={1210} />
                  <MetalBar x={gx0 - 20} y={250} w={20} h={1250} />
                  <MetalBar x={gx1} y={250} w={20} h={1250} />
                  <MetalBar x={gx0 - 20} y={1460} w={gx1 - gx0 + 40} h={40} />
                  <Counter x0={0} x1={D.width} top={1500} depth={26} bottom={D.height + 80} />
                </Svg>
              ),
            },
          ]}
        />
      </Push>
    </Plate>
  );
};
