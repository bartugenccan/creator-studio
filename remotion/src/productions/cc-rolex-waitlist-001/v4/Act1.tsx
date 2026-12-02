/**
 * V4 · Bölüm 1 (0–~16 sn): onaylı proto-ref açılışı (küçük düzeltmelerle) + kadran izolasyonu + "the first price?".
 * proto-ref/RefOpen.tsx'in kopyasıdır; prototip dosyası değişmez. Düzeltmeler:
 *   - makro ölçeği 2,6 → 2,45 (kaynak büyütmesi ~1,9× → ~1,76×)
 *   - etiket I'in lime çipi, etiket II dolmadan ÖNCE söner (iki lime çakışması yok)
 *   - künye "based on…" ile gelir; kamera "white dial"de kadrana iter (izolasyon + halka), sonra etiket I'e iner.
 */
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { velocity } from '../../../shared/fx/math';
import { SpeedBlur } from '../../../shared/fx/SpeedBlur';
import { Bokeh, MarketPlate, Occluder, Plane, RefAssets, StorePlanes, SwingTag, TagText, Watch, storeFit } from '../proto-ref/layers';
import { cue, W } from './cues';
import { C, IO, OUT, keys, swing } from './motion';

const F = {
  daytona: cue(W.daytona),
  two: cue(W.two),
  prices: cue(W.prices),
  n17: cue(W.n17),
  n000: cue(W.n000),
  retail: cue(W.retail),
  roughly: cue(W.roughly),
  double: cue(W.double),
  based: cue(W.based),
  estimated: cue(W.estimated),
  white: cue(W.white),
  so: cue(W.so),
  first: cue(W.first),
};
const SWITCH_AB = 101;
const WHIP = [180, 198] as const;

export const DIAL = { x: 540, y: 660 };
export const WATCH_S = 0.72;
export const SLOT_I = { x: 300, y: 1000 };
export const SLOT_II = { x: 780, y: 1000 };
export const TAG_H = 230;
const SLOT_B = { x: 680, y: 880, s: 1.55 };
const TAG_I_CENTER = { x: SLOT_I.x, y: SLOT_I.y + TAG_H / 2 };

// ── Kamera A ──
const zA = (fr: number) =>
  keys(fr, [
    [0, 2.45],
    [F.daytona, 2.3],
    [F.daytona + 13, 1.38, Easing.out(Easing.exp)],
    [F.two, 1.34],
    [78, 1.0, IO],
    [96, 1.03, IO],
  ]);
const pyA = (fr: number) =>
  keys(fr, [
    [0, 580],
    [F.daytona, 540],
    [F.daytona + 13, 354, Easing.out(Easing.exp)],
    [F.two, 344],
    [78, 0, IO],
  ]);
const pxA = (fr: number) => keys(fr, [[90, 0], [108, 1300, Easing.in(Easing.cubic)]]);
const camA = (fr: number, p: { x: number; y: number }) => ({
  x: 540 + (p.x - 540) * zA(fr) + pxA(fr),
  y: 960 + (p.y - 960) * zA(fr) + pyA(fr),
  s: zA(fr),
});

// ── Kamera C: odak (fx, fy) ekranın ortasına, ölçek z ──
const whipP = (fr: number) => interpolate(fr, [WHIP[0], WHIP[1]], [0, 1], { ...C, easing: Easing.inOut(Easing.cubic) });
const zC = (fr: number) =>
  keys(fr, [
    [WHIP[1], 1],
    [F.estimated, 1.02],
    [F.white, 1.55, IO],
    [F.so - 4, 1.58],
    [F.so + 26, 1.9, IO],
  ]);
const fxC = (fr: number) => keys(fr, [[F.so - 4, 540], [F.so + 26, TAG_I_CENTER.x, IO]]);
const fyC = (fr: number) =>
  keys(fr, [
    [F.estimated, 960],
    [F.white, DIAL.y, IO],
    [F.so - 4, DIAL.y + 12],
    [F.so + 26, TAG_I_CENTER.y, IO],
  ]);
const camC = (fr: number, p: { x: number; y: number }) => ({ x: 540 + (p.x - fxC(fr)) * zC(fr), y: 960 + (p.y - fyC(fr)) * zC(fr), s: zC(fr) });

