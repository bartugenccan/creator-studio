import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Word} from '../../shared/timing';
import {Captions, usePixelFont} from '../../anime-in-bits/PocV2';
import {PixelCanvas} from '../../anime-in-bits/fxPixel';
import {BankaiRelease, type ReleaseCues} from './BankaiRelease';
import {BankaiReleaseR2, type ReleaseCuesR2} from './BankaiReleaseR2';
import {Actor, BladeMacro, Cam, Impact, SpeedLines, SwordFall, Trail, arc, shake, st} from './MotionR3';
import brand from '../../../../channels/anime-in-bits/brand-tokens.json';

const grid = {w: 180, h: 320};
const {colors} = brand.identity;
const shardColors = ['#9d719c', '#b987b1', '#e2acce', '#f2c6de', '#ffe3ed'] as const;
const C = {
  context: 12, counter: 18, firstDrop: 29, grips: 32, sink: 36, ground: 40, name: 41,
  rise: 48, crack: 52, slivers: 57, glint: 58, defense: 70, strike: 81, shield: 87,
  streams: 91, later: 99, dodge: 105, hand: 108, doubles: 118, last: 121, payoff: 127,
};

type InternalReveal = {
  bankai: Word;
  sinkEnd: number;
  rowsStart: number;
  rowsFull: number;
};
type EpisodeProps = { assetRoot: string; words: Word[]; duration: number; internalReveal?: InternalReveal; release?: 'r2'; motion?: 'r3';
  /** script v4: the 15 hook words and the words shown as captions (hook, original dialogue, explanation). */
  hook?: Word[]; captionWords?: Word[] };
const bounds = (n: number) => Math.max(0, Math.min(1, n));
const look = (n: number, a: number, b: number) => bounds((n - a) / Math.max(.0001, b - a));
const smooth = (n: number) => Easing.inOut(Easing.quad)(bounds(n));

const Art: React.FC<{root: string; src: string; x?: number; y?: number; w?: number; h?: number;
  flip?: boolean; rotate?: number; opacity?: number; brightness?: number}> = ({
  root, src, x = 0, y = 0, w = grid.w, h = grid.h, flip = false, rotate = 0, opacity = 1, brightness = 1,
}) => {
  const {width,height} = useVideoConfig();
  const sx = width / grid.w, sy = height / grid.h;
  return <Img src={staticFile(root + '/' + src + '.png')} style={{
    position: 'absolute', left: Math.round(x) * sx, top: Math.round(y) * sy,
    width: Math.round(w) * sx, height: Math.round(h) * sy, imageRendering: 'pixelated',
    opacity, transform: 'scaleX(' + (flip ? -1 : 1) + ') rotate(' + rotate + 'deg)',
    filter: brightness === 1 ? undefined : 'brightness(' + brightness + ')',
  }} />;
};

const Tag: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', top: '12.2%', left: '9.5%', maxWidth: '81%',
    borderLeft: '6px solid ' + colors.ember, background: colors.ink, color: colors.cream,
    padding: '14px 17px', font: '700 39px monospace', letterSpacing: '0.11em'}}>
    {children}
  </div>
);

const Hill: React.FC<{root: string; dim?: number; push?: number}> = ({root,dim=1,push=1}) =>
  <Art root={root} src="hill" x={(1-push)*90} y={(1-push)*218} w={180*push} h={320*push} brightness={dim} />;

const Feet: React.FC<{root: string; actor: 'byakuya' | 'shikai' | 'ichigo-bankai'; x: number; floor: number; height: number; idle: number; tilt?: number}> = ({
  root, actor, x, floor, height, idle, tilt = 0,
}) => {
  const isBy = actor === 'byakuya';
  const ratio = isBy ? 213/422 : actor === 'shikai' ? 401/424 : 389/420;
  const w = height * ratio;
  return <Art root={root} src={actor + '-' + idle} x={x} y={floor-height*.973} w={w} h={height} rotate={tilt} />;
};

