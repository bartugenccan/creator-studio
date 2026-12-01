/**
 * cc-costco-hot-dog-001 · Creative Revision V2 (test render outside gates; not production input).
 * Hand-choreographed single composition: 11 scenes bound to word indices of the estimated timeline, layered cutouts +
 * procedural graphics + kit pieces (KineticCaption groups, SourceStamp strip, DocumentHighlight, CCShortClose).
 * The $1.50 tag is the moving anchor: frozen against time (S1) → end of the line (S2) → shrinking cost (S4) → grid tile (S5)
 * → on the shelf (S7) → seats into the member card (S8) → digits roll to "?" (S9) → lock (S10) → header of the brief (S11).
 * Claims: C1 C2 C3 C6 C7 C10 C11. Illustrations are labelled; no arrows/money flow (C11/C12); no cost numbers.
 */
import React, { useContext } from 'react';
import { AbsoluteFill, Img, Sequence, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from 'remotion';
import { CCShortClose, SHORT_CLOSE_FRAMES } from '../../../cost-culture/channel/ChannelArt';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { displayStyle, labelStyle, LimeFocus, monoStyle } from '../../../cost-culture/kit/Frame';
import { DocumentHighlight } from '../../../cost-culture/kit/blocks/DocumentHighlight';
import { KineticCaption } from '../../../cost-culture/kit/blocks/KineticCaption';
import { SourceStamp } from '../../../cost-culture/kit/blocks/SourceStamp';
import { lerp, useMotion } from '../../../cost-culture/kit/motion';
import type { BlockContext } from '../../../cost-culture/kit/types';
import { CC, P, type Surface } from '../../../cost-culture/tokens';
import { cueFrame, totalFrames, type Word } from '../../../shared/timing';
import { Belt, CutImg, cutout, MiniIcon, PriceTag, PText, SceneCtx, serifStyle, Tok, Waveform } from './parts';

export type CostcoV2Props = { words: Word[]; tailSeconds: number; layout?: 'vertical'; durationInFrames?: number };

export const calculateCostcoV2Metadata: CalculateMetadataFunction<CostcoV2Props> = ({ props }) => ({
  durationInFrames: totalFrames(props.words, props.tailSeconds, CC.motion.fps) + SHORT_CLOSE_FRAMES,
  fps: CC.motion.fps,
});

/** Scene starts (word index); S3 "Why?" is w21. */
const SCENES = [0, 12, 21, 22, 43, 53, 62, 79, 93, 105, 117] as const;
const OVERLAP = 10;

const WordsCtx = React.createContext<{ words: readonly Word[]; fps: number }>({ words: [], fps: 30 });
/** Local frame of word i inside the current scene. */
const useAt = () => {
  const { words, fps } = useContext(WordsCtx);
  const sc = useContext(SceneCtx);
  return (i: number) => cueFrame(words, i, fps) - sc.abs0;
};

const Fill: React.FC<{ c: string; style?: React.CSSProperties }> = ({ c, style }) => <AbsoluteFill style={{ backgroundColor: c, ...style }} />;
const Grain: React.FC<{ c?: string }> = ({ c = 'rgba(197,240,74,0.05)' }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${c} 0%, transparent 60%)` }} />
);

/* ---------------- S1 · frozen price ---------------- */
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const push = lerp(f / dur, 1.0, 1.08);
  const combo = prog(f, 0, s(0.6));
  const punch = prog(f, at(9), s(0.12)) * (1 - prog(f, at(9) + s(0.12), s(0.2)));
  const band = prog(f, at(9) + s(0.1), underline);
  const yr = progInOut(f, at(11), s(1.1));
  const year = Math.round(lerp(yr, 1985, 2025));
  const yIn = prog(f, at(11) - s(0.15), s(0.3));
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
      <Img src={cutout('bg_counter')} style={{ position: 'absolute', left: -54, top: -96, width: 1188, height: 2112, transform: `scale(${push})`, transformOrigin: '50% 60%' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,20,20,0.75) 0%, rgba(20,20,20,0.0) 30%, rgba(20,20,20,0) 62%, rgba(20,20,20,0.85) 82%)' }} />
      <CutImg name="combo" w={940} style={{ left: 70, top: 420 + (1 - combo) * 140 - f * 0.25, opacity: combo, transform: `rotate(${(1 - combo) * -3}deg)` }} />
      <PriceTag w={480} band={band} style={{ left: 96, top: 300, transform: `scale(${1 + punch * 0.08}) rotate(-3deg)`, transformOrigin: '30% 50%', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.55))' }} />
      <PText block="V2Year" onMedia style={{ left: 640, top: 330, width: 280, opacity: yIn, transform: `translateY(${(1 - yIn) * 20}px)` }}>
        <Tok style={{ ...labelStyle('vertical', P.paper) }}>Since</Tok>
        <Tok style={{ ...monoStyle(108, yr >= 1 ? P.lime : P.paper), marginTop: 10, textShadow: '0 4px 20px rgba(0,0,0,0.6)' }}>{year}</Tok>
      </PText>
    </AbsoluteFill>
  );
};

/* ---------------- S2 · the line ---------------- */
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const { s, progInOut, prog } = useMotion();
  const slide = progInOut(f, 0, s(0.4));
  const tag = prog(f, s(0.6), s(0.4));
  const sway = Math.sin(f * 0.12) * 3;
  const front = (k: number) => ((f * 5.2 + k * 470) % 1880) - 460;
  const back = (k: number) => 1080 - (((f * 3 + k * 300) % 1500) - 200);
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - slide) * 1080}px)`, backgroundColor: '#17140F', overflow: 'hidden' }}>
      <Grain c="rgba(255,176,106,0.10)" />
      {/* back line: smaller, dimmer, opposite direction (depth) */}
      <div style={{ filter: 'blur(3px)', opacity: 0.55 }}>
        <Belt x={-40} y={560} w={1160} h={56} speed={-3} />
        {[0, 1, 2, 3, 4].map((k) => (
          <CutImg key={k} name="sausage" w={230} style={{ left: back(k), top: 500, transform: 'scaleX(-1)' }} />
        ))}
      </div>
      <Belt x={-60} y={900} w={1200} h={110} speed={5.2} />
      {[0, 1, 2, 3].map((k) => (
        <CutImg key={k} name="sausage" w={430} style={{ left: front(k), top: 770 }} />
      ))}
      {/* the tag waits at the end of the line */}
      <div style={{ position: 'absolute', left: 800, top: 1030, width: 2, height: 60 * tag, backgroundColor: P.ash }} />
      <PriceTag w={220} style={{ left: 702, top: 1080, opacity: tag, transform: `rotate(${sway - 8}deg)`, transformOrigin: '45% 0%' }} />
    </AbsoluteFill>
  );
};

