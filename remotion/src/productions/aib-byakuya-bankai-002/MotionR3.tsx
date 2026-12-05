/**
 * Episode r3 motion primitives (open decision 34, Tier 2 pose-first). Poses are registered library canvases
 * (`poses/aib-byakuya-bankai-002/*`, normalised by `poses.py normalize`) placed by their ground anchor, so a
 * pose swap keeps the feet where the master's feet were. Motion is stepped at 12 fps; effects are procedural.
 */
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useVideoConfig} from 'remotion';
import {PixelCanvas} from '../../anime-in-bits/fxPixel';

type Canvas = {w: number; h: number; gx: number; gy: number; mh: number};
// Normalised pose canvases (normalize-report.json) and the idle masters they were scaled to.
const R1: Canvas = {w: 293, h: 428, gx: 141, gy: 420, mh: 422};
const R2: Canvas = {w: 304, h: 428, gx: 152, gy: 420, mh: 422};
// b4v2 (request poses-r3): replaces the salute-like b4 in the v4 cut
const R3: Canvas = {w: 269, h: 428, gx: 117, gy: 420, mh: 422};
const SK: Canvas = {w: 583, h: 430, gx: 318, gy: 422, mh: 424};
const BK: Canvas = {w: 427, h: 427, gx: 170, gy: 419, mh: 420};
const MASTER = {
  mb: {src: 'byakuya-', c: {w: 213, h: 422, gx: 69, gy: 412, mh: 422}},
  ms: {src: 'shikai-', c: {w: 401, h: 424, gx: 144, gy: 414, mh: 424}},
  mi: {src: 'ichigo-bankai-', c: {w: 389, h: 420, gx: 139, gy: 411, mh: 420}},
} as const;
const POSES = {
  b1: ['byakuya-r1-b1-sword-hold', R1], b2: ['byakuya-r1-b2-sword-release', R1], cut: ['byakuya-r1-b1-sword-cut', R1],
  b2b: ['byakuya-r2-b2b-arm-lowering', R2], b3: ['byakuya-r2-b3-open-hand', R2],
  b3b: ['byakuya-r2-b3b-guide-rise', R2], b4: ['byakuya-r2-b4-hand-guide', R2],
  b4v2: ['byakuya-r3-b4v2-hand-guide', R3],
  s1: ['ichigo-shikai-s1-defensive-stance', SK], s2: ['ichigo-shikai-s2-attack-anticipation', SK],
  s3: ['ichigo-shikai-s3-evasive-motion', SK], s4: ['ichigo-shikai-s4-recovery', SK],
  i1: ['ichigo-bankai-i1-defensive-stance', BK], i2: ['ichigo-bankai-i2-dodge-anticipation', BK],
  i3: ['ichigo-bankai-i3-evasive-leap', BK], i4: ['ichigo-bankai-i4-recovery', BK],
} as const satisfies Record<string, readonly [string, Canvas]>;
export type PoseKey = keyof typeof POSES | keyof typeof MASTER;

/** 12 fps step of a time in seconds. */
export const st = (t: number) => Math.floor(t * 12) / 12;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const useUnit = () => useVideoConfig().width / 180;

const resolve = (pose: PoseKey, idle: number) => pose in MASTER
  ? {src: MASTER[pose as keyof typeof MASTER].src + idle, c: MASTER[pose as keyof typeof MASTER].c}
  : {src: 'poses/' + POSES[pose as keyof typeof POSES][0], c: POSES[pose as keyof typeof POSES][1]};

/** A character placed by its ground anchor: `x` = foot x, `floor` = ground y, `height` = master-equivalent height (grid units). */
export const Actor: React.FC<{root: string; pose: PoseKey; idle?: number; x: number; floor: number; height: number;
  lift?: number; drop?: number; opacity?: number; flash?: boolean; ghost?: boolean; dim?: number}> = ({
  root, pose, idle = 0, x, floor, height, lift = 0, drop = 0, opacity = 1, flash = false, ghost = false, dim = 1,
}) => {
  const u = useUnit();
  const {src, c} = resolve(pose, idle);
  const k = height / c.mh;
  const filter = flash ? 'brightness(0) invert(1)' : ghost ? 'brightness(1.75) saturate(.35)'
    : dim === 1 ? undefined : 'brightness(' + dim + ')';
  return <Img src={staticFile(root + '/' + src + '.png')} style={{
    position: 'absolute', left: Math.round((x - c.gx * k) * u), top: Math.round((floor - lift - (c.gy - drop) * k) * u),
    width: Math.round(c.w * k * u), height: Math.round(c.h * k * u), imageRendering: 'pixelated', opacity, filter,
  }}/>;
};

