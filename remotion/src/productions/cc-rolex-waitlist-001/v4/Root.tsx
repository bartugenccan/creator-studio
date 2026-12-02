/** CC-009 V4 kompozisyonu (1080×1920, 30 fps, 1350 kare = 45 sn). Ana Root'lara kaydedilmez. Görseller: assets.json (defaultProps; --props ile değiştirilebilir). */
import React from 'react';
import { Composition } from 'remotion';
import assets from './assets.json';
import { V4Assets } from './Act2';
import { FPS, TOTAL_FRAMES } from './cues';
import { V4 } from './V4';

const { _doc, ...defaults } = assets;
void _doc;

export const V4Root: React.FC = () => (
  <Composition id="CC009V4" component={V4} defaultProps={defaults as unknown as V4Assets} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
