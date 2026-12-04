import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { AnimeExplainedPoc01V2, type PocV2Props } from './PocV2';

const fps = 30;
const defaults: PocV2Props = { words: [], audioSeconds: 0 };

registerRoot(() => (
  <Composition
    id="AEPoc01V3"
    component={AnimeExplainedPoc01V2}
    width={1080}
    height={1920}
    fps={fps}
    durationInFrames={1}
    defaultProps={defaults}
    calculateMetadata={({ props }) => {
      if (!props.narrationEdit) throw new Error('V3 requires aligned narration props from make_props_v3.mjs.');
      return { durationInFrames: Math.round(props.narrationEdit.total * fps) };
    }}
  />
));
