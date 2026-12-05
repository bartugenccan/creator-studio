/**
 * Act IV · Scale. One continuous camera arc around the pack centre (501, 820).
 *  S09 · 988–1162 · "My read": P1 (blank tag/band) pulls back 1 → 0.063 on "inflation" (f1045–1075) and becomes the single
 *        lime dot (Ø 24 = 380 × 0.063) in a neutral ash grid built row by row from "headline" (REA #36i). No count, no axis.
 *  S10 · 1162–1253 · the exact inverse push-in (f1162–1192); the dot becomes P1 again; T1 face spells "$ ÷ g" on the cues.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { CC, P } from '../../../cost-culture/tokens';
import { revealStyle } from '../../../cost-culture/kit/Frame';
import { cue, EV, LEAD, S10_IN, W } from './cues';
import { Carrier, Ground, h2, label, mono, Reveal } from './draw';
import { arrive, cam, lin } from './motion';
import { packCentre, type ProdAssets } from './types';

const FAR = 0.063;
const GRID = { cols: 17, rows: 16, x0: 117, y0: 484, pitch: 48, d: 24, limeC: 8, limeR: 7, rowEvery: 4, rowFade: 3 } as const;

const cameraScale = (f: number): number => {
  if (f < EV.pullBack[0]) return 1;
  if (f < S10_IN) return 1 - (1 - FAR) * cam(f, EV.pullBack[0], EV.pullBack[1]);
  return FAR + (1 - FAR) * cam(f, EV.pushIn[0], EV.pushIn[1]);
};

/** One formula glyph on T1's face: masked rise on its cue; layout of "$ ÷ g" reserved from the first frame. */
const Glyph: React.FC<{ at: number; children: React.ReactNode; chip?: boolean }> = ({ at, children, chip }) => {
  const f = useCurrentFrame();
  const p = arrive(f, at, at + 8);
  const rs = revealStyle(p, 24);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {chip ? (
        <span
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 64,
            height: 80,
            transform: 'translate(-50%, -50%)',
            backgroundColor: P.lime,
            opacity: lin(f, at, at + 4),
          }}
        />
      ) : null}
      <span style={{ position: 'relative', display: 'inline-block', ...rs, opacity: f < at ? 0 : Number(rs.opacity ?? 1) }}>{children}</span>
    </span>
  );
};

export const Scale: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const c = packCentre(a);
  const s = cameraScale(f);
  const inS10 = f >= S10_IN;
  // pack ↔ dot crossfade
  const dot = inS10 ? 1 - lin(f, EV.dotBack[0], EV.dotBack[1]) : lin(f, EV.dotSwap[0], EV.dotSwap[1]);
  const pack = 1 - dot;
  // grid lives in the far world: screen positions at s = FAR, scaled with the camera afterwards
  const k = s / FAR;
  const gridOut = inS10 ? 1 - lin(f, EV.pushIn[0], EV.dotBack[0]) : 1;
  const textOut = S10_IN;

  const face = inS10 ? (
    <span data-cc-tok="" style={{ ...mono(96, P.ink), display: 'inline-flex', alignItems: 'center', gap: 32 }}>
      <Glyph at={cue(W.price4) + LEAD}>$</Glyph>
      <Glyph at={cue(W.divided) + LEAD} chip>
        ÷
      </Glyph>
      <Glyph at={cue(W.quantity) + LEAD}>g</Glyph>
    </span>
  ) : null;

  return (
    <AbsoluteFill>
      <Ground entry={a.groundS09} base={P.ink} imgOpacity={0.2} />
      {/* grid (#36i) */}
      {f >= EV.gridIn && gridOut > 0 ? (
        <AbsoluteFill style={{ transformOrigin: `${c.x}px ${c.y}px`, transform: k !== 1 ? `scale(${k})` : undefined, opacity: gridOut }}>
          <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
            {Array.from({ length: GRID.rows }, (_, r) => {
              const o = lin(f, EV.gridIn + r * GRID.rowEvery, EV.gridIn + r * GRID.rowEvery + GRID.rowFade);
              if (o <= 0) return null;
              return (
                <g key={r} opacity={o}>
                  {Array.from({ length: GRID.cols }, (_, col) =>
                    col === GRID.limeC && r === GRID.limeR ? null : (
                      <circle key={col} cx={GRID.x0 + col * GRID.pitch} cy={GRID.y0 + r * GRID.pitch} r={GRID.d / 2} fill={P.ash} />
                    ),
                  )}
                </g>
              );
            })}
          </svg>
        </AbsoluteFill>
      ) : null}
      {/* camera world: P1 + T1 and the lime dot (world Ø = pack width, so Ø 24 at s = 0.063) */}
      <AbsoluteFill style={{ transformOrigin: `${c.x}px ${c.y}px`, transform: s !== 1 ? `scale(${s})` : undefined }}>
        {pack > 0 ? (
          <Carrier a={a} uid="scale" ground="ink" standing={1} flat={0} face={face} style={{ opacity: pack }} />
        ) : null}
        {dot > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: c.x - a.pack.w / 2,
              top: c.y - a.pack.w / 2,
              width: a.pack.w,
              height: a.pack.w,
              borderRadius: '50%',
              backgroundColor: P.lime,
              opacity: dot,
            }}
          />
        ) : null}
      </AbsoluteFill>
      {/* S09 text: opinion clearly marked; no lime */}
      <Reveal at={cue(W.my)} dur={8} out={textOut} box={{ left: 96, top: 252 }} style={{ ...label(P.paper), border: `2px solid ${P.paper}`, padding: '6px 12px' }}>
        My read
      </Reveal>
      <Reveal at={cue(W.one) + LEAD} out={textOut} box={{ left: 96, top: 320 }} style={h2(P.paper)}>
        One pack ≠ inflation
      </Reveal>
      <Reveal
        at={EV.gridIn}
        out={textOut}
        box={{ left: 96, top: 1260 }}
        style={{
          fontFamily: FONT.sans,
          fontWeight: CC.weights.sans_body,
          fontSize: CC.type_scale.vertical.body,
          lineHeight: 1.15,
          letterSpacing: `${CC.tracking_em.body}em`,
          color: P.paper,
          whiteSpace: 'nowrap',
        }}
      >
        The headline rate averages
        <br />
        many prices
      </Reveal>
    </AbsoluteFill>
  );
};