/** Stepped arc between two foot positions; returns the position and the airborne progress. */
export const arc = (t: number, t0: number, dur: number, x0: number, x1: number, h: number) => {
  const p = clamp((st(t) - t0) / dur);
  return {x: x0 + (x1 - x0) * (1 - (1 - p) ** 2), lift: Math.sin(Math.PI * p) * h, p};
};

/** Afterimages along a lunge: two pale copies at earlier arc positions. */
export const Trail: React.FC<{root: string; pose: PoseKey; t: number; t0: number; dur: number; x0: number; x1: number;
  h: number; floor: number; height: number}> = ({root, pose, t, t0, dur, x0, x1, h, floor, height}) => {
  const now = arc(t, t0, dur, x0, x1, h);
  if (now.p <= 0 || now.p >= 1) return null;
  return <>{[.16, .08].map((back, i) => {
    const a = arc(t - back * dur * 2.2, t0, dur, x0, x1, h);
    return <Actor key={i} root={root} pose={pose} x={a.x} floor={floor} lift={a.lift} height={height} ghost opacity={.32 - i * .12}/>;
  })}</>;
};

/** Byakuya's own sword (cut from pose b1) leaves the hand, falls and sinks point-first, clipped at the entry line. */
export const SwordFall: React.FC<{root: string; x: number; floor: number; height: number; since: number}> = ({
  root, x, floor, height, since,
}) => {
  const u = useUnit();
  if (since < 0) return null;
  const k = height / R1.mh;
  const fall = R1.gy + 6 - 262, tf = .42, s = st(since);
  const drop = s < tf ? fall * (s / tf) ** 2 : fall + (s - tf) * 105;
  const entry = floor + 6 * k;
  const cx = x + (44 - R1.gx) * k;
  return <>
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: Math.round(entry * u), overflow: 'hidden'}}>
      <Actor root={root} pose="cut" x={x} floor={floor} height={height} drop={drop}/>
    </div>
    {s >= tf && <PixelCanvas active px={u} draw={(g) => {
      const age = s - tf;
      if (age < .17) {
        g.fillStyle = '#ffffff';
        for (let i = 0; i < 7; i++) g.fillRect(Math.round(cx + (i - 3) * 2.2), Math.round(entry - 1 - (i % 3) * (1 - age * 5)), 1, 1);
      }
      for (let j = 0; j < 3; j++) {
        const r = ((age * 26 + j * 9) % 27) * Math.max(.6, k * 3.2);
        const ry = r * .2;
        g.fillStyle = j === 0 ? '#ffe3ed' : '#b987b1';
        for (let a = 0; a < 40; a++) {
          const q = a / 40 * Math.PI * 2;
          g.fillRect(Math.round(cx + Math.cos(q) * r), Math.round(entry + Math.sin(q) * ry), 1, 1);
        }
      }
    }}/>}
  </>;
};

/** Camera: zoom about a grid point plus a grid-unit offset (shake). */
export const Cam: React.FC<{zoom?: number; cx?: number; cy?: number; dx?: number; dy?: number; children: React.ReactNode}> = ({
  zoom = 1, cx = 90, cy = 160, dx = 0, dy = 0, children,
}) => {
  const u = useUnit();
  return <AbsoluteFill style={{transform: 'translate(' + Math.round(dx * u) + 'px,' + Math.round(dy * u) + 'px) scale(' + zoom + ')',
    transformOrigin: cx * u + 'px ' + cy * u + 'px'}}>{children}</AbsoluteFill>;
};

