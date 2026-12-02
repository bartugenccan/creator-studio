/**
 * V4 · Bölüm 2 (~14,9–27 sn): Rolex 2021 açıklaması (asılı belge, kelime kelime alıntı, anahtar ifade vurgusu + dim-mask)
 * → dikey pan → mağaza kapısı izolasyonu, "Enough money ≠ access", kapı kepengi → kapıdan içeri zoom-through.
 * Alıntı birebir: "…official retailers, who independently manage the allocation of watches to customers." (script.v3 SCREEN).
 */
import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { velocity } from '../../../shared/fx/math';
import { SpeedBlur } from '../../../shared/fx/SpeedBlur';
import { RefAssets, StoreAsset, StorePlanes, SwingTag, storeFit } from '../proto-ref/layers';
import { TagIBack } from './Act1';
import { cue, cueEnd, W } from './cues';
import { C, IO, OUT, keys, ramp, swing } from './motion';

export type V4Store = StoreAsset & { accessFrame: { cx: number; cy: number; w: number }; door: number };
export type V4Assets = Omit<RefAssets, 'store'> & { store: V4Store };

export const PAN_DOWN = [684, 708] as const; // belge → mağaza
export const ZOOM_THROUGH = [792, 814] as const; // kapıdan içeri

type Tok = { t: string; at: number; key?: boolean };
const QUOTE: Tok[] = [
  { t: '“…official', at: cue(W.official) },
  { t: 'retailers,', at: cue(W.retailers) },
  { t: 'who', at: cue(W.retailers) + 8 },
  { t: 'independently', at: cue(W.independently), key: true },
  { t: 'manage', at: cue(W.manage), key: true },
  { t: 'the', at: cue(W.the), key: true },
  { t: 'allocation', at: cue(W.allocation), key: true },
  { t: 'of', at: cue(W.of) },
  { t: 'watches', at: cue(W.watches) },
  { t: 'to', at: cue(W.to) },
  { t: 'customers.”', at: cue(W.customers) },
];
const KEY_END = [cueEnd(W.independently), cueEnd(W.manage), cueEnd(W.the), cueEnd(W.allocation)];

