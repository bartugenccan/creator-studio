import React from 'react';
import { AbsoluteFill, Composition } from 'remotion';
import { AnimeExplainedPoc01V2, Captions, usePixelFont, type PocV2Props } from './PocV2';
import type { Word } from '../shared/timing';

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

export const AnimeInBitsCompositions: React.FC = () => (
  <>
    <Composition id="AIBCaptionOverlay" component={AnimeCaptions} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={{ words: [], scenes: [], captions: [] }}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.round((props.scenes.at(-1)?.end ?? 0) * fps)) })} />
    <Composition id="AIBIchigoBankaiVisual" component={Scene} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={defaults} calculateMetadata={calculateMetadata} />
    <Composition id="AIBIchigoBankaiInternal" component={InternalPilot} width={1080} height={1920} fps={fps}
      durationInFrames={1} defaultProps={defaults} calculateMetadata={calculateMetadata} />
  </>
);
