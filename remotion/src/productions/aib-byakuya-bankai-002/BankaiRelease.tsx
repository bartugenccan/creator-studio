import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PixelCanvas} from '../../anime-in-bits/fxPixel';

export type ReleaseCues = {
  sinkEnd: number;
  darkEnd: number;
  riseEnd: number;
  fracture: number;
  ribbons: number;
};

export type ReleaseProps = {
  assetRoot: string;
  cues: ReleaseCues;
};

const WIDTH = 180;
const HEIGHT = 320;
const GROUND = 265;
const colors = {
  ripple: ['#24304d', '#687997', '#cbd6e8'],
  fragment: ['#72496f', '#b778aa', '#ebaecf', '#ffe1ed'],
  shadow: '#1d2338',
};

const unit = (value: number) => Math.max(0, Math.min(1, value));
const progress = (value: number, start: number, stop: number) => unit((value - start) / Math.max(.001, stop - start));

const rows = [1, .86, .72, .60, .48, .36, .25, .14, .04].map((depth, index) => {
  const height = Math.round(44 + 245 * depth * depth);
  const width = Math.round(4 + height * .29);
  const x = Math.round(7 + Math.pow(1 - depth, .83) * 68 - width * .64);
  return {index, height, width, x, floor: Math.round(239 + 32 * depth * depth)};
});

export const BankaiRelease: React.FC<ReleaseProps> = ({assetRoot, cues}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const sx = width / WIDTH;
  const sy = height / HEIGHT;
  const time = Math.floor(frame / fps * 15) / 15;
  const art = (name: string) => staticFile(assetRoot + '/' + name + '.png');
  const sprite = (name: string, x: number, y: number, w: number, h: number, transform?: string) =>
    <Img src={art(name)} style={{position: 'absolute', left: Math.round(x) * sx,
      top: Math.round(y) * sy, width: Math.round(w) * sx, height: Math.round(h) * sy,
      imageRendering: 'pixelated', transform}} />;

  if (time < cues.darkEnd) {
    const submerge = progress(time, 0, cues.sinkEnd);
    const y = GROUND - 123 + Math.round(124 * submerge * submerge);
    const dim = Easing.inOut(Easing.quad)(progress(time, cues.sinkEnd - .15, cues.darkEnd - .15));
    const wave = progress(time, cues.sinkEnd - .46, cues.darkEnd);
    return <AbsoluteFill>
      {sprite('sink-day', 0, 0, WIDTH, HEIGHT)}
      <AbsoluteFill style={{opacity: dim}}>{sprite('sink-indigo', 0, 0, WIDTH, HEIGHT)}</AbsoluteFill>
      <PixelCanvas active={wave > 0} px={sx} draw={(g) => {
        g.strokeStyle = colors.ripple[0]!;
        g.lineWidth = 2;
        const radius = Math.round(9 + 24 * wave);
        g.beginPath();
        g.ellipse(84, GROUND, radius, Math.round(radius / 5), 0, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = colors.ripple[wave < .75 ? 2 : 1]!;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(84, GROUND, Math.max(1, radius - 4), Math.max(1, Math.round(radius / 6)), 0, 0, Math.PI * 2);
        g.stroke();
      }} />
      {submerge < 1 && <AbsoluteFill style={{height: GROUND * sy, overflow: 'hidden'}}>
        {sprite('senbonzakura-point-down', 73, y, 22, 134)}
      </AbsoluteFill>}
    </AbsoluteFill>;
  }

  const crack = progress(time, cues.fracture, cues.ribbons);
  const wind = Math.max(0, time - cues.fracture);
  const byH = 106;
  const byW = Math.round(byH * 213 / 422);
  return <AbsoluteFill>
    {sprite('row-ground', 0, 0, WIDTH, HEIGHT)}
    <PixelCanvas active px={sx} draw={(g) => {
      g.fillStyle = colors.shadow;
      for (const row of rows) {
        const falloff = row.index * 3;
        g.fillRect(row.x + 9, row.floor - 1, Math.max(2, row.width / 2 - falloff), 2);
        g.fillRect(WIDTH - row.x - row.width / 2 - 9, row.floor - 1, Math.max(2, row.width / 2 - falloff), 2);
      }
    }} />
    {[...rows].reverse().flatMap((row) => {
      const delay = (rows.length - 1 - row.index) * .078;
      const raised = Easing.out(Easing.cubic)(progress(time, cues.darkEnd + delay, cues.riseEnd + delay * .35));
      const y = row.floor - Math.round(row.height * raised);
      const broken = progress(time, cues.fracture + row.index * .065, cues.ribbons + row.index * .025);
      return [false, true].map((right) => <AbsoluteFill key={row.index + ':' + right}
        style={{height: row.floor * sy, overflow: 'hidden'}}>
        <AbsoluteFill style={{clipPath: 'inset(' + Math.max(0, y + Math.round(row.height * broken)) * sy + 'px 0 0)'}}>
          {sprite('giant-sword', right ? WIDTH - row.x - row.width : row.x, y, row.width, row.height,
            right ? 'scaleX(-1)' : undefined)}
        </AbsoluteFill>
      </AbsoluteFill>);
    })}
    {sprite('byakuya', 59, 147, byW, byH)}
    <PixelCanvas active={crack > 0} px={sx} draw={(g) => {
      for (let i = 0; i < 240; i++) {
        const band = i % 3;
        const start = random('start' + i) * .88;
        if (crack < start) continue;
        const a = 1.2 + random('turn' + i) * Math.PI * 2 + wind * (1.1 + band * .34);
        const row = rows[i % rows.length]!;
        const x0 = i % 2 ? row.x + row.width : WIDTH - row.x - row.width;
        const y0 = row.floor - row.height * (.58 + .38 * random('edge' + i));
        const spread = Easing.out(Easing.quad)(progress(crack, start, Math.min(1, start + .5)));
        const x = Math.round(interpolate(spread, [0, 1], [x0, 91 + Math.cos(a) * (60 + band * 9)]));
        const y = Math.round(interpolate(spread, [0, 1], [y0, 111 + band * 25 + Math.sin(a) * (18 + band * 5)]));
        const mirror = Math.cos(a) > 0 ? 1 : -1;
        g.fillStyle = colors.fragment[(i + band) % colors.fragment.length]!;
        g.fillRect(x, y, mirror * 3, 1);
        g.fillRect(x + mirror * 2, y - 1, mirror * 2, 1);
        if (i % 7 === 0) {
          g.fillStyle = colors.fragment[3]!;
          g.fillRect(x + mirror, y, mirror * 2, 1);
        }
      }
    }} />
  </AbsoluteFill>;
};
