/**
 * S05 · f 525–689 · the study (REA #36f entry). Real freezer case (n4), labelled "Representative photo".
 *  Entry: the freezer opens through G1's rectangle (the 40 g gap) while the bench camera scales into it; full frame f 529.
 *  Plane A (foreground side wall + door frame, cut-out polygon, scale 1.03) · Plane B (tub rows, 1.00 → 1.015 drift).
 *  Rack focus on "buyers": frame 0 → 16 px, tubs 28 → 14 px (brand-safety floor; tubs never sharper than 14 px).
 *  Round 3: plane C (bare rail top edge, hard mask, no tags/digits) racks 8 → 0 px, so the focus lands on something
 *  sharp; "PRICE ↑ · bigger reaction" sits on that rail with its lime underline as the rail edge.
 *  No T1/P1 and no illustrative figure here. Chips are typographic only (direction, no magnitude).
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { P } from '../../../cost-culture/tokens';
import { withAlpha } from '../../../shared/color';
import { g1Screen } from './Bench';
import { EV, S06_IN } from './cues';
import { arrive, cam, labelIn, lerp, lin } from './motion';
import { Chip, Credit, FULL, GRADE, mono, photoScale, Photo, sans } from './ui';
import type { ProdAssets, Pt, Rect } from './types';

/**
 * Plane A's only interior edge is the diagonal framePolygon[1] → [2] (its other edges are the crop's own edges), so the
 * cut-out is a linear-gradient mask perpendicular to that line: opaque on the polygon side, `feather` px soft edge.
 * Pure CSS gradient (no URL). Coordinates follow <Photo>'s mapping (cover fit + the same blur overscan).
 */
/** Source px → output px for a full-frame <Photo> of `crop` (cover fit + the same blur overscan as <Photo>). */
const planeMap = (crop: Rect, iw: number, ih: number, overscanBlur: number): { X: (x: number) => number; Y: (y: number) => number } => {
  // same overscan as <Photo> (crop touches the file's top and bottom edge)
  const s0 = photoScale(crop, FULL);
  const need = 2 * overscanBlur;
  const my = Math.min(crop.y, ih - crop.y - crop.h) * s0;
  const mx = Math.min(crop.x, iw - crop.x - crop.w) * s0;
  const kx = mx < need ? (FULL.w + 2 * (need - Math.max(0, mx))) / FULL.w : 1;
  const ky = my < need ? (FULL.h + 2 * (need - Math.max(0, my))) / FULL.h : 1;
  const s = s0 * Math.max(1, kx, ky);
  const cx = crop.x + crop.w / 2;
  const cy = crop.y + crop.h / 2;
  return { X: (x: number): number => FULL.w / 2 + (x - cx) * s, Y: (y: number): number => FULL.h / 2 + (y - cy) * s };
};

const diagonalMask = (p0: Pt, p1: Pt, crop: Rect, iw: number, ih: number, overscanBlur: number, feather: number): string => {
  const { X, Y } = planeMap(crop, iw, ih, overscanBlur);
  const ax = X(p0.x);
  const ay = Y(p0.y);
  const dx = X(p1.x) - ax;
  const dy = Y(p1.y) - ay;
  const len = Math.hypot(dx, dy);
  // outward normal (towards +x, away from the polygon interior on the left)
  let ux = dy / len;
  let uy = -dx / len;
  if (ux < 0) {
    ux = -ux;
    uy = -uy;
  }
  // CSS angle: direction (sin θ, −cos θ)
  const theta = (Math.atan2(ux, -uy) * 180) / Math.PI;
  const L = Math.abs(FULL.w * ux) + Math.abs(FULL.h * uy);
  const t = (ax - FULL.w / 2) * ux + (ay - FULL.h / 2) * uy;
  const pos = L / 2 + t;
  return `linear-gradient(${theta.toFixed(3)}deg, #000 ${(pos - feather / 2).toFixed(1)}px, transparent ${(pos + feather / 2).toFixed(1)}px)`;
};

