/**
 * V4 · Bölüm 3 (~27–38 sn): kapının karanlığından çıkış → "economic value" (iki etiket + saat) → "On paper": sahne kâğıda döner,
 * saat baskıya dönüşür → "the gap": etiket I'in alt kenarından perfore çizgi, etiket II'nin fazlası koparılır →
 * "another Daytona": kopan parça çevrilir, arkasında saat baskısı → "estimate": damga. Oranlar dürüst: fark ≈ 1× perakende.
 */
import React from 'react';
import { AbsoluteFill, Easing, random, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { TagText, Watch } from '../proto-ref/layers';
import { V4Assets } from './Act2';
import { TagIBack } from './Act1';
import { Card } from './cards';
import { cue, W } from './cues';
import { keys, OUT, ramp, swing } from './motion';

export const EMERGE = 812;
export const PAGE_LIFT = [1126, 1152] as const;

const T1 = { x: 330, y: 900 };
const T2 = { x: 750, y: 900 };
const H = 230;
const DIAL = { x: 540, y: 560 };
const WS = 0.6;

const Print: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <div style={{ position: 'absolute', inset: 0, mixBlendMode: on > 0.5 ? 'multiply' : 'normal', filter: `grayscale(${on}) contrast(${1 + 0.25 * on})` }}>{children}</div>
);

