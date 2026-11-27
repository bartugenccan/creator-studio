/**
 * Gaming kanal format kiti kompozisyonları (channels/gaming-entertainment/FORMAT_KIT.md; iyileştirme turu madde 14).
 * Yeni Gaming prodüksiyonu bunları kullanır; prodüksiyona özel kompozisyon yalnız katalogda karşılığı olmayan bir
 * grafik gerekiyorsa yazılır. Root.tsx'e kaydı EP yapar.
 * - GamingOverlay: saydam bindirme (edit-plan.json `overlay.composition: "GamingOverlay"`; props `cs overlay-props`).
 * - GamingOverlayPreview: aynı içerik düz soluk zemin üstünde.
 * - GamingThumbnail: küçük resim saydam metin bindirmesi (Still, 1280×720; thumbnail.json `candidates[].composition`).
 * - GamingThumbnailPreview: aynı bindirme orta gri zemin üstünde.
 */
import React from 'react';
import { Composition, Still } from 'remotion';
import { VIDEO } from '../shared/video';
import { GamingOverlay, GamingOverlayPreview, calculateOverlayMetadata, overlayDurationInFrames } from './overlay/GamingOverlay';
import { sampleProps } from './overlay/sample-props';
import { GamingThumbnail, GamingThumbnailPreview, THUMBNAIL, gamingThumbnailDefaultProps } from './thumbnail/GamingThumbnail';

export const GamingCompositions: React.FC = () => (
  <>
    <Composition
      id="GamingOverlay"
      component={GamingOverlay}
      defaultProps={sampleProps}
      calculateMetadata={calculateOverlayMetadata}
      durationInFrames={overlayDurationInFrames(sampleProps)}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="GamingOverlayPreview"
      component={GamingOverlayPreview}
      defaultProps={sampleProps}
      calculateMetadata={calculateOverlayMetadata}
      durationInFrames={overlayDurationInFrames(sampleProps)}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Still id="GamingThumbnail" component={GamingThumbnail} defaultProps={gamingThumbnailDefaultProps} width={THUMBNAIL.width} height={THUMBNAIL.height} />
    <Still id="GamingThumbnailPreview" component={GamingThumbnailPreview} defaultProps={gamingThumbnailDefaultProps} width={THUMBNAIL.width} height={THUMBNAIL.height} />
  </>
);
