/**
 * CC-009 V2 "Çelik, cam, ışık". Gerçek medya (A/B) elde yok: Katman K ışık plakaları kullanılır,
 * künyede `Illustration` yazar. Tüm hareket kare numarasından türer. Kesmeler sonraki sahnenin ilk kelime karesindedir.
 */
import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CCShortClose, OpenSignature, SHORT_CLOSE_SECONDS, SHORT_OPEN_SECONDS } from '../../../cost-culture/channel/ChannelArt';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { CC } from '../../../cost-culture/tokens';
import { toFrame } from '../../../shared/timing';
import wordsFile from './words.json';
import { Edge, Glass, H_Y, L_X, Lift, LightLine, P, Spot, Steel, Surface, Texture, White } from './plates';

export const FPS = 30;
// render.json: tail_seconds includes the two-second channel close.
const TAIL_SECONDS = 2.9;
const f = (s: number) => toFrame(s, FPS);
const PAPER = CC.palette.paper;
const ASH = CC.palette.ash;
const LIME = CC.palette.lime;
const INK = CC.palette.ink;

// Sahne sınırları (words.json ilk kelime başlangıçları).
const T = { s1: 0, s2: 3.28, s3: 6.58, s4: 12.6, s5: 15.62, s6: 22.92, s7: 29.54, s8: 35.44, s9: 37.9, s9b: 40.66 } as const;
const lastWord = wordsFile.words[wordsFile.words.length - 1];
export const TOTAL_FRAMES = f((lastWord?.end ?? 0) + TAIL_SECONDS);
const BODY_FRAMES = TOTAL_FRAMES - f(SHORT_CLOSE_SECONDS);
const CLOSE_DISSOLVE_FRAMES = f(0.5);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ramp = (frame: number, a: number, b: number, from = 0, to = 1, easing: (x: number) => number = Easing.inOut(Easing.ease)) =>
  interpolate(frame, [f(a), f(b)], [from, to], { ...clamp, easing });
const prog = (frame: number, a: number, b: number) => ramp(frame, a, b, 0, 1, (x) => x);
const outE = Easing.out(Easing.cubic);

/* ---------- Kamera ---------- */
const Cam: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

