/**
 * cc-costco-hot-dog-001 · V3 2D editorial opening (first 18 s only; test render outside gates, not production input).
 * Same script.v6 / estimated timeline / claim limits as V2; no 3D renders, no photos — vector illustration, editorial
 * type, mask/clip reveals, layered parallax camera, an animated cost bar. "SINCE 1985" is a fixed stamp (no year counter).
 * Scenes (word index): A cover w0 · B line w12 · C "Why?" w21 · D a few cents w22 · E bridge w43 → cut at 540.
 * Claims: C1 C2 C3. Illustrations are labelled; the cost bar carries no numbers.
 */
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { CCFontLoader } from '../../../cost-culture/fonts';
import { labelStyle, LimeFocus, monoStyle } from '../../../cost-culture/kit/Frame';
import { KineticCaption } from '../../../cost-culture/kit/blocks/KineticCaption';
import { SourceStamp } from '../../../cost-culture/kit/blocks/SourceStamp';
import { lerp, useMotion } from '../../../cost-culture/kit/motion';
import type { BlockContext } from '../../../cost-culture/kit/types';
import { P, type Surface } from '../../../cost-culture/tokens';
import { cueFrame, type Word } from '../../../shared/timing';
import { PriceTag, serifStyle } from '../v2/parts';
import { Coin, Conveyor, FOOD, HotDog, Sausage, SodaCup } from './vectors';

export type CostcoV3Props = { words: Word[]; tailSeconds: number; layout?: 'vertical' };
export const V3_FRAMES = 540;

const SCENES = [0, 12, 21, 22, 43] as const;
const SURF: Surface[] = ['paper', 'ink', 'paper', 'ink', 'paper'];

