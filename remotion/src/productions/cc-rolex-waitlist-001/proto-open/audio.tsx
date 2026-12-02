/** Ortak ses katmanı: kesilmiş anlatım + yatak müziği (anlatım altında kısılır). SFX her yönde ayrı. */
import React from 'react';
import { Audio, interpolate, Sequence, staticFile } from 'remotion';
import { clamp } from './shot';
import { f, T } from './timing';

const BED = 0.16;
const DUCK = 0.09;

/** Anlatım altında DUCK, nefeslerde BED. `cutAt` (sn) verilirse müzik orada keskin kesilir, yoksa kuyrukta söner. */
export const musicVolume = (cutAt?: number) => (frame: number) => {
  if (cutAt !== undefined && frame >= f(cutAt)) return 0;
  const v = interpolate(
    frame,
    [0, 12, f(T.pricesEnd), f(T.pricesEnd) + 4, f(T.the1) - 4, f(T.the1), f(T.retailEnd), f(T.retailEnd) + 4, f(T.the2) - 4, f(T.the2), f(T.thatEnd), f(T.thatEnd) + 4, 276],
    [0, DUCK, DUCK, BED, BED, DUCK, DUCK, BED, BED, DUCK, DUCK, BED, cutAt === undefined ? 0 : BED],
    clamp,
  );
  return v;
};

export const Bed: React.FC<{ cutAt?: number }> = ({ cutAt }) => (
  <>
    <Audio src={staticFile('audio/narration-0-855.wav')} />
    <Audio src={staticFile('audio/music/ink-pad-dmin.wav')} volume={musicVolume(cutAt)} />
  </>
);

export const Sfx: React.FC<{ at: number; file: string; vol: number }> = ({ at, file, vol }) => (
  <Sequence from={f(at)} layout="none">
    <Audio src={staticFile(`audio/${file}`)} volume={vol} />
  </Sequence>
);
