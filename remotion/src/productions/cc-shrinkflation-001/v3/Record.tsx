/**
 * S07–S08 · f 824–997 · the record (Act IV: pan, then a locked split). Round 3 (review-2).
 *  S07  after the #16 zoom-through (Shelf.tsx), T1's paper resolves into the bright marble of the Postal Square
 *       Building (n2, 2008). 4:5 window between ink bands; documentary pan along the long receding wing to the corner
 *       pavilion, crop x 0 → 280 (window right edge ≤ source x 1433, left of the green museum banners at ≈1492).
 *       Planes: building (masked below the roofline) + sky (pans 3% slower, ×1.01) + a static paper plinth strip
 *       (y 1300–1316) in the foreground that the carriers stand on, with a visible contact shadow.
 *       Ruler tick lands on G1 on "record". n2 global grade saturate(0.75) contrast(1.06); nothing recoloured.
 *  S08  REA #18 on "count": linear hard wipe, ONS Newport (n1) wipes in from the right to x 540 while the n2 layer
 *       slides 540 px left, so the right half of the S07 end frame (corner pavilion, banner-free) becomes the left half.
 *       Plinth, P1 and the S07 T1 fade out f 914–920; T1 (blank) re-lands straddling the seam at y 1200–1334;
 *       no P1 in S08; stamp on "price".
 *  T1 and P1 carry no figures here: invented numbers never sit in front of an institution.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { P } from '../../../cost-culture/tokens';
import { withAlpha } from '../../../shared/color';
import { Pack, Tag } from './carriers';
import { EV, S08_IN } from './cues';
import { arrive, cam, labelIn, lerp, lin } from './motion';
import { Chip, Credit, GRADE, mono, Photo, sans } from './ui';
import type { ProdAssets, Pt, Rect } from './types';

const WINDOW: Rect = { x: 0, y: 200, w: 1080, h: 1350 };
const RIGHT_HALF: Rect = { x: 540, y: 200, w: 540, h: 1350 };
/** S07 plinth: static paper strip x 0–1080, y 1300–1316, 2 px ink bottom edge. Carrier bottoms sit on y 1300. */
const PLINTH = { y: 1300, h: 16 } as const;
const T1_S07: Rect = { x: 160, y: 1234, w: 120, h: 66 };
const P1_S07: Rect = { x: 300, y: 1142, w: 110, h: 158 };
/** S08: T1 straddles the seam at y 1200–1334, 32 px above the Sources chip (y 1366). */
const T1_S08: Rect = { x: 420, y: 1200, w: 240, h: 134 };
/** Ruler tick (S07): ink 4×60 on a 16×76 paper backing, centred on G1 (x 355), backing standing on the plinth line. */
const TICK = { cx: 355, backTop: PLINTH.y - 76, slide: 30 } as const;

const mixRect = (a: Rect, b: Rect, t: number): Rect => ({ x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y), w: lerp(t, a.w, b.w), h: lerp(t, a.h, b.h) });

/** Contact shadow: ink 30%, ~14 px soft blur, offset 4 px down, width = carrier width + 20. */
const Contact: React.FC<{ box: Rect; p: number }> = ({ box, p }) =>
  p > 0.001 ? (
    <div
      style={{
        position: 'absolute',
        left: box.x - 10,
        top: box.y + box.h + 4 - 6,
        width: box.w + 20,
        height: 12,
        borderRadius: 6,
        backgroundColor: withAlpha(P.ink, 0.3),
        filter: 'blur(7px)',
        opacity: p,
      }}
    />
  ) : null;

