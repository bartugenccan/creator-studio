/**
 * Gaming dikey Short kompozisyonları. Yatay 1920×1080 sözleşmesinin (shared/video.ts) bu kompozisyonlar için
 * istisnası açık karar 25'tir (kullanıcı kararı, 2026-11-27). Root.tsx'e kaydı EP yapar: `<GamingShortCompositions />`.
 * - GamingShortOverlay: saydam bindirme, 1080×1920, 30 fps (edit-plan `overlay.composition: "GamingShortOverlay"`; props `cs overlay-props`).
 * - GamingShortOverlayPreview: aynı içerik düz soluk zemin üstünde.
 * Süre props'tan (calculateMetadata): Math.round((words[son].end + tailSeconds) * fps).
 */
import React from 'react';
import { Composition } from 'remotion';
import {
  GamingShortOverlay,
  GamingShortOverlayPreview,
  SHORT_VIDEO,
  calculateShortOverlayMetadata,
  shortOverlayDurationInFrames,
} from './GamingShortOverlay';
import { sampleShortProps } from './sample-props';

export { SHORT_VIDEO };

export const GamingShortCompositions: React.FC = () => (
  <>
    <Composition
      id="GamingShortOverlay"
      component={GamingShortOverlay}
      defaultProps={sampleShortProps}
      calculateMetadata={calculateShortOverlayMetadata}
      durationInFrames={shortOverlayDurationInFrames(sampleShortProps)}
      fps={SHORT_VIDEO.fps}
      width={SHORT_VIDEO.width}
      height={SHORT_VIDEO.height}
    />
    <Composition
      id="GamingShortOverlayPreview"
      component={GamingShortOverlayPreview}
      defaultProps={sampleShortProps}
      calculateMetadata={calculateShortOverlayMetadata}
      durationInFrames={shortOverlayDurationInFrames(sampleShortProps)}
      fps={SHORT_VIDEO.fps}
      width={SHORT_VIDEO.width}
      height={SHORT_VIDEO.height}
    />
  </>
);
