/** CC-021 v2 root: one composition, ProductionShort. Not registered in any other Root. Props: assets.json (replace with --props). */
import React from 'react';
import { Composition } from 'remotion';
import assets from './assets.json';
import { FPS, TOTAL_FRAMES } from './cues';
import { Production } from './Production';
import type { ProdAssets } from './types';

const { _doc, ...defaults } = assets;
void _doc;

export const ShrinkflationV2Root: React.FC = () => (
  <Composition
    id="ProductionShort"
    component={Production}
    defaultProps={defaults satisfies ProdAssets}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
