/**
 * Act III · The record.
 *  S07 · 745–811 · REA #16 arrival: the full-frame lime (the zoomed-through +11 % extension) retracts to the band that
 *        carries RISE. Documentary tilt −36 px (band/RISE 1.0×, "A PRICE" 0.85×, paper grain 0.5×). #11 dropped (code-only).
 *  S08 · 811–988 · hard cut to the US world (ink); REA #18 hard split wipe on "Britain's" (f920–938) brings the UK world
 *        (paper). Two engraved tapes pan in opposite directions. No lime in S08.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { CC, P } from '../../../cost-culture/tokens';
import { SourceStamp } from '../../../cost-culture/kit/blocks/SourceStamp';
import { withAlpha } from '../../../shared/color';
import { cue, EV, FPS, LEAD, S07_IN, S08_IN, S09_IN, W, WORDS } from './cues';
import { Carrier, Ground, h2, Reveal, Ruler, serif } from './draw';
import { arrive, lin } from './motion';
import type { ProdAssets } from './types';

const sans = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONT.sans,
  fontWeight: CC.weights.sans_display,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: `${CC.tracking_em.display}em`,
  color,
  whiteSpace: 'nowrap',
});

const BOTH = 'Sources: BLS 2023 · ONS 2019 · C2 C5';

const Strip: React.FC<{ from: number; dur: number; text: string; claim: string; surface: 'ink' | 'paper' }> = ({ from, dur, text, claim, surface }) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <SourceStamp
      props={{ source: text, claimId: claim, variant: 'strip', plain: true, y: 1420 }}
      ctx={{ layout: 'vertical', surface, duration: dur, absStart: from, words: WORDS, fps: FPS, onMedia: false }}
    />
  </Sequence>
);

// ---------------------------------------------------------------- S07
const BAND = { y0: 880, y1: 1110 } as const;
const CENTRE_W = 1002; // safe-box centre x 501

export const S07: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const tilt = -36 * lin(f, S07_IN, S08_IN);
  const q = arrive(f, S07_IN, S07_IN + 12);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, top: -40, width: 1080, height: 2000, transform: `translateY(${tilt * 0.5}px)` }}>
        <Ground entry={a.groundS07} base={P.paper} />
      </div>
      {/* the per-gram rise becomes the band waiting for its word (single lime) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          backgroundColor: P.lime,
          clipPath: q <= 0 ? undefined : `inset(${BAND.y0 * q}px 0 ${(1920 - BAND.y1) * q}px 0)`,
          transform: `translateY(${tilt}px)`,
        }}
      />
      <Reveal at={cue(W.treat) + LEAD} box={{ left: 0, width: CENTRE_W, top: 720, textAlign: 'center', transform: `translateY(${tilt * 0.85}px)` }} style={sans(CC.type_scale.vertical.display, P.ink)}>
        A PRICE
      </Reveal>
      <Reveal
        at={cue(W.that) + LEAD}
        box={{ left: 0, width: CENTRE_W, top: BAND.y0, height: BAND.y1 - BAND.y0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${tilt}px)` }}
        style={sans(220, P.ink)}
      >
        RISE
      </Reveal>
      <Strip from={S07_IN + 5} dur={S08_IN - S07_IN + 10} text={BOTH} claim="C2 C5" surface="paper" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- S08
const outline = (color: string): React.CSSProperties => ({
  position: 'absolute',
  ...sans(760, 'transparent'),
  WebkitTextStroke: `1.5px ${color}`,
  pointerEvents: 'none',
});

export const S08: React.FC<{ a: ProdAssets }> = ({ a }) => {
  const f = useCurrentFrame();
  const u = f - S08_IN;
  const v = Math.max(0, f - EV.wipe[0]);
  const X = 100 - 50 * lin(f, EV.wipe[0], EV.wipe[1]); // linear hard wipe
  const seam = (1080 * X) / 100;
  const stripDur = S09_IN - EV.wipe[0] + 10;
  return (
    <AbsoluteFill>
      {/* US world (ink) */}
      <AbsoluteFill>
        <Ground entry={a.groundS08Us} base={P.ink} />
        <div aria-hidden style={{ ...outline(withAlpha(P.paper, 0.16)), left: 420, top: 560 - 0.5 * u }}>
          US
        </div>
        <Ruler x={456} top={-240 - u} surface="ink" />
        <Carrier a={a} uid="us" ground="ink" standing={1} flat={0} style={{ transformOrigin: '501px 820px', transform: 'translate(-261px, 80px) scale(0.5)' }} />
        <Reveal at={S08_IN} dur={8} box={{ left: 96, top: 256 }} style={h2(P.paper)}>
          US · BLS
        </Reveal>
        <Reveal at={cue(W.adjust) + LEAD} box={{ left: 96, top: 336 }} style={serif(68, P.paper)}>
          adjusts
          <br />
          for size
        </Reveal>
        <Strip from={S08_IN} dur={EV.wipe[0] - S08_IN} text="Source: BLS 2023 · C2" claim="C2" surface="ink" />
        <Strip from={EV.wipe[0]} dur={stripDur} text={BOTH} claim="C2 C5" surface="ink" />
      </AbsoluteFill>
      {/* UK world (paper), REA #18 */}
      {f >= EV.wipe[0] ? (
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${X}%)` }}>
          <Ground entry={a.groundS08Uk} base={P.paper} />
          <div aria-hidden style={{ ...outline(withAlpha(P.ink, 0.12)), left: 560, top: 520 + 0.5 * v }}>
            UK
          </div>
          <Ruler x={560} top={-480 + v} surface="paper" />
          <Carrier
            a={a}
            uid="uk"
            ground="paper"
            standing={1}
            shadowAlpha={0.16}
            flat={0}
            style={{ transformOrigin: '501px 820px', transform: 'translate(219px, 80px) scale(0.5)' }}
          />
          <Reveal at={cue(W.through)} box={{ left: 572, top: 256 }} style={h2(P.ink)}>
            UK · ONS
          </Reveal>
          <Reveal at={cue(W.quality) + LEAD} box={{ left: 572, top: 336 }} style={serif(68, P.ink)}>
            quality
            <br />
            adjustment
          </Reveal>
          <Strip from={EV.wipe[0]} dur={stripDur} text={BOTH} claim="C2 C5" surface="paper" />
        </AbsoluteFill>
      ) : null}
      {f >= EV.wipe[0] ? <div style={{ position: 'absolute', left: seam - 1, top: 0, width: 2, height: 1920, backgroundColor: P.ink }} /> : null}
    </AbsoluteFill>
  );
};