const HeldSword: React.FC<{root: string; shift?: number}> = ({root,shift=0}) => {
  const {width}=useVideoConfig();
  return <>
    <PixelCanvas active px={width/grid.w} draw={(g) => {
      g.save();
      g.translate(shift,0);
      g.fillStyle='#2d263b';
      g.beginPath();
      g.moveTo(150,162); g.lineTo(148,170); g.lineTo(136,163); g.lineTo(121,152);
      g.lineTo(124,146); g.lineTo(140,155); g.closePath(); g.fill();
      g.strokeStyle='#786d84';
      g.lineWidth=1;
      g.beginPath(); g.moveTo(125,149); g.lineTo(141,158); g.stroke();
      g.fillStyle='#d1c9d1'; g.fillRect(122,146,5,4);
      g.restore();
    }}/>
    <Art root={root} src="release/senbonzakura-point-down" x={116+shift} y={139} w={14} h={78}/>
    <PixelCanvas active px={width/grid.w} draw={(g) => {
      g.fillStyle='#302538'; g.fillRect(120+shift,145,7,6);
      g.fillStyle='#db9f87'; g.fillRect(121+shift,145,5,4);
      g.fillStyle='#f4bf9f'; g.fillRect(121+shift,145,4,1);
    }}/>
  </>;
};

const Trajectories: React.FC<{mode: 'defense'|'split'|'fast'|'showcase'|'spark'; time: number; mix: number; phase?: number}> = ({
  mode,time,mix,phase=0,
}) => {
  const {width}=useVideoConfig();
  return <PixelCanvas active={mix>0} px={width/grid.w} draw={(g) => {
    if (mode === 'spark') {
      const progress = bounds(mix);
      for (let i=0;i<24;i++) {
        const x=32 + progress * 83 + (i%6)*2;
        const y=184 + (i%9)*3 - i*.3 - Math.sin(progress*Math.PI)*16;
        g.fillStyle=shardColors[i%3+2]!;
        g.fillRect(Math.round(x),Math.round(y),2+(i%3),1);
      }
      return;
    }
    for (let i = 0; i < 225; i++) {
      const r=random('blade/a/'+i);
      const q=random('blade/b/'+i);
      const band=i%3;
      let x: number, y: number;
      if (mode === 'defense') {
        const a=r*Math.PI*2 + time*.45;
        const radius=14+8*q;
        x=113+Math.cos(a)*radius*.54+q*4;
        y=190+Math.sin(a)*radius*1.38;
      } else if (mode === 'showcase') {
        const a=r*Math.PI*2 + time * (.32+band*.18);
        x=88+Math.cos(a)*(46+band*10)+(q-.5)*7;
        y=176+Math.sin(a)*(14+band*12)-band*9;
      } else {
        const speed=mode === 'fast' ? 2 : 1;
        const u=(r+time*.38*speed+phase) % 1;
        x=151-u*130+(q-.5)*9;
        y=184 + Math.sin(u*3.3+.6*(band-1))*(11+band*8) - band*22 + (q-.5)*8;
        if (mode==='split') y+=band*9*Math.sin(u*Math.PI)-mix*7;
      }
      if (q>mix+.08) continue;
      const px=Math.round(x),py=Math.round(y);
      g.fillStyle=shardColors[i%shardColors.length]!;
      g.fillRect(px,py,2+Number(i%9===0),1);
      if (i%3===0) g.fillRect(px+2,py-1,1,1);
    }
  }} />;
};

