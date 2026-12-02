import React from 'react';
import { Composition } from 'remotion';
import { FPS, Production, TOTAL_FRAMES } from './Production';

export const V2Root: React.FC = () => (
  <Composition id="ProductionShort" component={Production} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
