import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Word} from '../../shared/timing';
import {Captions, usePixelFont} from '../../anime-in-bits/PocV2';
import {PixelCanvas} from '../../anime-in-bits/fxPixel';
import {BankaiRelease, type ReleaseCues} from './BankaiRelease';
import {BankaiReleaseR2, type ReleaseCuesR2} from './BankaiReleaseR2';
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
type EpisodeProps = { assetRoot: string; words: Word[]; duration: number; internalReveal?: InternalReveal; release?: 'r2' };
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

export const BankaiEpisode: React.FC<EpisodeProps> = ({assetRoot, words, internalReveal, release}) => {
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

  if (t<at(C.context)) {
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
        <Art root={assetRoot} src="release/blade-fragment" x={55} y={114} w={78} h={47}
          rotate={-17+Math.round(19*look(t,at(C.glint),at(C.glint+6)))}/>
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

  const captionWords = internalReveal
    ? [...words.slice(0, C.name), internalReveal.bankai, ...words.slice(C.name)]
    : words;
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
