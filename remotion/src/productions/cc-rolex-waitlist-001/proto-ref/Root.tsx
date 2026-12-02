/** CC-009 proto-ref kompozisyonu (1080×1920, 30 fps, 276 kare). Ana Root'lara kaydedilmez. Görseller: assets.json (defaultProps; --props ile değiştirilebilir). */
import React from 'react';
import { Composition } from 'remotion';
import assets from './assets.json';
import { RefAssets } from './layers';
import { RefOpen } from './RefOpen';
import { FPS, TOTAL_FRAMES } from '../proto-open/timing';

const { _doc, ...defaults } = assets;
void _doc;

export const ProtoRefRoot: React.FC = () => (
  <Composition id="CC009RefOpen" component={RefOpen} defaultProps={defaults as RefAssets} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
