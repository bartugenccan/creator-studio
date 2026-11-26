/**
 * gaming-gta6-living-world-001 kompozisyonları. Root.tsx'e kaydı EP ekler:
 *   import { Compositions as GTA6 } from './productions/gaming-gta6-living-world-001';  →  <GTA6 />
 * - GTA6Overlay: saydam bindirme (alfa kanallı render ayarı EP'dedir).
 * - GTA6OverlayPreview: aynı içerik düz soluk zemin üstünde.
 * Süre calculateMetadata'dan: Math.round((words[son].end + tailSeconds) * 30).
 * - GTA6Thumbnail: YouTube küçük resmi için saydam metin bindirmesi (Still, 1280×720, belgelenmiş istisna; PNG alfa).
 * - GTA6ThumbnailPreview: aynı bindirme düz orta gri zemin üstünde.
 *   Props: { variant: 'A' | 'B'; textSide: 'left' | 'right' }, varsayılan { variant: 'A', textSide: 'left' }.
 */
import React from 'react';
import { Composition, Still } from 'remotion';
import { VIDEO } from '../../shared/video';
import { GTA6Overlay, GTA6OverlayPreview, calculateOverlayMetadata, overlayDurationInFrames } from './Overlay';
import { sampleProps } from './sample-props';
import { GTA6Thumbnail, GTA6ThumbnailPreview, THUMBNAIL, thumbnailDefaultProps } from './Thumbnail';

export type { OverlayProps, El, Scene, ElementKind, Word } from './types';
export { GTA6Overlay, GTA6OverlayPreview } from './Overlay';
export type { ThumbnailProps, ThumbnailVariant, ThumbnailSide } from './Thumbnail';
export { GTA6Thumbnail, GTA6ThumbnailPreview } from './Thumbnail';

export const Compositions: React.FC = () => (
  <>
    <Composition
      id="GTA6Overlay"
      component={GTA6Overlay}
      defaultProps={sampleProps}
      calculateMetadata={calculateOverlayMetadata}
      durationInFrames={overlayDurationInFrames(sampleProps)}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="GTA6OverlayPreview"
      component={GTA6OverlayPreview}
      defaultProps={sampleProps}
      calculateMetadata={calculateOverlayMetadata}
      durationInFrames={overlayDurationInFrames(sampleProps)}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Still id="GTA6Thumbnail" component={GTA6Thumbnail} defaultProps={thumbnailDefaultProps} width={THUMBNAIL.width} height={THUMBNAIL.height} />
    <Still id="GTA6ThumbnailPreview" component={GTA6ThumbnailPreview} defaultProps={thumbnailDefaultProps} width={THUMBNAIL.width} height={THUMBNAIL.height} />
  </>
);