const tagI = (fr: number, fps: number) => {
  const drop = spring({ frame: fr - F.prices, fps, config: { damping: 15, stiffness: 110, mass: 0.9 } });
  const a = camA(Math.min(fr, 92), { x: SLOT_I.x, y: -300 + (SLOT_I.y + 300) * drop });
  const toB = interpolate(fr, [92, 116], [0, 1], { ...C, easing: IO });
  const bDrift = interpolate(fr, [116, 180], [0, 1], C);
  const b = { x: SLOT_B.x, y: SLOT_B.y + bDrift * 6, s: SLOT_B.s + bDrift * 0.05 };
  const toC = interpolate(fr, [WHIP[0], WHIP[1] + 4], [0, 1], { ...C, easing: IO });
  const c = camC(fr, SLOT_I);
  const lerp = (u: number, v: number, t: number) => u + (v - u) * t;
  let x = lerp(a.x, b.x, toB);
  let y = lerp(a.y, b.y, toB);
  let s = lerp(a.s, b.s, toB);
  x = lerp(x, c.x, toC);
  y = lerp(y, c.y, toC);
  s = lerp(s, c.s, toC);
  return { x, y, s };
};

const Num: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{children}</span>;

/** Etiket I arka yüzü (diğer bölümler de kullanır). chip: lime "US RETAIL" dolgusu 0..1. */
export const TagIBack: React.FC<{ chip: number }> = ({ chip }) => (
  <>
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div style={{ position: 'absolute', left: '-0.3em', right: '-0.3em', top: '-0.2em', bottom: '-0.2em', backgroundColor: P.lime, transformOrigin: 'left center', transform: `scaleX(${chip})` }} />
      <div style={{ position: 'relative' }}>
        <TagText kind="mono" size={1.875} weight={600} track={0.06}>US RETAIL</TagText>
      </div>
    </div>
    <TagText kind="sans" size={3.75} weight={600} track={-0.03} mt={0.32}><Num>$16,900</Num></TagText>
    <TagText kind="mono" size={1.875} weight={400} track={0.04} mt={0.6}>SEPT 2026</TagText>
  </>
);

