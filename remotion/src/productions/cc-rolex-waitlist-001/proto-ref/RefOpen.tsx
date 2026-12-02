/**
 * CC-009 proto-ref — "One watch, two worlds" (1080×1920, 30 fps, 276 kare / 9,2 sn).
 * Tek sanal kamera, kesimsiz akış: makro → crash zoom-out (başlık öznenin arkasında) → dünya ikiye ayrılır + iki etiket →
 * mağazanın kendi pervazıyla örtücü geçiş → 2.5D mağaza dolly, etiket I çevrilir ($16,900) → whip pan, saat kadrajı süpürür →
 * ikinci el dünyası, etiket II tam 2× boya uzar (≈2×).
 * Görseller props'tan (assets.json) gelir; zamanlama v3/words.json kelime zamanlarına kilitlidir (proto-open/timing.ts).
 * Prototip; V4 değil.
 */
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { velocity } from '../../../shared/fx/math';
import { SpeedBlur } from '../../../shared/fx/SpeedBlur';
import { Grain, Vignette } from '../../../shared/fx/texture';
import { Bed, Sfx } from '../proto-open/audio';
import { f, T } from '../proto-open/timing';
import { Bokeh, MarketPlate, Occluder, Plane, RefAssets, StorePlanes, SwingTag, TagText, Watch, storeFit } from './layers';

const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const IO = Easing.bezier(0.45, 0, 0.2, 1);
const OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** Parçalı anahtar kare: [kare, değer, (önceki anahtardan bu anahtara) easing]. */
type Key = [number, number, ((t: number) => number)?];
const keys = (frame: number, ks: Key[]): number => {
  if (frame <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1, e] = ks[i]!;
    const [f0, v0] = ks[i - 1]!;
    if (frame <= f1) return interpolate(frame, [f0, f1], [v0, v1], { ...C, easing: e ?? ((t) => t) });
  }
  return ks[ks.length - 1]![1];
};

/** Sönümlü sarkaç (derece): her itki kendi karesinden başlar. */
const swing = (frame: number, kicks: [number, number][]): number =>
  kicks.reduce((acc, [at, amp]) => {
    const t = frame - at;
    return t < 0 ? acc : acc + amp * Math.exp(-t / 16) * Math.sin((2 * Math.PI * t) / 34);
  }, 0);

// ── Olay kareleri (words.json) ─────────────────────────────────────────────
const F = {
  daytona: f(T.daytona), // 31
  two: f(T.two), // 56
  prices: f(T.prices), // 64
  the1: f(T.the1), // 98
  n17: f(T.n17), // 122
  n000: f(T.n000), // 137
  retail: f(T.retail), // 167
  retailEnd: f(T.retailEnd), // 180
  the2: f(T.the2), // 197
  roughly: f(T.roughly), // 224
  double: f(T.double), // 235
  that: f(T.that), // 244
};
const SWITCH_AB = 101; // örtücünün kadrajı tamamen kapladığı kare
const WHIP = [180, 198] as const;

// ── Yerleşim (ekran px) ────────────────────────────────────────────────────
const DIAL = { x: 540, y: 660 };
const WATCH_S = 0.72;
const SLOT_I = { x: 300, y: 1000 };
const SLOT_II = { x: 780, y: 1000 };
const TAG_H = 230;
const SLOT_B = { x: 680, y: 880, s: 1.55 };

// ── Sanal kamera A (saat sahnesi) ─────────────────────────────────────────
const zA = (fr: number) =>
  keys(fr, [
    [0, 2.6],
    [F.daytona, 2.45],
    [F.daytona + 13, 1.38, Easing.out(Easing.exp)],
    [F.two, 1.34],
    [78, 1.0, IO],
    [96, 1.03, IO],
  ]);
const pyA = (fr: number) =>
  keys(fr, [
    [0, 619],
    [F.daytona, 579],
    [F.daytona + 13, 354, Easing.out(Easing.exp)],
    [F.two, 344],
    [78, 0, IO],
  ]);
const pxA = (fr: number) => keys(fr, [[90, 0], [108, 1300, Easing.in(Easing.cubic)]]);
/** A kamerasını d=1 düzlemindeki bir noktaya uygular. */
const camA = (fr: number, p: { x: number; y: number }) => ({
  x: 540 + (p.x - 540) * zA(fr) + pxA(fr),
  y: 960 + (p.y - 960) * zA(fr) + pyA(fr),
  s: zA(fr),
});

// ── Kamera C (ikinci el dünyası) ───────────────────────────────────────────
const whipP = (fr: number) => interpolate(fr, [WHIP[0], WHIP[1]], [0, 1], { ...C, easing: Easing.inOut(Easing.cubic) });
const zC = (fr: number) => interpolate(fr, [WHIP[1], 276], [1, 1.02], C);
const camC = (fr: number, p: { x: number; y: number }) => ({ x: 540 + (p.x - 540) * zC(fr), y: 960 + (p.y - 960) * zC(fr), s: zC(fr) });