export const Freezer: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const e = a.freezer;
  if (!e.src) return null;
  const A = e.anchors;
  const rack = cam(f, EV.rack5[0], EV.rack5[1]);
  const tubBlur = Math.max(A.tubBlurFloor, lerp(rack, A.tubBlur, A.tubBlurFloor));
  const frameBlur = lerp(rack, 0, A.frameBlurRack);
  const drift = 1 + 0.015 * cam(f, EV.open[1], S06_IN);
  // #36f mask: G1's on-screen rectangle, expanding ×1 → ×4 about its centre over the last 4 zoom frames.
  let clip: string | undefined;
  if (f < EV.open[1]) {
    const g = g1Screen(f);
    const grow = lerp(lin(f, EV.open[0], EV.open[1]), 1, 4);
    const cx = g.x + g.w / 2;
    const cy = g.y + g.h / 2;
    const w = g.w * grow;
    const h = g.h * grow;
    const l = cx - w / 2;
    const t = cy - h / 2;
    clip = `inset(${t.toFixed(1)}px ${(1080 - l - w).toFixed(1)}px ${(1920 - t - h).toFixed(1)}px ${l.toFixed(1)}px)`;
  }
  const planeAMask = diagonalMask(A.framePolygon[1]!, A.framePolygon[2]!, A.crop, e.w, e.h, A.tubBlur, A.frameFeather);
  const inner = 1 + 0.06 * (1 - lin(f, EV.open[0], EV.open[1]));
  const priceP = labelIn(f, EV.priceChip);
  const underline = arrive(f, EV.priceChip, EV.priceChip + 8);
  // ---- plane C (round 3): bare rail top edge, 8 → 0 px on "buyers" (f 568–586); tubs keep the 14 px floor.
  const railBlur = lerp(rack, A.railBlur, 0);
  const { X, Y } = planeMap(A.crop, e.w, e.h, A.tubBlur);
  const r0 = { x: X(A.railPolygon[0]!.x), y: Y(A.railPolygon[0]!.y) }; // ≈ (296, 1186)
  const r1 = { x: X(A.railPolygon[1]!.x), y: Y(A.railPolygon[1]!.y) }; // ≈ (1111, 1212)
  const railDeg = (Math.atan2(r1.y - r0.y, r1.x - r0.x) * 180) / Math.PI; // ≈ +1.82°
  const CHIP_X = 330; // chip's bottom-left corner sits on the rail-top line here
  const chipY = r0.y + (CHIP_X - r0.x) * ((r1.y - r0.y) / (r1.x - r0.x));
  const driftT = `scale(${drift.toFixed(4)})`;
  const driftO = `${A.driftOrigin.x}px ${A.driftOrigin.y}px`;
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      <AbsoluteFill style={{ backgroundColor: P.ink, transform: inner > 1 ? `scale(${inner.toFixed(4)})` : undefined }}>
        {/* Plane B: tub rows */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: driftO, transform: driftT }}>
          <Photo src={e.src} iw={e.w} ih={e.h} crop={A.crop} out={FULL} blur={tubBlur} overscanBlur={A.tubBlur} grade={GRADE.retail} />
        </div>
        {/* Plane C: hard-masked bare rail top edge (no tags, no digits), same transform as plane B so it never
            misregisters; blur is applied before the hard polygon clip, so its edges stay hard. */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: driftO, transform: driftT }}>
          <Photo
            src={e.src}
            iw={e.w}
            ih={e.h}
            crop={A.crop}
            out={FULL}
            blur={railBlur}
            overscanBlur={A.tubBlur}
            grade={GRADE.retail}
            clip={A.railPolygon}
            warm={false}
          />
        </div>
        {/* Plane A: side wall + door frame cut-out. The cut edge is a feathered gradient mask (frameFeather px) and the
            rack blur is applied AFTER the mask, so edge and interior defocus together (no doubled seam). */}
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.03)', filter: frameBlur > 0.05 ? `blur(${frameBlur.toFixed(2)}px)` : undefined }}>
          <div style={{ position: 'absolute', inset: 0, maskImage: planeAMask, WebkitMaskImage: planeAMask }}>
            <Photo src={e.src} iw={e.w} ih={e.h} crop={A.crop} out={FULL} overscanBlur={A.tubBlur} grade={GRADE.retail} />
          </div>
        </div>
        {/* "PRICE ↑ · bigger reaction" sits ON the rail (child of the plane B transform, rotated to the rail angle).
            Its bottom-left corner is on the rail-top line at x 330; the 6 px solid-lime underline is the rail edge. */}
        {priceP > 0.001 ? (
          <div style={{ position: 'absolute', inset: 0, transformOrigin: driftO, transform: driftT }}>
            <div style={{ position: 'absolute', left: CHIP_X, top: chipY, width: 0, height: 0, transformOrigin: '0 0', transform: `rotate(${railDeg.toFixed(3)}deg)` }}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 0,
                  padding: '10px 20px',
                  borderRadius: 2,
                  backgroundColor: withAlpha(P.ink, 0.92),
                  opacity: priceP,
                }}
              >
                <span style={sans(46)}>
                  PRICE <span style={mono(46)}>↑</span> · bigger reaction
                </span>
                <div style={{ position: 'absolute', left: 0, top: '100%', height: 6, width: `${(underline * 100).toFixed(1)}%`, backgroundColor: P.lime }} />
              </div>
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      {/* ---- text (all on ink chips) */}
      <Chip p={labelIn(f, EV.chicago)} left={72} top={262} pad="8px 16px">
        <span style={mono(30)}>Chicago bulk ice cream · 1998–2007</span>
      </Chip>
      <Chip p={arrive(f, EV.open[1], EV.open[1] + 10)} right={930} top={330} pad="6px 16px" rise={0}>
        <span style={mono(30, P.paper, 0.02)}>Representative photo</span>
      </Chip>
      {/* y 1236: below the rail, over the blurred tags; neutral, level */}
      <Chip p={labelIn(f, EV.sizeChip)} left={72} top={1236} pad="10px 20px">
        <span style={sans(46)}>
          SIZE <span style={mono(46)}>↓</span> · smaller reaction
        </span>
      </Chip>
      <Chip p={arrive(f, EV.chicago + 10, EV.chicago + 20)} left={72} top={1406} pad="4px 14px" rise={0}>
        <span style={mono(30)}>Study: Çakir &amp; Balagtas, 2014</span>
      </Chip>
      <Credit p={arrive(f, EV.open[1], EV.open[1] + 10)} lines={['Photo: Nielsoncaetanosalmeron · CC BY 4.0']} />
    </AbsoluteFill>
  );
};