/* ---------- Plakalar (sahne başına) ---------- */
const Plates: React.FC = () => {
  const fr = useCurrentFrame();
  const push = (a: number, b: number, max: number) => 1 + max * ramp(fr, a, b, 0, 1);

  if (fr < f(T.s2)) {
    const t = prog(fr, 0, 3.28);
    return (
      <Cam k={push(0, 3.28, 0.06)} ox={P.x} oy={P.y}>
        <Steel t={t} seed={3} />
        <White />
        <Edge cx={-700} cy={-500} shift={160 * ramp(fr, 0, 2.54, 0, 1, outE)} />
      </Cam>
    );
  }
  if (fr < f(T.s3) || (fr >= f(T.s9) && fr < f(T.s9b))) {
    const t = fr < f(T.s3) ? prog(fr, T.s2, T.s3) : 1;
    const k = fr < f(T.s3) ? push(T.s2, T.s3, 0.03) : 1.03;
    return (
      <Cam k={k} ox={P.x} oy={P.y}>
        <Steel t={t} seed={5} x0={820} damp={{ cx: 416, cy: 1285, rx: 480, ry: 260, a: 0.2 }} />
        <White size={420} opacity={0.6} />
        <Edge cx={1450} cy={1450} r={700} />
        <Spot cx={400} cy={1240} w={900} h={700} />
      </Cam>
    );
  }
  if (fr < f(T.s4)) {
    const t = prog(fr, T.s3, 12.12);
    return (
      <Cam k={push(T.s3, T.s4, 0.05)} ox={L_X} oy={P.y}>
        <Steel t={t} angle={-38} x0={500} opacity={0.3} seed={7} />
        <White cx={320} cy={680} size={640} />
        <Edge cx={2300} cy={900} />
        <Spot cx={330} cy={1240} w={1000} h={600} />
        <LightLine t={ramp(fr, T.s3, 12.12, 0, 1)} x={L_X} />
      </Cam>
    );
  }
  if (fr < f(T.s5)) {
    return (
      <Cam k={1} ox={L_X} oy={P.y}>
        <Glass edgeX={L_X} refl={ramp(fr, T.s4, T.s5, 0.02, 0.06)} />
        <Lift />
      </Cam>
    );
  }
  if (fr < f(T.s6)) {
    return (
      <Cam k={push(T.s5, T.s6, 0.04)} ox={248} oy={520}>
        <Glass edgeX={248} thick={2.2} refl={0.06} blur={ramp(fr, T.s5, 16.42, 0, 10)} />
      </Cam>
    );
  }
  if (fr < f(T.s7)) {
    const rack = ramp(fr, 25.86, 26.66, 0, 1);
    return (
      <Cam k={push(T.s6, 27.26, 0.04)} ox={160} oy={H_Y}>
        <Surface surfBlur={10 * (1 - rack)} frontBlur={10 * rack} glow={ramp(fr, 25.86, 27.26, 0.4, 1)} lineOpacity={ramp(fr, T.s6, 29.22, 0.15, 0.5)} />
        <Lift />
      </Cam>
    );
  }
  if (fr < f(T.s9)) {
    const k = 1 + 0.04 * ramp(fr, T.s7, T.s8, 0, 1);
    const op = fr < f(T.s8) ? 0.25 : ramp(fr, T.s8, 36.0, 0.25, 0.12);
    return (
      <Cam k={k} ox={P.x} oy={H_Y}>
        <Steel t={prog(fr, T.s7, T.s9)} horizontalY={H_Y} opacity={op} seed={9} damp={{ cx: 450, cy: 1260, rx: 450, ry: 200, a: 0.25 }} />
        <Edge cx={540} cy={-900} r={1400} opacity={0.5} />
        {fr < f(T.s8) ? <Spot cx={420} cy={1250} w={1000} h={640} /> :<Spot cx={340} cy={1260} w={800} h={420} />}
      </Cam>
    );
  }
  return (
    <Cam k={1} ox={P.x} oy={P.y}>
      <Glass edgeless refl={0.06} band={ramp(fr, 40.86, 41.66, 0.1, 0.22)} bandY={P.y} />
      <Lift />
    </Cam>
  );
};

/* ---------- Metin yardımcıları ---------- */
/** Kare aralığında blok: giriş 0.333 sn (opaklık + y), çıkış 0.2 sn (yalnız opaklık). */
const Block: React.FC<{ a: number; b: number; delay?: number; scrim?: { x: number; y: number; w: number; h: number }; children: React.ReactNode }> = ({ a, b, delay = 0, scrim, children }) => {
  const fr = useCurrentFrame();
  const s = f(a + delay);
  const e = f(b);
  if (fr < s || fr >= e) return null;
  const inn = interpolate(fr, [s, s + 10], [0, 1], { ...clamp, easing: outE });
  const out = interpolate(fr, [e - 6, e], [1, 0], clamp);
  const o = Math.min(inn, out);
  return (
    <>
      {scrim ? (
        <div style={{ position: 'absolute', left: scrim.x - 96, top: scrim.y - 96, width: scrim.w + 192, height: scrim.h + 192, opacity: o, background: 'radial-gradient(ellipse at 50% 50%, rgba(20,20,20,0.72) 0%, rgba(20,20,20,0) 70%)' }} />
      ) : null}
      <div style={{ opacity: o, transform: `translateY(${(1 - inn) * 12}px)` }}>{children}</div>
    </>
  );
};

const Txt: React.FC<{ x?: number; base: number; fs: number; family?: string; weight?: number; track?: number; color?: string; upper?: boolean; children: React.ReactNode }> = ({
  x = 72,
  base,
  fs,
  family = FONT.mono,
  weight = 400,
  track = 0,
  color = PAPER,
  upper = false,
  children,
}) => (
  <div style={{ position: 'absolute', left: x, top: base - 0.875 * fs, fontFamily: family, fontWeight: weight, fontSize: fs, lineHeight: 1, letterSpacing: `${track}em`, color, whiteSpace: 'nowrap', textTransform: upper ? 'uppercase' : 'none' }}>{children}</div>
);

const Label: React.FC<{ base: number; color?: string; children: React.ReactNode }> = ({ base, color = PAPER, children }) => (
  <Txt base={base} fs={30} track={0.08} color={color} upper>
    {children}
  </Txt>
);

