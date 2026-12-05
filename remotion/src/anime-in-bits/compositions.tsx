import React from 'react';
import { AbsoluteFill, Composition } from 'remotion';
import { AnimeExplainedPoc01V2, Captions, usePixelFont, type PocV2Props } from './PocV2';
import type { Word } from '../shared/timing';
import { MotionClip } from './MotionClip';
import { motionDuration } from './motionFrame';
import { EpisodeTemplateComposition } from './EpisodeTemplate';

const fps = 30;
const defaults: PocV2Props = { words: [], audioSeconds: 0 };
const calculateMetadata = ({ props }: { props: PocV2Props }) => ({
  durationInFrames: props.narrationEdit ? Math.round(props.narrationEdit.total * fps) : 1,
});

const Scene: React.FC<PocV2Props> = (props) => props.narrationEdit
  ? <AnimeExplainedPoc01V2 {...props} includeAudio={false} />
  : <AbsoluteFill />;

const InternalPilot: React.FC<PocV2Props> = (props) => props.narrationEdit
  ? <AnimeExplainedPoc01V2 {...props} includeAudio />
  : <AbsoluteFill />;

type CaptionProps = {
  words: Word[];
  scenes: { end: number }[];
  captions: { startMs: number; endMs: number }[];
};
const AnimeCaptions: React.FC<CaptionProps> = ({ words, captions }) => {
  usePixelFont();
  const visible = words.filter((w) => captions.some((c) => w.end * 1000 > c.startMs && w.start * 1000 < c.endMs));
  return <Captions words={visible} top={430} />;
};

type MotionPreviewProps = { frames: string[]; fps: number; hold?: number; size: [number, number]; scale: number; at: [number, number]; anchor?: [number, number]; flip?: boolean };
/** Review stage for a registered motion (cs anime motion preview / docs/character-motion.md): one clip, looped twice. */
const MotionPreview: React.FC<MotionPreviewProps> = ({ frames, fps, hold, size, scale, at, anchor, flip }) => (
  <AbsoluteFill style={{ background: '#3a405c' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: at[1], height: 6, background: '#2a2e44' }} />
    <MotionClip frames={frames} fps={fps} hold={hold} mode="loop" at={at} anchors={anchor} size={size} scale={scale} flip={flip} />
  </AbsoluteFill>
);

export const AnimeInBitsCompositions: React.FC = () => (
  <>
    <EpisodeTemplateComposition />
    <Composition id="AIBCaptionOverlay" component={AnimeCaptions} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={{ words: [], scenes: [], captions: [] }}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.round((props.scenes.at(-1)?.end ?? 0) * fps)) })} />
    <Composition id="AIBIchigoBankaiVisual" component={Scene} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={defaults} calculateMetadata={calculateMetadata} />
    <Composition id="AIBIchigoBankaiInternal" component={InternalPilot} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={defaults} calculateMetadata={calculateMetadata} />
    <Composition id="AIBMotionPreview" component={MotionPreview} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={{ frames: [], fps: 12, size: [1, 1] as [number, number], scale: 6, at: [540, 1400] as [number, number] }}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, 2 * motionDuration(fps, { fps: props.fps, frames: props.frames.length, hold: props.hold })) })} />
  </>
);