/** Short decaying shake after an impact time (grid units, stepped). */
export const shake = (t: number, at: number, amp = 2): [number, number] => {
  const k = Math.floor((t - at) * 24);
  if (k < 0 || k > 5) return [0, 0];
  const s = [[-1, 0], [1, 1], [-1, -1], [1, 0], [0, 1], [-1, 0]][k]!;
  return [s[0]! * amp * (1 - k / 7), s[1]! * amp * (1 - k / 7)];
};

/** Horizontal speed lines behind a dash. */
export const SpeedLines: React.FC<{t: number; y0: number; y1: number; dir: 1 | -1; seed: string; n?: number}> = ({t, y0, y1, dir, seed, n = 22}) => {
  const u = useUnit();
  return <PixelCanvas active px={u} draw={(g) => {
    const s = st(t);
    for (let i = 0; i < n; i++) {
      const y = Math.round(y0 + random(seed + 'y' + i) * (y1 - y0));
      const len = 8 + Math.round(random(seed + 'l' + i) * 26);
      const x = ((random(seed + 'x' + i) * 240 + s * 520 * dir) % 240 + 240) % 240 - 30;
      g.fillStyle = i % 4 === 0 ? '#ffffff' : '#9d93b3';
      g.fillRect(Math.round(x), y, len, 1);
    }
  }}/>;
};

/** Impact frame: white burst star and a ring at a grid point, visible for `life` seconds after `at`. */
export const Impact: React.FC<{t: number; at: number; x: number; y: number; life?: number}> = ({t, at, x, y, life = .3}) => {
  const u = useUnit();
  const age = st(t) - at;
  if (age < 0 || age > life) return null;
  const p = age / life;
  return <PixelCanvas active px={u} draw={(g) => {
    for (let i = 0; i < 12; i++) {
      const q = i / 12 * Math.PI * 2 + .2;
      const r0 = 3 + p * 16, r1 = r0 + (i % 2 ? 6 : 12) * (1 - p);
      g.fillStyle = i % 3 === 0 ? '#e2acce' : '#ffffff';
      for (let r = r0; r < r1; r += 1) g.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * .8), 1, 1);
    }
    if (p < .34) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - 2), Math.round(y - 2), 5, 5); }
  }}/>;
};

const STEEL = {edge: '#f7f3fb', bevel: '#c9c2d4', bevelLow: '#a49cb2', flat: '#6d6580', flatDark: '#544c66', fuller: '#3c3550', line: '#8d84a0'};
const PINK = {edge: '#ffe3ed', bevel: '#f2c6de', bevelLow: '#e2acce', flat: '#b987b1', flatDark: '#9d719c', fuller: '#7d557f', line: '#e2acce'};

/**
 * Macro (glint beat): one edge of a giant blade from the rising rows, a crack runs in from the edge, a bevelled
 * shard with a point breaks off, catches the light and turns petal pink. `p` 0..1 over the beat (stepped by the caller).
 */