export const Act3: React.FC<V4Assets> = ({ watch }) => {
  const fr = useCurrentFrame();
  const emerge = ramp(fr, EMERGE, EMERGE + 22, OUT);
  const paper = ramp(fr, cue(W.paper) - 4, cue(W.paper) + 14, Easing.inOut(Easing.cubic));
  const printOn = ramp(fr, cue(W.paper), cue(W.paper) + 12);
  const ink = (a: number) => `rgba(20,20,20,${a})`;
  const strColor = printOn > 0.5 ? ink(0.55) : 'rgba(244,241,232,0.6)';
  const valIn = ramp(fr, cue(W.economic), cue(W.economic) + 10, OUT) * (1 - ramp(fr, cue(W.paper) - 8, cue(W.paper)));

  // "the gap"
  const perf = ramp(fr, cue(W.gap), cue(W.gap) + 16);
  const tear = ramp(fr, cue(W.between), cue(W.between) + 14, OUT);
  const gapLbl = ramp(fr, cue(W.between) + 4, cue(W.between) + 14, OUT);
  const rough = ramp(fr, cue(W.roughly2), cue(W.roughly2) + 10, OUT);
  // "another Daytona"
  const push = ramp(fr, cue(W.another) - 10, cue(W.another) + 20, Easing.inOut(Easing.cubic));
  const flip = ramp(fr, cue(W.another), cue(W.another) + 14) * 180;
  const anoth = ramp(fr, cue(W.daytona2) - 2, cue(W.daytona2) + 10, OUT);
  const atRet = ramp(fr, cue(W.retail2) - 2, cue(W.retail2) + 10, OUT);
  // "estimate" damgası
  const st = cue(W.estimate);
  const stamp = ramp(fr, st, st + 7, Easing.in(Easing.quad));
  const shake = fr >= st + 7 && fr < st + 12 ? (random(`sh${fr}`) - 0.5) * 12 : 0;
  const notG = ramp(fr, cue(W.not), cue(W.not) + 10, OUT);

  // Kamera: çıkış (1,25→1) sonra kopan parçaya itme.
  const gapC = { x: T2.x, y: T2.y + H + 26 * tear + H / 2 };
  const z = (1.25 - 0.25 * emerge) * (1 + 0.75 * push);
  const fx = 540 + (gapC.x - 540) * push;
  const fy = 960 + (gapC.y - 960) * push;
  const cam = `translate(${540 - fx * z + shake}px, ${960 - fy * z + shake * 0.6}px) scale(${z})`;

  const sw1 = swing(fr, [[EMERGE, 1.4], [cue(W.gap), -0.6]]);
  const sw2 = swing(fr, [[EMERGE + 4, -1.6], [cue(W.between), 1.2]]);
  const gapRot = keys(fr, [[cue(W.between), 0], [cue(W.between) + 14, 3, OUT], [cue(W.another), 3], [cue(W.another) + 14, 0]]);
  const ws = 0.8 * H / 784; // kopan parçanın arkasındaki saat baskısı ölçeği

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 62% 36% at 50% 30%, rgba(244,241,232,0.12), rgba(20,20,20,0) 72%)', opacity: emerge }} />
      {/* "On paper": kâğıt yaprağı alttan gelir */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1920 * (1 - paper), height: 2100, backgroundColor: P.paper, boxShadow: '0 -30px 60px rgba(0,0,0,0.45)' }} />

      <AbsoluteFill style={{ transformOrigin: '0 0', transform: cam, opacity: emerge }}>
        {/* saat: renkli → baskı */}
        <Print on={printOn}>
          <Watch a={watch} x={DIAL.x} y={DIAL.y} s={WS} glare={null} />
        </Print>
        {/* etiket I */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${T1.x}px -400px`, transform: `rotate(${sw1}deg)` }}>
          <Card x={T1.x} y={T1.y} h={H} string={{ len: 1400, color: strColor }} shadow={printOn > 0.5 ? 'drop-shadow(0 10px 14px rgba(0,0,0,0.22))' : undefined}>
            <TagIBack chip={0} />
          </Card>
        </div>
        {/* etiket II: üst yarı + kopan alt yarı (fark) */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${T2.x}px -400px`, transform: `rotate(${sw2}deg)` }}>
          <Card x={T2.x} y={T2.y + H + 26 * tear} h={H} bg={P.lime} hole={false} chamfer={false} rot={gapRot} flip={flip} shadow={printOn > 0.5 ? 'drop-shadow(0 10px 14px rgba(0,0,0,0.22))' : undefined}
            back={
              <div style={{ position: 'absolute', inset: 0 }}>
                <Print on={1}>
                  <Watch a={watch} x={150} y={H * 0.5} s={ws} fadeOn={false} glare={null} />
                </Print>
              </div>
            }
            backBg={P.paper}
          >
            <div style={{ position: 'absolute', left: '1.4em', top: '1.3em', opacity: gapLbl }}>
              <TagText kind="mono" size={1.875} weight={600} track={0.06}>THE GAP</TagText>
              <TagText kind="serif" size={4.2} mt={0.25}>≈ 1× retail</TagText>
            </div>
            <div style={{ position: 'absolute', left: '1.4em', bottom: '1.1em', opacity: rough }}>
              <TagText kind="mono" size={1.25} weight={500} track={0.04}>ESTIMATE · ON PAPER</TagText>
            </div>
          </Card>
          <Card x={T2.x} y={T2.y} h={H} bg={P.lime} string={{ len: 1400, color: strColor }} shadow={printOn > 0.5 ? 'drop-shadow(0 10px 14px rgba(0,0,0,0.22))' : undefined}>
            <TagText kind="mono" size={1.875} weight={600} track={0.06}>EST. RESALE</TagText>
            <TagText kind="serif" size={7.5} mt={0.05}>≈2×</TagText>
          </Card>
          {/* perfore çizgi: etiket I'in alt kenarından etiket II'ye */}
          <div style={{ position: 'absolute', left: T1.x - 150, top: T2.y + H - 1, width: (T2.x + 150 - (T1.x - 150)) * perf, height: 3, backgroundImage: `repeating-linear-gradient(90deg, ${P.ink} 0 14px, transparent 14px 24px)`, opacity: 0.85 * (1 - push) }} />
        </div>
      </AbsoluteFill>

      {/* ekran metinleri */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1400, textAlign: 'center', opacity: valIn, transform: `translateY(${(1 - valIn) * 14}px)`, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 104, color: P.paper, lineHeight: 1 }}>
        economic value.
      </div>
      <div style={{ position: 'absolute', left: 72, top: 1222, opacity: anoth, transform: `translateY(${(1 - anoth) * 14}px)`, fontFamily: FONT.sans, fontWeight: 600, fontSize: 84, letterSpacing: '-0.03em', color: P.ink, lineHeight: 1 }}>
        ≈ another Daytona
      </div>
      <div style={{ position: 'absolute', left: 72, top: 1324, opacity: atRet, transform: `translateY(${(1 - atRet) * 12}px)`, fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.06em', color: P.ink }}>
        AT RETAIL · ON PAPER
      </div>
      <div style={{ position: 'absolute', left: 72, top: 1376, opacity: notG, transform: `translateY(${(1 - notG) * 12}px)`, fontFamily: FONT.mono, fontSize: 30, fontWeight: 500, letterSpacing: '0.06em', color: P.ink }}>
        NOT A GUARANTEED PROFIT
      </div>
      {/* damga */}
      {fr >= st ? (
        <div style={{ position: 'absolute', left: 540, top: 960, transform: `translate(-50%, -50%) rotate(-7deg) scale(${2.2 - 1.2 * stamp})`, opacity: stamp, border: `6px solid ${P.ink}`, padding: '10px 26px', fontFamily: FONT.mono, fontWeight: 600, fontSize: 76, letterSpacing: '0.08em', color: P.ink, mixBlendMode: 'multiply' }}>
          ESTIMATE
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
