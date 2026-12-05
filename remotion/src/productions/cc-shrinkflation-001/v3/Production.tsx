/**
 * CC-021 "Same Price, Less Product" · v3 · ProductionShort (1080×1920, 30 fps, 1115 frames).
 * Real photo is the full-frame ground in all nine scenes: n3 aisle (wide S01/S09, freezer wall S02–S04, shopper camera
 * S06), n4 rail lip (S01–S04, S06, S09) and freezer (S05), n2 Postal Square (S07–S08), n1 ONS Newport (S08).
 * Own code only for T1/P1/data strip/type (ILLUSTRATIVE). n6 is not used.
 * All scenes run on the global frame; every event reads its words.json cue (./cues.ts).
 * Transitions: #7 wide-plane drop (S01→S02) · continuous shelf (S02–S04) · #36f through G1 (S04→S05) · hard cut (S05→S06) ·
 * #16 zoom-through T1 (S06→S07) · #18 split wipe (in S08) · hard cut back to the hook frame (S08→S09).
 * Sound: the G3 v3 narration only. The inventory has no music or SFX file and no new generation is allowed.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CCFontLoader } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { CCShortClose, OpenSignature, SHORT_OPEN_FRAMES } from '../../../cost-culture/channel/ChannelArt';
import { Bench } from './Bench';
import { CLOSE_IN, EV, S06_IN, S09_IN, TOTAL_FRAMES } from './cues';
import { Freezer } from './Freezer';
import { RecordAct } from './Record';
import { S06, S09 } from './Shelf';
import type { ProdAssets } from './types';

export const Production: React.FC<ProdAssets> = (a) => {
  const f = useCurrentFrame();
  return (
    <>
      <CCFontLoader>
        <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
          {f < EV.zoom[1] ? <Bench a={a} /> : null}
          {f >= EV.open[0] && f < S06_IN ? <Freezer a={a} /> : null}
          {f >= S06_IN && f < EV.zoomThrough[1] ? <S06 a={a} /> : null}
          {f >= EV.zoomThrough[1] && f < S09_IN ? <RecordAct a={a} /> : null}
          {f >= S09_IN && f < CLOSE_IN ? <S09 a={a} /> : null}
          <Sequence durationInFrames={SHORT_OPEN_FRAMES} layout="none">
            <OpenSignature surface="paper" />
          </Sequence>
          <Sequence from={CLOSE_IN} durationInFrames={TOTAL_FRAMES - CLOSE_IN}>
            <CCShortClose />
          </Sequence>
        </AbsoluteFill>
      </CCFontLoader>
      <Audio src={staticFile('audio/raw/cc-shrinkflation-001-script.v3-elevenlabs.wav')} />
    </>
  );
};
