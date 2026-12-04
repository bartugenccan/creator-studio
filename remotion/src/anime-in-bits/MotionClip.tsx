import React from 'react';
import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { anchoredOffset, integerScale, motionFrame, type MotionMode } from './motionFrame';

/**
 * Plays a registered character motion (library.json kind "motion": transparent PNG drawings exported from
 * the rig provider). Playback only — no skeleton, no interpolation, no resampling: stepped drawings,
 * whole-number pixel scale (nearest neighbour), optional per-drawing anchors so a planted foot does not slide.
 * `frames` are staticFile paths inside the render's staged public dir (see docs/character-motion.md § Remotion).
 */
export const MotionClip: React.FC<{
  frames: string[];
  fps: number;
  hold?: number;
  mode?: MotionMode;
  from?: number;
  /** screen point (px) the anchor is pinned to */
  at: [number, number];
  /** per-drawing anchor in native sprite pixels (same length as frames), or one anchor for all */
  anchors?: [number, number][] | [number, number];
  /** native drawing size in px (library.json dimensions); the element is laid out at size × scale */
  size: [number, number];
  scale: number;
  flip?: boolean;
  style?: React.CSSProperties;
}> = ({ frames, fps, hold, mode = 'once', from = 0, at, anchors, size, scale, flip = false, style }) => {
  const frame = useCurrentFrame();
  const { fps: outFps } = useVideoConfig();
  const k = integerScale(scale);
  if (frame < from || !frames.length) return null;
  const i = motionFrame(frame - from, outFps, { fps, frames: frames.length, hold, mode });
  const anchor = Array.isArray(anchors?.[0]) ? (anchors as [number, number][])[i] : (anchors as [number, number] | undefined);
  const [ax] = anchor ?? [0, 0];
  const [x, y] = anchoredOffset(anchor, at, k);
  return (
    <Img
      src={staticFile(frames[i]!)}
      style={{
        position: 'absolute', left: x, top: y, width: size[0] * k, height: size[1] * k, imageRendering: 'pixelated',
        // layout at an exact whole multiple (no CSS transform scaling, which Chromium filters); flip mirrors about the anchor
        transformOrigin: `${ax * k}px 0px`, transform: flip ? 'scaleX(-1)' : undefined,
        ...style,
      }}
    />
  );
};
