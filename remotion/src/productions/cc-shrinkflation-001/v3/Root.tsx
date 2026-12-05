/** CC-021 v3 root: one composition, ProductionShort. Not registered in any other Root. Props: assets.json (replace with --props). */
import React from 'react';
import { Composition } from 'remotion';
import assets from './assets.json';
import { FPS, TOTAL_FRAMES } from './cues';
import { Production } from './Production';
import type { ProdAssets } from './types';

const defaults: ProdAssets = assets;

export const ShrinkflationV3Root: React.FC = () => (
  <Composition id="ProductionShort" component={Production} defaultProps={defaults} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