const Grip: React.FC<{root: string; mix: number; withoutSword?: boolean}> = ({root, mix, withoutSword}) => {
  return <AbsoluteFill>
    <Hill root={root} dim={.72} push={1.23}/>
    <Art root={root} src="release/byakuya" x={58} y={123} w={217} h={428} brightness={.88}/>
    <div style={{position:'absolute',inset:0,background:'#342e45',
      clipPath:'polygon(32% 67%, 43% 62.5%, 56% 62%, 75% 65.5%, 78% 69%, 68% 74%, 50% 73%, 35% 70%)'}}/>
    <div style={{position:'absolute',inset:0,background:colors.mist,
      clipPath:'polygon(32% 67%, 40% 63%, 44% 62.5%, 39% 65%, 35% 68%)'}}/>
    {!withoutSword && <Art root={root} src="release/senbonzakura-point-down" x={97}
      y={90+smooth(mix)*102} w={24} h={145}/>}
    {mix < .18 && !withoutSword
      ? <Art root={root} src="release/release-right-hand-grip" x={46} y={82} w={83} h={138}/>
      : <Art root={root} src="release/release-right-hand-open" x={46} y={82} w={83} h={138}/>}
  </AbsoluteFill>;
};

/**
 * Episode r3 (open decision 34): pose-first scenes outside the release sequence. Ichigo is in Shikai during the
 * activation and the first demonstrations, in Bankai only from "Later". Byakuya stays still while the blades move,
 * and moves his hand only on "guides the blades with his hands".
 */