const Ctx = createContext<{ words: readonly Word[]; fps: number; abs0: number }>({ words: [], fps: 30, abs0: 0 });
const useAt = () => {
  const { words, fps, abs0 } = useContext(Ctx);
  return (i: number) => cueFrame(words, i, fps) - abs0;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const Price: React.FC<{ size: number; color: string; style?: React.CSSProperties }> = ({ size, color, style }) => (
  <div data-cc-tok="" style={{ ...monoStyle(size, color), fontWeight: 600, letterSpacing: '-0.05em', ...style }}>
    $1.50
  </div>
);

/* ---------------- A · cover: combo + frozen price ---------------- */
const A: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const cam = progInOut(f, 0, dur); // one slow camera move for the whole scene
  const zoom = lerp(cam, 1.0, 1.05);
  const e0 = s(0.2); // entrances start part-way so frame 0 already shows the hero
  const disc = progInOut(f + e0, 0, s(0.5));
  const dog = progInOut(f + e0, 0, s(0.45));
  const cup = progInOut(f + e0, s(0.15), s(0.45));
  const mustard = prog(f, at(2), s(0.7));
  const priceIn = progInOut(f + e0, 0, s(0.4));
  const punch = prog(f, at(9), s(0.12)) * (1 - prog(f, at(9) + s(0.12), s(0.25)));
  const band = prog(f, at(9) + s(0.08), underline);
  const stamp = prog(f, at(10), s(0.14));
  const par = (k: number) => `translateY(${-cam * 60 * k}px)`;
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 55%' }}>
        {/* back plane: lime colour field, masked open from its centre */}
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 600,
            width: 900,
            height: 900,
            borderRadius: 450,
            backgroundColor: P.lime,
            clipPath: `circle(${disc * 50}% at 50% 50%)`,
            transform: par(0.3),
          }}
        />
        {/* mid plane: soda cup rises behind the hot dog */}
        <SodaCup w={330} id="a-cup" style={{ left: 600, top: 560 + (1 - cup) * 260, opacity: clamp01(cup * 3), transform: `${par(0.6)} rotate(4deg)` }} />
        {/* front plane: hot dog slides in from the left */}
        <HotDog w={940} id="a-dog" mustard={mustard} style={{ left: 40 - (1 - dog) * 1000, top: 880, transform: `${par(1)} rotate(-4deg)` }} />
        {/* price: wipe reveal, then the lime band on "$1.50" */}
        <div style={{ position: 'absolute', left: 64, top: 318, clipPath: `inset(0 ${(1 - priceIn) * 100}% 0 0)`, transform: `scale(${1 + punch * 0.06})`, transformOrigin: '0 50%' }}>
          <LimeFocus surface="paper" size={250} progress={band}>
            <Price size={250} color={P.ink} />
          </LimeFocus>
        </div>
        <div style={{ position: 'absolute', left: 76, top: 584, ...labelStyle('vertical', P.ink), opacity: priceIn }}>U.S. hot dog + soda combo</div>
        {/* SINCE 1985: fixed stamp, never a changing year */}
        <div
          data-cc-tok=""
          style={{
            position: 'absolute',
            left: 76,
            top: 650,
            padding: '10px 20px',
            border: `5px solid ${P.ink}`,
            ...monoStyle(46, P.ink),
            fontWeight: 600,
            backgroundColor: P.paper,
            opacity: clamp01(stamp * 4),
            transform: `rotate(-5deg) scale(${lerp(stamp, 1.35, 1)})`,
          }}
        >
          SINCE 1985
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- B · the line ---------------- */
const B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut } = useMotion();
  const pan = progInOut(f, 0, dur);
  const cx = (k: number) => -pan * 140 * k; // camera pan with parallax factors
  const w = (i: number) => progInOut(f, at(i), s(0.3));
  const tag = prog(f, at(20) - s(0.1), s(0.35));
  const sway = Math.sin(f * 0.12) * 2.5 * tag;
  const back = (k: number) => 1180 - ((f * 3 + k * 320) % 1600);
  const front = (k: number) => ((f * 6 + k * 520) % 2080) - 520;
  const line = (txt: string, i: number, style: React.CSSProperties) => (
    <div style={{ overflow: 'hidden', paddingBottom: 18 }}>
      <div data-cc-tok="" style={{ ...style, transform: `translateY(${(1 - w(i)) * 110}%)` }}>
        {txt}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
      {/* back plane: a second line, smaller and dimmer, moving the other way */}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${cx(0.4)}px)`, opacity: 0.45 }}>
        <Conveyor x={-100} y={790} w={1500} h={34} shift={-f * 3} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Sausage key={k} w={220} id={`b-bs${k}`} style={{ left: back(k), top: 742 }} />
        ))}
      </div>
      {/* headline: masked line reveals on the spoken words */}
      <div style={{ position: 'absolute', left: 72, top: 300, transform: `translateX(${cx(0.2)}px)` }}>
        {line('its own', 13, { ...serifStyle(170, P.paper), lineHeight: 0.95 })}
        {line('factory.', 20, { ...serifStyle(170, P.lime), lineHeight: 0.95 })}
      </div>
      {/* front plane: the main line */}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${cx(1)}px)` }}>
        <Conveyor x={-200} y={1080} w={1700} h={64} shift={f * 6} />
        {[0, 1, 2, 3].map((k) => (
          <Sausage key={k} w={430} id={`b-fs${k}`} style={{ left: front(k) + 120, top: 984 }} />
        ))}
      </div>
      {/* the price waits at the end of the line */}
      <div style={{ position: 'absolute', left: 820, top: 1150, width: 3, height: 50 * tag, backgroundColor: P.ash }} />
      <PriceTag w={240} style={{ left: 712, top: 1196, opacity: tag, transform: `translateY(${(1 - tag) * -40}px) rotate(${sway - 7}deg)`, transformOrigin: '45% 0%' }} />
    </AbsoluteFill>
  );
};