const Strip: React.FC<{ y: number; a: number; b: number; fade?: boolean; children: React.ReactNode }> = ({ y, a, b, fade = true, children }) => {
  const fr = useCurrentFrame();
  if (fr < f(a) || fr >= f(b)) return null;
  const o = fade ? Math.min(interpolate(fr, [f(a), f(a) + 10], [0, 1], clamp), interpolate(fr, [f(b) - 6, f(b)], [1, 0], clamp)) : 1;
  return <div style={{ opacity: o }}><Label base={y} color={ASH}>{children}</Label></div>;
};

/** Görsel künyesi: her sahnede aynı yerde (sol üst), veri kaynağıyla hiç üst üste binmez. */
const ImageCredit: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const fr = useCurrentFrame();
  if (fr < f(a) || fr >= f(b)) return null;
  return <Txt base={272} fs={24} track={0.08} color={ASH} upper><span style={{ opacity: 0.7 }}>Illustration</span></Txt>;
};

const Price: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <>
    <Block a={a} b={b} scrim={{ x: 72, y: 1070, w: 700, h: 240 }}>
      <Label base={1112}>US retail</Label>
      <Txt base={1288} fs={168} weight={500} track={-0.03}>$16,900</Txt>
    </Block>
    <Block a={a} b={b} delay={0.133}>
      <Label base={1468} color={ASH}>Luxury Bazaar · Sept 2026</Label>
    </Block>
  </>
);

/** Çizgi: soldan sağa çizim. */
const Rule: React.FC<{ x: number; y: number; w: number; h: number; color: string; a: number; dur: number }> = ({ x, y, w, h, color, a, dur }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [f(a), f(a + dur)], [0, 1], { ...clamp, easing: outE });
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y - h / 2, width: w * p, height: h, background: color }} />;
};

const QUOTE = ['“…official retailers,', 'who independently manage', 'the allocation of watches', 'to customers.”'];

