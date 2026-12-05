/**
 * S01 · 0–116 · Hook (ink, Act I). Locked macro: no camera move. Deliberate stillness; the Q1 roll is the only motion.
 * T1 "$4" drops 40 px f0→f4 (lands 1 f before "price"), Q1 turns lime on "number" (↓45), odometer 400→360 g f62–70 ("did.").
 */
import React from 'react';
import { AbsoluteFill, interpolateColors, useCurrentFrame } from 'remotion';
import { P } from '../../../cost-culture/tokens';
import { EV } from './cues';
import { Carrier, Ground, Illustrative, MAT, mono, Odometer, ShelfLip, ShelfRow } from './draw';
import { arrive, colr, count } from './motion';
import type { ProdAssets } from './types';

export const S01: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const drop = arrive(f, EV.tagDrop[0], EV.tagDrop[1]);
  const lime = colr(f, EV.q1Lime, EV.q1Lime + 4);
  const roll = count(f, EV.roll1[0], EV.roll1[1]);
  return (
    <AbsoluteFill>
      <Ground entry={a.groundActI} base={P.ink} />
      {/* back shelf row: the same generic silhouettes S02 reveals, defocused */}
      <AbsoluteFill style={{ filter: 'blur(10px)', opacity: 0.3 }}>
        <ShelfRow n={9} scale={0.32} baseY={1080} x0={-60} gap={10} uid="s01-back" offset={3} />
      </AbsoluteFill>
      <ShelfLip y={1080} h={70} />
      <Carrier
        a={a}
        uid="s01"
        ground="ink"
        standing={1}
        flat={0}
        tagDy={-40 * (1 - drop)}
        tagOpacity={Math.min(1, drop * 1.6)}
        q1={<Odometer from="400" to="360" p={roll} size={68} cell={80} suffix=" g" color={interpolateColors(lime, [0, 1], [P.paper, P.lime])} />}
        face={<span data-cc-tok="" style={mono(168, P.ink)}>$4</span>}
      />
      {/* foreground: defocused edge of a neighbouring carton (sells the macro) */}
      <div style={{ position: 'absolute', left: -140, top: 500, width: 250, height: 620, backgroundColor: MAT.shade, filter: 'blur(16px)', borderRadius: 4 }} />
      {/* fully visible from f0 (example values are on screen from f0); leaves with the hard cut to S02 */}
      <Illustrative color={P.paper} at={-10} />
    </AbsoluteFill>
  );
};