// ── Etiket I (taşıyıcı) ────────────────────────────────────────────────────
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

export const RefOpen: React.FC<RefAssets> = (assets) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { watch, store, market } = assets;

  // ── A: saat sahnesi ──
  const showA = fr < SWITCH_AB;
  const z = zA(fr);
  const dz = Math.abs(zA(fr + 0.5) - zA(fr - 0.5));
  const crashBlur = Math.min(9, dz * 22);
  const seam = interpolate(fr, [F.two, F.two + 12], [0, 1], { ...C, easing: IO });
  const halves = interpolate(fr, [F.two + 2, F.two + 24], [0, 1], { ...C, easing: IO });
  const titleIn = interpolate(fr, [F.daytona + 2, F.daytona + 22], [0, 1], { ...C, easing: OUT });
  const titleOut = interpolate(fr, [F.two + 2, F.two + 16], [0, 1], { ...C, easing: IO });
  const { s: sFit, left: sl, top: st } = storeFit(store);

  // ── Örtücü ──
  const occX = keys(fr, [[92, -2100], [110, 1300, Easing.inOut(Easing.cubic)]]);

  // ── B: mağaza ──
  const showB = fr >= SWITCH_AB && fr < WHIP[1] + 2;
  const enterB = keys(fr, [[SWITCH_AB, -520], [SWITCH_AB + 16, 0, OUT]]);
  const whipDx = -1300 * whipP(fr);
  const dolly = interpolate(fr, [SWITCH_AB, WHIP[1]], [0, 1], { ...C, easing: Easing.inOut(Easing.sin) });
  const bDx = enterB + whipDx;
  const bVx = velocity((x) => keys(x, [[SWITCH_AB, -520], [SWITCH_AB + 16, 0, OUT]]) - 1300 * whipP(x), fr);

  // ── C: ikinci el dünyası ──
  const showC = fr >= WHIP[0];
  const cDx = 1300 * (1 - whipP(fr));
  const cVx = velocity((x) => 1300 * (1 - whipP(x)), fr);
  const watchCx = (x: number) => 540 + 1500 * (1 - interpolate(x, [184, 214], [0, 1], { ...C, easing: Easing.out(Easing.exp) }));
  const wC = camC(fr, DIAL);
  const wCx = watchCx(fr) + (wC.x - 540);
  const wCvx = velocity(watchCx, fr);

  // ── Etiketler ──
  const tI = tagI(fr, fps);
  const swingI = swing(fr, [[F.prices + 6, 2.6], [92, -2.2], [116, 1.4], [WHIP[0], -2.4], [WHIP[1] + 4, 1.8]]);
  const flip = interpolate(fr, [F.n17 - 3, F.n17 + 10], [0, 180], { ...C, easing: IO });
  // Tek lime odak: etiket II dolarken etiket I'in çipi söner.
  const chip = interpolate(fr, [F.retail, F.retail + 8], [0, 1], { ...C, easing: OUT }) * interpolate(fr, [F.roughly, F.roughly + 8], [1, 0], C);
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
  const tagIBack = (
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

  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
        {/* ── A: arka plan (d=0.3) ── */}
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

        {/* ── B: mağaza (2.5D) ── */}
        {showB ? (
          <SpeedBlur vx={bVx} amount={0.35} max={40}>
            <StorePlanes a={store} facadeZ={1 + 0.11 * dolly} interiorZ={1 + 0.08 * dolly} dx={bDx} />
            <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,20,20,0) 62%, rgba(20,20,20,0.78) 90%)', transform: `translateX(${bDx}px)` }} />
          </SpeedBlur>
        ) : null}

        {/* ── C: ikinci el dünyası ── */}
        {showC ? (
          <SpeedBlur vx={cVx} amount={0.35} max={40}>
            <AbsoluteFill style={{ transform: `translateX(${cDx}px) scale(${1 + (zC(fr) - 1) * 0.3})` }}>
              <MarketPlate a={market} drift={fr / 276} />
              <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 36% at 50% ${(DIAL.y / 1920) * 100}%, rgba(244,241,232,0.11), rgba(20,20,20,0) 72%)` }} />
            </AbsoluteFill>
          </SpeedBlur>
        ) : null}

        {/* ── A: başlık (öznenin arkasında, d=0.6) + dikiş ── */}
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

        {/* ── Etiket II ── */}
        {showA && fr >= F.prices + 5 ? (
          <SwingTag x={aII.x} y={aII.y} s={aII.s} swing={swingII} h={TAG_H} front={tagIIFront} />
        ) : null}
        {showC ? (
          <AbsoluteFill style={{ transform: `translateX(${cDx}px)` }}>
            <SwingTag x={cII.x} y={cII.y} s={cII.s} swing={swingII} h={TAG_H * (1 + growII)} fill={fillII} front={tagIIFront} />
          </AbsoluteFill>
        ) : null}

        {/* ── Etiket I (taşıyıcı) ── */}
        {fr >= F.prices ? <SwingTag x={tI.x} y={tI.y} s={tI.s} swing={swingI} h={TAG_H} flip={flip} front={tagIFront} back={tagIBack} /> : null}

        {/* ── Saat ── */}
        {showA ? (
          <Watch
            a={watch}
            x={camA(fr, DIAL).x}
            y={camA(fr, DIAL).y}
            s={WATCH_S * z}
            rot={keys(fr, [[0, -3], [F.daytona + 13, 0, OUT]])}
            blur={crashBlur}
            glare={interpolate(fr, [4, 44], [0, 1], C)}
          />
        ) : null}
        {showC && fr >= 184 ? (
          <SpeedBlur vx={wCvx} amount={0.3} max={44}>
            <Watch a={watch} fade={{ ...watch.fade, top0: watch.fade.top0 + 0.065, top1: watch.fade.top1 + 0.02 }} x={wCx} y={wC.y} s={WATCH_S * wC.s} rot={keys(fr, [[184, 4], [214, 0, OUT]])} glare={interpolate(fr, [212, 250], [0, 1], C)} />
          </SpeedBlur>
        ) : null}

        {/* ── Örtücü: mağazanın kendi pervazı ── */}
        {fr >= 92 && fr <= 110 ? <Occluder a={store} x={occX} /> : null}

        {/* ── Ön plan bokeh (d≈1.8) ── */}
        <Bokeh
          dx={showA ? pxA(fr) * 1.8 : showB ? bDx * 1.8 : cDx * 1.8}
          dy={showA ? pyA(fr) * 0.4 : 0}
          tint={fr < WHIP[0] + 9 ? 'rgba(244,214,160,0.55)' : 'rgba(244,241,232,0.4)'}
          opacity={showA ? 0.16 : 0.11}
        />

        {/* ── Kaynak satırları ── */}
        {showB ? (
          <div style={{ position: 'absolute', left: 72, top: 1438, opacity: Math.max(0, bText), transform: `translate(${whipDx}px, ${(1 - lineIn(F.n000)) * 12}px)`, fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.04em', color: P.paper, whiteSpace: 'pre' }}>
            US RETAIL · SEPT 2026 · VIA LUXURY BAZAAR
          </div>
        ) : null}
        {showC
          ? ['EST. RESALE VALUE · 126500LN WHITE DIAL', 'WATCHCHARTS · NOV 2026', 'ESTIMATE, NOT A SALE PRICE'].map((t, i) => {
              const p = lineIn(F.that + i * 4);
              return (
                <div key={t} style={{ position: 'absolute', left: 72, top: 240 + i * 36, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.04em', color: i === 0 ? P.paper : P.ash, whiteSpace: 'pre' }}>
                  {t}
                </div>
              );
            })
          : null}

        <Vignette color={P.ink} strength={0.5} inner={0.45} />
        <Grain opacity={0.05} />
      </AbsoluteFill>

      {/* ── Ses: anlatım + yatak (ducking proto-open/audio.tsx), olay başına SFX ── */}
      <Bed />
      <Sfx at={T.daytona - 0.4} file="sfx/whoosh-crash.wav" vol={0.32} />
      <Sfx at={T.daytona + 0.1} file="sub-hit.wav" vol={0.8} />
      <Sfx at={T.two} file="sfx/glass-slide.wav" vol={0.1} />
      <Sfx at={T.prices + 0.1} file="sfx/paper-slide.wav" vol={0.22} />
      <Sfx at={T.prices + 0.27} file="sfx/paper-slide.wav" vol={0.16} />
      <Sfx at={3.0} file="sfx/whoosh-pan.wav" vol={0.3} />
      <Sfx at={T.n17 - 0.1} file="sfx/paper-slide.wav" vol={0.2} />
      <Sfx at={T.n000} file="sfx/tick.wav" vol={0.22} />
      <Sfx at={5.95} file="sfx/whoosh-pan.wav" vol={0.34} />
      <Sfx at={T.second} file="sfx/page-settle.wav" vol={0.16} />
      <Sfx at={T.roughly} file="sfx/tag-split.wav" vol={0.18} />
      <Sfx at={T.double} file="sfx/glass-tone.wav" vol={0.12} />
    </CCFontLoader>
  );
};
