import React from 'react';
import { Composition } from 'remotion';
import { ShortsSmoke } from './Smoke';
import { BeatShort, beatShortDuration, type BeatShortProps } from './BeatShort';
import { SHORT } from './tokens';
import type { ShortSpec } from './timeline';
import sewing from '../../../productions/beat-explainers/beat-explainers-sewing-machine-001/short.json';

/** How Things Groove dikey Short kompozisyonları (channels/beat-explainers/FORMAT_KIT.md). Render bayrağı: --gl=angle. */
export const ShortsCompositions: React.FC = () => (
  <>
    <Composition id="ShortsSmoke" component={ShortsSmoke} durationInFrames={30} fps={SHORT.fps} width={SHORT.width} height={SHORT.height} />
    <Composition
      id="BeatShort"
      component={BeatShort}
      durationInFrames={beatShortDuration(sewing as unknown as ShortSpec)}
      fps={SHORT.fps}
      width={SHORT.width}
      height={SHORT.height}
      defaultProps={{ spec: sewing as unknown as ShortSpec, view: null, hud: true } satisfies BeatShortProps}
      calculateMetadata={({ props }) => ({ durationInFrames: beatShortDuration(props.spec) })}
    />
  </>
);