const EpisodeR3: React.FC<{root: string; t: number; at: (i: number) => number; idle: number; tick: number; v4?: boolean}> = ({root, t, at, idle, tick, v4}) => {
  // v4 (user, 2026-12-05): the blade-guiding gesture is b4v2 (bent elbow, palm up, wrist-led) in the close-up and the
  // 2x wide shot; the rigid straight-arm b3b/b4 do not appear. The sword-release poses (b1, b2, b2b) are unchanged.
  const guide = v4 ? 'b4v2' : 'b4';
  const B = {x: 146, floor: 236, h: 110};
  if (t < at(4)) {
    // "Byakuya drops his sword.": hold, the hand opens, the sword falls and sinks point-first.
    const rel = at(1);
    const pose = t < rel ? 'b1' : t < rel + .55 ? 'b2' : 'b2b';
    const z = 1 + .12 * smooth(look(t, 0, at(4)));
    return <Cam zoom={z} cx={132} cy={196}>
      <Hill root={root} push={1.03}/>
      <Actor root={root} pose="s1" x={40} floor={234} height={113}/>
      <Actor root={root} pose={pose} x={B.x} floor={B.floor} height={B.h}/>
      <SwordFall root={root} x={B.x} floor={B.floor} height={B.h} since={t - rel}/>
    </Cam>;
  }
  if (t < at(12)) {
    // "So why is Ichigo the one in danger?": close on Ichigo while the first petals gather behind him.
    const z = 1.62 + .1 * smooth(look(t, at(4), at(12)));
    return <Cam zoom={z} cx={52} cy={176}>
      <Hill root={root} push={1.03} dim={.9}/>
      <Trajectories mode="showcase" time={tick} mix={.15 + .45 * look(t, at(9), at(11) + .4)}/>
      <Actor root={root} pose="s1" x={40} floor={234} height={113}/>
      <Actor root={root} pose="b2b" x={B.x} floor={B.floor} height={B.h}/>
      <SwordFall root={root} x={B.x} floor={B.floor} height={B.h} since={t - at(1)}/>
    </Cam>;
  }
  if (t < at(29)) {
    // "Ichigo breaks through Byakuya's first release and presses him to use Bankai."
    const brk = at(18), go = brk + .25, land = go + .5;
    const flight = arc(t, go, land - go, 36, 64, 12);
    const skid = 4 * (1 - (1 - look(t, land, land + .3)) ** 2);
    const pose = t < brk ? 's1' : t < go ? 's2' : t < land ? 's3' : t < at(24) ? 's4' : 's1';
    const x = t < brk ? 40 : t < go ? 36 : t < land ? flight.x : 64 + skid;
    const press = smooth(look(t, at(24), at(28) + .3));
    const [dx, dy] = shake(t, land, 2);
    const stream = t < go ? .8 : .8 * (1 - look(t, go, land + .2));
    return <Cam zoom={1 + press * .2} cx={112} cy={190} dx={dx} dy={dy}>
      <Hill root={root} push={1.04 + press * .1}/>
      {t >= go && t < land && <SpeedLines t={t} y0={150} y1={226} dir={-1} seed="r3/breaks"/>}
      <Trajectories mode="split" time={tick} mix={stream}/>
      <Trail root={root} pose="s3" t={t} t0={go} dur={land - go} x0={36} x1={64} h={12} floor={234} height={118}/>
      <Actor root={root} pose={pose} x={x} floor={234} lift={t >= go && t < land ? flight.lift : 0} height={118}/>
      <Actor root={root} pose="mb" idle={idle} x={B.x} floor={B.floor} height={115}/>
      <Impact t={t} at={go + .2} x={70} y={190} life={.33}/>
      {t < at(19) && <Tag>SOUL SOCIETY ARC</Tag>}
    </Cam>;
  }
  if (t < at(C.sink)) {
    // "On Sōkyoku Hill, Byakuya lets his sword": close on the hand; the sword drops out of frame and the release takes over.
    const rel = at(33) + .1;
    const pose = t < rel ? 'b1' : t < at(35) ? 'b2' : 'b2b';
    const h = 236 + 10 * smooth(look(t, at(29), at(C.sink)));
    return <AbsoluteFill>
      <Hill root={root} dim={.72} push={1.23}/>
      <Actor root={root} pose={pose} x={112} floor={345} height={h}/>
      <SwordFall root={root} x={112} floor={345} height={h} since={t - rel}/>
    </AbsoluteFill>;
  }
  if (t < at(C.later)) {
    // Defence: Byakuya never moves; Ichigo attacks, the shield takes the hit, the streams close in.
    const hit = at(81) + .5;
    const flight = arc(t, at(81), hit - at(81), 20, 88, 14);
    const back = 1 - (1 - look(t, hit, hit + .5)) ** 2;
    const split = t >= at(88);
    const pose = t < at(80) ? 's1' : t < at(81) ? 's2' : t < hit ? 's3' : t < hit + .7 ? 's4' : split && t >= at(93) ? 's2' : 's1';
    const x = t < at(81) ? 20 : t < hit ? flight.x : 88 - 42 * back;
    const [sx, sy] = shake(t, hit, 3);
    const [cx2, cy2] = t >= at(93) ? [(Math.floor(t * 12) % 2) * .6, 0] : [0, 0];
    const shield = t < at(81) ? .55 : t < hit ? .55 + .45 * look(t, at(81), hit) : 1;
    const flash = t >= hit && t < hit + 2 / 30;
    return <Cam zoom={1.04 + .08 * smooth(look(t, at(93), at(C.later)))} cx={90} cy={196} dx={sx + cx2} dy={sy + cy2}>
      <Hill root={root} push={1.09} dim={.89}/>
      {t >= at(81) && t < hit && <SpeedLines t={t} y0={150} y1={228} dir={-1} seed="r3/attack"/>}
      <Actor root={root} pose="mb" idle={idle} x={137} floor={234} height={108} flash={flash}/>
      <Trail root={root} pose="s3" t={t} t0={at(81)} dur={hit - at(81)} x0={20} x1={88} h={14} floor={236} height={106}/>
      <Actor root={root} pose={pose} x={x} floor={236} lift={t >= at(81) && t < hit ? flight.lift : 0} height={106} flash={flash}/>
      <Trajectories mode={split ? 'split' : 'defense'} time={tick} mix={split ? 1 : shield}/>
      <Impact t={t} at={hit} x={102} y={190} life={.4}/>
      {t >= hit && t < hit + .7 && <Trajectories mode="spark" time={tick} mix={look(t, hit, hit + .7)}/>}
    </Cam>;
  }
  if (t < at(108)) {
    // "Later, Ichigo's own Bankai lets him dodge the streams."
    const d0 = at(105) - .12, go = d0 + .2, land = go + .45;
    const flight = arc(t, go, land - go, 50, 24, 22);
    const skid = 5 * (1 - (1 - look(t, land, land + .3)) ** 2);
    const pose = t < d0 ? 'i1' : t < go ? 'i2' : t < land ? 'i3' : t < land + .55 ? 'i4' : 'i1';
    const x = t < go ? 50 : t < land ? flight.x : 24 - skid;
    const [dx, dy] = shake(t, land, 2);
    return <Cam zoom={1.08} cx={80} cy={196} dx={dx} dy={dy}>
      <Hill root={root} push={1.13} dim={.79}/>
      {t >= go && t < land && <SpeedLines t={t} y0={140} y1={226} dir={1} seed="r3/dodge"/>}
      <Actor root={root} pose="mb" idle={idle} x={141} floor={234} height={111}/>
      <Trail root={root} pose="i3" t={t} t0={go} dur={land - go} x0={50} x1={24} h={22} floor={233} height={112}/>
      <Actor root={root} pose={pose} x={x} floor={233} lift={t >= go && t < land ? flight.lift : 0} height={112}/>
      <Trajectories mode="split" time={tick} mix={1}/>
      {t < d0 && <Tag>LATER · ICHIGO’S BANKAI</Tag>}
    </Cam>;
  }
  if (t < at(C.doubles)) {
    // "Byakuya guides the blades with his hands.": the only time he moves his hand.
    const pose = t < at(110) - .1 ? 'b3' : v4 ? guide : t < at(112) ? 'b3b' : 'b4';
    const z = 1 + .06 * smooth(look(t, at(112), at(C.doubles)));
    return <Cam zoom={z} cx={70} cy={150}>
      <Hill root={root} push={1.27} dim={.55}/>
      <div style={{position: 'absolute', inset: 0, transform: 'translateY(-' + 14 * 6 + 'px)'}}>
        <Trajectories mode={t >= at(112) ? 'fast' : 'showcase'} time={tick} mix={t >= at(112) ? 1 : .5}/>
      </div>
      <Actor root={root} pose={pose} x={122} floor={300} height={190}/>
    </Cam>;
  }
  if (t < at(C.last)) {
    // "...that doubles their speed.": the hand stays out, Ichigo hops between faster streams.
    const e = st(t) - at(C.doubles);
    const cyc = e % .42, n = Math.floor(e / .42);
    const dir = n % 2 ? 1 : -1;
    const base = 36 + dir * -6;
    const pose = cyc < .08 ? 'i2' : cyc < .28 ? 'i3' : 'i4';
    const hop = cyc >= .08 && cyc < .28 ? Math.sin((cyc - .08) / .2 * Math.PI) : 0;
    return <Cam zoom={1.06} cx={90} cy={196}>
      <Hill root={root} push={1.13} dim={.74}/>
      <SpeedLines t={t} y0={150} y1={226} dir={-1} seed="r3/double" n={14}/>
      <Actor root={root} pose={guide} x={141} floor={234} height={111}/>
      <Actor root={root} pose={pose} x={base + dir * 12 * hop} floor={233} lift={hop * 14} height={112}/>
      <Trajectories mode="fast" time={Math.max(0, e)} mix={1}/>
      <Tag>2× BLADE SPEED</Tag>
    </Cam>;
  }
  if (t < at(C.payoff)) {
    // "One sword goes into the ground.": recap of the opening, closer and lower.
    const rel = at(122);
    return <Cam zoom={1} cx={90} cy={200}>
      <Hill root={root} push={1.2} dim={.7}/>
      <Actor root={root} pose={t < rel ? 'b1' : 'b2'} x={118} floor={268} height={170}/>
      <SwordFall root={root} x={118} floor={268} height={170} since={t - rel}/>
    </Cam>;
  }
  return <AbsoluteFill>
    <Art root={root} src="release/row-ground"/>
    <Actor root={root} pose="mb" idle={idle} x={68 + 69 * 110 / 422} floor={249} height={110}/>
    <Trajectories mode="showcase" time={tick} mix={1}/>
  </AbsoluteFill>;
};

