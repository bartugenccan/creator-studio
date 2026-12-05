/**
 * The shelf world (S01–S04, S06, S09): real n3 aisle back plane + real n4 rail lip + T1/P1 carriers + ink data strip.
 *  S01–S04 are built in Bench.tsx (one continuous shelf composite, #7 drop of the wide plane, #26 ×2, #36f zoom).
 *  S06  hard cut on "For" to a new camera on the same aisle (n3 lower-left crop with the shoppers); rack 14 → 16 px;
 *       row A retracts on "smaller tub", G1 fills solid lime, P1 flicks to 360 g; #36b ↑ collision on T1; #16 zoom-through.
 *  S09  hard cut back to the S01 layers; changes: P1 reads 360 g, strip row A only (612 px) with solid-lime G1,
 *       G1 pulse peaking on "fewer", pull-back 1.06 → 1.00 (back plane 1.04 → 1.00), then hold.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { P } from '../../../cost-culture/tokens';
import { withAlpha } from '../../../shared/color';
import { DollarFour, Pack, Qty, Tag, tagK } from './carriers';
import { EV, S07_IN } from './cues';
import { arrive, cam, count, inCubic, labelIn, lerp, lin } from './motion';
import { BAR, GAP, Strip, STRIP } from './strip';
import { Chip, FULL, GRADE, Illustrative, mono, Photo, sans, serif } from './ui';
import type { ProdAssets, Rect } from './types';

// ---------------------------------------------------------------- fixed positions at camera 1.00 (art-direction §5)
export const LIP_OUT: Rect = { x: 0, y: 1172, w: 1080, h: 88 };
export const P1_SHELF: Rect = { x: 400, y: 742, w: 300, h: 430 };
export const T1_SHELF: Rect = { x: 150, y: 1186, w: 270, h: 150 };
export const T1_CENTRE = { x: T1_SHELF.x + T1_SHELF.w / 2, y: T1_SHELF.y + T1_SHELF.h / 2 }; // (285, 1261)

/** Scale a box about an origin (camera maths for things drawn in screen space). */
export const scaleBox = (b: Rect, s: number, o: { x: number; y: number }): Rect => ({
  x: o.x + (b.x - o.x) * s,
  y: o.y + (b.y - o.y) * s,
  w: b.w * s,
  h: b.h * s,
});

// ---------------------------------------------------------------- planes
/** n3 wide aisle with the vanishing point (S01/S09). Brand-safety floor 14 px, retail grade. */
export const AisleBack: React.FC<{ a: ProdAssets; blur?: number }> = ({ a, blur }) => {
  const e = a.aisle;
  if (!e.src) return null;
  const b = Math.max(14, blur ?? e.anchors.blur);
  return <Photo src={e.src} iw={e.w} ih={e.h} crop={e.anchors.crop} out={FULL} blur={b} overscanBlur={Math.max(b, e.anchors.blur)} grade={GRADE.retail} />;
};

/**
 * n3 right freezer wall of the same aisle (S02–S04). Floor 16 px, saturate 0.70 (quiets the red sign and coolers).
 * Height-fit plane placed at x `placeX` (round 3: crop widened 50 src px left); `dx` = S03 lateral parallax (0 → parallaxX).
 */
export const WallBack: React.FC<{ a: ProdAssets; dx?: number }> = ({ a, dx = 0 }) => {
  const e = a.aisleWall;
  if (!e.src) return null;
  const b = Math.max(16, e.anchors.blur);
  const c = e.anchors.crop;
  const out: Rect = { x: e.anchors.placeX + dx, y: 0, w: (c.w * FULL.h) / c.h, h: FULL.h };
  return (
    <Photo
      src={e.src}
      iw={e.w}
      ih={e.h}
      crop={c}
      out={out}
      blur={b}
      overscanBlur={b}
      grade={`saturate(${e.anchors.saturate}) contrast(1.04) brightness(0.98)`}
    />
  );
};

/**
 * The shelf lip (art-direction §7.0): the real n4 price rail, rotated by `rotateDeg` about the lip_quad centre so the
 * levelled `crop` starts exactly on the quad's top line. The Photo box clips hard at that line (no feather), so
 * nothing above the rail top is ever drawn. Top `sharpSrc` source px stay sharp; below that: `labelBlur` px blur,
 * `labelInk` ink multiply. Whole lip desaturated 25%. 24 px ink shadow below (35% → 0).
 */
