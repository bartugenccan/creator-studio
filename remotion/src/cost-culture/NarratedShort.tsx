/**
 * CCNarratedShort (FORMAT_KIT anlatımlı 9:16): sahne listesi (SceneStack) + isteğe bağlı kapanış imzası (CCShortClose).
 * Props = `cs scene-props` çıktısı (SceneList + `close`). Ses kompozisyonda çalınmaz: render sessizdir, anlatım
 * (`audio/post/narration.wav`) sonradan ffmpeg ile bindirilir (Shorts hattıyla aynı; `--public-dir` font klasörünü
 * değiştirmesin diye). Süre = sahne süresi (son kelime + kuyruk) + kapanış.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useVideoConfig, type CalculateMetadataFunction } from 'remotion';
import { toFrame } from '../shared/timing';
import { CCShortClose, SHORT_CLOSE_SECONDS } from './channel/ChannelArt';
import { resolveScene, SceneStack } from './kit/SceneStack';
import type { SceneList } from './kit/types';
import { CC } from './tokens';

export type NarratedShortProps = SceneList & { close?: boolean };

/** Sahne gövdesi + kapanış, kare. */
export const narratedShortFrames = (p: NarratedShortProps, fps: number): { body: number; close: number; total: number } => {
  const { close, ...scene } = p;
  const body = resolveScene(scene, fps).duration;
  const c = close === false ? 0 : toFrame(SHORT_CLOSE_SECONDS, fps);
  return { body, close: c, total: body + c };
};

export const calculateNarratedShortMetadata: CalculateMetadataFunction<NarratedShortProps> = ({ props }) => ({
  durationInFrames: narratedShortFrames(props, CC.motion.fps).total,
  fps: CC.motion.fps,
});

export const CCNarratedShort: React.FC<NarratedShortProps> = (props) => {
  const { fps } = useVideoConfig();
  const { close, ...scene } = props;
  if (scene.layout !== 'vertical') throw new Error('CCNarratedShort: layout vertical olmalı (9:16).');
  const fr = narratedShortFrames(props, fps);
  return (
    <AbsoluteFill style={{ backgroundColor: CC.palette.ink }}>
      <Sequence from={0} durationInFrames={fr.body} name="Scene" layout="none">
        <SceneStack scene={scene} />
      </Sequence>
      {fr.close > 0 ? (
        <Sequence from={fr.body} durationInFrames={fr.close} name="ShortClose" layout="none">
          <AbsoluteFill>
            <CCShortClose />
          </AbsoluteFill>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/** Studio önizlemesi için küçük, kurgusal örnek (üretim verisi değil; sampleWords benzeri). */
export const narratedShortDefaultProps: NarratedShortProps = {
  layout: 'vertical',
  surface: 'ink',
  signature: true,
  close: true,
  durationInFrames: 150,
  blocks: [
    { kind: 'DepthHeadline', start: 0, end: 150, props: { layout: 'stack', lines: [{ text: 'One price.', scale: 'l' }, { text: 'Forty years.', scale: 'xl' }] } },
    { kind: 'SourceStamp', start: 0, end: 150, props: { variant: 'strip', topic: 'Demo', source: 'Example', claimId: 'c0' } },
  ],
};
