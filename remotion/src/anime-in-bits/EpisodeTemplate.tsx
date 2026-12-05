import React from 'react';
import { AbsoluteFill, Composition, Easing, Img, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import brand from '../../../channels/anime-in-bits/brand-tokens.json';
import { Captions, usePixelFont } from './PocV2';
import { DustBurst, Kick, Petals, ReiatsuPillar } from './fxPixel';
import { actorFrame, type EpisodeProps, type ResolvedActor, type ResolvedScene } from './episodePlan';

/**
 * Anime in Bits episode template (composition AIBEpisode). Draws the scenes `cs anime render` resolved from a
 * production's episode-plan.json; it never reads files or knows an episode. Silent picture: narration, original
 * clips and SFX are muxed by the normal edit-plan / cs render stages.
 */
const GRID = { w: 180, h: 320 };
const { colors } = brand.identity;
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => Easing.inOut(Easing.quad)(clamp01(n));

const Background: React.FC<{ bg: NonNullable<ResolvedScene['bg']>; p: number }> = ({ bg, p }) => {
  const { width, height } = useVideoConfig();
  const push = bg.push + (bg.pushTo - bg.push) * ease(p);
  const w = width * push, h = height * push;
  return <Img src={staticFile(bg.frame)} style={{
    position: 'absolute', left: Math.round((width - w) / 2), top: Math.round((height - h) * 0.68), width: Math.round(w), height: Math.round(h),
    imageRendering: 'pixelated', filter: bg.dim === 1 ? undefined : `brightness(${bg.dim})`,
  }} />;
};

const Actor: React.FC<{ actor: ResolvedActor; t: number }> = ({ actor, t }) => {
  const { width } = useVideoConfig();
  const k = width / GRID.w;
  const { art, frame } = actorFrame(actor, t);
  const m = actor.move ? ease((t - actor.move.start) / (actor.move.end - actor.move.start)) : 0;
  const h = actor.height;
  const w = h * (art.size[0] / art.size[1]);
  const x = actor.x + (actor.move?.dx ?? 0) * m;
  // the drawing's baseline row sits on the floor line, whatever its canvas padding
  const y = actor.floor + (actor.move?.dy ?? 0) * m - h * (art.baseline / art.size[1]);
  return <Img src={staticFile(frame)} style={{
    position: 'absolute', left: Math.round(x) * k, top: Math.round(y) * k, width: Math.round(w * k), height: Math.round(h * k),
    imageRendering: 'pixelated', transform: actor.flip ? 'scaleX(-1)' : undefined,
  }} />;
};

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{
    position: 'absolute', top: '12.2%', left: '9.5%', maxWidth: '81%', borderLeft: '6px solid ' + colors.ember,
    background: colors.ink, color: colors.cream, padding: '14px 17px', font: '700 39px monospace', letterSpacing: '0.11em',
  }}>{text}</div>
);

const Fx: React.FC<{ fx: ResolvedScene['fx'][number]; fps: number }> = ({ fx, fps }) => {
  const s = Math.round(fx.start * fps), e = Math.round(fx.end * fps);
  const x = fx.x * 6, y = fx.y * 6;   // grid → output px (fxPixel works in output px)
  switch (fx.kind) {
    case 'pillar': return <ReiatsuPillar cx={x} groundY={y} from={s} peak={Math.round((s + e) / 2)} to={e} />;
    case 'petals': return <Petals cx={x} cy={y} gatherFrom={s} scatterAt={e} />;
    case 'dust': return <DustBurst cx={x} cy={y - 60} groundY={y} riseFrom={s} burst={s + 6} ringLife={Math.max(8, e - s - 6)} maxRx={260} />;
    case 'kick': return <Kick x={x} groundY={y} at={s} />;
  }
};

export const AnimeEpisode: React.FC<EpisodeProps> = ({ words, scenes }) => {
  usePixelFont();
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const scene = scenes.find((s) => t >= s.start && t < s.end) ?? scenes[scenes.length - 1];
  if (!scene) return <AbsoluteFill style={{ backgroundColor: colors.ink }} />;
  const local = t - scene.start;
  const shake = scene.shake && local < 0.4 ? Math.round((random('shake-' + scene.id + '-' + frame) - 0.5) * 2 * scene.shake) * (width / GRID.w) : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: colors.ink }}>
      <AbsoluteFill style={{ transform: shake ? `translate(${shake}px, 0)` : undefined }}>
        {scene.bg && <Background bg={scene.bg} p={local / (scene.end - scene.start)} />}
        {scene.actors.map((a, i) => <Actor key={i} actor={a} t={t} />)}
        {scene.fx.filter((f) => t >= f.start && t < f.end).map((f, i) => <Fx key={i} fx={f} fps={fps} />)}
      </AbsoluteFill>
      {scene.tag && t < scene.tag.end && <Tag text={scene.tag.text} />}
      <Captions words={words} top={scene.captionsTop} />
    </AbsoluteFill>
  );
};

export const EpisodeTemplateComposition: React.FC = () => (
  <Composition id="AIBEpisode" component={AnimeEpisode} width={brand.video.width} height={brand.video.height} fps={brand.video.fps}
    durationInFrames={1} defaultProps={{ words: [], duration: 1 / 30, scenes: [] } as EpisodeProps}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.round(props.duration * brand.video.fps)) })} />
);
