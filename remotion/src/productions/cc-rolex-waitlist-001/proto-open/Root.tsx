/** CC-009 açılış prototipi — A/B/C kompozisyonları (1080×1920, 30 fps, 9,2 sn). Ana Root'a kaydedilmez. */
import React from 'react';
import { Composition } from 'remotion';
import { OpenA } from './OpenA';
import { OpenB } from './OpenB';
import { OpenC } from './OpenC';
import { FPS, TOTAL_FRAMES } from './timing';

export const ProtoOpenRoot: React.FC = () => (
  <>
    <Composition id="OpenA" component={OpenA} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="OpenB" component={OpenB} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="OpenC" component={OpenC} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
  </>
);