const Doc: React.FC<{ fr: number }> = ({ fr }) => {
  const sw = swing(fr, [[474, 1.1], [PAN_DOWN[0], -0.8]]);
  const yIn = ramp(fr, cue(W.y2021) - 2, cue(W.y2021) + 10, OUT);
  const hdr = ramp(fr, cue(W.rolex), cue(W.rolex) + 10, OUT);
  const rule = ramp(fr, cue(W.rolex), cue(W.rolex) + 16);
  const src = ramp(fr, cue(W.official), cue(W.official) + 10, OUT);
  const dim = ramp(fr, cueEnd(W.customers) - 6, cueEnd(W.customers) + 8);
  const push = interpolate01(fr, 474, PAN_DOWN[0]);
  let keyIdx = 0;
  return (
    <AbsoluteFill style={{ transformOrigin: '540px 830px', transform: `scale(${1 + 0.06 * push})` }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px -60px', transform: `rotate(${sw}deg)` }}>
        <div style={{ position: 'absolute', left: 539, top: -60, width: 2, height: 390, background: 'linear-gradient(rgba(244,241,232,0), rgba(244,241,232,0.75) 40%)' }} />
        <div style={{ position: 'absolute', left: 539, top: 1230, width: 2, height: 800, backgroundColor: 'rgba(244,241,232,0.6)', opacity: 1 - ramp(fr, 520, 560) }} />
        <div style={{ position: 'absolute', left: 100, top: 330, width: 880, height: 900, backgroundColor: P.paper, boxShadow: '0 30px 60px rgba(0,0,0,0.5)', padding: '64px 64px 56px', boxSizing: 'border-box' }}>
          <div style={{ position: 'absolute', left: 540 - 100 - 11, top: 26, width: 22, height: 22, borderRadius: '50%', backgroundColor: P.ink }} />
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 150, overflow: 'hidden' }}>
            <div style={{ fontFamily: FONT.serif, fontSize: 168, lineHeight: 0.9, color: P.ink, transform: `translateY(${(1 - yIn) * 160}px)` }}>2021</div>
            <div style={{ fontFamily: FONT.mono, fontSize: 30, fontWeight: 600, letterSpacing: '0.06em', color: P.ink, textAlign: 'right', lineHeight: 1.25, opacity: hdr, transform: `translateY(${(1 - hdr) * 12}px)`, paddingBottom: 10 }}>
              ROLEX
              <br />
              STATEMENT
            </div>
          </div>
          <div style={{ height: 2, backgroundColor: P.ink, marginTop: 26, transformOrigin: 'left', transform: `scaleX(${rule})` }} />
          <div style={{ marginTop: 48, fontFamily: FONT.serif, fontSize: 84, lineHeight: 1.12, color: P.ink }}>
            {QUOTE.map((q, i) => {
              const p = ramp(fr, q.at, q.at + 6, OUT);
              const ki = q.key ? keyIdx++ : -1;
              const hl = q.key ? ramp(fr, q.at, KEY_END[ki]!, Easing.linear) : 0;
              const op = p * (q.key ? 1 : 1 - 0.7 * dim);
              return (
                <span key={i} style={{ display: 'inline-block', marginRight: '0.24em', opacity: op, transform: `translateY(${(1 - p) * 10}px)`, backgroundImage: `linear-gradient(${P.lime}, ${P.lime})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 82%', backgroundSize: `${hl * 100}% 42%`, padding: '0 0.04em' }}>
                  {q.t}
                </span>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 64, bottom: 56, fontFamily: FONT.mono, fontSize: 30, letterSpacing: '0.04em', color: P.ink, lineHeight: 1.3, opacity: src }}>
            ROLEX STATEMENT, SEPT 2021
            <br />
            VIA TIME+TIDE
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const interpolate01 = (fr: number, a: number, b: number) => Math.min(1, Math.max(0, (fr - a) / (b - a)));

/** Kaynak px poligonunu, StorePlanes cephe düzleminin ekran koordinatına çevirir (z=1). */
const polyScreen = (a: StoreAsset, poly: [number, number][]) => {
  const { s, left, top } = storeFit(a);
  return poly.map(([x, y]) => [left + x * s, top + y * s] as [number, number]);
};

export const Act2: React.FC<V4Assets> = ({ store }) => {
  const fr = useCurrentFrame();
  const doorPoly = store.openings[store.door]!;
  const dcx = doorPoly.reduce((s, p) => s + p[0], 0) / doorPoly.length;
  const dcy = doorPoly.reduce((s, p) => s + p[1], 0) / doorPoly.length;
  const sa: StoreAsset = { ...store, frame: store.accessFrame, focus: { x: dcx, y: dcy } };
  const { s: fs, left: fl, top: ft } = storeFit(sa);
  const fx = fl + dcx * fs;
  const fy = ft + dcy * fs;

  const p2 = ramp(fr, PAN_DOWN[0], PAN_DOWN[1], Easing.inOut(Easing.cubic));
  const vy = velocity((x) => -1920 * ramp(x, PAN_DOWN[0], PAN_DOWN[1], Easing.inOut(Easing.cubic)), fr);

  const dolly = ramp(fr, PAN_DOWN[0], ZOOM_THROUGH[0], Easing.inOut(Easing.sin));
  const thru = keys(fr, [[ZOOM_THROUGH[0], 1], [ZOOM_THROUGH[1], 9, Easing.in(Easing.exp)]]);
  const facadeZ = (1 + 0.06 * dolly) * thru;
  const interiorZ = (1 + 0.04 * dolly) * thru;
  const iso = ramp(fr, cue(W.doesnt), cue(W.guarantee) + 6);
  const shut = ramp(fr, cue(W.access) - 2, cue(W.access) + 12, Easing.inOut(Easing.cubic));
  const moneyIn = ramp(fr, cue(W.enough), cue(W.enough) + 10, OUT);
  const accIn = ramp(fr, cue(W.access), cue(W.access) + 10, OUT);
  const fadeUI = 1 - ramp(fr, ZOOM_THROUGH[0] - 2, ZOOM_THROUGH[0] + 6);
  const sw = swing(fr, [[PAN_DOWN[1], 2.0], [cue(W.money), -0.8]]);

  const door = polyScreen(sa, doorPoly);
  const xs = door.map((p) => p[0]);
  const dMin = Math.min(...xs);
  const dW = Math.max(...xs) - dMin;
  const doorPath = 'M' + door.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z';
  const plane: React.CSSProperties = { position: 'absolute', inset: 0, transformOrigin: `${fx}px ${fy}px`, transform: `scale(${facadeZ})` };

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
      {fr < PAN_DOWN[1] + 2 ? (
        <SpeedBlur vx={0} vy={vy} amount={0.3} max={40}>
          <AbsoluteFill style={{ transform: `translateY(${-1920 * p2}px)` }}>
            <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 45% at 50% 42%, rgba(244,241,232,0.10), rgba(20,20,20,0) 70%)' }} />
            <Doc fr={fr} />
          </AbsoluteFill>
        </SpeedBlur>
      ) : null}

      {fr >= PAN_DOWN[0] ? (
        <SpeedBlur vx={0} vy={vy} amount={0.3} max={40}>
          <AbsoluteFill style={{ transform: `translateY(${1920 * (1 - p2)}px)` }}>
            <StorePlanes a={sa} facadeZ={facadeZ} interiorZ={interiorZ} />
            {/* kapı izolasyonu + kepenk (cephe düzlemiyle birlikte ölçeklenir) */}
            <div style={plane}>
              <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
                <path d={`M-200 -200 H1280 V2120 H-200 Z ${doorPath}`} fillRule="evenodd" fill={P.ink} opacity={0.62 * iso} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, clipPath: `path("${doorPath}")` }}>
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: dMin - dW + dW * shut, width: dW, backgroundColor: P.ink }} />
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: dMin + dW * shut - 3, width: 3, backgroundColor: P.paper, opacity: shut > 0 && shut < 1 ? 0.8 : 0 }} />
              </div>
            </div>
            <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,20,20,0.9) 0%, rgba(20,20,20,0.72) 22%, rgba(20,20,20,0) 36%)', opacity: fadeUI }} />
            <div style={{ opacity: fadeUI }}>
              <SwingTag x={260} y={880} s={1.25} swing={sw} h={230} flip={180} front={null} back={<TagIBack chip={0} />} />
            </div>
            <div style={{ position: 'absolute', left: 72, top: 250, opacity: moneyIn * fadeUI, transform: `translateY(${(1 - moneyIn) * 14}px)`, fontFamily: FONT.sans, fontWeight: 600, fontSize: 88, letterSpacing: '-0.03em', color: P.paper, lineHeight: 1 }}>
              Enough money
            </div>
            <div style={{ position: 'absolute', left: 72, top: 352, opacity: accIn * fadeUI, transform: `translateY(${(1 - accIn) * 14}px)`, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 120, color: P.paper, lineHeight: 1 }}>
              ≠ access.
            </div>
          </AbsoluteFill>
        </SpeedBlur>
      ) : null}
    </AbsoluteFill>
  );
};

export { C, IO };
