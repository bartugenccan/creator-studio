/**
 * Bankai release r2 — director-notes.md § "Bankai release r2 (2026-12-04)".
 * B1 sink + top-down dither dark · B2 frozen silence · B3 tremor wide · B4 far→near eruption with
 * tilt/parallax/debris/shake · B5 low-angle hero · B6 front-born fracture · B7 two-layer pink vortex.
 * Cues are sequence seconds (0 = word "sink") mapped from words, never constants.
 */
import React from 'react';
import {AbsoluteFill, Easing, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PixelCanvas} from '../../anime-in-bits/fxPixel';

export type ReleaseCuesR2 = {
  A1: number; A2: number; A3: number; A5: number; A6: number; A7: number; A8: number; A9: number; A10: number;
  him: number; tiny: number; glints: number[];
};

const W = 180, H = 320, VP = {x: 90, y: 236};
const STEP = 1 / 15;
const PINK = ['#72496f', '#b778aa', '#ebaecf', '#ffe1ed'] as const;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const unit = (v: number) => Math.max(0, Math.min(1, v));
const prog = (v: number, a: number, b: number) => unit((v - a) / Math.max(.001, b - a));
const outCubic = Easing.out(Easing.cubic);
const bayer = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)]! + .5) / 16;

// Far rows R2–R7 (procedural), left side; right side mirrors x' = W − x − w.
const FAR = [112, 84, 62, 46, 34, 25].map((h, i) => {
  const w = Math.max(5, Math.round(h * .29));
  const inner = [30, 43, 53, 61, 67, 72][i]!;
  return {name: 'R' + (i + 2), h, w, x: inner - w, floor: [258, 252, 247, 243, 240, 238][i]!};
});
const START = {R7: 0, R6: .17, R5: .32, R4: .45, R3: .56, R2: .67, R1: .79, R0: 1} as Record<string, number>;
const RISE_FR = (name: string) => name === 'R0' ? 6 : name === 'R1' ? 5 : 4;
const R1 = {x: 6, floor: 268, w: 45, h: 155};
const R0 = {x: -58, floor: 300, w: 90, h: 310};

