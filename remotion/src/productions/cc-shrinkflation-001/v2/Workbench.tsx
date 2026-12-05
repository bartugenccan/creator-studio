/**
 * S02–S06 · 116–745 · one continuous plane stack (Acts I–II).
 *  S02  hard cut to the wide shelf: three-plane lateral truck (back −48, mid −108, rail −156 px over f116–330, camera ease).
 *  S03  P1 + T1 slide in as the foreground plane (f272–287), rows dim/blur behind; truck decelerates to a hold.
 *  S04  REA #7 (f387–402): the whole ink plate drops; the paper bench is revealed under the UNMOVED P1/T1.
 *  S05  REA #26: Q-bar W = 720 px = 400 g; odometer 400→360 g lands f531, bar retracts to 0.90 W; 72 px lime gap.
 *  S06  REA #36l isolation (f639) + 4 % push; P-bar W = $1.00/100 g extends to 1.111 W (80 px lime) on "11" (f682);
 *       REA #16 zoom-through the lime extension f735–744 into S07's lime band.
 */
import React from 'react';
import { AbsoluteFill, Easing, interpolateColors, Sequence, useCurrentFrame } from 'remotion';
import { P } from '../../../cost-culture/tokens';
import { StableText } from '../../../cost-culture/kit/Frame';
import { SourceStamp } from '../../../cost-culture/kit/blocks/SourceStamp';
import { withAlpha } from '../../../shared/color';
import { cue, EV, FPS, LEAD, S03_IN, S05_IN, S07_IN, W, WORDS } from './cues';
import { Carrier, Ground, h2, Illustrative, mono, Odometer, Reveal, serif, ShelfLip, ShelfRow } from './draw';
import { arrive, cam, colr, count, lerp, lin } from './motion';
import type { ProdAssets } from './types';

/** Bars share one scale: W = 720 px. Q-bar 400 g; P-bar $1.00 per 100 g. */
const BAR = { x: 112, w: 720, h: 56, qTop: 1250, pTop: 1370 } as const;
const GAP = BAR.w * 0.1; // 72 px = 40 g (exact)
const EXT = BAR.w / 9; // 80 px = 0.111 W (720 × 10/9 − 720)
const PUSH_ORIGIN = { x: BAR.x + BAR.w + EXT, y: BAR.pTop + BAR.h / 2 }; // (912, 1398)
const PUSH = 0.04;
/** Zoom-through origin = centre of the lime extension in pushed screen space (870.4, 1398). */
const ZOOM_ORIGIN = { x: PUSH_ORIGIN.x - (EXT / 2) * (1 + PUSH), y: PUSH_ORIGIN.y };
const HOLE = { x0: 72, x1: 930, y0: 1364, y1: 1500 };

// ---------------------------------------------------------------- Act I ink plate (S02–S03)
const RAIL = { y: 1160, x0: -240, pitch: 24, n: 72, cursorFrom: 96, cursorTo: 906 } as const;
const TRUCK = { back: -48, mid: -108, rail: -156 } as const;
const RAIL_SCALE = 1.01;