export const Act1: React.FC<RefAssets> = ({ watch, store, market }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();

  // A
  const showA = fr < SWITCH_AB;
  const z = zA(fr);
  const dz = Math.abs(zA(fr + 0.5) - zA(fr - 0.5));
  const crashBlur = Math.min(9, dz * 22);
  const seam = interpolate(fr, [F.two, F.two + 12], [0, 1], { ...C, easing: IO });
  const halves = interpolate(fr, [F.two + 2, F.two + 24], [0, 1], { ...C, easing: IO });
  const titleIn = interpolate(fr, [F.daytona + 2, F.daytona + 22], [0, 1], { ...C, easing: OUT });
  const titleOut = interpolate(fr, [F.two + 2, F.two + 16], [0, 1], { ...C, easing: IO });
  const { s: sFit, left: sl, top: st } = storeFit(store);
  const occX = keys(fr, [[92, -2100], [110, 1300, Easing.inOut(Easing.cubic)]]);

  // B
  const showB = fr >= SWITCH_AB && fr < WHIP[1] + 2;
  const enterBf = (x: number) => keys(x, [[SWITCH_AB, -520], [SWITCH_AB + 16, 0, OUT]]);
  const whipDx = -1300 * whipP(fr);
  const dolly = interpolate(fr, [SWITCH_AB, WHIP[1]], [0, 1], { ...C, easing: Easing.inOut(Easing.sin) });
  const bDx = enterBf(fr) + whipDx;
  const bVx = velocity((x) => enterBf(x) - 1300 * whipP(x), fr);

  // C
  const showC = fr >= WHIP[0];
  const cDx = 1300 * (1 - whipP(fr));
  const cVx = velocity((x) => 1300 * (1 - whipP(x)), fr);
  const watchCx = (x: number) => 540 + 1500 * (1 - interpolate(x, [184, 214], [0, 1], { ...C, easing: Easing.out(Easing.exp) }));
  const wC = camC(fr, DIAL);
  const wCx = watchCx(fr) - 540 + wC.x;
  const wCvx = velocity(watchCx, fr) + velocity((x) => camC(x, DIAL).x, fr);
  const wCvy = velocity((x) => camC(x, DIAL).y, fr);
  const zc = zC(fr);

  // Etiketler
  const tI = tagI(fr, fps);
  const swingI = swing(fr, [[F.prices + 6, 2.6], [92, -2.2], [116, 1.4], [WHIP[0], -2.4], [WHIP[1] + 4, 1.8], [F.so + 20, -1.2]]);
  const flip = interpolate(fr, [F.n17 - 3, F.n17 + 10], [0, 180], { ...C, easing: IO });
  const chip = interpolate(fr, [F.retail, F.retail + 8], [0, 1], { ...C, easing: OUT }) * interpolate(fr, [F.roughly - 12, F.roughly - 3], [1, 0], C);
  const dropII = spring({ frame: fr - (F.prices + 5), fps, config: { damping: 15, stiffness: 110, mass: 0.9 } });
  const aII = camA(fr, { x: SLOT_II.x, y: -300 + (SLOT_II.y + 300) * dropII });
  const cII = camC(fr, SLOT_II);
  const growII = interpolate(fr, [F.roughly, F.double + 1], [0, 1], { ...C, easing: IO });
  const fillII = interpolate(fr, [F.roughly + 3, F.double + 3], [0, 1], { ...C, easing: IO });
  const twoX = interpolate(fr, [F.double - 4, F.double + 4], [0, 1], { ...C, easing: OUT });
  const swingII = swing(fr, [[F.prices + 11, -2.4], [92, -1.6], [WHIP[1], 2.4], [F.roughly, -0.9]]);

  const tagIFront = (
    <>
      <TagText kind="mono" size={1.875} weight={500} track={0.08}>PRICE</TagText>
      <TagText kind="serif" size={7.5} mt={0.05}>I</TagText>
    </>
  );
  const tagIIFront = (
    <div style={{ position: 'relative', height: '100%' }}>
      <div style={{ opacity: 1 - growII }}>
        <TagText kind="mono" size={1.875} weight={500} track={0.08}>PRICE</TagText>
        <TagText kind="serif" size={7.5} mt={0.05}>II</TagText>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, opacity: twoX, transform: `translateY(${(1 - twoX) * 0.6}em)` }}>
        <TagText kind="mono" size={1.875} weight={600} track={0.06}>EST. RESALE</TagText>
        <TagText kind="serif" size={9.4} mt={0.02}>≈2×</TagText>
      </div>
    </div>
  );

  const lineIn = (start: number) => interpolate(fr, [start, start + 9], [0, 1], { ...C, easing: OUT });
  const bText = lineIn(F.n000) * (1 - whipP(fr) * 1.6);
  const kunyeOut = interpolate(fr, [F.so - 8, F.so + 4], [1, 0], C);

  // Kadran izolasyonu ("white dial")
  const iso = interpolate(fr, [F.white - 2, F.white + 10], [0, 1], { ...C, easing: IO }) * interpolate(fr, [F.so - 2, F.so + 14], [1, 0], C);
  const ring = interpolate(fr, [F.white, F.white + 18], [0, 1], { ...C, easing: IO });
  const dialR = 300 * WATCH_S * zc;
  const q = interpolate(fr, [F.first - 2, F.first + 10], [0, 1], { ...C, easing: OUT });

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
      {showA ? (
        <Plane z={z} px={pxA(fr)} py={pyA(fr)} d={0.3}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 36% at 50% ${(DIAL.y / 1920) * 100}%, rgba(244,241,232,0.13), rgba(20,20,20,0) 72%)` }} />
          <AbsoluteFill style={{ clipPath: 'inset(-20% 50% -20% -40%)', opacity: halves * 0.5 }}>
            <Img src={staticFile(store.src)} style={{ position: 'absolute', left: sl, top: st, width: store.w * sFit, height: store.h * sFit, filter: 'blur(34px) brightness(0.75) saturate(0.85)' }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ clipPath: 'inset(-20% -40% -20% 50%)', opacity: halves }}>
            <MarketPlate a={market} drift={fr / 276} />
          </AbsoluteFill>
        </Plane>
      ) : null}

      {showB ? (
        <SpeedBlur vx={bVx} amount={0.35} max={40}>
          <StorePlanes a={store} facadeZ={1 + 0.11 * dolly} interiorZ={1 + 0.08 * dolly} dx={bDx} />
          <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,20,20,0) 62%, rgba(20,20,20,0.78) 90%)', transform: `translateX(${bDx}px)` }} />
        </SpeedBlur>
      ) : null}

      {showC ? (
        <SpeedBlur vx={cVx} amount={0.35} max={40}>
          <AbsoluteFill style={{ transform: `translateX(${cDx}px) translate(${(540 - fxC(fr)) * 0.3}px, ${(960 - fyC(fr)) * 0.3}px) scale(${1 + (zc - 1) * 0.3})` }}>
            <MarketPlate a={market} drift={fr / 276} />
            <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 36% at 50% ${(DIAL.y / 1920) * 100}%, rgba(244,241,232,0.11), rgba(20,20,20,0) 72%)` }} />
          </AbsoluteFill>
        </SpeedBlur>
      ) : null}

      {showA ? (
        <Plane z={z} px={pxA(fr)} py={pyA(fr)} d={0.6}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 250 - titleOut * 28,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontSize: 250,
              lineHeight: 1,
              color: P.paper,
              letterSpacing: `${0.3 - 0.32 * titleIn}em`,
              opacity: titleIn * 0.94 * (1 - titleOut),
            }}
          >
            Daytona
          </div>
          <div style={{ position: 'absolute', left: 539, top: 240, width: 2, height: 1260 * seam, backgroundColor: P.paper, opacity: 0.32 * (1 - halves * 0.4) }} />
        </Plane>
      ) : null}

      {showA && fr >= F.prices + 5 ? <SwingTag x={aII.x} y={aII.y} s={aII.s} swing={swingII} h={TAG_H} front={tagIIFront} /> : null}
      {showC ? (
        <AbsoluteFill style={{ transform: `translateX(${cDx}px)` }}>
          <SwingTag x={cII.x} y={cII.y} s={cII.s} swing={swingII} h={TAG_H * (1 + growII)} fill={fillII} front={tagIIFront} />
        </AbsoluteFill>
      ) : null}

      {fr >= F.prices ? <SwingTag x={tI.x} y={tI.y} s={tI.s} swing={swingI} h={TAG_H} flip={flip} front={tagIFront} back={<TagIBack chip={chip} />} /> : null}

      {showA ? (
        <Watch a={watch} x={camA(fr, DIAL).x} y={camA(fr, DIAL).y} s={WATCH_S * z} rot={keys(fr, [[0, -3], [F.daytona + 13, 0, OUT]])} blur={crashBlur} glare={interpolate(fr, [4, 44], [0, 1], C)} />
      ) : null}
      {showC && fr >= 184 ? (
        <SpeedBlur vx={wCvx} vy={wCvy} amount={0.3} max={44}>
          <Watch
            a={watch}
            fade={{ ...watch.fade, top0: watch.fade.top0 + 0.065, top1: watch.fade.top1 + 0.02 }}
            x={wCx}
            y={wC.y}
            s={WATCH_S * wC.s}
            rot={keys(fr, [[184, 4], [214, 0, OUT]])}
            glare={interpolate(fr, [212, 250], [0, 1], C)}
          />
        </SpeedBlur>
      ) : null}

      {/* Kadran izolasyonu: kadran dışı kararır, kadranı ince halka çevreler. */}
      {iso > 0 ? (
        <>
          <AbsoluteFill style={{ opacity: iso * 0.72, background: `radial-gradient(circle at ${wCx}px ${wC.y}px, rgba(20,20,20,0) ${dialR}px, ${P.ink} ${dialR + 90}px)` }} />
          <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: iso }}>
            <circle cx={wCx} cy={wC.y} r={dialR + 14} fill="none" stroke={P.paper} strokeWidth={3} strokeDasharray={2 * Math.PI * (dialR + 14)} strokeDashoffset={2 * Math.PI * (dialR + 14) * (1 - ring)} transform={`rotate(-90 ${wCx} ${wC.y})`} />
          </svg>
        </>
      ) : null}

      {fr >= 92 && fr <= 110 ? <Occluder a={store} x={occX} /> : null}

      <Bokeh
        dx={showA ? pxA(fr) * 1.8 : showB ? bDx * 1.8 : cDx * 1.8}
        dy={showA ? pyA(fr) * 0.4 : (960 - fyC(fr)) * 0.5}
        tint={fr < WHIP[0] + 9 ? 'rgba(244,214,160,0.55)' : 'rgba(244,241,232,0.4)'}
        opacity={showA ? 0.16 : 0.11}
      />

      {showB ? (
        <div style={{ position: 'absolute', left: 72, top: 1438, opacity: Math.max(0, bText), transform: `translate(${whipDx}px, ${(1 - lineIn(F.n000)) * 12}px)`, fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.04em', color: P.paper, whiteSpace: 'pre' }}>
          US RETAIL · SEPT 2026 · VIA LUXURY BAZAAR
        </div>
      ) : null}
      {showC
        ? ['EST. RESALE VALUE · 126500LN WHITE DIAL', 'WATCHCHARTS · NOV 2026', 'ESTIMATE, NOT A SALE PRICE'].map((t, i) => {
            const p = lineIn(F.based + i * 5) * kunyeOut;
            return (
              <div key={t} style={{ position: 'absolute', left: 72, top: 240 + i * 36, opacity: p, transform: `translateY(${(1 - lineIn(F.based + i * 5)) * 10}px)`, fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.04em', color: i === 0 ? P.paper : P.ash, whiteSpace: 'pre' }}>
                {t}
              </div>
            );
          })
        : null}

      {/* "the first price?" */}
      {q > 0 ? (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1236, textAlign: 'center', opacity: q, transform: `translateY(${(1 - q) * 16}px)`, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 112, color: P.paper, lineHeight: 1 }}>
          the first price?
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