export const BankaiReleaseR2: React.FC<{assetRoot: string; root: string; cues: ReleaseCuesR2}> = ({assetRoot, root, cues: c}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const sx = width / W, sy = height / H;
  const t = Math.floor(frame / fps * 15) / 15;
  const art = (n: string) => staticFile(assetRoot + '/' + n + '.png');
  const idle = (rate: number) => staticFile(root + '/byakuya-' + (Math.floor(t * rate) % 4) + '.png');
  const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({position: 'absolute',
    left: Math.round(x) * sx, top: Math.round(y) * sy, width: Math.round(w) * sx, height: Math.round(h) * sy,
    imageRendering: 'pixelated'});
  const shift = (dx: number, dy: number, children: React.ReactNode, key?: string) =>
    <AbsoluteFill key={key} style={{transform: `translate(${Math.round(dx) * sx}px, ${Math.round(dy) * sy}px)`}}>{children}</AbsoluteFill>;

  // ---- rise schedule (B4) ----
  const winEnd = c.A5 - .4;
  const startOf = (name: string) => c.A3 + START[name]! * (winEnd - c.A3);
  const landOf = (name: string) => startOf(name) + RISE_FR(name) * STEP;
  const rise = (name: string) => outCubic(prog(t, startOf(name), landOf(name)));

  // ---- shake ----
  const shake = (() => {
    let dx = 0, dy = 0;
    const k = (T: number) => Math.floor((t - T) * 15 + 1e-6);
    [.15, .4, .62, .85].forEach((f, i) => { const n = k(c.A2 + f * (c.A3 - c.A2)); if (n >= 0 && n < 2) dy += i % 2 ? -1 : 1; });
    for (const r of ['R2', 'R1']) { const n = k(landOf(r)); if (n >= 0 && n < 2) dy += 1; }
    const n0 = k(c.A5);
    if (n0 >= 0 && n0 < 4) { dx += [3, -2, 1, 0][n0]!; dy += [2, -1, 1, 0][n0]!; }
    const n8 = k(c.A8);
    if (n8 >= 0 && n8 < 2) dx += n8 ? -2 : 2;
    return {dx, dy};
  })();

  // ================= B1 / B2 : sink, dark, silence =================
  if (t < c.A2) {
    const tb = Math.min(t, c.A1);                 // B2 freezes every layer at A1
    const sub = prog(tb, 0, c.A1);
    const hiltY = 265 - 123 + Math.round(124 * sub * sub);
    const lift = -Math.round(4 * sub);
    const dark = prog(tb, .37, c.A1);
    const indigo = Math.round(dark * 4) / 4;
    const close = prog(tb, c.A1 - .7, c.A1);
    const glint = t >= c.A1 && t < c.A1 + STEP;
    return <AbsoluteFill style={{backgroundColor: '#0b0f1c'}}>
      {shift(0, lift, <>
        <Img src={art('sink-day')} style={box(0, 0, W, H)}/>
        <Img src={art('sink-indigo')} style={{...box(0, 0, W, H), opacity: indigo}}/>
        {sub < 1 && <AbsoluteFill style={{height: 265 * sy, overflow: 'hidden'}}>
          <Img src={art('senbonzakura-point-down')} style={box(73, hiltY, 22, 134)}/>
        </AbsoluteFill>}
        <PixelCanvas active px={sx} draw={(g) => {
          // contact ripple + dust
          const wave = prog(tb, c.A1 - .5, c.A1);
          if (wave > 0) {
            const r = Math.round(9 + 24 * wave);
            g.strokeStyle = '#24304d'; g.lineWidth = 2;
            g.beginPath(); g.ellipse(84, 265, r, Math.round(r / 5), 0, 0, Math.PI * 2); g.stroke();
            g.strokeStyle = '#687997'; g.lineWidth = 1;
            g.beginPath(); g.ellipse(84, 265, Math.max(1, r - 4), Math.max(1, Math.round(r / 6)), 0, 0, Math.PI * 2); g.stroke();
          }
          const dustAge = (tb - .2) % .34;
          if (sub > .05 && sub < 1) for (let i = 0; i < 9; i++) {
            g.fillStyle = '#6b7391';
            g.fillRect(80 + Math.round(random('d' + i) * 9), 263 - Math.round(dustAge * 20 * (.5 + random('e' + i))), 1, 1);
          }
          if (glint) { g.fillStyle = '#cbd6e8'; g.fillRect(84, 263, 1, 1); }
        }}/>
      </>)}
      {/* top-down dark in posterized bands (dither fallback) with a closing light pool at the hilt */}
      {(() => {
        const front = H * 1.25 * Easing.in(Easing.quad)(dark);
        const rx = Math.round(60 * (1 - close)), ry = Math.round(14 * (1 - close));
        const bands = [0, 1, 2, 3].map((k) => {
          const bottom = Math.round((front - k * 22) / 4) * 4;
          return bottom <= 0 ? null : <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 0,
            height: Math.min(H, bottom) * sy, background: '#0b0f1c', opacity: .23,
            WebkitMaskImage: rx > 0 ? `radial-gradient(${rx * sx}px ${ry * sy}px at ${84 * sx}px ${(262 + lift) * sy}px, transparent 0, transparent 99%, #000 100%)` : undefined}}/>;
        });
        return <>{bands}</>;
      })()}
    </AbsoluteFill>;
  }

  // ================= shared wide world (B3, B4, I-hold, B7) =================
  const tiltP = prog(t, c.A3, winEnd);
  const tiltHold = c.A6 - c.A5 > 1.5 ? 4 * prog(t, c.A5 + .4, c.A6) : 0;
  const tilt = 10 * tiltP + tiltHold;
  const stream = t >= c.A9;
  const pinkLight = stream;

  // dissolve of a blade, tip→base over 8 frames, starting at T
  const front = (T: number) => prog(t, T, T + 8 * STEP);
  const dissolveAt = (name: string) => c.A9 + (name === 'R1' ? 0 : (Number(name.slice(1)) - 1) * .07);

  // ---- particle vortex (B6/B7) ----
  type P = {x: number; y: number; col: string; s: number; back: boolean};
  const vortex = (count: number, scale: number, ox: number, oy: number): P[] => {
    const out: P[] = [];
    const age = t - c.A8;
    if (age < 0) return out;
    for (let i = 0; i < count; i++) {
      const band = i % 3;
      const right = i % 2 === 1;
      // birth on the R0 dissolve front (hero coordinates)
      const yi = random('py' + i);
      const born = c.A8 + yi * 8 * STEP;
      const a = t - born;
      if (a < 0) continue;
      const bx = (right ? 114 : -24) + 90 * (.3 + .4 * random('px' + i));
      const by = -26 + 310 * yi;
      const dir = right ? 1 : -1;
      const fx = bx + dir * (15 + 15 * random('pv' + i)) * a;
      const fy = by - 7.5 * a;
      const th0 = random('th' + i) * Math.PI * 2;
      const w = .9 + .5 * random('w' + i);
      const th = th0 + w * a;
      // a loose cloud, not clean orbit lines: per-particle radius jitter and vertical drift
      const rx = 70 + band * 13 + (random('jr' + i) - .5) * 26;
      const ry = 20 + band * 11 + (random('jy' + i) - .5) * 14;
      const ringX = 90 + Math.cos(th) * rx;
      const ringY = 182 + Math.sin(th) * ry + Math.sin(th * 3 + i) * 5 + (random('dy' + i) - .5) * 18;
      const m = Easing.inOut(Easing.quad)(unit(a / .6));
      const x = (fx * (1 - m) + (ringX * scale + ox) * m);
      const y = (fy * (1 - m) + (ringY * scale + oy) * m);
      if (y > 268) continue;                                  // keep the caption band clear
      const col = a < 2 * STEP ? '#cbd6e8' : band === 0 ? PINK[i % 2]! : band === 1 ? PINK[1 + (i % 2)]! : PINK[2 + (i % 2)]!;
      out.push({x, y, col, s: band, back: Math.sin(th) < 0 && m > .5});
    }
    return out;
  };
  const drawParticles = (ps: P[], back: boolean) => (g: CanvasRenderingContext2D) => {
    for (const p of ps) {
      if (p.back !== back) continue;
      const x = Math.round(p.x), y = Math.round(p.y);
      g.fillStyle = p.col;
      g.fillRect(x, y, p.s === 0 ? 1 : p.s === 1 ? 2 : 3, 1);
      if (p.s === 2) { g.fillStyle = PINK[3]; g.fillRect(x + 2, y, 1, 1); }
    }
  };

  // ================= B5 / B6 : low-angle hero =================
  if (t >= c.A6 && t < c.A9) {
    const crane = -Math.round(6 * prog(t, c.A6, c.A8));
    const fr = front(c.A8);
    const tipY = -26;
    const frontY = tipY + 310 * fr;
    const teeth = (x0: number, w: number) => {
      const pts: string[] = [];
      for (let x = 0; x <= w; x += 4) {
        const j = Math.round((random('tooth' + x + ':' + frame) - .5) * 6) + (x / 4 % 2 ? 4 : 0);
        pts.push(`${(x0 + x) * sx}px ${(frontY + j) * sy}px`);
      }
      return `polygon(${pts.join(',')}, ${(x0 + w) * sx}px ${H * sy}px, ${x0 * sx}px ${H * sy}px)`;
    };
    const flash = Math.floor((t - c.A8) * 15 + 1e-6) === 0;
    const pinkTell = prog(t, c.A7, c.A7 + 2 * STEP);
    const glintY = (() => { const n = (t - c.him) * 15; return n >= 0 && n < 6 ? n / 6 : -1; })();
    const blade = (x: number, right: boolean) => {
      const st: React.CSSProperties = {...box(x, tipY, 90, 310), transform: right ? 'scaleX(-1)' : undefined};
      return <AbsoluteFill key={'b' + x} style={{clipPath: fr > 0 ? teeth(x, 90) : undefined}}>
        <Img src={art('giant-sword')} style={st}/>
        {pinkTell > 0 && <Img src={art('giant-sword')} style={{...st, opacity: .55 * pinkTell,
          filter: 'sepia(1) hue-rotate(280deg) saturate(2.4) brightness(1.35)'}}/>}
        {glintY >= 0 && <AbsoluteFill style={{clipPath: `inset(${(250 - 270 * glintY - 6) * sy}px ${(W - x - 90 * (right ? .38 : .8)) * sx}px ${(H - (250 - 270 * glintY)) * sy}px ${(x + 90 * (right ? .2 : .62)) * sx}px)`}}>
          <Img src={art('giant-sword')} style={{...st, filter: 'brightness(3)'}}/></AbsoluteFill>}
        {flash && <Img src={art('giant-sword')} style={{...st, filter: 'brightness(0) invert(1)'}}/>}
      </AbsoluteFill>;
    };
    const ps = vortex(350, 1, 0, 0);
    const rim = pinkTell > 0 ? ' drop-shadow(-' + sx + 'px 0 0 #ebaecf)' : '';
    return <AbsoluteFill style={{backgroundColor: '#0b0f1c', overflow: 'hidden'}}>
      {shift(shake.dx, shake.dy + crane, <>
        <Img src={art('row-ground')} style={{...box(-20, -40, 220, 391), filter: 'brightness(.55)'}}/>
        {t < c.A8 && <>
          <Img src={art('giant-sword')} style={{...box(30, 250 - 155, 45, 155), filter: 'brightness(.6)'}}/>
          <Img src={art('giant-sword')} style={{...box(105, 250 - 155, 45, 155), filter: 'brightness(.6)', transform: 'scaleX(-1)'}}/>
        </>}
        {blade(-24, false)}
        {blade(114, true)}
        <PixelCanvas active={ps.length > 0} px={sx} draw={drawParticles(ps, true)}/>
        <Img src={idle(4)} style={{...box(37, 300 - 211 * .973, 107, 211),
          filter: 'drop-shadow(' + sx + 'px 0 0 #9fb4d8) brightness(.85)' + rim}}/>
        <PixelCanvas active={ps.length > 0} px={sx} draw={drawParticles(ps, false)}/>
      </>)}
    </AbsoluteFill>;
  }

  // ================= B3 / B4 / I-hold / B7 : wide =================
  const lay = (f: number) => tilt * f;
  const ps = stream ? vortex(760, 1, 0, 0) : [];
  const tiny = t >= c.tiny ? t - c.tiny : -1;
  const glintOn = c.glints.some((g) => t >= g && t < g + 3 * STEP);
  const seams = prog(t, c.A2, c.A3);
  const r1Rise = rise('R1');
  const r1Bright = t >= startOf('R1') && t < startOf('R1') + 3 * STEP ? 1.7 : glintOn ? 1.45 : 1;
  const r1Front = stream ? front(dissolveAt('R1')) : 0;
  const r1Y = R1.floor - Math.round(R1.h * r1Rise);
  const r0Visible = !stream && t >= startOf('R0');
  const r0p = prog(t, startOf('R0'), landOf('R0'));
  const r0Y = R0.floor - Math.round((R0.h + 4) * outCubic(r0p)) + (t >= landOf('R0') ? Math.round(4 * prog(t, landOf('R0'), landOf('R0') + 2 * STEP)) : 0);

  return <AbsoluteFill style={{backgroundColor: '#0b0f1c', overflow: 'hidden'}}>
    {shift(shake.dx, shake.dy, <>
      {shift(0, lay(.4), <>
        <Img src={art('row-ground')} style={box(0, 0, W, H)}/>
        {[[0, 80, .5], [80, 160, .34], [160, VP.y, .18]].map(([a, b, o]) =>
          <div key={a} style={{position: 'absolute', left: 0, right: 0, top: a! * sy, height: (b! - a!) * sy, background: '#0b0f1c', opacity: o}}/>)}
        <PixelCanvas active px={sx} draw={(g) => {
          // seam lanes from the VP toward each future row floor (B3)
          if (t < c.A3 + .6) {
            const flick = Math.floor(t * 15) % 3 === 0 ? '#cfe0ff' : '#6f86b8';
            FAR.concat([{name: 'R1', h: 0, w: 0, x: R1.x + R1.w - 2, floor: R1.floor}]).forEach((r, i) => {
              const lit = seams * 3 > (FAR.length - i) / FAR.length * 3 - 1 || t >= c.A3;
              if (!lit) return;
              g.fillStyle = flick;
              for (const right of [false, true]) {
                const ex = right ? W - (r.x + r.w) : r.x + r.w, ey = r.floor;
                const n = Math.max(Math.abs(ex - VP.x), Math.abs(ey - VP.y));
                for (let s = 0; s <= n; s++) g.fillRect(Math.round(VP.x + (ex - VP.x) * s / n), Math.round(VP.y + (ey - VP.y) * s / n), 1, 1);
              }
            });
          }
          // far rows R2–R7
          for (const r of [...FAR].reverse()) {
            const rr = outCubic(prog(t, startOf(r.name), landOf(r.name)));
            if (rr <= 0) continue;
            const fr = stream ? front(dissolveAt(r.name)) : 0;
            const top = r.floor - r.h * rr + r.h * fr;
            if (top >= r.floor) continue;
            const fresh = t < startOf(r.name) + 3 * STEP;
            // depth haze: nearer rows brighter
            const near = 1 - FAR.indexOf(r) / FAR.length;
            const body = near > .6 ? '#4a5878' : near > .3 ? '#3a4766' : '#2e3954';
            for (const right of [false, true]) {
              const x0 = right ? W - r.x - r.w : r.x;
              const tip = Math.max(3, Math.round(r.w * .7));
              const apex = r.floor - r.h * rr;
              for (let y = Math.round(top); y < r.floor; y++) {
                const dTip = y - apex;
                const half = dTip < tip ? Math.max(0, Math.round(r.w / 2 * dTip / tip)) : Math.round(r.w / 2);
                const left = Math.round(x0 + r.w / 2 - half), wd = Math.max(1, half * 2);
                g.fillStyle = body; g.fillRect(left, y, wd, 1);
                g.fillStyle = '#26304b'; g.fillRect(right ? left : left + wd - Math.max(1, Math.round(wd / 3)), y, Math.max(1, Math.round(wd / 3)), 1);
                g.fillStyle = fresh ? '#e6eefc' : '#8fa2c2';
                g.fillRect(right ? left + wd - 1 : left, y, 1, 1);
              }
            }
          }
          // ground fog band
          g.fillStyle = '#1a2036';
          for (let y = 236; y <= 248; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < .4) g.fillRect(x, y, 1, 1);
          // pink floor bounce (B7)
          if (pinkLight) {
            g.fillStyle = '#3a2740';
            const k = prog(t, c.A9, c.A9 + .5);
            for (let y = 240; y <= 262; y++) for (let x = 0; x < W; x++) {
              const d = Math.hypot((x - 90) / 80, (y - 252) / 11);
              if (d < 1 && bayer(x, y) < (1 - d) * .8 * k) g.fillRect(x, y, 1, 1);
            }
          }
        }}/>
      </>)}
      {shift(0, lay(.8), r1Rise > 0 && [false, true].map((right) =>
        <AbsoluteFill key={'r1' + right} style={{height: R1.floor * sy, overflow: 'hidden'}}>
          <AbsoluteFill style={{clipPath: r1Front > 0 ? `inset(${(r1Y + R1.h * r1Front) * sy}px 0 0 0)` : undefined}}>
            <Img src={art('giant-sword')} style={{...box(right ? W - R1.x - R1.w : R1.x, r1Y, R1.w, R1.h),
              transform: right ? 'scaleX(-1)' : undefined, filter: r1Bright !== 1 ? `brightness(${r1Bright})` : undefined}}/>
          </AbsoluteFill>
        </AbsoluteFill>))}
      {shift(0, lay(.7), <>
        <PixelCanvas active={ps.length > 0} px={sx} draw={drawParticles(ps, true)}/>
        <Img src={idle(3)} style={{...box(55, 258 - 140 * .973, 71, 140),
          filter: pinkLight ? `drop-shadow(-${sx}px 0 0 #ebaecf) brightness(.85)` : `drop-shadow(${sx}px 0 0 #9fb4d8) brightness(.8)`}}/>
        <PixelCanvas active={ps.length > 0} px={sx} draw={drawParticles(ps, false)}/>
      </>)}
      {shift(0, lay(1), r0Visible && [false, true].map((right) =>
        <AbsoluteFill key={'r0' + right} style={{height: R0.floor * sy, overflow: 'hidden'}}>
          <Img src={art('giant-sword')} style={{...box(right ? W - R0.x - R0.w : R0.x, r0Y, R0.w, R0.h),
            transform: right ? 'scaleX(-1)' : undefined, filter: t < landOf('R0') + 3 * STEP ? 'brightness(1.6)' : undefined}}/>
        </AbsoluteFill>))}
      <PixelCanvas active px={sx} draw={(g) => {
        // debris bursts at each landing (ballistic), dust dither after
        for (const name of ['R7', 'R6', 'R5', 'R4', 'R3', 'R2', 'R1', 'R0']) {
          const T = startOf(name);
          const a = t - T;
          if (a < 0 || a > .7 || (stream && name === 'R0')) continue;
          const far = FAR.find((r) => r.name === name);
          const floor = name === 'R0' ? 300 : name === 'R1' ? R1.floor : far!.floor;
          const cx = name === 'R0' ? R0.x + R0.w : name === 'R1' ? R1.x + R1.w / 2 : far!.x + far!.w / 2;
          const n = name === 'R0' ? 60 : name === 'R1' ? 30 : 12;
          const pull = name === 'R0' || name === 'R1' ? 0 : lay(.4);
          for (const right of [false, true]) {
            const x0 = right ? W - cx : cx;
            for (let i = 0; i < n; i++) {
              const v = (name === 'R0' ? 80 : 40) * (.4 + .6 * random(name + 'v' + i));
              const vx = (random(name + 'x' + i) - .5) * (name === 'R0' ? 70 : 30);
              const y = floor + pull - (v * a - 160 * a * a);
              if (y > floor + pull + 1 || y > 268) continue;
              g.fillStyle = i % 2 ? '#4a5170' : '#6b7391';
              const s = 1 + (i % 3 === 0 ? 1 : 0);
              g.fillRect(Math.round(x0 + vx * a), Math.round(y), s, s);
            }
            if (a > .2 && a < .7) {
              g.fillStyle = '#4a5170';
              const k = 1 - prog(a, .2, .7);
              for (let y = floor - 6; y <= floor; y++) for (let x = Math.round(x0 - 10); x <= x0 + 10; x++)
                if (y < 268 && bayer(x, y) < .35 * k) g.fillRect(x, y + Math.round(pull), 1, 1);
            }
          }
        }
        // grit hops during the tremor (B3)
        if (t < c.A3) {
          const hop = shake.dy !== 0 ? 1 : 0;
          for (let i = 0; i < 30; i++) {
            g.fillStyle = '#4a5170';
            g.fillRect(Math.round(20 + random('g' + i) * 140), Math.round(244 + random('h' + i) * 20) - hop * (1 + (i % 2)), 1, 1);
          }
        }
        // near-lens blade fragments from "tiny"
        if (tiny >= 0) for (let i = 0; i < 7; i++) {
          const sp = 6 + 3 * random('nf' + i);
          const x = -12 + ((tiny * 15 * sp + random('nfo' + i) * 200) % 210);
          const y = 40 + random('nfy' + i) * 200;
          g.fillStyle = PINK[3]; g.fillRect(Math.round(x), Math.round(y), 4, 1);
          g.fillStyle = PINK[2]; g.fillRect(Math.round(x) + 1, Math.round(y) + 1, 5, 1);
          g.fillStyle = PINK[1]; g.fillRect(Math.round(x) + 3, Math.round(y) + 2, 4, 1);
        }
      }}/>
    </>)}
  </AbsoluteFill>;
};