const ShelfPlate: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const tr = cam(f, EV.truck[0], EV.truck[1]);
  const dim = arrive(f, EV.slideIn[0], EV.slideIn[1]);
  const railX = TRUCK.rail * tr;
  // rail cursor: appears with the UK label, travels 2015 → 2017, turns paper when "usually" takes the lime
  const ukAt = cue(W.UK) + LEAD;
  const usuallyAt = cue(W.usually) + LEAD;
  const cx = lerp(cam(f, EV.cursor[0], EV.cursor[1]), RAIL.cursorFrom, RAIL.cursorTo);
  const cursorColor = interpolateColors(colr(f, usuallyAt, usuallyAt + 4), [0, 1], [P.lime, P.paper]);
  // "month": the rail tick nearest the resting cursor grows 12 px (rail at rest after the truck)
  const restRail = TRUCK.rail;
  // screen = 540 + s·(p − 540) + r  →  p = (screen − r − 540)/s + 540
  const kMark = Math.round(((RAIL.cursorTo - restRail - 540) / RAIL_SCALE + 540 - RAIL.x0) / RAIL.pitch);
  const monthAt = cue(W.month) + LEAD;
  const mark = arrive(f, monthAt, monthAt + 6);
  const usuallyLime = colr(f, usuallyAt, usuallyAt + 4);
  return (
    <AbsoluteFill>
      <Ground entry={a.groundActI} base={P.ink} />
      {/* back plane */}
      <AbsoluteFill style={{ transform: `translateX(${TRUCK.back * tr}px) scale(0.985)`, filter: `blur(${3 + 6 * dim}px)`, opacity: 0.45 - 0.2 * dim }}>
        <ShelfRow n={14} scale={0.2} baseY={860} x0={-40} gap={22} uid="s02-back" offset={5} />
        <ShelfLip y={860} h={26} />
      </AbsoluteFill>
      {/* mid plane: the sample */}
      <AbsoluteFill style={{ transform: `translateX(${TRUCK.mid * tr}px)`, filter: dim > 0 ? `blur(${6 * dim}px)` : undefined, opacity: 1 - 0.75 * dim }}>
        <ShelfRow n={12} scale={0.26} baseY={1080} x0={-20} gap={18} uid="s02-mid" />
      </AbsoluteFill>
      <ShelfLip y={1080} h={70} />
      {/* front plane: month rail (no figures) */}
      <AbsoluteFill style={{ transform: `translateX(${railX}px) scale(${RAIL_SCALE})` }}>
        <div style={{ position: 'absolute', left: RAIL.x0, top: RAIL.y, width: RAIL.pitch * (RAIL.n - 1), height: 1, backgroundColor: withAlpha(P.paper, 0.6) }} />
        {Array.from({ length: RAIL.n }, (_, k) => {
          const isMark = k === kMark;
          const h = 10 + (isMark ? 12 * mark : 0);
          return (
            <div
              key={k}
              style={{ position: 'absolute', left: RAIL.x0 + k * RAIL.pitch, top: RAIL.y, width: 1, height: h, backgroundColor: withAlpha(P.paper, isMark ? 0.45 + 0.55 * mark : 0.45) }}
            />
          );
        })}
      </AbsoluteFill>
      {f >= ukAt ? (
        <div style={{ position: 'absolute', left: cx - 6, top: RAIL.y - 14, width: 12, height: 28, backgroundColor: cursorColor, opacity: arrive(f, ukAt, ukAt + 10) }} />
      ) : null}
      {/* S02 labels */}
      <Reveal at={ukAt} out={S03_IN} box={{ left: 96, top: 256 }} style={h2(P.paper)}>
        UK · ONS SAMPLE
      </Reveal>
      <Reveal at={EV.cursor[0]} out={S03_IN} box={{ left: 96, top: 330 }} style={mono(96, P.paper)}>
        2015–2017
      </Reveal>
      {/* S03 labels */}
      <Reveal at={cue(W.size) + LEAD} box={{ left: 96, top: 256 }} style={h2(P.paper)}>
        Size changed.
      </Reveal>
      <Reveal at={cue(W.price2) + LEAD} box={{ left: 96, top: 336 }} style={h2(P.paper)}>
        Price <span style={{ ...serif(74, interpolateColors(usuallyLime, [0, 1], [P.paper, P.lime])), letterSpacing: 0 }}>usually</span> held.
      </Reveal>
      {/* C1 strip: enters with the UK label, persists through S03, leaves with the plate */}
      <Sequence from={ukAt} durationInFrames={EV.plateDrop[1] + 20 - ukAt} layout="none">
        <SourceStamp
          props={{ source: 'Source: ONS 2019 · C1', claimId: 'C1', variant: 'strip', plain: true, y: 1420 }}
          ctx={{ layout: 'vertical', surface: 'ink', duration: EV.plateDrop[1] + 20 - ukAt, absStart: ukAt, words: WORDS, fps: FPS, onMedia: false }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- carriers + Q-bar (S03–S06, bench plane)
const BenchObjects: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const slide = arrive(f, EV.slideIn[0], EV.slideIn[1]);
  const dx = -940 * (1 - slide);
  const flat = cam(f, EV.shadowSwap[0], EV.shadowSwap[1]);

  // Q1 content
  const q400At = cue(W.n400) + LEAD; // 482
  const sizeAt = cue(W.size) + LEAD; // 298
  const landAt = EV.roll2[1]; // 531
  let q1: React.ReactNode;
  if (f < q400At) {
    // blank rule: steps once on "size" (a mark that size changed); fades as the example's 400 g arrives
    const w = 284 - 32 * lin(f, sizeAt, sizeAt + 4);
    q1 = <div style={{ position: 'absolute', left: 20, top: 38, width: w, height: 4, backgroundColor: P.paper, opacity: 1 - lin(f, q400At - 6, q400At) }} />;
  } else {
    const roll = count(f, EV.roll2[0], EV.roll2[1]);
    q1 = (
      <span style={{ opacity: lin(f, q400At, q400At + 4) }}>
        <Odometer from="400" to="360" p={roll} size={68} cell={80} suffix=" g" color={f < landAt ? P.lime : P.paper} />
      </span>
    );
  }
  // T1 face: blank in the real-world act; "$4" stamps on "$4"
  const stampAt = cue(W.four) + LEAD; // 445
  const face =
    f >= stampAt ? (
      <span data-cc-tok="" style={{ ...mono(168, P.ink), display: 'inline-block', opacity: lin(f, stampAt, stampAt + 6), transform: `scale(${1.04 - 0.04 * arrive(f, stampAt, stampAt + 6)})` }}>
        $4
      </span>
    ) : null;

  // Q-bar (S05)
  const qd = arrive(f, EV.qbarDraw[0], EV.qbarDraw[1]);
  const qr = count(f, EV.roll2[0], EV.roll2[1]);
  const qRight = BAR.x + BAR.w * qd - GAP * qr;
  const gapFill = interpolateColors(colr(f, EV.isolate, EV.isolate + 10), [0, 1], [P.lime, withAlpha(P.ink, 0.18)]);

  return (
    <>
      <Carrier
        a={a}
        uid="bench"
        ground={flat > 0.5 ? 'paper' : 'ink'}
        standing={1 - flat}
        flat={flat}
        q1={q1}
        face={face}
        style={dx !== 0 ? { transform: `translateX(${dx}px)` } : undefined}
      />
      {f >= S05_IN ? (
        <>
          <div style={{ position: 'absolute', left: BAR.x, top: BAR.qTop, width: Math.max(0, qRight - BAR.x), height: BAR.h, backgroundColor: P.ink }} />
          <div style={{ position: 'absolute', left: BAR.x - 1, top: BAR.qTop - 24, width: 2, height: 20, backgroundColor: P.ink, opacity: qd }} />
          <div style={{ position: 'absolute', left: BAR.x + BAR.w - 1, top: BAR.qTop - 24, width: 2, height: 20, backgroundColor: P.ink, opacity: qd }} />
        </>
      ) : null}
      {f >= landAt ? (
        <div
          style={{ position: 'absolute', left: BAR.x + BAR.w - GAP, top: BAR.qTop, width: GAP, height: BAR.h, boxSizing: 'border-box', border: `2px solid ${P.ink}`, backgroundColor: gapFill }}
        />
      ) : null}
      <Reveal at={cue(W.ten) + LEAD} box={{ right: 1080 - (BAR.x + BAR.w), top: 1316 }} style={mono(46, P.ink)}>
        −10% product
      </Reveal>
    </>
  );
};

// ---------------------------------------------------------------- S06 price-per-gram bar (inside the isolation hole)
const PriceBar: React.FC = () => {
  const f = useCurrentFrame();
  const draw = arrive(f, EV.isolate, EV.isolate + 10);
  const ext = count(f, EV.counter[0], EV.counter[1]);
  const chipAt = EV.counter[1];
  const chip = arrive(f, chipAt, chipAt + 8);
  return (
    <>
      <div style={{ position: 'absolute', left: BAR.x, top: BAR.pTop, width: BAR.w * draw, height: BAR.h, backgroundColor: P.ink }} />
      <div style={{ position: 'absolute', left: BAR.x - 1, top: BAR.pTop + BAR.h + 4, width: 2, height: 20, backgroundColor: P.ink, opacity: draw }} />
      {f >= EV.counter[0] ? (
        <div style={{ position: 'absolute', left: BAR.x + BAR.w, top: BAR.pTop, width: EXT * ext, height: BAR.h, backgroundColor: P.lime }} />
      ) : null}
      {f >= chipAt ? (
        <div
          style={{
            position: 'absolute',
            right: 1080 - (BAR.x + BAR.w + EXT),
            top: BAR.pTop + BAR.h,
            height: 64,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: P.lime,
            clipPath: chip >= 1 ? undefined : `inset(0 0 ${(1 - chip) * 100}% 0)`,
          }}
        >
          <span data-cc-tok="" style={mono(46, P.ink)}>
            ≈ +11% per gram
          </span>
        </div>
      ) : null}
    </>
  );
};

const Scrim: React.FC = () => {
  const f = useCurrentFrame();
  const bg = withAlpha(P.paper, 0.65 * colr(f, EV.isolate, EV.isolate + 10));
  const r = (s: React.CSSProperties) => <div style={{ position: 'absolute', backgroundColor: bg, ...s }} />;
  return (
    <AbsoluteFill>
      {r({ left: -200, right: -200, top: -200, height: HOLE.y0 + 200 })}
      {r({ left: -200, right: -200, top: HOLE.y1, bottom: -200 })}
      {r({ left: -200, width: HOLE.x0 + 200, top: HOLE.y0, height: HOLE.y1 - HOLE.y0 })}
      {r({ left: HOLE.x1, right: -200, top: HOLE.y0, height: HOLE.y1 - HOLE.y0 })}
    </AbsoluteFill>
  );
};

/** HUD (not pushed, not scrimmed): ILLUSTRATIVE + the unit-price counter. Leaves with the zoom-through. */
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const v = 1 + 0.11 * count(f, EV.counter[0], EV.counter[1]);
  const approx = lin(f, EV.counter[1], EV.counter[1] + 4);
  return (
    <>
      <Illustrative color={P.ink} at={cue(W.illustrative) + LEAD} />
      <Reveal at={EV.isolate} box={{ left: 96, top: 300 }} style={mono(68, P.ink)}>
        $1.00 → <span style={{ opacity: approx }}>≈ </span>
        <StableText final="$1.11" align="right">
          ${v.toFixed(2)}
        </StableText>
        <span style={mono(46, P.ink)}> / 100 g</span>
      </Reveal>
    </>
  );
};