const Texts: React.FC = () => {
  const fr = useCurrentFrame();
  const emphA = f(18.98);
  const ul = interpolate(fr, [emphA, emphA + 8], [0, 1], { ...clamp, easing: outE });
  return (
    <AbsoluteFill>
      {/* Künye: koddan üretilmiş plaka olduğu her sahnede belirtilir. */}
      <ImageCredit a={SHORT_OPEN_SECONDS} b={BODY_FRAMES / FPS} />

      {/* S02 ve S09 (C1) */}
      <Price a={T.s2} b={T.s3} />
      <Price a={T.s9} b={T.s9b} />

      {/* S03 (C2): "roughly" ile tek blok */}
      <Block a={7.46} b={12.6} scrim={{ x: 72, y: 1020, w: 760, h: 330 }}>
        <div style={{ position: 'absolute', left: 72, top: 1176 - 0.875 * 168, display: 'flex', alignItems: 'baseline', gap: 24, lineHeight: 1, whiteSpace: 'nowrap' }}>
          <span style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 168, letterSpacing: '-0.03em', color: PAPER }}>≈2×</span>
          <span style={{ fontFamily: FONT.mono, fontWeight: 400, fontSize: 46, letterSpacing: '-0.01em', color: PAPER }}>retail</span>
        </div>
        <Label base={1240}>Estimated resale value</Label>
        <Label base={1288} color={ASH}>White dial · 126500LN-0001</Label>
        <Label base={1328} color={ASH}>Pre-owned · box &amp; papers</Label>
      </Block>
      <Block a={7.46} b={12.6} delay={0.133}>
        <Label base={1468} color={ASH}>WatchCharts · Nov 2026</Label>
      </Block>

      {/* S05 (C3): alıntı */}
      <Block a={17.04} b={22.92} scrim={{ x: 72, y: 360, w: 860, h: 460 }}>
        {QUOTE.map((line, i) => (
          <div key={line} style={{ position: 'absolute', left: 72, top: 424 - 58 + i * 69, fontFamily: FONT.serif, fontSize: 64, lineHeight: '69px', letterSpacing: '-0.01em', color: PAPER, whiteSpace: 'nowrap' }}>
            {i === 1 ? (
              <>
                who{' '}
                <span style={{ position: 'relative', display: 'inline-block' }}>
                  independently
                  <span style={{ position: 'absolute', left: 0, bottom: 4, width: '100%', height: 2, background: PAPER, transformOrigin: '0 50%', transform: `scaleX(${ul})` }} />
                </span>{' '}
                manage
              </>
            ) : (
              line
            )}
          </div>
        ))}
      </Block>
      <Block a={17.04} b={22.92} delay={0.133}>
        <Label base={760} color={ASH}>Rolex statement · Sept 2021</Label>
        <Label base={800} color={ASH}>via Time+Tide</Label>
      </Block>

      {/* S07 (C1/C2): fiyat makası */}
      <Block a={T.s7} b={T.s8}>
        <Label base={1232}>Resale estimate ≈2×</Label>
        <Label base={1320}>US retail</Label>
        <div style={{ position: 'absolute', left: 72, top: 1240, width: 1, height: 16, background: PAPER }} />
        <div style={{ position: 'absolute', left: 72, top: 1328, width: 1, height: 16, background: PAPER }} />
        <div style={{ position: 'absolute', left: 462, top: 1264, width: 1, height: 88, background: `repeating-linear-gradient(180deg, ${ASH} 0px, ${ASH} 6px, transparent 6px, transparent 12px)` }} />
      </Block>
      <Block a={T.s7} b={T.s8} delay={0.133}>
        <Label base={1428} color={ASH}>White-dial resale estimate</Label>
        <Label base={1468} color={ASH}>WatchCharts · Nov 2026</Label>
      </Block>
      {fr >= f(T.s7) && fr < f(T.s8) ? (
        <div style={{ opacity: interpolate(fr, [f(T.s8) - f(0.2), f(T.s8)], [1, 0], clamp) }}>
          <Rule x={72} y={1256} w={780} h={3} color={PAPER} a={29.76} dur={0.533} />
          <Rule x={72} y={1344} w={390} h={3} color={PAPER} a={29.76} dur={0.533} />
          <Rule x={462} y={1256} w={390} h={4} color={LIME} a={33.42} dur={0.267} />
        </div>
      ) : null}

      {/* S08 (C2) */}
      <Block a={T.s8} b={T.s9} scrim={{ x: 72, y: 1190, w: 560, h: 130 }}>
        <Txt base={1232} fs={46} track={-0.01}>Estimate only</Txt>
        <Txt base={1296} fs={46} track={-0.01} color={ASH}>No guaranteed profit</Txt>
      </Block>
      <Block a={T.s8} b={T.s9} delay={0.133}>
        <Label base={1468} color={ASH}>WatchCharts · Nov 2026</Label>
      </Block>
    </AbsoluteFill>
  );
};

/* ---------- Ses ---------- */
const musicVol = (frame: number) =>
  interpolate(frame, [0, f(1), f(T.s8), f(T.s8 + 1), BODY_FRAMES, TOTAL_FRAMES - 1], [0, 0.16, 0.16, 0.09, 0.09, 0], clamp);

const CloseFade: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: interpolate(fr, [0, CLOSE_DISSOLVE_FRAMES], [0, 1], clamp), backgroundColor: INK }}>
      <CCShortClose />
    </AbsoluteFill>
  );
};

export const Production: React.FC = () => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Plates />
      <Texture />
      <Texts />
      <Sequence from={0} durationInFrames={f(SHORT_OPEN_SECONDS)} layout="none">
        <OpenSignature surface="ink" />
      </Sequence>
      {/* Gerekçeli tek cross-dissolve: müziğin sönümü kapanış imzasına taşır. */}
      <Sequence from={BODY_FRAMES - CLOSE_DISSOLVE_FRAMES} durationInFrames={f(SHORT_CLOSE_SECONDS) + CLOSE_DISSOLVE_FRAMES} layout="none">
        <CloseFade />
      </Sequence>
      <Audio src={staticFile('audio/post/narration.wav')} />
      <Audio src={staticFile('audio/music/ink-pad-dmin.wav')} volume={musicVol} />
      <Sequence from={f(T.s4)} durationInFrames={f(0.8)} layout="none">
        <Audio src={staticFile('audio/sfx/glass-slide.wav')} volume={0.03} />
      </Sequence>
    </AbsoluteFill>
  </CCFontLoader>
);
