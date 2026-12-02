/**
 * CC-009 V3 "One watch, one door". Two real photographs (N1 Daytona, N2 storefront), hard cuts, type on solid panels.
 * All motion is derived from the frame number. Cuts land on the first word frame of the next scene.
 */
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CCShortClose, OpenSignature, SHORT_CLOSE_SECONDS, SHORT_OPEN_SECONDS } from '../../../cost-culture/channel/ChannelArt';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { CC } from '../../../cost-culture/tokens';
import { toFrame, totalFrames } from '../../../shared/timing';
import wordsFile from './words.json';

export const FPS = 30;
// Body ends with the narration tail (about 42.82 s); the two-second channel close follows.
const TAIL_SECONDS = 2.26;
const f = (s: number) => toFrame(s, FPS);
const PAPER = CC.palette.paper;
const ASH = CC.palette.ash;
const LIME = CC.palette.lime;
const INK = CC.palette.ink;

export const TOTAL_FRAMES = totalFrames(wordsFile.words, TAIL_SECONDS, FPS);
const BODY_FRAMES = TOTAL_FRAMES - f(SHORT_CLOSE_SECONDS);

const N1 = { src: staticFile('assets/n1-rolex-cosmograph-daytona-panda.jpg'), w: 1382, h: 1712 };
const N2 = { src: staticFile('assets/n2-rolex-store-dadeland-mall-july.jpg'), w: 3214, h: 2410 };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const inOut = Easing.inOut(Easing.ease);
const outE = Easing.out(Easing.cubic);
/** Eased 0..1 between seconds a and b. */
const ease = (fr: number, a: number, b: number) => interpolate(fr, [f(a), f(b)], [0, 1], { ...clamp, easing: inOut });
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

/* ---------- Photos ---------- */
type Photo = { src: string; w: number; h: number };
/** Photo inside a cell (overflow hidden): width = W*s, left/top in cell px. */
const Cell: React.FC<{ img: Photo; s: number; left: number; top: number; y?: number; h?: number; zoom?: number; origin?: string; sat?: number }> = ({
  img,
  s,
  left,
  top,
  y = 0,
  h = 1920,
  zoom = 1,
  origin = '50% 50%',
  sat = 1,
}) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: h, overflow: 'hidden', backgroundColor: INK }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: h, transform: `scale(${zoom})`, transformOrigin: origin }}>
      <Img src={img.src} style={{ position: 'absolute', left, top, width: img.w * s, height: img.h * s, filter: sat === 1 ? undefined : `saturate(${sat})` }} />
    </div>
  </div>
);

const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(20,20,20,0) 62%, rgba(20,20,20,0.1) 100%)' }} />
);

const Panel: React.FC<{ y: number; color: string }> = ({ y, color }) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: 1920 - y, backgroundColor: color }} />
);

/* ---------- Type ---------- */
const Txt: React.FC<{ x?: number; y: number; fs: number; family?: string; weight?: number; track?: number; color?: string; children: React.ReactNode }> = ({
  x = 72,
  y,
  fs,
  family = FONT.mono,
  weight = 500,
  track = 0,
  color = PAPER,
  children,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: family, fontWeight: weight, fontSize: fs, lineHeight: 1, letterSpacing: `${track}em`, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Sans: React.FC<{ x?: number; y: number; color?: string; children: React.ReactNode }> = ({ x, y, color = PAPER, children }) => (
  <Txt x={x} y={y} fs={68} family={FONT.sans} weight={600} track={-0.01} color={color}>
    {children}
  </Txt>
);
const Mono: React.FC<{ y: number; color?: string; children: React.ReactNode }> = ({ y, color = ASH, children }) => (
  <Txt y={y} fs={30} track={0.08} color={color}>
    {children}
  </Txt>
);
const Italic: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400 }}>{children}</span>;

