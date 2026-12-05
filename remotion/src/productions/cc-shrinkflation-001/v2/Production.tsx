/**
 * CC-021 "Same Price, Less Product" · v2 · ProductionShort (1080×1920, 30 fps, 1313 frames).
 * All scenes run on the global frame (no Sequence offset); every event reads its words.json cue (./cues.ts).
 * Cuts: S01→S02 hard cut · S02→S03 truck-carried plane change · S03→S04 REA #7 · S06→S07 REA #16 zoom-through ·
 * S07→S08 hard cut · S08 REA #18 split wipe · S08→S09 hard cut · S09→S10 one pull-back/push-in arc.
 * Sound: voice-first. Narration only; the inventory has no music or SFX asset and no new generation is allowed.
 * Props: assets.json (defaultProps; replace with --props). No external file is used in this code-only render.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CCFontLoader } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { CCShortClose, OpenSignature, SHORT_OPEN_FRAMES } from '../../../cost-culture/channel/ChannelArt';
import { CLOSE_IN, S02_IN, S07_IN, S08_IN, S09_IN, TOTAL_FRAMES } from './cues';
import { S01 } from './S01';
import { S07, S08 } from './Record';
import { Scale } from './Scale';
import { Workbench } from './Workbench';
import type { ProdAssets } from './types';

export const Production: React.FC<ProdAssets> = (a) => {
  const f = useCurrentFrame();
  return (
    <>
      <CCFontLoader>
        <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
          {f < S02_IN ? <S01 a={a} /> : null}
          {f >= S02_IN && f < S07_IN ? <Workbench a={a} /> : null}
          {f >= S07_IN && f < S08_IN ? <S07 a={a} /> : null}
          {f >= S08_IN && f < S09_IN ? <S08 a={a} /> : null}
          {f >= S09_IN && f < CLOSE_IN ? <Scale a={a} /> : null}
          <Sequence durationInFrames={SHORT_OPEN_FRAMES} layout="none">
            <OpenSignature surface="ink" />
          </Sequence>
          <Sequence from={CLOSE_IN} durationInFrames={TOTAL_FRAMES - CLOSE_IN}>
            <CCShortClose />
          </Sequence>
        </AbsoluteFill>
      </CCFontLoader>
      <Audio src={staticFile('audio/post/narration.wav')} />
    </>
  );
};
