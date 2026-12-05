/**
 * S01–S04 (f 0–529) · one continuous shelf composite on real material (art-direction §7, round 2). No paper bench.
 *  S01  n3 wide aisle (14 px) + real n4 rail lip + P1 `400 g` + T1 `$4`. Opening event f 0–36: foreground
 *       1.10 → 1.00, back plane 1.07 → 1.00 about T1's centre (easing_out), then a locked hold. Lime bracket on "price".
 *  S02  REA #7 on "Picture": ONLY the wide n3 plane drops (Easing.in cubic, 14 f, blur 14 → 30 px), revealing the
 *       real freezer wall of the same aisle (n3 recrop, 16 px, saturate 0.70). Lip, P1 and T1 do not move.
 *       Ink data strip rises under the lip (f 133–149); row A draws before "pack." Paper outline traces on "shape"/"tag".
 *  S03  REA #26: row A retracts 680 → 612 on "drops"; the vacated 68 px fills solid lime (G1). Odometer 400 → 360.
 *       Round 3: the wall plane alone translates +40 px (linear, f 251–378) for lateral parallax; foreground locked.
 *  S04  REA #26: row B draws to 875.6 (last 75.6 px lime) while G1 fills ash; counter ≈ +11% on "11";
 *       isolating push (foreground 1.06, back 1.04) about (838, 1420).
 *  →S05 REA #36f: G1 relights lime, the extension fills paper; camera scales into G1 (1 → 12, Easing.in exp, 18 f);
 *       Freezer.tsx opens through G1's rectangle.
 */
import React from 'react';
import { AbsoluteFill, interpolateColors, useCurrentFrame } from 'remotion';
import { P } from '../../../cost-culture/tokens';
import { DollarFour, Odometer, Pack, Tag } from './carriers';
import { EV, S02_IN, S03_IN, S04_IN, S05_IN } from './cues';
import { arrive, cam, colr, count, inCubic, inExp, labelIn, lerp, lin } from './motion';
import { AisleBack, Lip, P1_SHELF, scaleBox, T1_CENTRE, T1_SHELF, WallBack } from './Shelf';
import { BAR, EXT, G1_RECT, GAP, Strip } from './strip';
import { Bracket, Chip, Illustrative, mono } from './ui';
import type { ProdAssets, Rect } from './types';

/** S01 opening event: foreground/back-plane start scales (ratio 1.10/1.07 ≈ 1.028). */
export const OPEN = { fg: 0.1, bg: 0.07 } as const;
/** S04 isolating push about the point between the two bar ends. */
export const PUSH = { fg: 0.06, bg: 0.04, o: { x: 838, y: 1420 } } as const;
const G1_PUSHED = scaleBox(G1_RECT, 1 + PUSH.fg, PUSH.o); // centre ≈ (762, 1386)
/** S05 #36f: camera scales into G1's post-push centre, 1 → 12. */
export const ZOOM = { s: 11, o: { x: G1_PUSHED.x + G1_PUSHED.w / 2, y: G1_PUSHED.y + G1_PUSHED.h / 2 } } as const;

export const pushAt = (f: number, k: number): number => 1 + k * cam(f, EV.push[0], EV.push[1]);
export const zoomAt = (f: number): number => 1 + ZOOM.s * inExp(f, EV.zoom[0], EV.zoom[1]);
/** G1's rectangle in screen space at frame f (after push and zoom); the #36f mask starts from it. */
export const g1Screen = (f: number): Rect => scaleBox(scaleBox(G1_RECT, pushAt(f, PUSH.fg), PUSH.o), zoomAt(f), ZOOM.o);

/** 4 px paper outline, 8 px outside the silhouette, drawn on, then faded out over 12 f after it lands. */
const Trace: React.FC<{ box: Rect; f: number; span: readonly [number, number] }> = ({ box, f, span }) => {
  const p = arrive(f, span[0], span[1]);
  const fade = 1 - lin(f, span[1], span[1] + 12);
  if (p <= 0 || fade <= 0) return null;
  const pad = 8;
  const w = box.w + pad * 2;
  const h = box.h + pad * 2;
  const per = 2 * (w + h);
  return (
    <svg style={{ position: 'absolute', left: box.x - pad, top: box.y - pad, overflow: 'visible', opacity: fade }} width={w} height={h}>
      <rect x={0} y={0} width={w} height={h} rx={8} fill="none" stroke={P.paper} strokeWidth={4} strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
    </svg>
  );
};

