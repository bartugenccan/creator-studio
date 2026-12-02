/** V4 ses: tam anlatım (audio/post/narration.wav kopyası) + konuşma bölgelerine göre ducking'li yatak müziği + olay SFX'i. */
import React from 'react';
import { Audio, interpolate, Sequence, staticFile } from 'remotion';
import { FPS, TOTAL_FRAMES, WORDS } from './cues';

const BED = 0.15;
const DUCK = 0.075;

/** Konuşma bölgeleri: 0,45 sn'den kısa boşluklar birleştirilir. */
const regions = (() => {
  const out: [number, number][] = [];
  for (const w of WORDS) {
    const last = out[out.length - 1];
    if (last && w.start - last[1] < 0.45) last[1] = w.end;
    else out.push([w.start, w.end]);
  }
  return out.map(([a, b]) => [Math.round(a * FPS), Math.round(b * FPS)] as [number, number]);
})();

const bedKeys = (() => {
  const xs: number[] = [0, 10];
  const ys: number[] = [0, BED];
  for (const [a, b] of regions) {
    const a0 = Math.max(xs[xs.length - 1]! + 1, a - 5);
    if (a0 >= a) continue;
    xs.push(a0, a, b + 2, b + 8);
    ys.push(BED, DUCK, DUCK, BED);
  }
  xs.push(TOTAL_FRAMES - 30, TOTAL_FRAMES);
  ys.push(BED, 0);
  return { xs, ys };
})();

export const musicVolume = (frame: number) =>
  interpolate(frame, bedKeys.xs, bedKeys.ys, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const Bed: React.FC = () => (
  <>
    <Audio src={staticFile('audio/narration.wav')} />
    <Audio src={staticFile('audio/music/ink-pad-dmin.wav')} volume={musicVolume} />
  </>
);

export const Sfx: React.FC<{ at: number; file: string; vol: number }> = ({ at, file, vol }) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none">
    <Audio src={staticFile(`audio/${file}`)} volume={vol} />
  </Sequence>
);