export const BladeMacro: React.FC<{p: number}> = ({p}) => {
  const {width} = useVideoConfig();
  return <PixelCanvas active px={width / 270} draw={(g) => {
    const theta = -.52;
    const band = (pal: typeof STEEL, x0: number, x1: number) => {
      g.fillStyle = pal.edge; g.fillRect(x0, -40, x1 - x0, 3);
      g.fillStyle = pal.bevel; g.fillRect(x0, -37, x1 - x0, 13);
      g.fillStyle = pal.bevelLow; g.fillRect(x0, -24, x1 - x0, 6);
      g.fillStyle = pal.line; g.fillRect(x0, -18, x1 - x0, 1);
      g.fillStyle = pal.flat; g.fillRect(x0, -17, x1 - x0, 26);
      g.fillStyle = pal.line; g.fillRect(x0, 9, x1 - x0, 1);
      g.fillStyle = pal.fuller; g.fillRect(x0, 10, x1 - x0, 9);
      g.fillStyle = pal.flatDark; g.fillRect(x0, 19, x1 - x0, 80);
    };
    const shard: [number, number][] = [[-14, -40], [40, -40], [22, -6], [3, -15]];
    const path = (pts: [number, number][]) => {
      g.beginPath(); g.moveTo(pts[0]![0], pts[0]![1]);
      for (const q of pts.slice(1)) g.lineTo(q[0], q[1]);
      g.closePath();
    };
    g.save();
    g.translate(128, 262); g.rotate(theta);
    band(STEEL, -320, 320);
    // light running along the edge
    if (p > .36 && p < .74) {
      const sx = -220 + (p - .36) / .38 * 300;
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(sx), -40, 18, 2);
      g.fillStyle = '#ffe3ed'; g.fillRect(Math.round(sx) - 10, -38, 10, 1);
    }
    const crack = clamp(p / .26);
    const sep = clamp((p - .26) / .5);
    // crack from the edge into the blade, along the shard boundary
    const route: [number, number][] = [[-14, -40], [3, -15], [22, -6], [40, -40]];
    const lens = route.slice(1).map((q, i) => Math.hypot(q[0] - route[i]![0], q[1] - route[i]![1]));
    let left = crack * lens.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lens.length && left > 0; i++) {
      const a = route[i]!, b = route[i + 1]!, f = Math.min(1, left / lens[i]!);
      const n = Math.ceil(lens[i]! * f);
      for (let j = 0; j <= n; j++) {
        const x = a[0] + (b[0] - a[0]) * f * j / Math.max(1, n), y = a[1] + (b[1] - a[1]) * f * j / Math.max(1, n);
        g.fillStyle = '#241d30'; g.fillRect(Math.round(x), Math.round(y), 2, 2);
        if (sep === 0) { g.fillStyle = '#ffe3ed'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
      }
      left -= lens[i]!;
    }
    if (sep > 0) {
      // the notch left behind
      g.save(); path(shard); g.fillStyle = '#1b1726'; g.fill(); g.restore();
      g.fillStyle = '#8d84a0';
      g.fillRect(3, -14, 19, 1);
      // the shard, lifted off the edge and turning in 12 fps steps
      const turn = Math.round(sep * 6) / 6 * .9;
      const cx = 13, cy = -25;
      const pink = clamp((p - .62) / .2);
      const scatter = clamp((p - .84) / .16);
      g.save();
      g.translate(cx + sep * 34, cy - sep * 74); g.rotate(-turn); g.translate(-cx, -cy);
      g.globalAlpha = 1 - scatter;
      path(shard); g.clip();
      band(pink > .5 ? PINK : STEEL, -30, 60);
      if (pink > 0 && pink <= .5) { g.fillStyle = '#e2acce'; g.fillRect(-30, -40, 90, 2); }
      g.restore();
      // glint on the point
      if (p > .44 && p < .66) {
        const tip = {x: 40 + sep * 34, y: -40 - sep * 74};
        const r = 3 + Math.sin((p - .44) / .22 * Math.PI) * 15;
        g.save(); g.translate(tip.x, tip.y); g.rotate(-theta);
        g.fillStyle = '#ffffff';
        g.fillRect(-Math.round(r), 0, Math.round(r * 2) + 1, 1);
        g.fillRect(0, -Math.round(r), 1, Math.round(r * 2) + 1);
        g.fillRect(-1, -1, 3, 3);
        g.fillStyle = '#ffe3ed';
        g.fillRect(-Math.round(r * .5), -Math.round(r * .5), 1, 1); g.fillRect(Math.round(r * .5), Math.round(r * .5), 1, 1);
        g.restore();
      }
      // petals peeling off the pink shard
      if (scatter > 0 || pink > .6) {
        for (let i = 0; i < 14; i++) {
          const a = random('macro/petal/' + i) * Math.PI * 2;
          const d = (.2 + scatter) * (18 + random('macro/d/' + i) * 46);
          const x = cx + sep * 34 + Math.cos(a) * d, y = cy - sep * 74 + Math.sin(a) * d * .7 + scatter * 10;
          g.fillStyle = ['#ffe3ed', '#f2c6de', '#e2acce'][i % 3]!;
          g.fillRect(Math.round(x), Math.round(y), 3, 2);
          g.fillRect(Math.round(x) + 1, Math.round(y) + 2, 1, 1);
        }
      }
    }
    g.restore();
  }}/>;
};