/**
 * v4 opening (user, 2026-12-05): "In most battles, dropping your weapon means surrender. For Byakuya... it's a
 * declaration of power." `h` = the 15 hook words. Sentence 1 establishes the confrontation (Shikai Ichigo presses,
 * Byakuya holds his sword and does not move), "For Byakuya..." closes in on the hand, "it's a declaration of power"
 * opens it; the release sequence takes over at `from` (the sink), and the original dialogue rides the darkening.
 */
const HookR3: React.FC<{root: string; t: number; h: Word[]; idle: number; tick: number; sinkAt: number}> = ({root, t, h, idle, tick, sinkAt}) => {
  const at = (i: number) => h[i]!.start;
  const B = {x: 146, floor: 236, h: 115};
  if (t < at(8)) {
    // "In most battles, dropping your weapon means surrender."
    const go = at(2) + .05, land = go + .5;
    const flight = arc(t, go, land - go, 36, 64, 12);
    const skid = 4 * (1 - (1 - look(t, land, land + .3)) ** 2);
    const pose = t < at(1) ? 's1' : t < go ? 's2' : t < land ? 's3' : t < land + .6 ? 's4' : 's1';
    const x = t < go ? (t < at(1) ? 40 : 36) : t < land ? flight.x : 64 + skid;
    const press = smooth(look(t, land, at(8)));
    const [dx, dy] = shake(t, land, 2);
    return <Cam zoom={1 + press * .16} cx={120} cy={190} dx={dx} dy={dy}>
      <Hill root={root} push={1.04 + press * .08}/>
      {t >= go && t < land && <SpeedLines t={t} y0={150} y1={226} dir={-1} seed="r4/hook"/>}
      <Trail root={root} pose="s3" t={t} t0={go} dur={land - go} x0={36} x1={64} h={12} floor={234} height={118}/>
      <Actor root={root} pose={pose} x={x} floor={234} lift={t >= go && t < land ? flight.lift : 0} height={118}/>
      <Actor root={root} pose="b1" x={B.x} floor={B.floor} height={B.h}/>
      <Tag>ICHIGO VS. BYAKUYA · SOUL SOCIETY ARC</Tag>
    </Cam>;
  }
  // "For Byakuya... it's a declaration of power.": close on the hand; it opens on "declaration".
  const rel = at(12);
  const pose = t < rel ? 'b1' : t < rel + .55 ? 'b2' : 'b2b';
  const h2 = 236 + 14 * smooth(look(t, at(8), sinkAt));
  return <AbsoluteFill>
    <Hill root={root} dim={.72 - .12 * look(t, at(8), sinkAt)} push={1.23}/>
    <Actor root={root} pose={pose} x={112} floor={345} height={h2}/>
    <SwordFall root={root} x={112} floor={345} height={h2} since={t - rel}/>
  </AbsoluteFill>;
};