export const Lip: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const L = a.n5.src ? a.n5 : a.rail;
  if (!L.src) return null;
  const { crop, rotateDeg, sharpSrc, labelBlur, labelInk } = L.anchors;
  const s = LIP_OUT.h / crop.h; // ≈0.3385 (height-fit)
  const sharpH = sharpSrc * s; // ≈20 output px
  const grade = 'saturate(0.75) contrast(1.04) brightness(0.98)';
  const bottomInset = 1920 - LIP_OUT.y - LIP_OUT.h;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: LIP_OUT.y + LIP_OUT.h,
          width: 1080,
          height: 24,
          background: `linear-gradient(${withAlpha(P.ink, 0.35)}, ${withAlpha(P.ink, 0)})`,
        }}
      />
      {/* sharp bare-rail band (hard top edge = rail-top line) */}
      <Photo src={L.src} iw={L.w} ih={L.h} crop={crop} out={LIP_OUT} rotateDeg={rotateDeg} grade={grade} />
      {/* label band: blurred + ink multiply, so no real price or brand is readable next to our $4 */}
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${(LIP_OUT.y + sharpH).toFixed(1)}px 0 ${bottomInset.toFixed(1)}px 0)` }}>
        <Photo src={L.src} iw={L.w} ih={L.h} crop={crop} out={LIP_OUT} rotateDeg={rotateDeg} grade={grade} blur={labelBlur} warm={false} />
        <div style={{ position: 'absolute', left: LIP_OUT.x, top: LIP_OUT.y, width: LIP_OUT.w, height: LIP_OUT.h, backgroundColor: P.ink, opacity: labelInk, mixBlendMode: 'multiply' }} />
      </div>
    </>
  );
};

// ---------------------------------------------------------------- S06 · the easier sell (#36b) → #16
const S06Back: React.FC<{ a: ProdAssets; blur: number }> = ({ a, blur }) => {
  const v = a.n7;
  const cap = a.aisleTight.anchors.blurRack;
  if (v.src) {
    // Optional footage slot (need n7). Same rack focus, same floor.
    const b = Math.min(cap, Math.max(v.anchors.blur, blur));
    return (
      <Photo
        src={v.src}
        iw={v.w}
        ih={v.h}
        crop={v.anchors.crop}
        out={FULL}
        blur={b}
        overscanBlur={cap}
        grade={GRADE.retail}
        video
        startFromFrames={Math.round(v.anchors.startFromSeconds * 30)}
      />
    );
  }
  const e = a.aisleTight;
  if (!e.src) return null;
  return <Photo src={e.src} iw={e.w} ih={e.h} crop={e.anchors.crop} out={FULL} blur={blur} overscanBlur={cap} grade={GRADE.retail} />;
};

export const S06: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const t = a.aisleTight.anchors;
  // rack focus 14 → 16 px (cap 16), carriers stay sharp
  const blur = Math.min(t.blurRack, lerp(cam(f, EV.rack6[0], EV.rack6[1]), Math.max(14, t.blur), t.blurRack));
  // row A retraction 680 → 612 on "smaller tub"; the vacated 68 px fills solid lime as the edge passes
  const retract = count(f, EV.retract6[0], EV.retract6[1]);
  const aW = BAR.w - GAP * retract;
  // P1 band flick 400 g → 360 g (3 f flip)
  const fl = lin(f, EV.flick[0], EV.flick[1]);
  const flipped = f >= EV.flick[0] + 1.5;
  const band = (
    <span style={{ display: 'inline-block', transform: `scaleY(${Math.abs(Math.cos(Math.PI * fl)).toFixed(3)})` }}>
      <Qty k={1} text={flipped ? '360 g' : '400 g'} />
    </span>
  );
  // #36b collision: the ↑ owns the lime while it is on the face; G1 drops to ash f785–800 and relights at f801.
  const arrowOn = f >= EV.arrowIn && f < EV.arrowDelete[1];
  const g1Fill = f >= EV.arrowIn && f < EV.g1Relight ? P.ash : P.lime;
  const tk = tagK(T1_SHELF);
  const typed = lin(f, EV.arrowIn, EV.arrowIn + 1.5); // 1.5 f per glyph
  const slide = arrive(f, EV.arrowSlide[0], EV.arrowSlide[1]);
  // recoil: eased 2 px bounce-back off the hard stop (deterministic half-sine, see implementation-notes §2)
  const rc = lin(f, EV.arrowRecoil[0], EV.arrowRecoil[1]);
  const recoil = rc <= 0 || rc >= 1 ? 0 : -2 * Math.sin(Math.PI * rc);
  const deleted = lin(f, EV.arrowDelete[0], EV.arrowDelete[1]) >= 1;
  // `$4` is centred (≈115 px wide at tk 1); the ↑ chip (≈50 px) starts 8 px right of it and slides to the face's inner edge.
  const slideMax = Math.max(0, T1_SHELF.w / 2 - (57.6 + 8 + 50.4 + 6) * tk);
  const face = (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <DollarFour k={tk} />
      {arrowOn && typed > 0 && !deleted ? (
        <span
          style={{
            position: 'absolute',
            left: '100%',
            marginLeft: 8 * tk,
            opacity: typed,
            top: '50%',
            transform: `translate(${(slide * slideMax + recoil).toFixed(2)}px, -50%)`,
            backgroundColor: P.lime,
            padding: `0 ${6 * tk}px`,
            ...mono(64 * tk, P.ink),
            lineHeight: 1.1,
          }}
        >
          ↑
        </span>
      ) : null}
    </div>
  );
  // #16 zoom-through T1's blank paper (origin: T1 local 78%, 50%); Sequence switch at f824.
  const zs = 1 + 9 * inCubic(f, EV.zoomThrough[0], EV.zoomThrough[1]);
  const zo = { x: T1_SHELF.x + 0.78 * T1_SHELF.w, y: T1_SHELF.y + 0.5 * T1_SHELF.h };
  const wash = lin(f, EV.zoomThrough[1] - 4, EV.zoomThrough[1]);
  const pEasy = labelIn(f, EV.easier, S07_IN - 6);
  const uiOut = 1 - lin(f, S07_IN, S07_IN + 3);
  const credit = Math.min(arrive(f, EV.rack6[0], EV.rack6[0] + 10), uiOut);
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <S06Back a={a} blur={blur} />
      <Lip a={a} />
      <Strip
        aW={aW}
        g1={f >= EV.retract6[0] ? { fill: g1Fill, left: BAR.x + aW } : null}
        rowB={
          credit > 0 ? <span style={{ ...mono(30, P.ash), fontWeight: 400, lineHeight: '34px', opacity: credit }}>Photo: Pokemonprime · CC BY 4.0</span> : null
        }
      />
      <Pack box={P1_SHELF} band={band} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${zo.x}px ${zo.y}px`, transform: zs > 1 ? `scale(${zs.toFixed(4)})` : undefined }}>
        <Tag box={T1_SHELF} face={face} />
      </div>
      {/* x 620–900, y 636–700: clears P1's lid (y 742) by 42 px; right edge pinned to 900 so it never passes the safe box */}
      <Chip p={pEasy} right={900} top={636} pad="7px 20px">
        <span style={sans(46)}>easier sell</span>
      </Chip>
      <Illustrative p={uiOut} />
      {wash > 0 ? <AbsoluteFill style={{ backgroundColor: P.paper, opacity: wash }} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S09 · bookend
export const S09: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const pull = cam(f, EV.pull[0], EV.pull[1]);
  const fg = lerp(pull, 1.06, 1);
  const bg = lerp(pull, 1.04, 1);
  const o = T1_CENTRE;
  const tk = tagK(T1_SHELF);
  // G1 pulse 1.00 → 1.12 → 1.00, outline 2 → 4 → 2 px, peak on "fewer" (f1025)
  const pp = lin(f, EV.pulse[0], EV.pulse[1]);
  const tri = pp <= 0 || pp >= 1 ? 0 : 1 - Math.abs(2 * pp - 1);
  const pSerif = labelIn(f, EV.serif);
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${o.x}px ${o.y}px`, transform: `scale(${bg.toFixed(4)})` }}>
        <AisleBack a={a} />
      </div>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${o.x}px ${o.y}px`, transform: `scale(${fg.toFixed(4)})` }}>
        <Lip a={a} />
        <Strip h={STRIP.hRowA} aW={BAR.w - GAP} g1={{ fill: P.lime, scale: 1 + 0.12 * tri, outline: 2 + 2 * tri }} />
        <Pack box={P1_SHELF} band={<Qty k={1} text="360 g" />} />
        <Tag box={T1_SHELF} face={<DollarFour k={tk} />} />
      </div>
      <Illustrative p={1} />
      {/* x 72–≤912, y 400–520: 88 px (96 px estimated ≈ 850 px wide > 840 rule) */}
      <Chip p={pSerif} left={72} top={400} pad="14px 22px">
        <span style={serif(88, P.paper)}>Same $4. Fewer bites.</span>
      </Chip>
    </AbsoluteFill>
  );
};
