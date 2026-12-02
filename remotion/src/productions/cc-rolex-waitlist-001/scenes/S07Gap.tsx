/**
 * S07–S09 (kelime 64–94, tek sürekli plaka; 70 halüsinasyon, bağlanmaz) — kit RatioTags (slotsuz, ratio 2,
 * showDetach) 0.6 ölçekle alt banda taşınmış; A01 solda A etiketinin yanında, A05 kontur saat sağda.
 * S07: ilk karede S06 camı (x 98–904) önde; sola kayıp çekilir (camera easing + SpeedBlur). "economic" (68):
 *      fark parçası lime ile dolar (kit gap).
 * S08: "gap" (74): parça kopar ve A'nın yanına asılır (kit detach); aynı anda taşıyıcı 192 px aşağı kayar → parça
 *      ekranda neredeyse aynı yükseklikte kalır, B gövdesi kadrajdan çıkar. "≈" (data-cc-tok) A ile parça arasında.
 *      "another" (84) − 0.4 sn: parça kontura döner (kit outline; lime "another" altı çizgisinden önce biter),
 *      "another" (84): kontur Daytona 1.0 sn'de çizilerek gelir.
 * S09: "That's" (88): A01 sola çıkar (SpeedBlur); kontur saat etrafında %8 makro itme.
 * Boş bölge: S07 y 690–1070 (DepthHeadline), S08 y 455–1285 (SerifEmphasis 6 satır), S09 y 520–1215.
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { RatioTags } from '../../../cost-culture/kit/blocks/RatioTags';
import { displayStyle } from '../../../cost-culture/kit/Frame';
import { SpeedBlur, velocity } from '../../../cost-culture/kit/fx';
import { EASE, lerp, motionAt } from '../../../cost-culture/kit/motion';
import type { BlockContext } from '../../../cost-culture/kit/types';
import { P } from '../../../cost-culture/tokens';
import { ramp } from '../../../shared/timing';
import { Daytona, GhostDaytona, type Bracelet, type Pose } from '../vectors';
import { cueL, Plate, Push, Rig, Svg, type SceneProps } from './common';
import { ratioGeom } from './geom';
import { VitrineGlassFront } from './S05S06';

const RATIO = 2;
const K = 0.6;
const Y_RAIL_S07 = 1090;
const Y_RAIL_S08 = 1282;
const HERO_X = 170;
const GHOST_X = 830;
const WATCH_R = 80;
const HERO_EXIT = 360;
const GLASS_TRAVEL = 1000;
const HERO_BR: Bracelet = { up: 6, down: 1 };
const GHOST_BR: Bracelet = { up: 1, down: 6 };

export const S07Gap: React.FC<SceneProps> = (p) => {
  const f = useCurrentFrame();
  const m = motionAt(p.fps);
  const dur = p.end - p.start;
  const g = ratioGeom(RATIO);
  const tx = g.cx - K * g.cx;

  // S08 kaydırma "gap" (74) ile, kit detach ile aynı kare ve süre.
  const gapAt = cueL(p, 74);
  const yRail = (fr: number) => lerp(m.progInOut(fr, gapAt, m.s(0.6)), Y_RAIL_S07, Y_RAIL_S08);
  const tyAt = (fr: number) => yRail(fr) - K * g.rail;
  const ty = tyAt(f);

  // Saatler taşıyıcı (k=1) koordinatında; ekranda R = WATCH_R.
  const cy = g.tagTop + g.H * 0.45;
  const hero: Pose = { cx: (HERO_X - tx) / K, cy, R: WATCH_R / K, rot: -90 };
  const ghost: Pose = { cx: (GHOST_X - tx) / K, cy, R: WATCH_R / K, rot: -90 };

  const anotherAt = cueL(p, 84);
  const outlineAt = anotherAt - m.s(0.4) - 1;
  const ghostP = EASE.color(ramp(f, anotherAt, m.s(1.0)));

  const s09 = cueL(p, 88);
  const heroDx = (fr: number) => -lerp(m.progInOut(fr, s09, m.s(0.5)), 0, HERO_EXIT);
  const push = lerp(m.progInOut(f, s09, Math.max(1, dur - s09)), 1, 1.08);
  const ghostScreenY = Y_RAIL_S08 + K * (cy - g.rail);

  const glassStart = m.s(0.1);
  const glassDur = m.s(0.4);
  const glassX = (fr: number) => -lerp(m.progInOut(fr, glassStart, glassDur), 0, GLASS_TRAVEL);

  const ctx: BlockContext = {
    layout: 'vertical',
    surface: 'ink',
    duration: dur,
    absStart: p.start,
    words: p.words,
    fps: p.fps,
    onMedia: false,
  };

  return (
    <Plate surface="ink">
      <Push k={push} ox={GHOST_X} oy={ghostScreenY}>
        <SpeedBlur vx={0} vy={velocity(tyAt, f)} amount={0.25} max={8}>
          <SpeedBlur vx={velocity(heroDx, f)} amount={0.4} max={18}>
            <Rig tx={tx + heroDx(f)} ty={ty} k={K}>
              <Svg>
                <Daytona pose={hero} bracelet={HERO_BR} />
              </Svg>
            </Rig>
          </SpeedBlur>
          <Rig tx={tx} ty={ty} k={K}>
            <RatioTags
              ctx={ctx}
              props={{
                ratio: RATIO,
                showDetach: true,
                timing: {
                  gap: { start: cueL(p, 68) / p.fps, dur: 0.4 },
                  detach: { start: gapAt / p.fps, dur: 0.6 },
                  outline: { start: outlineAt / p.fps, dur: 0.4 },
                },
                labels: {
                  between: (
                    <span data-cc-tok="" style={displayStyle(120, P.paper, 1)}>
                      ≈
                    </span>
                  ),
                },
                exitFade: false,
              }}
            />
            <Svg>
              <GhostDaytona pose={ghost} bracelet={GHOST_BR} p={ghostP} color={P.ash} px={2.6 / K} />
            </Svg>
          </Rig>
        </SpeedBlur>
      </Push>
      {f < glassStart + glassDur + 1 ? (
        <SpeedBlur vx={velocity(glassX, f)} amount={0.3} max={24}>
          <Svg>
            <g transform={`translate(${glassX(f)} 0)`}>
              <VitrineGlassFront />
            </g>
          </Svg>
        </SpeedBlur>
      ) : null}
    </Plate>
  );
};