// ---------------------------------------------------------------- the stack
export const Workbench: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const pd = cam(f, EV.plateDrop[0], EV.plateDrop[1]);
  const push = 1 + PUSH * cam(f, EV.push[0], EV.push[1]);
  const zoom = 1 + 55 * Easing.in(Easing.cubic)(lin(f, EV.zoom[0], EV.zoom[1]));
  const stillAt = cue(W.still) + LEAD; // 439
  return (
    <AbsoluteFill style={{ transformOrigin: `${ZOOM_ORIGIN.x}px ${ZOOM_ORIGIN.y}px`, transform: zoom > 1 ? `scale(${zoom})` : undefined }}>
      <AbsoluteFill style={{ transformOrigin: `${PUSH_ORIGIN.x}px ${PUSH_ORIGIN.y}px`, transform: push > 1 ? `scale(${push})` : undefined }}>
        {f >= EV.plateDrop[0] ? <Ground entry={a.groundActII} base={P.paper} style={{ transform: `scale(${1.03 - 0.03 * pd})` }} /> : null}
        {/* back plane: STILL behind the pack */}
        <Reveal at={stillAt} rise={16} box={{ left: 0, width: 1002, top: 680, textAlign: 'center' }} style={{ ...serif(300, withAlpha(P.ink, 0.1)), lineHeight: 1 }}>
          STILL
        </Reveal>
        {f < EV.plateDrop[1] ? (
          <AbsoluteFill style={{ transform: pd > 0 ? `translateY(${1920 * pd}px)` : undefined }}>
            <ShelfPlate a={a} />
          </AbsoluteFill>
        ) : null}
        {f >= S03_IN ? <BenchObjects a={a} /> : null}
        {f >= EV.isolate ? <Scrim /> : null}
        {f >= EV.isolate ? <PriceBar /> : null}
      </AbsoluteFill>
      {f < S07_IN ? <Hud /> : null}
    </AbsoluteFill>
  );
};
