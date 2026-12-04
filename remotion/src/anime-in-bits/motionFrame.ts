// Pure playback math for registered character motions (docs/character-motion.md). No DOM, no Remotion
// imports, so tools/test can exercise it directly.

export type MotionMode = 'once' | 'loop' | 'pingpong';
export interface MotionTiming {
  /** drawings per second the frames were exported at */
  fps: number;
  frames: number;
  mode?: MotionMode;
  /** output frames per drawing (stepped cadence: 2 = "on twos" at 24, 3 at 30 fps ≈ 10 drawings/s) */
  hold?: number;
}

/** Drawing index shown at output frame `frame` (rendered at `outFps`). Stepped: never interpolates. */
export function motionFrame(frame: number, outFps: number, t: MotionTiming): number {
  if (!(t.frames > 0) || !(t.fps > 0) || !(outFps > 0)) throw Error('motionFrame: invalid timing');
  if (frame < 0) return 0;
  const raw = t.hold && t.hold >= 1 ? Math.floor(frame / t.hold) : Math.floor((frame / outFps) * t.fps + 1e-9);
  const n = t.frames;
  switch (t.mode ?? 'once') {
    case 'loop':
      return raw % n;
    case 'pingpong': {
      if (n === 1) return 0;
      const p = raw % (2 * n - 2);
      return p < n ? p : 2 * n - 2 - p;
    }
    default:
      return Math.min(raw, n - 1);
  }
}

/** Output length in frames for a full play of a 'once' motion. */
export function motionDuration(outFps: number, t: MotionTiming): number {
  return t.hold && t.hold >= 1 ? t.frames * t.hold : Math.ceil((t.frames / t.fps) * outFps);
}

/** Pixel-density guard: a sprite may only be shown at a whole-number multiple of its native grid. */
export function integerScale(scale: number): number {
  if (!Number.isInteger(scale) || scale < 1) throw Error(`MotionClip scale must be a whole number ≥ 1 (got ${scale}); mixed pixel density is not allowed.`);
  return scale;
}

/** Keeps a registered anchor (e.g. the planted foot) on the same screen point every drawing. */
export function anchoredOffset(anchor: [number, number] | undefined, at: [number, number], scale: number): [number, number] {
  const [ax, ay] = anchor ?? [0, 0];
  return [Math.round(at[0] - ax * scale), Math.round(at[1] - ay * scale)];
}