export const Bench: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  // ---------- S01 opening event (real material): settle onto T1, then locked
  const o = arrive(f, EV.open0[0], EV.open0[1]);
  const fgOpen = lerp(o, 1 + OPEN.fg, 1);
  const bgOpen = lerp(o, 1 + OPEN.bg, 1);
  // ---------- S02 #7: only the wide plane drops
  const d = inCubic(f, EV.drop[0], EV.drop[1]);
  // ---------- strip
  const rise = arrive(f, EV.strip[0], EV.strip[1]);
  const qIn = arrive(f, EV.qbarIn[0], EV.qbarIn[1]);
  const retract = count(f, EV.retract[0], EV.retract[1]);
  const aW = BAR.w * qIn - GAP * retract;
  const odo = count(f, EV.odometer[0], EV.odometer[1]);
  // ---------- S04 per-gram, G1 ash; S05 relight (G1 lime, extension paper)
  const pg = count(f, EV.perGram[0], EV.perGram[1]);
  const bW = (BAR.w + EXT) * pg;
  const relight = lin(f, EV.relight[0], EV.relight[1]);
  const g1Dim = colr(f, EV.perGram[0], EV.perGram[1]) * (1 - relight);
  const g1Fill = interpolateColors(g1Dim, [0, 1], [P.lime, P.ash]);
  const extFill = interpolateColors(relight, [0, 1], [P.lime, P.paper]);
  const pct = Math.round(11 * pg);
  // ---------- camera (S04 push, S05 zoom)
  const fgPush = pushAt(f, PUSH.fg);
  const bgPush = pushAt(f, PUSH.bg);
  const zoom = zoomAt(f);
  const band = (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Odometer from="400" to="360" p={odo} size={60} color={P.ink} />
      <span style={{ ...mono(60, P.ink), lineHeight: 1 }}>&nbsp;g</span>
    </span>
  );
  const uiOut = 1 - lin(f, S05_IN, S05_IN + 6);
  const scale = (s: number): string | undefined => (Math.abs(s - 1) > 1e-5 ? `scale(${s.toFixed(4)})` : undefined);
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ZOOM.o.x}px ${ZOOM.o.y}px`, transform: scale(zoom) }}>
        {/* ---- back planes */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${PUSH.o.x}px ${PUSH.o.y}px`, transform: scale(bgPush) }}>
          {/* real freezer wall of the same aisle, already in place behind the wide plane */}
          {/* round 3: S03 lateral parallax, wall plane only, 0 → +40 px linear over f 251–378, then holds */}
          {f >= S02_IN ? <WallBack a={a} dx={a.aisleWall.anchors.parallaxX * lin(f, S03_IN, S04_IN)} /> : null}
          {/* wide aisle (S01); on "Picture" it drops away */}
          {f < EV.drop[1] ? (
            <div style={{ position: 'absolute', inset: 0, transform: d > 0 ? `translateY(${(1920 * d).toFixed(1)}px)` : undefined }}>
              <div style={{ position: 'absolute', inset: 0, transformOrigin: `${T1_CENTRE.x}px ${T1_CENTRE.y}px`, transform: scale(bgOpen) }}>
                <AisleBack a={a} blur={a.aisle.anchors.blur + 16 * d} />
              </div>
            </div>
          ) : null}
        </div>
        {/* ---- foreground: lip, strip, carriers (fixed shelf positions; no top-down view) */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${PUSH.o.x}px ${PUSH.o.y}px`, transform: scale(fgPush) }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: `${T1_CENTRE.x}px ${T1_CENTRE.y}px`, transform: scale(fgOpen) }}>
            <Lip a={a} />
            <Strip rise={rise} aW={aW} g1={retract > 0 ? { fill: g1Fill, left: BAR.x + aW } : null} bW={bW} extFill={extFill} />
            <Pack box={P1_SHELF} band={band} />
            <Tag box={T1_SHELF} face={<DollarFour k={1} />} />
            <Trace box={P1_SHELF} f={f} span={EV.traceP1} />
            <Trace box={T1_SHELF} f={f} span={EV.traceT1} />
          </div>
        </div>
      </div>
      {/* ---- HUD (not pushed) */}
      {f < S02_IN + 8 ? <Bracket box={scaleBox(T1_SHELF, fgOpen, T1_CENTRE)} p={arrive(f, EV.bracket[0], EV.bracket[1]) * (1 - lin(f, S02_IN, S02_IN + 6))} /> : null}
      <Illustrative p={uiOut} />
      <Chip p={labelIn(f, EV.odometer[1], EV.tenChip - 10)} left={72} top={262} pad="10px 20px">
        <span style={mono(46)}>400 g → 360 g</span>
      </Chip>
      <Chip p={labelIn(f, EV.tenChip, S05_IN)} left={72} top={262} pad="10px 20px">
        <span style={mono(46)}>−10% in the pack</span>
      </Chip>
      <Chip p={labelIn(f, EV.perGram[1], S05_IN)} left={72} top={334} pad="10px 20px">
        <span style={mono(46)}>
          ≈ +<span style={{ display: 'inline-block', minWidth: '1.2em', textAlign: 'right' }}>{pct}</span>% per gram
        </span>
      </Chip>
    </AbsoluteFill>
  );
};
