/**
 * S03 (kelime 15–30) — "2× büyüme": kit RatioTags (slotsuz, ratio 2) plakanın içinde; ortak askı bir ipte, ip
 * saatin kordon kilidine bağlı (kasa kadraj dışında, üstte). Giriş: taşıyıcı 90 px aşağı iner (arrive + SpeedBlur).
 * "double" (18): B etiketi aynı üst kenardan 2× uzar (kit grow, camera easing).
 * "estimated" (23) − 0.25 sn: taşıyıcı 0.44 ölçeğe küçülüp üst banda (askı y≈292) çekilir → orta bant DataCard'a boşalır.
 * Boş bölge: faz 1'de (kare 0 – ~76) yalnız üst şerit; faz 2'den sonra y 600–1500 (DataCard ~616–1124).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { RatioTags } from '../../../cost-culture/kit/blocks/RatioTags';
import { SpeedBlur, velocity } from '../../../cost-culture/kit/fx';
import { lerp, motionAt } from '../../../cost-culture/kit/motion';
import type { BlockContext } from '../../../cost-culture/kit/types';
import { braceletRows, Cord, Daytona, toWorld, type Bracelet, type Pose } from '../vectors';
import { cueL, Plate, Rig, Svg, type SceneProps } from './common';
import { ratioGeom } from './geom';

const RATIO = 2;
const K_SMALL = 0.44;
const RAIL_SMALL = 292;
const DESCENT = 90;

export const S03Grow: React.FC<SceneProps> = (p) => {
  const f = useCurrentFrame();
  const m = motionAt(p.fps);
  const dur = p.end - p.start;
  const g = ratioGeom(RATIO);
  const hanger: Pose = { cx: g.cx, cy: -140, R: 100, rot: 0 };
  const br: Bracelet = { up: 8, down: 3, claspAfter: 3 };
  const clasp = braceletRows(br).find((r) => r.clasp);
  const claspBottom = toWorld(hanger, 0, clasp ? clasp.y1 : 124);

  // "estimated" (23) − 0.25 sn: DataCard bu kelimede başlar; plaka orta bandı ondan önce boşaltır.
  const p2 = cueL(p, 23) - m.s(0.25);
  const p2d = m.s(0.5);
  const q = (fr: number) => m.progInOut(fr, p2, p2d);
  const drift = (fr: number) => lerp(m.progInOut(fr, p2 + p2d, Math.max(1, dur - p2 - p2d)), 0, 6);
  const kAt = (fr: number) => lerp(q(fr), 1, K_SMALL);
  const txAt = (fr: number) => lerp(q(fr), 0, g.cx - K_SMALL * g.cx);
  const tyAt = (fr: number) => lerp(q(fr), lerp(m.prog(fr, 0), -DESCENT, 0), RAIL_SMALL - K_SMALL * g.rail) + drift(fr);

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
      <SpeedBlur vx={velocity(txAt, f)} vy={velocity(tyAt, f)} amount={0.35} max={14}>
        <Rig tx={txAt(f)} ty={tyAt(f)} k={kAt(f)}>
          <Svg>
            <Cord x1={claspBottom.x} y1={claspBottom.y} x2={g.cx} y2={g.rail} w={3} />
            <Daytona pose={hanger} bracelet={br} />
          </Svg>
          <RatioTags
            ctx={ctx}
            props={{
              ratio: RATIO,
              showSplit: false,
              timing: { grow: { start: cueL(p, 18) / p.fps, dur: 0.8 } },
              exitFade: false,
            }}
          />
        </Rig>
      </SpeedBlur>
    </Plate>
  );
};
