/**
 * Cost & Culture Remotion kökü — AYRI giriş noktası (K3, kullanıcı 2026-11-29).
 * src/Root.tsx (ana giriş) buraya kaydedilmez; iki giriş birbirinin render'ını etkilemez.
 * Studio:  npx remotion studio src/cost-culture/index.ts
 * Still:   npx remotion still src/cost-culture/index.ts CCBrandBoard <çıktı.png>
 */
import React from 'react';
import { Composition, Folder, Still } from 'remotion';
import { BOARD, BrandBoard } from './brand/BrandBoard';
import { REVIEW, SymbolDiff, SymbolReview } from './brand/SymbolReview';
import {
  BANNER,
  CCBanner,
  CCEndCard,
  CCProfile,
  CCShortClose,
  CCShortOpen,
  CCWatermark,
  ENDCARD_FRAMES,
  LANDSCAPE,
  PROFILE,
  SHORT_CLOSE_FRAMES,
  SHORT_OPEN_FRAMES,
  VERTICAL,
  WATERMARK,
  bannerDefaultProps,
  endCardDefaultProps,
  profileDefaultProps,
} from './channel/ChannelArt';
import { COMPOSITION_DEMO_FRAMES, GALLERY_FRAMES, KitCompositionDemo, KitGallery, KitShortDemo, SHORT_DEMO_FRAMES } from './kit/gallery';
import { FX_FRAMES, KitFx } from './kit/fxGallery';
import { calculateNarratedShortMetadata, CCNarratedShort, narratedShortDefaultProps } from './NarratedShort';
import { calculateCostcoMetadata, CostcoPilot } from '../productions/cc-costco-hot-dog-001/CostcoPilot';
import { calculateCostcoV2Metadata, CostcoPilotV2 } from '../productions/cc-costco-hot-dog-001/v2/CostcoPilotV2';
import { CostcoOpenV3, V3_FRAMES } from '../productions/cc-costco-hot-dog-001/v3/CostcoOpenV3';
import { calculateCC009PlatesMetadata, CC009_DEFAULT_TAIL, CC009Plates } from '../productions/cc-rolex-waitlist-001/CC009Plates';
import { CC, type Layout } from './tokens';

const fps = CC.motion.fps;

export const CostCultureRoot: React.FC = () => (
  <Folder name="cost-culture">
    <Folder name="brand">
      <Still id="CCBrandBoard" component={BrandBoard} width={BOARD.width} height={BOARD.height} />
      <Still id="CCProfile" component={CCProfile} defaultProps={profileDefaultProps} width={PROFILE.width} height={PROFILE.height} />
      <Still id="CCBanner" component={CCBanner} defaultProps={bannerDefaultProps} width={BANNER.width} height={BANNER.height} />
      <Still id="CCWatermark" component={CCWatermark} width={WATERMARK.width} height={WATERMARK.height} />
      <Composition id="CCEndCard" component={CCEndCard} defaultProps={endCardDefaultProps} durationInFrames={ENDCARD_FRAMES} fps={fps} width={LANDSCAPE.width} height={LANDSCAPE.height} />
      <Composition id="CCShortOpen" component={CCShortOpen} defaultProps={{ backdrop: false, surface: 'ink' as 'ink' | 'paper' }} durationInFrames={SHORT_OPEN_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCShortClose" component={CCShortClose} durationInFrames={SHORT_CLOSE_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
    </Folder>
    <Folder name="kit">
      <Composition id="CCKitGalleryVertical" component={KitGallery} defaultProps={{ layout: 'vertical' as Layout }} durationInFrames={GALLERY_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCKitGalleryLandscape" component={KitGallery} defaultProps={{ layout: 'landscape' as Layout }} durationInFrames={GALLERY_FRAMES} fps={fps} width={LANDSCAPE.width} height={LANDSCAPE.height} />
      <Composition id="CCKitShortDemo" component={KitShortDemo} durationInFrames={SHORT_DEMO_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCKitCompositionDemo" component={KitCompositionDemo} durationInFrames={COMPOSITION_DEMO_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCKitFx" component={KitFx} durationInFrames={FX_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
    </Folder>
    <Folder name="production">
      {/* Anlatımlı 9:16 (FORMAT_KIT): props = `cs scene-props`; süre calculateMetadata ile (sahne + kapanış). */}
      <Composition id="CCNarratedShort" component={CCNarratedShort} defaultProps={narratedShortDefaultProps} calculateMetadata={calculateNarratedShortMetadata} durationInFrames={1} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCCostcoPilotTest" component={CostcoPilot} defaultProps={narratedShortDefaultProps} calculateMetadata={calculateCostcoMetadata} durationInFrames={1} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCCostcoPilotV2" component={CostcoPilotV2} defaultProps={{ words: [{ w: 'test', start: 0, end: 1 }], tailSeconds: 0.6 }} calculateMetadata={calculateCostcoV2Metadata} durationInFrames={1} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      <Composition id="CCCostcoOpenV3" component={CostcoOpenV3} defaultProps={{ words: [{ w: 'test', start: 0, end: 1 }], tailSeconds: 0.6 }} durationInFrames={V3_FRAMES} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
      {/* CC-009 illüstrasyon plakası: props = { words: words.json, tailSeconds }; render → MEDIA_DIR/…/motion/cc009-plates.mp4 (scene-list medya katmanı). */}
      <Composition id="CC009Plates" component={CC009Plates} defaultProps={{ words: [{ w: 'test', start: 0, end: 1 }], tailSeconds: CC009_DEFAULT_TAIL }} calculateMetadata={calculateCC009PlatesMetadata} durationInFrames={1} fps={fps} width={VERTICAL.width} height={VERTICAL.height} />
    </Folder>
    <Folder name="review">
      <Still id="CCSymbolReview" component={SymbolReview} width={REVIEW.width} height={REVIEW.height} />
      <Still id="CCSymbolDiff" component={SymbolDiff} defaultProps={{ which: 'outline' as 'ref' | 'outline' }} width={1000} height={1000} />
    </Folder>
  </Folder>
);
