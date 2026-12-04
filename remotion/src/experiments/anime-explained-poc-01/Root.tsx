/**
 * Anime Explained PoC 01 — ayrı giriş noktası (Cost & Culture'ın src/cost-culture/index.ts kalıbı).
 * Ana Root.tsx'e kayıt yok; yalnız bu deneyin render betiği kullanır (experiments/anime-explained-poc-01/render.mjs).
 * Süre: anlatım (props.audioSeconds) + kuyruk; boyut 1080×1920, 30 fps (short-9x16).
 */
import React from 'react';
import { Composition } from 'remotion';
import { FX } from './layout';
import { AnimeExplainedPoc01, type PocProps } from './Poc';
import { AnimeExplainedPoc01V2, type PocV2Props, v2Duration } from './PocV2';

const FPS = 30;
const defaults: PocProps = { words: [{ w: 'preview', start: 0, end: 1 }], audioSeconds: 15 };

const defaultsV2: PocV2Props = { words: [{ w: 'preview', start: 0, end: 1 }], audioSeconds: 40 };

export const AEPocRoot: React.FC = () => (
  <>
  <Composition
    id="AEPoc01V2"
    component={AnimeExplainedPoc01V2}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={45 * FPS}
    defaultProps={defaultsV2}
    calculateMetadata={({ props }) => ({ durationInFrames: props.words.length > 1 ? v2Duration(props.words, FPS) : 45 * FPS })}
  />
  <Composition
    id="AEPoc01"
    component={AnimeExplainedPoc01}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={Math.round((15 + FX.tail) * FPS)}
    defaultProps={defaults}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.audioSeconds + FX.tail) * FPS) })}
  />
  </>
);