/* ---------------- C · Why? ---------------- */
const C: React.FC = () => {
  const f = useCurrentFrame();
  const { s, prog } = useMotion();
  const p = prog(f, 0, s(0.2));
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper }}>
      <div style={{ position: 'absolute', left: 72, right: 150, top: 520, display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
        <div data-cc-tok="" style={{ ...serifStyle(340, P.ink), transform: `translateY(${(1 - p) * 60}%)` }}>
          Why?
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- D · a few cents of cost ---------------- */
const SEG = [230, 170, 150, 130, 120]; // illustrative proportions; the last one is "a few cents" (no values shown)
const BAR_X = 72;
const BAR_Y = 1150;
const BAR_H = 76;
const D: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const wipe = progInOut(f, 0, s(0.4));
  const cam = progInOut(f, 0, dur);
  const dog = progInOut(f, s(0.15), s(0.5));
  const cut = at(30);
  const split = progInOut(f, cut, s(0.25));
  const fall = Math.max(0, f - cut - s(0.15)) / 30;
  const keep = prog(f, at(41), underline);
  const total = SEG.reduce((a, b) => a + b, 0);
  let x = BAR_X;
  const segs = SEG.map((wd, k) => {
    const g = prog(f, s(0.35) + k * 4, s(0.3));
    const left = x;
    x += wd;
    return { left, wd, g, k };
  });
  const last = segs[segs.length - 1]!;
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden', clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
      {/* price: held, then locked in lime on "price down" */}
      <div style={{ position: 'absolute', left: 72, top: 300, ...labelStyle('vertical', P.ash) }}>Price</div>
      <div style={{ position: 'absolute', left: 64, top: 340, transform: `translateY(${-cam * 20}px)` }}>
        <Price size={210} color={keep > 0 ? P.lime : P.paper} />
        <div style={{ height: 10, marginTop: 14, width: 640 * keep, backgroundColor: P.lime }} />
      </div>
      {/* the product, mid plane */}
      <HotDog w={820} id="d-dog" style={{ left: 110, top: 660 + (1 - dog) * 80 - cam * 50, opacity: dog, transform: 'rotate(-3deg)' }} />
      {/* cost bar: segments build, the last one is cut off and falls as cents */}
      <div style={{ position: 'absolute', left: 72, top: BAR_Y - 52, ...labelStyle('vertical', P.ash), opacity: segs[0]!.g }}>Cost</div>
      {segs.slice(0, -1).map(({ left, wd, g, k }) => (
        <div
          key={k}
          style={{
            position: 'absolute',
            left,
            top: BAR_Y,
            width: wd - 6,
            height: BAR_H,
            backgroundColor: k % 2 ? '#6E6E6A' : P.ash,
            clipPath: `inset(0 ${(1 - g) * 100}% 0 0)`,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: last.left + split * 18,
          top: BAR_Y + fall * fall * 900,
          width: last.wd - 6,
          height: BAR_H,
          backgroundColor: FOOD.copper,
          clipPath: `inset(0 ${(1 - last.g) * 100}% 0 0)`,
          opacity: 1 - clamp01(fall * 4),
          transform: `rotate(${split * 6}deg)`,
        }}
      />
      {/* notch where the slice was */}
      <div style={{ position: 'absolute', left: last.left - 3, top: BAR_Y - 14, width: 5, height: BAR_H + 28, backgroundColor: P.lime, opacity: split }} />
      {[0, 1, 2].map((k) => {
        const t = Math.max(0, f - cut - s(0.12) - k * 3) / 30;
        if (t <= 0) return null;
        return (
          <Coin
            key={k}
            d={100}
            id={`d-c${k}`}
            style={{
              left: last.left + 4 + k * 34,
              top: BAR_Y + 10 + 820 * t * t,
              opacity: 1 - clamp01((t - 0.35) * 2.2),
              transform: `rotate(${t * (160 + k * 70) * (k % 2 ? -1 : 1)}deg)`,
            }}
          />
        );
      })}
      <div style={{ position: 'absolute', left: BAR_X + total + 6, top: BAR_Y, width: 0 }} />
    </AbsoluteFill>
  );
};

/* ---------------- E · bridge: paper opens from the price ---------------- */
const E: React.FC = () => {
  const f = useCurrentFrame();
  const { s, progInOut } = useMotion();
  const r = progInOut(f, 0, s(0.35));
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r * 130}% at 30% 22%)`, backgroundColor: P.paper }}>
      <div style={{ position: 'absolute', left: 72, top: 300, ...labelStyle('vertical', P.ink) }}>Price</div>
      <div style={{ position: 'absolute', left: 64, top: 320, transform: `scale(${lerp(Math.min(1, f / 19), 1, 1.35)})`, transformOrigin: '0 0' }}>
        <Price size={210} color={P.ink} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- captions + strips ---------------- */
type Cap = { from: number; to: number; groups: number[][]; surface: Surface };
const CAPTIONS: Cap[] = [
  { from: 0, to: 11, groups: [[0, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11]], surface: 'paper' },
  { from: 12, to: 20, groups: [[12, 13, 14, 15, 16, 17, 18, 19, 20]], surface: 'ink' },
  { from: 22, to: 42, groups: [[22, 23, 24, 25, 26], [27, 28, 29, 30, 31, 32, 33, 34, 35], [36, 37, 38, 39, 40, 41, 42]], surface: 'ink' },
  { from: 43, to: 52, groups: [[43, 44, 45, 46, 47, 48, 49, 50, 51, 52]], surface: 'paper' },
];
type Strip = { from: number; to: number; source: string; claimId: string; plain?: boolean; surface: Surface };

export const CostcoOpenV3: React.FC<CostcoV3Props> = ({ words }) => {
  const { fps } = useVideoConfig();
  const at = (i: number) => cueFrame(words, i, fps);
  const starts = SCENES.map((i) => at(i));
  const end = (k: number) => (k + 1 < starts.length ? starts[k + 1]! : V3_FRAMES);
  const ctxOf = (from: number, dur: number, surface: Surface): BlockContext => ({ layout: 'vertical', surface, duration: dur, absStart: from, words, fps, onMedia: false });
  const scenes: React.FC<{ dur: number }>[] = [A, B, () => <C />, D, () => <E />];
  const strips: Strip[] = [
    { from: 0, to: at(7), source: 'Costco Connection 9/25 · TODAY 4/26 · C1 C2', claimId: 'C1', plain: true, surface: 'paper' },
    { from: at(7), to: starts[1]!, source: 'Illustration · not a Costco photo', claimId: 'C1', plain: true, surface: 'paper' },
    { from: starts[1]!, to: starts[2]!, source: 'Illustration · not a Costco facility', claimId: 'C3', plain: true, surface: 'ink' },
    { from: starts[3]!, to: at(36), source: 'Richard Galanti, 2024', claimId: 'C3', surface: 'ink' },
    { from: at(36), to: starts[4]!, source: 'Illustrative · not Costco cost data', claimId: 'C3', plain: true, surface: 'ink' },
  ];
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.ink }}>
        {scenes.map((Scene, k) => {
          const from = starts[k]!;
          const dur = end(k) - from;
          return (
            <Sequence key={k} from={from} durationInFrames={dur} name={`V3-${'ABCDE'[k]}`}>
              <Ctx.Provider value={{ words, fps, abs0: from }}>
                <Scene dur={dur} />
              </Ctx.Provider>
            </Sequence>
          );
        })}
        {CAPTIONS.map((c, k) => {
          const from = at(c.from);
          const to = Math.min(V3_FRAMES, starts.find((x) => x > at(c.to)) ?? V3_FRAMES);
          return (
            <Sequence key={`c${k}`} from={from} durationInFrames={to - from} name={`cap${k}`}>
              <AbsoluteFill style={{ bottom: 4, height: undefined }}>
                <KineticCaption props={{ from: c.from, to: c.to, groups: c.groups, position: 'lower' }} ctx={ctxOf(from, to - from, c.surface)} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
        {strips.map((st, k) => (
          <Sequence key={`s${k}`} from={st.from} durationInFrames={st.to - st.from} name={`strip${k}`}>
            <SourceStamp props={{ source: st.source, claimId: st.claimId, variant: 'strip', plain: st.plain }} ctx={ctxOf(st.from, st.to - st.from, st.surface)} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </CCFontLoader>
  );
};