/** Shown from a to b: enter 0.333 s (opacity + 16 px rise); optional 0.2 s exit, otherwise a hard cut at b. */
const Block: React.FC<{ a: number; b: number; exit?: boolean; children: React.ReactNode }> = ({ a, b, exit = false, children }) => {
  const fr = useCurrentFrame();
  if (fr < f(a) || fr >= f(b)) return null;
  const inn = interpolate(fr, [f(a), f(a) + 10], [0, 1], { ...clamp, easing: outE });
  const out = exit ? interpolate(fr, [f(b) - 6, f(b)], [1, 0], clamp) : 1;
  return <div style={{ opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 16}px)` }}>{children}</div>;
};

const CREDIT_N1 = 'Photo: Shuntfield · CC BY-SA 4.0';

const Credit: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <Block a={a} b={b}>
    <Mono y={1462}>{CREDIT_N1}</Mono>
  </Block>
);

/** Retail block (S02 / S09). */
const RetailStack: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <>
    <Block a={a} b={b}>
      <Sans y={1030}>US retail</Sans>
      <Txt y={1110} fs={168} family={FONT.serif} weight={400} track={-0.01}>
        $16,900
      </Txt>
      <Mono y={1300}>Sept 2026 · via Luxury Bazaar</Mono>
    </Block>
    <Credit a={a + 0.133} b={b} />
  </>
);

const QUOTE = ['“…official retailers,', 'who independently manage', 'the allocation of watches', 'to customers.”'];

/* ---------- Scene boundaries (seconds) ---------- */
const T = { s2: 3.28, s3: 6.58, s4: 12.6, s5: 15.62, s6: 22.92, g: 25.38, split: 28.08, s7: 29.54, s8: 35.44, s9: 37.9, s10: 40.66 } as const;
const inRange = (fr: number, a: number, b: number) => fr >= f(a) && fr < f(b);

/* ---------- Photo layer ---------- */
const Photos: React.FC = () => {
  const fr = useCurrentFrame();

  // S01: N1-A hook, slow pull-out.
  if (fr < f(T.s2)) {
    const p = ease(fr, 0, T.s2);
    return (
      <>
        <Cell img={N1} s={lerp(p, 1.27, 1.22)} left={lerp(p, -336, -302)} top={lerp(p, -238, -166)} />
        <Vignette />
      </>
    );
  }
  // S02, S03, S07, S08, S09: N1-B over ink panel.
  if (inRange(fr, T.s2, T.s4) || inRange(fr, T.s7, T.s10)) {
    return (
      <>
        <Cell img={N1} s={0.7815} left={0} top={0} h={980} />
        <Panel y={980} color={INK} />
      </>
    );
  }
  // S04: N2-W lateral track.
  if (inRange(fr, T.s4, T.s5)) {
    const p = ease(fr, T.s4, T.s5);
    return <Cell img={N2} s={0.7967} left={lerp(p, -351, -666)} top={0} sat={0.95} />;
  }
  // S05: N2-S over paper panel.
  if (inRange(fr, T.s5, T.s6)) {
    return (
      <>
        <Cell img={N2} s={0.861} left={-830} top={-405} h={1000} sat={0.95} />
        <Panel y={1000} color={PAPER} />
      </>
    );
  }
  // S06a: N2-E entrance, push.
  if (inRange(fr, T.s6, T.g)) {
    const p = ease(fr, T.s6, T.g);
    return <Cell img={N2} s={0.7967} left={-666} top={0} zoom={lerp(p, 1, 1.03)} origin="806px 1000px" sat={0.95} />;
  }
  // S06b: N2-G display glass, 20 px drift.
  if (inRange(fr, T.g, T.split)) {
    const p = ease(fr, T.g, T.split);
    return <Cell img={N2} s={1.5} left={lerp(p, -1050, -1070)} top={-975} sat={0.95} />;
  }
  // S06c: split.
  if (inRange(fr, T.split, T.s7)) {
    return (
      <>
        <Cell img={N2} s={0.8} left={-800} top={-344} y={0} h={952} sat={0.95} />
        <div style={{ position: 'absolute', left: 0, top: 952, width: 1080, height: 16, backgroundColor: INK }} />
        <Cell img={N1} s={1.0} left={-150} top={-318} y={968} h={952} />
      </>
    );
  }
  // S10: N2-D door, very slow push through the narration tail.
  const p = ease(fr, T.s10, BODY_FRAMES / FPS);
  return <Cell img={N2} s={0.7967} left={-878} top={0} zoom={lerp(p, 1, 1.03)} origin="594px 1115px" sat={0.95} />;
};

/* ---------- Text layer ---------- */
const Texts: React.FC = () => {
  const fr = useCurrentFrame();

  // S03 underline under "≈2×" (draws over underline_draw_s = 0.4 s).
  const ul = interpolate(fr, [f(7.46), f(7.46 + 0.4)], [0, 1], { ...clamp, easing: outE });
  // S05 lime strip behind "independently".
  const strip = interpolate(fr, [f(18.98), f(18.98) + 8], [0, 1], clamp);
  // S07 bars.
  const bar = interpolate(fr, [f(T.s7), f(T.s7) + 10], [0, 1], { ...clamp, easing: outE });
  const excess = interpolate(fr, [f(33.42), f(33.42) + 8], [0, 1], clamp);

  return (
    <AbsoluteFill>
      {/* S02 / S09 callback */}
      <RetailStack a={3.7} b={T.s3} />
      <RetailStack a={T.s9} b={T.s10} />

      {/* S03: baseline row + estimate block */}
      <Block a={T.s3} b={T.s4}>
        <Sans y={1010}>US retail · $16,900</Sans>
        <Mono y={1088}>Sept 2026 · via Luxury Bazaar</Mono>
      </Block>
      <Block a={7.46} b={T.s4}>
        <Txt y={1150} fs={168} family={FONT.serif} weight={400} track={-0.01}>
          <Italic>≈2×</Italic> retail
        </Txt>
        <div style={{ position: 'absolute', left: 72, top: 1326, width: 253 * ul, height: 6, backgroundColor: LIME }} />
        <Sans y={1340}>Estimated resale value</Sans>
        <Mono y={1424}>White dial · pre-owned</Mono>
        <Mono y={1462}>WatchCharts · Nov 2026</Mono>
      </Block>

      {/* S05: quote on paper */}
      <Block a={17.04} b={T.s6}>
        {QUOTE.map((line, i) => (
          <div
            key={line}
            style={{ position: 'absolute', left: 72, top: 1048 + i * 70.4, fontFamily: FONT.serif, fontWeight: 400, fontSize: 64, lineHeight: '70.4px', letterSpacing: '-0.01em', color: INK, whiteSpace: 'nowrap' }}
          >
            {i === 1 ? (
              <>
                who{' '}
                <span style={{ position: 'relative', display: 'inline-block' }}>
                  <span style={{ position: 'absolute', left: -6, right: -6, top: 8, bottom: 6, backgroundColor: LIME, opacity: strip }} />
                  <span style={{ position: 'relative' }}>independently</span>
                </span>{' '}
                manage
              </>
            ) : (
              line
            )}
          </div>
        ))}
        <Mono y={1362} color={INK}>Rolex statement · Sept 2021</Mono>
        <Mono y={1402} color={INK}>via Time+Tide</Mono>
        <Mono y={1462} color={INK}>Photo: Phillip Pessar · CC BY 2.0</Mono>
      </Block>

      {/* S07: schematic bars */}
      <Block a={T.s7} b={T.s8} exit>
        <Sans y={1010}>US retail</Sans>
        <Mono y={1150}>Luxury Bazaar · Sept 2026</Mono>
        <Txt y={1210} fs={68} family={FONT.sans} weight={600} track={-0.01}>
          <Italic>≈2×</Italic> retail
        </Txt>
        <Mono y={1350}>White-dial resale estimate</Mono>
        <Mono y={1388}>WatchCharts · Nov 2026</Mono>
      </Block>
      {inRange(fr, T.s7, T.s8) ? (
        <div style={{ opacity: interpolate(fr, [f(T.s8) - 6, f(T.s8)], [1, 0], clamp) }}>
          <div style={{ position: 'absolute', left: 72, top: 1092, width: 380 * bar, height: 48, backgroundColor: PAPER }} />
          <div style={{ position: 'absolute', left: 72, top: 1292, width: 760 * bar, height: 48, backgroundColor: PAPER }} />
          <div style={{ position: 'absolute', left: 452, top: 1292, width: 380 * excess, height: 48, backgroundColor: LIME }} />
        </div>
      ) : null}
      <Credit a={T.s7} b={T.s9} />

      {/* S08: caveat card */}
      <Block a={T.s8} b={T.s9}>
        <div style={{ position: 'absolute', left: 72, top: 1030, width: 858, height: 260, backgroundColor: PAPER, borderRadius: 2 }} />
        <Sans x={104} y={1070} color={INK}>Estimate only</Sans>
        <Sans x={104} y={1166} color={INK}>No guaranteed profit</Sans>
      </Block>
    </AbsoluteFill>
  );
};

/* ---------- Sound ---------- */
// ≈ −28 dB bed after 2.54 s; ducks further under S08 and S10; fades across the close.
const BED = 0.04;
const DUCK = 0.022;
const musicVol = (frame: number) =>
  interpolate(
    frame,
    [f(2.54), f(3.5), f(T.s8 - 0.3), f(T.s8), f(T.s9), f(T.s9 + 0.5), f(T.s10 - 0.3), f(T.s10), BODY_FRAMES, TOTAL_FRAMES - 1],
    [0, BED, BED, DUCK, DUCK, BED, BED, DUCK, DUCK, 0],
    clamp,
  );

const Close: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <CCShortClose />
  </AbsoluteFill>
);

export const Production: React.FC = () => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Photos />
      <Texts />
      <Sequence from={0} durationInFrames={f(SHORT_OPEN_SECONDS)} layout="none">
        <OpenSignature surface="ink" />
      </Sequence>
      <Sequence from={BODY_FRAMES} durationInFrames={TOTAL_FRAMES - BODY_FRAMES} layout="none">
        <Close />
      </Sequence>
      <Audio src={staticFile('audio/post/narration.wav')} />
      <Audio src={staticFile('audio/music/ink-pad-dmin.wav')} volume={musicVol} />
      <Sequence from={f(T.s4)} durationInFrames={f(1)} layout="none">
        <Audio src={staticFile('audio/sfx/glass-slide.wav')} volume={0.06} />
      </Sequence>
    </AbsoluteFill>
  </CCFontLoader>
);