export const RecordAct: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const B = a.bls;
  const O = a.ons;
  const pan = cam(f, EV.pan[0], EV.pan[1]);
  const wipe = lin(f, EV.wipe[0], EV.wipe[1]); // linear, as a hard wipe should be
  const inS08 = f >= EV.wipe[0];
  const n2Grade = `saturate(${B.anchors.saturate}) contrast(1.06)`;

  // ---------- n2 mapping: pan (S07) → split (S08). The out window stays 1080 wide; n1 covers the right half.
  // splitCrop is the LEFT-half crop; widened ×2 onto the full window it starts 540 output px further right than the
  // pan end, so the visible n2 right edge stays at source ≈1432 throughout the (linear) wipe: no banner ever enters.
  const panCrop = mixRect(B.anchors.panStart, B.anchors.panEnd, pan);
  const sc = B.anchors.splitCrop;
  const splitCrop: Rect = { x: sc.x, y: sc.y, w: sc.w * (WINDOW.w / RIGHT_HALF.w), h: sc.h };
  const bCrop = mixRect(panCrop, splitCrop, wipe);
  // sky plane: 3% slower pan, ×1.01; converges onto the building plane during the wipe (locked halves).
  const lag = 0.03 * (panCrop.x - B.anchors.panStart.x) * (1 - wipe);
  const skyCrop: Rect = { ...bCrop, x: bCrop.x - lag };
  const skyScale = 1 + 0.01 * (1 - wipe);
  const roofClip: Pt[] = [...B.anchors.roofline, { x: B.w, y: B.h }, { x: 0, y: B.h }];

  // ---------- n1 brush isolation (below source y brushFromY → 85%)
  const oS = Math.max(RIGHT_HALF.w / O.anchors.crop.w, RIGHT_HALF.h / O.anchors.crop.h);
  const brushY = RIGHT_HALF.y + (O.anchors.brushFromY - O.anchors.crop.y) * oS;
  const wipeX = lerp(wipe, 1080, 540);

  // ---------- visibility
  const paper = 1 - lin(f, EV.pan[0], EV.pan[0] + 6); // #16 landing: T1's paper fades to reveal the marble
  const carriersIn = arrive(f, EV.pan[0] + 6, EV.pan[0] + 16);
  const s07Out = 1 - lin(f, S08_IN, S08_IN + 6); // plinth, carriers and S07 text out f 914–920, before the wipe
  const s07 = Math.min(carriersIn, s07Out);
  const s08In = arrive(f, EV.wipe[0] + 6, EV.wipe[0] + 16);
  const tick = arrive(f, EV.tick[0], EV.tick[1]); // lands f867 ("record" f871)
  const st = lin(f, EV.verdict, EV.verdict + 6);
  const stampScale = lerp(arrive(f, EV.verdict, EV.verdict + 6), 1.15, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      {B.src ? (
        <>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 875px', transform: `scale(${skyScale.toFixed(4)})` }}>
            <Photo src={B.src} iw={B.w} ih={B.h} crop={skyCrop} out={WINDOW} grade={n2Grade} />
          </div>
          <Photo src={B.src} iw={B.w} ih={B.h} crop={bCrop} out={WINDOW} grade={n2Grade} clip={roofClip} />
        </>
      ) : null}
      {inS08 && O.src ? (
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${wipeX.toFixed(1)}px)` }}>
          <Photo src={O.src} iw={O.w} ih={O.h} crop={O.anchors.crop} out={RIGHT_HALF} grade={GRADE.institution} />
          <div
            style={{
              position: 'absolute',
              left: RIGHT_HALF.x,
              width: RIGHT_HALF.w,
              top: brushY - 40,
              height: RIGHT_HALF.y + RIGHT_HALF.h - (brushY - 40),
              background: `linear-gradient(180deg, ${withAlpha(P.ink, 0)} 0px, ${withAlpha(P.ink, 1 - O.anchors.brushDim)} 40px)`,
            }}
          />
          <div style={{ position: 'absolute', left: wipeX - 1, top: WINDOW.y, width: 2, height: WINDOW.h, backgroundColor: P.paper }} />
        </div>
      ) : null}

      {/* ---- S07 foreground plane: static paper plinth + carriers standing on it (blank faces) */}
      {s07 > 0.001 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s07 }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: PLINTH.y,
              width: 1080,
              height: PLINTH.h,
              boxSizing: 'border-box',
              backgroundColor: P.paper,
              borderBottom: `2px solid ${P.ink}`,
            }}
          />
          <Contact box={T1_S07} p={1} />
          <Contact box={P1_S07} p={1} />
          <Pack box={P1_S07} band={null} g1="lime" shadow={0} />
          {/* ruler tick slides 30 px down onto the solid lime G1 */}
          {tick > 0 ? (
            <div
              style={{
                position: 'absolute',
                left: TICK.cx - 8,
                top: TICK.backTop - TICK.slide * (1 - tick),
                width: 16,
                height: 76,
                backgroundColor: P.paper,
                opacity: Math.min(1, tick * 3),
              }}
            >
              <div style={{ position: 'absolute', left: 6, top: 8, width: 4, height: 60, backgroundColor: P.ink }} />
            </div>
          ) : null}
          <Tag box={T1_S07} clip={1} border={3} shadow={0} />
        </div>
      ) : null}

      {/* ---- S08: blank T1 straddling the seam (no P1); the stamp carries the verdict */}
      {s08In > 0.001 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: s08In }}>
          <Contact box={T1_S08} p={1} />
          <Tag
            box={T1_S08}
            clip={0}
            border={3}
            shadow={0}
            face={
              st > 0 ? (
                <div
                  style={{
                    border: `3px solid ${P.ink}`,
                    padding: '0 8px',
                    transform: `scale(${stampScale.toFixed(3)}) rotate(-1deg)`,
                    opacity: Math.min(1, st * 2),
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{ ...sans(48, P.ink), lineHeight: '56px' }}>
                    PRICE <span style={{ ...mono(48, P.ink), lineHeight: '56px' }}>↑</span>
                  </span>
                </div>
              ) : null
            }
          />
        </div>
      ) : null}

      {/* ---- S07 text */}
      <Chip p={Math.min(labelIn(f, EV.usBls), s07Out)} left={72} top={262}>
        <span style={mono(30, P.paper, 0.04)}>US · BLS</span>
      </Chip>
      <Chip p={Math.min(labelIn(f, EV.recorded), s07Out)} left={72} top={330}>
        <span style={sans(46)}>Size change recorded</span>
      </Chip>
      <Chip p={Math.min(arrive(f, EV.usBls - 10, EV.usBls), s07Out)} left={72} top={1410} pad="4px 14px" rise={0}>
        <span style={mono(30)}>Postal Square Building, Washington DC · 2008</span>
      </Chip>
      <Credit p={Math.min(arrive(f, EV.usBls - 10, EV.usBls), s07Out)} lines={['Photo: AgnosticPreachersKid · CC BY-SA 3.0']} />

      {/* ---- S08 text (headline chip x 72–≤520, y 250–386; est. width ≈ 384 px → ends ≈ x 456; "increase" is the single lime) */}
      <Chip p={labelIn(f, EV.verdict)} left={72} top={250}>
        <div style={sans(52)}>Counted as a</div>
        <div style={sans(52)}>
          price <span style={{ color: P.lime }}>increase</span>
        </div>
      </Chip>
      <Chip p={s08In} left={72} top={440} pad="8px 14px">
        <span style={mono(30)}>US · BLS</span>
      </Chip>
      <Chip p={s08In} right={926} top={440} pad="8px 14px">
        <span style={sans(34)}>UK · ONS adjusts too</span>
      </Chip>
      {/* y 1366–1400: 32 px below T1's bottom (1334) */}
      <Chip p={labelIn(f, EV.verdict)} left={540} top={1366} pad="0 14px" rise={0} style={{ transform: 'translateX(-50%)' }}>
        <span style={{ ...mono(30), lineHeight: '34px' }}>Sources: BLS 2023 · ONS 2019</span>
      </Chip>
      <Credit p={s08In} top={1424} lines={['Photo L: AgnosticPreachersKid · CC BY-SA 3.0']} />
      <Credit p={s08In} top={1462} lines={['Photo R: M J Roscoe · CC BY-SA 2.0']} />

      {/* ---- #16 landing: T1's paper fills the frame and fades to reveal the marble */}
      {paper > 0 ? <AbsoluteFill style={{ backgroundColor: P.paper, opacity: paper }} /> : null}
    </AbsoluteFill>
  );
};
