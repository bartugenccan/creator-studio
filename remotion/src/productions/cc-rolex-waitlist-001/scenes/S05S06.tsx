/**
 * S05 (kelime 40–54) — belge: plaka yalnız kâğıt zemin + baskı dokusu. Kit DocumentHighlight kendi kâğıt zeminiyle
 * plakayı tümüyle örter; burada çizim yoktur (kesme S04 cam kenarı x 98/904 → belge kenarı).
 *
 * S06 (kelime 55–63) — "ağırlıklı iniş": tezgâh hizasında kapalı vitrin (cam x 98–904 = S05 kâğıt kenarı, geri eşleşen
 * kesme). Camın arkasında yastıkta saat + küçük etiket; camın ÖNÜNDE tezgâha para destesi iner, temas karesi
 * "money" (60) kelimesinin BİTİŞİ. Kamera sabit; cam hiç açılmaz (para erişim satın almaz).
 * Boş bölge: orta bant y 520–1215 (SerifEmphasis ~533–1207).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SpeedBlur, velocity } from '../../../cost-culture/kit/fx';
import { lerp, motionAt } from '../../../cost-culture/kit/motion';
import { clamp01, Cord, Counter, Cushion, Daytona, GlassPane, HangTag, MetalBar, MoneyStack, rowPoint, Wall, type Bracelet, type Pose } from '../vectors';
import { P } from '../../../cost-culture/tokens';
import { cueEndL, D, Plate, Svg, type SceneProps } from './common';

export const S05Paper: React.FC<SceneProps> = () => <Plate surface="paper" />;

/** S06 ve S07'nin ilk karesi aynı cam: x 98–904, y 260–1440, yan dikmeler. */
export const VITRINE_GLASS = { x: 98, y: 260, w: 806, h: 1180 } as const;
export const VitrineGlassFront: React.FC = () => (
  <>
    <GlassPane x={VITRINE_GLASS.x} y={VITRINE_GLASS.y} w={VITRINE_GLASS.w} h={VITRINE_GLASS.h} />
    <MetalBar x={VITRINE_GLASS.x - 20} y={VITRINE_GLASS.y} w={20} h={VITRINE_GLASS.h} />
    <MetalBar x={VITRINE_GLASS.x + VITRINE_GLASS.w} y={VITRINE_GLASS.y} w={20} h={VITRINE_GLASS.h} />
  </>
);

const POSE: Pose = { cx: 255, cy: 1330, R: 62, rot: 0 };
const BR: Bracelet = { up: 1, down: 1 };
const COUNTER_TOP = 1440;
const MONEY = { x: 560, base: 1468, w: 300, h: 110 };
const DROP = 120;

export const S06Money: React.FC<SceneProps> = (p) => {
  const f = useCurrentFrame();
  const m = motionAt(p.fps);
  const contact = cueEndL(p, 60);
  const q = (fr: number) => m.prog(fr, contact - m.enter, m.enter);
  const yOff = (fr: number) => lerp(q(fr), -DROP, 0);
  const land = q(f);
  const tie = rowPoint(POSE, BR, 1, 0, 1);
  const hole = { x: 372, y: 1372 };

  return (
    <Plate surface="ink">
      <Svg>
        <Wall width={D.width} height={D.height} spot={{ cx: 255, cy: 1280, r: 480 }} />
        <Cushion cx={262} cy={1395} w={250} h={90} />
        <Cord x1={tie.x} y1={tie.y} x2={hole.x} y2={hole.y} w={1.8} />
        <Daytona pose={POSE} bracelet={BR} />
        <HangTag x={hole.x} y={hole.y} W={64} rot={-10} />
        <VitrineGlassFront />
        <Counter x0={0} x1={D.width} top={COUNTER_TOP} depth={30} bottom={D.height + 40} />
        {/* Temas gölgesi tezgâhta sabit; deste yaklaştıkça genişler/koyulaşır (iniş = neden, gölge = sonuç). */}
        {land > 0 ? (
          <ellipse
            cx={MONEY.x + MONEY.w / 2 + 18}
            cy={MONEY.base + 4}
            rx={(MONEY.w / 2 + 30) * (0.6 + 0.4 * land)}
            ry={14 * (0.5 + 0.5 * land)}
            fill={P.ink}
            opacity={0.6 * land}
          />
        ) : null}
      </Svg>
      {land > 0 ? (
        <SpeedBlur vx={0} vy={velocity(yOff, f)} amount={0.4} max={16}>
          <Svg>
            <g transform={`translate(0 ${yOff(f)})`} opacity={clamp01(land * 2.5)}>
              <MoneyStack x={MONEY.x} base={MONEY.base} w={MONEY.w} h={MONEY.h} shadow={0} />
            </g>
          </Svg>
        </SpeedBlur>
      ) : null}
    </Plate>
  );
};
