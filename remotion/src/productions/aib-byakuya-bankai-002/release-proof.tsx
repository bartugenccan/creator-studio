import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BankaiRelease} from './BankaiRelease';

const Proof: React.FC = () => <Composition id="AIBByakuyaReleaseProof" component={BankaiRelease}
  width={1080} height={1920} fps={30} durationInFrames={246}
  defaultProps={{assetRoot: 'release', cues: {sinkEnd: 1.38, darkEnd: 2.55, riseEnd: 4.48, fracture: 5.38, ribbons: 7.25}}} />;

registerRoot(Proof);