export const BankaiEpisode: React.FC<EpisodeProps> = ({assetRoot, words, internalReveal, release, motion, hook, captionWords: shown}) => {
  usePixelFont();
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const t=frame/fps;
  const tick=Math.floor(t*15)/15;
  const idle=[0,1,2,3][Math.floor(t*5)%4]!;
  const at=(i:number)=>words[i]?.start ?? 0;
  const end=(i:number)=>words[i]?.end ?? 0;
  if (words.length!==134) return <AbsoluteFill style={{backgroundColor: colors.ink}}/>;
  const from=Math.round(at(C.sink)*fps);
  const local=from/fps;
  const cue: ReleaseCues = {
    sinkEnd: (internalReveal?.sinkEnd ?? end(C.ground)+.06)-local,
    darkEnd: (internalReveal?.rowsStart ?? at(C.name)-.14)-local,
    riseEnd: (internalReveal?.rowsFull ?? at(C.rise)+.62)-local,
    fracture: at(C.crack)-local,
    ribbons: end(C.slivers)-local,
  };
  // r2 cues (director-notes § Bankai release r2): P from the words, I from the internal reveal.
  const r2: ReleaseCuesR2 = {
    A1: end(40)-local,
    A2: (internalReveal ? internalReveal.bankai.start : at(C.name))-local,
    A3: (internalReveal ? at(C.name) : end(C.name+1))-local,
    A5: (internalReveal ? end(C.name+1)+.1 : at(C.rise))-local,
    A6: at(C.rise+1)-local, A7: at(51)-local, A8: at(C.crack)-local, A9: at(55)-local, A10: end(C.slivers)-local,
    him: at(50)-local, tiny: at(56)-local,
    glints: internalReveal ? [at(44)-local, at(47)-local] : [],
  };
  const isR2 = release === 'r2';
  const cross=smooth(look(t,at(C.counter),at(C.counter+4)));
  let scene: React.ReactNode;

  const isR3 = motion === 'r3';
  const releasing = frame>=from && t<at(C.defense);

  if (isR3 && !releasing) {
    scene=hook && frame<from
      ? <HookR3 root={assetRoot} t={t} h={hook} idle={idle} tick={tick} sinkAt={from/fps}/>
      : <EpisodeR3 root={assetRoot} t={t} at={at} idle={idle} tick={tick} v4={Boolean(hook)}/>;
  } else if (t<at(C.context)) {
    if (t>=.66 && t<2.21) {
      scene=<Grip root={assetRoot} mix={look(t,.94,2.15)*.62}/>;
    } else {
      scene=<AbsoluteFill><Hill root={assetRoot} push={1.03}/>
        <Feet root={assetRoot} actor="shikai" x={-8} floor={234} height={113} idle={idle}/>
        <Feet root={assetRoot} actor="byakuya" x={128} floor={236} height={110} idle={idle}/>
        {t<.66 && <HeldSword root={assetRoot}/>}
      </AbsoluteFill>;
    }
  } else if(t<at(C.firstDrop)) {
    scene=<AbsoluteFill><Hill root={assetRoot} push={1.04+cross*.14} />
      <Feet root={assetRoot} actor="shikai" x={-8+cross*21} floor={234} height={118} idle={idle} tilt={-4*cross}/>
      <Feet root={assetRoot} actor="byakuya" x={130} floor={236} height={115} idle={idle}/>
      <HeldSword root={assetRoot} shift={2}/>
      {t>at(C.counter) && t<at(C.counter+5) && <Trajectories mode="spark" time={tick} mix={look(t,at(C.counter),at(C.counter+5))}/>}
      {t<at(C.counter+1) && <Tag>SOUL SOCIETY ARC</Tag>}
    </AbsoluteFill>;
  } else if (frame<from) {
    scene=<Grip root={assetRoot} mix={look(t,at(C.grips),at(C.sink))*.22}/>;
  } else if (t<at(C.defense)) {
    const macro=t>=at(C.glint) && t<at(C.glint+6);
    scene=<AbsoluteFill>
      <Sequence from={from} layout="none">{isR2
        ? <BankaiReleaseR2 assetRoot={assetRoot+'/release'} root={assetRoot} cues={r2}/>
        : <BankaiRelease assetRoot={assetRoot+'/release'} cues={cue}/>}</Sequence>
      {macro && <AbsoluteFill>
        <Hill root={assetRoot} dim={.32}/>
        <Trajectories mode="showcase" time={tick} mix={.78}/>
        {isR3
          ? <BladeMacro p={look(st(t),at(C.glint),at(C.glint+6))}/>
          : <Art root={assetRoot} src="release/blade-fragment" x={55} y={114} w={78} h={47}
            rotate={-17+Math.round(19*look(t,at(C.glint),at(C.glint+6)))}/>}
      </AbsoluteFill>}
    </AbsoluteFill>;
  } else if (t<at(C.later)) {
    const press=smooth(look(t,at(C.strike),at(C.shield)));
    const attack=t>=at(C.streams);
    const approach=attack?1-smooth(look(t,at(C.streams),at(C.later)))*.75:press;
    scene=<AbsoluteFill><Hill root={assetRoot} push={1.09+press*.08} dim={.89}/>
      <Feet root={assetRoot} actor="byakuya" x={119} floor={234} height={108} idle={idle}/>
      <Feet root={assetRoot} actor="shikai" x={-13+approach*42} floor={236-Math.sin(press*Math.PI)*11}
        height={106} idle={idle} tilt={-5*approach}/>
      <Trajectories mode={attack?'split':'defense'} time={tick} mix={attack?1:.55+press*.45}/>
      {t>=at(C.strike) && t<at(C.shield) && <Trajectories mode="spark" time={tick} mix={press}/>}
    </AbsoluteFill>;
  } else if (t<at(C.last)) {
    const accelerated=t>=at(C.doubles);
    const gesturing=t>=at(C.hand) && t<end(C.hand+6);
    const elapsed=tick-at(accelerated?C.doubles:C.later);
    const bankaiMove=Math.sin(Math.max(0,elapsed)*3.8)*10;
    scene=<AbsoluteFill><Hill root={assetRoot} push={1.13} dim={.79}/>
      <Feet root={assetRoot} actor="byakuya" x={123} floor={234} height={111} idle={idle}/>
      <Feet root={assetRoot} actor="ichigo-bankai" x={10+bankaiMove} floor={231-Math.abs(bankaiMove)}
        height={110} idle={idle} tilt={-Math.round(bankaiMove*.5)}/>
      <Trajectories mode={accelerated?'fast':'split'} time={Math.max(0,elapsed)} mix={1}/>
      {t<at(C.dodge) && <Tag>LATER · ICHIGO’S BANKAI</Tag>}
      {gesturing && <AbsoluteFill>
        <Hill root={assetRoot} push={1.27} dim={.55}/>
        <Art root={assetRoot} src="release/byakuya" x={35} y={112} w={211} h={419}/>
        <Art root={assetRoot} src="release/release-right-hand-open" x={46} y={100} w={79} h={131} flip rotate={-23}/>
        <Trajectories mode="showcase" time={tick} mix={.48}/>
      </AbsoluteFill>}
      {accelerated && <Tag>2× BLADE SPEED</Tag>}
    </AbsoluteFill>;
  } else if (t<at(C.payoff)) {
    scene=<Grip root={assetRoot} mix={1} withoutSword/>;
  } else {
    scene=<AbsoluteFill>
      <Art root={assetRoot} src="release/row-ground"/>
      <Feet root={assetRoot} actor="byakuya" x={68} floor={249} height={110} idle={idle}/>
      <Trajectories mode="showcase" time={tick} mix={1}/>
    </AbsoluteFill>;
  }

  const captionWords = shown ?? (internalReveal
    ? [...words.slice(0, C.name), internalReveal.bankai, ...words.slice(C.name)]
    : words);
  return <AbsoluteFill style={{overflow:'hidden', backgroundColor:colors.ink}}>
    {scene}
    <Captions words={captionWords} top={isR2
      ? (frame >= from && t < at(C.defense) ? (t < local + r2.A2 ? 580 : 1656) : 1450)
      : (frame >= from && t < local + cue.darkEnd ? 580 : 1450)}/>
  </AbsoluteFill>;
};

export const ByakuyaCompositions: React.FC = () => <Composition id="AIBByakuyaBankaiVisual" component={BankaiEpisode}
  width={brand.video.width} height={brand.video.height} fps={brand.video.fps} durationInFrames={1}
  defaultProps={{assetRoot:'bankai-002', words:[], duration:1/30}}
  calculateMetadata={({props})=>({durationInFrames: Math.max(1,Math.round(props.duration*brand.video.fps))})}/>;