/* ---------------- S3 · Why? ---------------- */
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const { s, prog } = useMotion();
  const p = prog(f, 0, s(0.2));
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper }}>
      <PText block="V2Why" surface="paper" style={{ left: 72, right: 150, top: 560, display: 'flex', justifyContent: 'center' }}>
        <Tok style={{ ...serifStyle(300, P.ink), transform: `scale(${lerp(p, 1.12, 1)})`, opacity: p }}>Why?</Tok>
      </PText>
    </AbsoluteFill>
  );
};

/* ---------------- S4 · cut a few cents ---------------- */
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const wipe = progInOut(f, 0, s(0.45));
  const hd = prog(f, s(0.2), s(0.5));
  const bar = prog(f, s(0.35), s(0.5));
  const cut = at(30);
  const shrink = progInOut(f, cut + s(0.15), s(0.5));
  const band = prog(f, at(41), underline);
  const barW = 640 * bar * lerp(shrink, 1, 0.68);
  const coin = (k: number) => {
    const t = Math.max(0, f - cut - k * 3) / 30;
    return { y: 1060 + 900 * t * t, r: t * (200 + k * 90) * (k % 2 ? -1 : 1), o: Math.max(0, 1 - t * 1.6) };
  };
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)` }}>
      <Grain />
      <PriceTag w={460} band={band} style={{ left: 310, top: 330, filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.6))' }} />
      <CutImg name="hotdog" w={720} style={{ left: 180, top: 620 + (1 - hd) * 60, opacity: hd }} />
      <PText block="V2Cost" style={{ left: 150, top: 1082, opacity: bar }}>
        <Tok style={labelStyle('vertical', P.ash)}>Cost</Tok>
      </PText>
      <div style={{ position: 'absolute', left: 150, top: 1130, width: barW, height: 56, backgroundColor: P.ash, borderRadius: 6 }} />
      {[0, 1, 2].map((k) => {
        const c = f < cut ? { y: 1060, r: 0, o: bar } : coin(k);
        return <CutImg key={k} name={['coin_a', 'coin_b', 'coin_c'][k]!} w={110} style={{ left: 150 + 640 * bar - 120 + k * 58 - (f < cut ? 0 : k * 4), top: c.y - 40, opacity: c.o, transform: `rotate(${c.r}deg)` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------------- S5 · business grid ---------------- */
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { s, progInOut, prog } = useMotion();
  const pull = progInOut(f, 0, s(0.7));
  const dive = progInOut(f, dur - s(0.4), s(0.4));
  const scale = lerp(pull, 3, 1) * lerp(dive, 1, 2.6);
  const origin = dive > 0 ? '540px 540px' : '540px 804px';
  const tile = (r: number, c: number) => ({ left: 156 + c * 264, top: 420 + r * 264 });
  const lit = prog(f, s(0.8), s(0.3));
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>
        {[0, 1, 2].flatMap((r) =>
          [0, 1, 2].map((c) => (
            <div
              key={`${r}${c}`}
              style={{
                position: 'absolute',
                ...tile(r, c),
                width: 240,
                height: 240,
                borderRadius: 18,
                backgroundColor: '#FFFFFF',
                boxShadow: '0 10px 26px rgba(20,20,20,0.10)',
                border: r === 0 && c === 1 ? `4px solid ${lerp(lit, 0, 1) > 0.5 ? P.ink : '#D8D4C8'}` : '2px solid #E2DED2',
                boxSizing: 'border-box',
              }}
            />
          )),
        )}
        <CutImg name="combo" w={250} style={{ ...tile(1, 1), marginLeft: -5, marginTop: -10 }} />
        <PriceTag w={110} style={{ left: 156 + 264 + 120, top: 420 + 264 + 168 }} />
        <svg style={{ position: 'absolute', left: 156 + 264 + 70, top: 420 + 60 }} width={100} height={70} viewBox="0 0 56 40">
          <rect x="3" y="3" width="50" height="34" rx="5" fill="none" stroke={P.ink} strokeWidth="3" opacity={lit} />
          <path d="M3 13 H53" stroke={P.ink} strokeWidth="3" opacity={lit} />
        </svg>
      </AbsoluteFill>
      <PText block="V2Grid" surface="paper" style={{ left: 156 + 264, top: 420 + 158, width: 240, display: 'flex', justifyContent: 'center', opacity: lit * (1 - dive) }}>
        <Tok style={labelStyle('vertical', P.ink)}>Membership</Tok>
      </PText>
    </AbsoluteFill>
  );
};

/* ---------------- S6 · 10-K (kit DocumentHighlight) ---------------- */
const S6: React.FC<{ ctx: BlockContext }> = ({ ctx }) => {
  const f = useCurrentFrame();
  const { s, progInOut } = useMotion();
  const grow = progInOut(f, 0, s(0.45));
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <Grain />
      <AbsoluteFill style={{ transform: `scale(${lerp(grow, 0.42, 1)}) rotate(${lerp(grow, -4, -1)}deg)`, transformOrigin: '540px 560px', opacity: Math.min(1, grow * 2) }}>
        <DocumentHighlight
          ctx={ctx}
          props={{
            docTitle: 'Costco annual report · Form 10-K',
            lines: ['The membership format is', 'integral to our business and profitability.', 'This format is designed to reinforce member loyalty and provide continuing fee revenue.'],
            highlight: { line: 1, phrase: 'integral to our business and profitability.' },
            cue: 59,
            source: 'Costco Form 10-K',
            claimId: 'C7',
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- S7 · earnings call → shelf ---------------- */
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const up = progInOut(f, 0, s(0.4));
  const land = progInOut(f, at(70), s(0.6));
  const band = prog(f, at(73), underline);
  const bob = Math.sin(f * 0.08) * 10 * (1 - land);
  const comboY = lerp(land, 640, 760) + bob;
  const comboW = lerp(land, 480, 400);
  const slot = (x: number) => (
    <div style={{ position: 'absolute', left: x, top: 960, width: 200, height: 210, border: `3px dashed ${P.ash}`, borderRadius: 12, boxSizing: 'border-box', opacity: 0.6 }} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, transform: `translateY(${(1 - up) * 1920}px)` }}>
      <Grain />
      <Waveform x={150} y={420} w={780} h={150} bars={44} color={P.ash} level={lerp(land, 1, 0.45)} />
      <PText block="V2Call" style={{ left: 150, top: 320 }}>
        <Tok style={labelStyle('vertical', P.paper)}>Gary Millerchip · CFO</Tok>
      </PText>
      {slot(150)}
      {slot(730)}
      <CutImg name="combo" w={comboW} style={{ left: 540 - comboW / 2, top: comboY, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.6))' }} />
      <PriceTag w={150} style={{ left: 540 + comboW * 0.18, top: comboY - 30 + 10 * land, transform: 'rotate(8deg)' }} />
      <div style={{ position: 'absolute', left: 120, top: 1172, width: 840, height: 12, backgroundColor: '#3A3936', borderRadius: 4, boxShadow: '0 14px 24px rgba(0,0,0,0.5)' }} />
      <PText block="V2Shelf" style={{ left: 150, top: 1206 }}>
        <Tok style={labelStyle('vertical', P.paper)}>
          Everyday{' '}
          <LimeFocus surface="ink" size={30} progress={band} style={{ opacity: band > 0 ? 1 : 1, color: band > 0 ? P.lime : P.paper }}>
            value
          </LimeFocus>{' '}
          items
        </Tok>
      </PText>
    </AbsoluteFill>
  );
};

/* ---------------- S8 · my read: the tag fits ---------------- */
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const wipe = progInOut(f, 0, s(0.4));
  const stamp = prog(f, at(79), s(0.18));
  const card = prog(f, s(0.3), s(0.5));
  const fit = progInOut(f, at(84), s(0.55));
  const seat = prog(f, at(84) + s(0.55), s(0.12)) * (1 - prog(f, at(84) + s(0.67), s(0.15)));
  const band = prog(f, at(91), underline);
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
      <PText block="V2Stamp" surface="paper" style={{ left: 110, top: 320, opacity: stamp, transform: `scale(${lerp(stamp, 1.7, 1)}) rotate(-6deg)`, transformOrigin: '30% 50%' }}>
        <div style={{ border: `5px solid ${P.ink}`, borderRadius: 10, padding: '10px 26px' }}>
          <Tok style={{ ...displayStyle(68, P.ink, 1), fontWeight: 700, letterSpacing: '0.04em' }}>MY READ</Tok>
        </div>
      </PText>
      <div
        style={{
          position: 'absolute',
          left: 190,
          top: 560 + (1 - card) * 80,
          width: 700,
          height: 440,
          borderRadius: 30,
          backgroundColor: P.ink,
          opacity: card,
          boxShadow: '0 30px 60px rgba(20,20,20,0.28)',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', left: 44, top: 150, width: 90, height: 70, borderRadius: 10, backgroundColor: '#3A3936' }} />
        <div style={{ position: 'absolute', left: 44, top: 330, width: 260, height: 14, borderRadius: 7, backgroundColor: '#2E2D2A' }} />
        <div style={{ position: 'absolute', left: 44, top: 362, width: 180, height: 14, borderRadius: 7, backgroundColor: '#2E2D2A' }} />
        <svg style={{ position: 'absolute', left: 340, top: 140 }} width={320} height={180}>
          <path d="M 84 4 H 316 V 176 H 84 L 4 90 Z" fill="none" stroke={P.ash} strokeWidth={4} strokeDasharray="14 10" opacity={1 - fit} />
        </svg>
      </div>
      <PText block="V2Card" surface="ink" style={{ left: 234, top: 600, opacity: card }}>
        <Tok style={labelStyle('vertical', P.paper)}>Member</Tok>
      </PText>
      <PriceTag w={300} band={band} style={{ left: lerp(fit, 1120, 534), top: 702 + (1 - card) * 80, transform: `rotate(${lerp(fit, 14, 0)}deg) scale(${1 + seat * 0.06})` }} />
    </AbsoluteFill>
  );
};

/* ---------------- S9 · one recollection ---------------- */
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut } = useMotion();
  const note = progInOut(f, 0, s(0.5));
  const tag = prog(f, s(0.4), s(0.4));
  const rollStart = at(101);
  const mode = f < rollStart ? 'fixed' : f < rollStart + s(0.9) ? 'roll' : 'unknown';
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <Grain c="rgba(244,241,232,0.05)" />
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 360,
          width: 780,
          height: 540,
          backgroundColor: P.paper,
          borderRadius: 6,
          transform: `translateY(${(1 - note) * 900}px) rotate(${lerp(note, 6, -2)}deg)`,
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
          backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 63px, rgba(20,20,20,0.08) 63px 65px)',
        }}
      />
      <PText block="V2Note" surface="paper" style={{ left: 180, top: 420, width: 680, transform: `translateY(${(1 - note) * 900}px) rotate(${lerp(note, 6, -2)}deg)`, transformOrigin: '0 0' }}>
        <Tok style={labelStyle('vertical', '#55544F')}>2018 · Recollection</Tok>
        <Tok style={{ ...serifStyle(110, P.ink, false), marginTop: 70 }}>Craig Jelinek</Tok>
        <Tok style={{ ...displayStyle(46, '#3B3A36', 1.2), marginTop: 36 }}>then CEO, Costco</Tok>
      </PText>
      <PriceTag w={400} mode={mode} style={{ left: 340, top: 990, opacity: tag, transform: `rotate(${mode === 'roll' ? -2 : 0}deg)` }} />
    </AbsoluteFill>
  );
};

/* ---------------- S10 · the lock ---------------- */
const S10: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog } = useMotion();
  const lock = at(109);
  const mode = f < lock ? 'roll' : 'fixed';
  const flash = f >= lock ? Math.max(0, 1 - (f - lock) / 7) : 0;
  const punch = prog(f, lock, s(0.1)) * (1 - prog(f, lock + s(0.1), s(0.2)));
  const l1 = prog(f, at(110), s(0.3));
  const l2 = prog(f, at(114), s(0.35));
  const zoom = prog(f, 0, s(0.35));
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <Grain />
      <PriceTag
        w={640}
        mode={mode}
        jitter={1}
        style={{ left: 220, top: 400, transform: `scale(${lerp(zoom, 0.62, 1) * (1 + punch * 0.07)})`, transformOrigin: '50% 50%', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,0.6))' }}
      />
      <AbsoluteFill style={{ backgroundColor: P.paper, opacity: flash * 0.55 }} />
      <PText block="V2Figure" style={{ left: 72, right: 150, top: 900, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Tok style={{ ...displayStyle(68, P.paper, 1.1), opacity: l1, transform: `translateY(${(1 - l1) * 16}px)` }}>and told him to</Tok>
        <Tok style={{ ...serifStyle(132, P.lime), marginTop: 26, opacity: l2, transform: `translateY(${(1 - l2) * 20}px)` }}>figure it out.</Tok>
      </PText>
    </AbsoluteFill>
  );
};

/* ---------------- S11 · the price is the brief ---------------- */
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const { s, prog, progInOut, underline } = useMotion();
  const reveal = progInOut(f, 0, s(0.55));
  const toMe = prog(f, s(0.15), s(0.3));
  const head = prog(f, at(119), s(0.3));
  const first = prog(f, at(120), s(0.3));
  const band = prog(f, at(121), underline);
  const rows = ['own factory', 'a few cents', 'membership', 'member value'] as const;
  const icons = ['factory', 'coins', 'card', 'heart'] as const;
  const row = (k: number) => prog(f, at(121) + k * s(0.2), s(0.3));
  const fin = prog(f, at(123), s(0.4));
  const fin2 = prog(f, at(125), s(0.4));
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <AbsoluteFill style={{ backgroundColor: P.paper, clipPath: `circle(${reveal * 1500}px at 540px 560px)` }}>
        <div style={{ position: 'absolute', left: 96, top: 300, width: 860, height: 1110, backgroundColor: '#FFFFFF', borderRadius: 8, boxShadow: '0 20px 50px rgba(20,20,20,0.12)' }} />
        <PText block="V2BriefHead" surface="paper" style={{ left: 130, top: 330, width: 780 }}>
          <Tok style={{ ...serifStyle(84, P.ink), opacity: toMe }}>To me,</Tok>
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 40, height: 224 }}>
            <div style={{ width: 400, height: 224 }} />
            <div style={{ marginLeft: 36, opacity: first, transform: `translateX(${(1 - first) * 24}px)` }}>
              <Tok style={displayStyle(68, P.ink, 1.05)}>comes</Tok>
              <Tok style={displayStyle(68, P.ink, 1.05)}>first.</Tok>
            </div>
          </div>
        </PText>
        <PriceTag w={400} band={band} style={{ left: 130, top: 330 + 84 + 40, opacity: head, transform: `scale(${lerp(head, 1.25, 1)})` }} />
        <div style={{ position: 'absolute', left: 130, top: 740, width: 790, height: 3, backgroundColor: P.ink, opacity: head }} />
        <PText block="V2Recap" surface="paper" style={{ left: 130, top: 776, width: 780 }}>
          {rows.map((r, k) => (
            <div key={r} style={{ display: 'flex', alignItems: 'center', height: 76, opacity: row(k), transform: `translateX(${(1 - row(k)) * 30}px)` }}>
              <MiniIcon kind={icons[k]!} size={50} color={P.ink} />
              <Tok style={{ ...labelStyle('vertical', '#3B3A36'), marginLeft: 26 }}>{r}</Tok>
            </div>
          ))}
        </PText>
        <PText block="V2BriefEnd" surface="paper" style={{ left: 130, top: 1130, width: 780 }}>
          <Tok style={{ ...displayStyle(84, P.ink, 1.05), opacity: fin, transform: `translateY(${(1 - fin) * 18}px)` }}>The price is</Tok>
          <Tok style={{ ...displayStyle(84, P.ink, 1.05), opacity: fin2, transform: `translateY(${(1 - fin2) * 18}px)` }}>
            the <span style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400 }}>brief.</span>
          </Tok>
        </PText>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- captions + strips ---------------- */
type Cap = { from: number; to: number; groups: number[][]; surface: Surface; onMedia?: boolean; until?: number };
const CAPTIONS: Cap[] = [
  { from: 0, to: 11, groups: [[0, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11]], surface: 'ink', onMedia: true },
  { from: 12, to: 20, groups: [[12, 13, 14, 15, 16, 17, 18, 19, 20]], surface: 'ink' },
  { from: 22, to: 42, groups: [[22, 23, 24, 25, 26], [27, 28, 29, 30, 31, 32, 33, 34, 35], [36, 37, 38, 39, 40, 41, 42]], surface: 'ink' },
  { from: 43, to: 52, groups: [[43, 44, 45, 46, 47, 48, 49, 50, 51, 52]], surface: 'paper' },
  { from: 53, to: 61, groups: [[53, 54, 55, 56, 57, 58], [59, 60, 61]], surface: 'ink' },
  { from: 62, to: 78, groups: [[62, 63, 64, 65, 66, 67, 68], [69, 70, 71, 72, 73, 74], [75, 76, 77, 78]], surface: 'ink' },
  { from: 79, to: 92, groups: [[79, 80, 81, 82, 83], [84, 85, 86, 87, 88, 89, 90, 91, 92]], surface: 'paper' },
  { from: 93, to: 104, groups: [[93, 94, 95, 96, 97], [98, 99, 100, 101, 102, 103, 104]], surface: 'ink' },
  { from: 105, to: 109, groups: [[105, 106, 107, 108, 109]], surface: 'ink', until: 110 },
];

type Strip = { from: number; to: number; source: string; claimId: string; plain?: boolean; surface: Surface; onMedia?: boolean };

export const CostcoPilotV2: React.FC<CostcoV2Props> = ({ words, tailSeconds }) => {
  const { fps } = useVideoConfig();
  const at = (i: number) => cueFrame(words, i, fps);
  const body = totalFrames(words, tailSeconds, fps);
  const starts = SCENES.map((i) => at(i));
  const end = (k: number) => (k + 1 < starts.length ? starts[k + 1]! : body);
  const ctxOf = (from: number, dur: number, surface: Surface, onMedia = false): BlockContext => ({ layout: 'vertical', surface, duration: dur, absStart: from, words, fps, onMedia });
  const surfaces: Surface[] = ['ink', 'ink', 'paper', 'ink', 'paper', 'ink', 'ink', 'paper', 'ink', 'ink', 'paper'];

  const scenes: React.FC<{ dur: number; ctx: BlockContext }>[] = [
    ({ dur }) => <S1 dur={dur} />,
    () => <S2 />,
    () => <S3 />,
    () => <S4 />,
    ({ dur }) => <S5 dur={dur} />,
    ({ ctx }) => <S6 ctx={ctx} />,
    () => <S7 />,
    () => <S8 />,
    () => <S9 />,
    () => <S10 />,
    () => <S11 />,
  ];

  const strips: Strip[] = [
    { from: 0, to: at(7), source: 'Costco Connection 9/25 · TODAY 4/26 · C1 C2', claimId: 'C1', plain: true, surface: 'ink', onMedia: true },
    { from: at(7), to: starts[1]!, source: '3D illustration · not a Costco photo', claimId: 'C1', plain: true, surface: 'ink', onMedia: true },
    { from: starts[1]!, to: starts[2]!, source: 'Illustration · not a Costco facility', claimId: 'C1', plain: true, surface: 'ink' },
    { from: starts[3]!, to: at(36), source: 'Richard Galanti, 2024', claimId: 'C3', surface: 'ink' },
    { from: at(36), to: starts[4]!, source: 'Illustrative · not Costco cost data', claimId: 'C3', plain: true, surface: 'ink' },
    { from: starts[4]!, to: starts[5]!, source: 'Illustrative layout · not a Costco chart', claimId: 'C7', plain: true, surface: 'paper' },
    { from: starts[6]!, to: starts[7]!, source: 'Paraphrase · Q4 FY2025 call transcript · C6', claimId: 'C6', plain: true, surface: 'ink' },
    { from: starts[7]!, to: starts[8]!, source: 'Interpretation · not a Costco statement', claimId: 'C11', plain: true, surface: 'paper' },
    { from: starts[8]!, to: starts[9]!, source: "One person's recollection · reported · C10", claimId: 'C10', plain: true, surface: 'ink' },
    { from: starts[9]!, to: starts[10]!, source: 'As Jelinek told it · 2018 · C10', claimId: 'C10', plain: true, surface: 'ink' },
    { from: starts[10]!, to: body, source: 'Interpretation · C11', claimId: 'C11', plain: true, surface: 'paper' },
  ];

  return (
    <CCFontLoader>
      <WordsCtx.Provider value={{ words, fps }}>
        <AbsoluteFill style={{ backgroundColor: P.ink }}>
          {scenes.map((Scene, k) => {
            const from = starts[k]!;
            const cut = end(k) - from;
            const tail = k === 2 || k === 5 ? 15 : k + 1 < starts.length ? OVERLAP : 0;
            const dur = cut + tail;
            return (
              <Sequence key={k} from={from} durationInFrames={dur} name={`S${k + 1}`}>
                <SceneCtx.Provider value={{ abs0: from, cut: k === 2 ? dur : cut, surface: surfaces[k]! }}>
                  {/* S6: the kit block's own exit fade must land after the next scene has covered it (no dark gap). */}
                  <Scene dur={cut} ctx={ctxOf(from, k === 5 ? cut + 2 * OVERLAP + 20 : cut, surfaces[k]!)} />
                </SceneCtx.Provider>
              </Sequence>
            );
          })}
          {CAPTIONS.map((c, k) => {
            const from = at(c.from);
            const to = c.until !== undefined ? at(c.until) : Math.min(body, starts.find((x) => x > at(c.to)) ?? body);
            return (
              <Sequence key={`c${k}`} from={from} durationInFrames={to - from} name={`cap${k}`}>
                {/* 4 px lift: two-line groups round to 1501 px with the kit line height (safe box ends at 1500). */}
                <AbsoluteFill style={{ bottom: 4, height: undefined }}>
                  <KineticCaption props={{ from: c.from, to: c.to, groups: c.groups, position: 'lower' }} ctx={ctxOf(from, to - from, c.surface, c.onMedia)} />
                </AbsoluteFill>
              </Sequence>
            );
          })}
          {strips.map((st, k) => (
            <Sequence key={`s${k}`} from={st.from} durationInFrames={st.to - st.from} name={`strip${k}`}>
              <SourceStamp props={{ source: st.source, claimId: st.claimId, variant: 'strip', plain: st.plain }} ctx={ctxOf(st.from, st.to - st.from, st.surface, st.onMedia)} />
            </Sequence>
          ))}
          <Sequence from={body} durationInFrames={SHORT_CLOSE_FRAMES} name="close">
            <CCShortClose />
          </Sequence>
        </AbsoluteFill>
      </WordsCtx.Provider>
    </CCFontLoader>
  );
};
