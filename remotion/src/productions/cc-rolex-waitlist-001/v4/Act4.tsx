/**
 * V4 · Bölüm 4 (~37,5–45 sn): sayfa kalkınca ink dünya; saat + etiket I ("$16,900") → "is the easy part." →
 * "The hard part:" ile kamera geri çekilir, aynı etiketi taşıyan kalabalık ortaya çıkar (derinlik bulanıklığı) →
 * "being chosen.": diğerleri söner, yalnız kahraman etiketin "US RETAIL" çipi lime dolar. Yavaş itme ile biter.
 */
import React from 'react';
import { AbsoluteFill, Easing, random, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';
import { Watch } from '../proto-ref/layers';
import { V4Assets } from './Act2';
import { TagIBack } from './Act1';
import { Card } from './cards';
import { cue, W } from './cues';
import { IO, keys, OUT, ramp, swing } from './motion';

export const ACT4_IN = 1124;
const PULL = [1219, 1262] as const;
const HERO = { x: 540, y: 1000, s: 1.25 };
const H = 230;
const DIAL = { x: 540, y: 640 };
const WS = 0.72;

// Kalabalık: 7 × 9 ızgara, kahraman merkezde (0,0). Dünya aralığı 560 × 430.
const CROWD = (() => {
  const out: { x: number; y: number; s: number; d: number; ph: number }[] = [];
  for (let j = -4; j <= 4; j++) {
    for (let k = -3; k <= 3; k++) {
      if (j === 0 && k === 0) continue;
      const r = random(`c${j}${k}`);
      out.push({
        x: HERO.x + k * 560 + (r - 0.5) * 90,
        y: HERO.y + j * 430 + (random(`cy${j}${k}`) - 0.5) * 70,
        s: HERO.s * (0.9 + 0.1 * r),
        d: Math.min(1, Math.hypot(k, j * 0.8) / 4),
        ph: Math.floor(r * 30),
      });
    }
  }
  return out;
})();

export const Act4: React.FC<V4Assets> = ({ watch }) => {
  const fr = useCurrentFrame();
  const pull = ramp(fr, PULL[0], PULL[1], IO);
  const z = keys(fr, [
    [ACT4_IN, 1.0],
    [PULL[0], 1.04],
    [PULL[1], 0.45, IO],
    [1350, 0.74, Easing.inOut(Easing.sin)],
  ]);
  const fx = 540;
  const fy = 900 + (HERO.y + H * HERO.s * 0.5 - 900) * pull;
  const cam = `translate(${540 - fx * z}px, ${960 - fy * z}px) scale(${z})`;

  const easy = ramp(fr, cue(W.easy) - 2, cue(W.easy) + 10, OUT) * (1 - ramp(fr, cue(W.hard) - 6, cue(W.hard) + 2));
  const hard = ramp(fr, cue(W.hard), cue(W.hard) + 10, OUT);
  const chosen = ramp(fr, cue(W.chosen), cue(W.chosen) + 12, OUT);
  const chip = ramp(fr, cue(W.chosen) + 2, cue(W.chosen) + 12, OUT);
  const crowdIn = ramp(fr, PULL[0] + 4, PULL[1] - 6);
  const dimOthers = 1 - 0.7 * ramp(fr, cue(W.chosen) - 2, cue(W.chosen) + 14);
  const watchOut = 1 - ramp(fr, PULL[0], PULL[0] + 22);
  const heroSw = swing(fr, [[ACT4_IN + 6, 1.6], [cue(W.n17b), -1.0], [PULL[0], 0.8], [cue(W.chosen), -0.7]]);

  const heroScreenY = 960 + (HERO.y + H * HERO.s * 0.5 - fy) * z;
  const spot = chosen;

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 60% 34% at 50% 34%, rgba(244,241,232,0.11), rgba(20,20,20,0) 72%)', opacity: watchOut }} />
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: cam }}>
        {/* kalabalık: aynı fiyat etiketi; merkezden uzaklaştıkça bulanık */}
        <div style={{ position: 'absolute', inset: 0, opacity: crowdIn * dimOthers }}>
          {CROWD.map((c, i) => {
            const sw = swing(fr, [[PULL[0] + c.ph, 1.2 * (c.ph % 2 ? 1 : -1)]]);
            return (
              <div key={i} style={{ position: 'absolute', inset: 0, transformOrigin: `${c.x}px ${c.y - 500}px`, transform: `rotate(${sw}deg)` }}>
                <Card x={c.x} y={c.y} s={c.s} h={H} string={{ len: 500, color: 'rgba(244,241,232,0.28)' }} filter={`brightness(${0.62 - 0.2 * c.d}) blur(${(2.5 + 6 * c.d).toFixed(2)}px)`} shadow="drop-shadow(0 10px 16px rgba(0,0,0,0.5))">
                  <TagIBack chip={0} />
                </Card>
              </div>
            );
          })}
        </div>
        {/* saat */}
        <div style={{ opacity: watchOut, filter: `blur(${(1 - watchOut) * 6}px)` }}>
          <Watch a={watch} x={DIAL.x} y={DIAL.y} s={WS} glare={null} />
        </div>
        {/* kahraman etiket */}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${HERO.x}px ${HERO.y - 1400}px`, transform: `rotate(${heroSw * 0.3}deg)` }}>
          <Card x={HERO.x} y={HERO.y} s={HERO.s} h={H} rot={heroSw * 0.7} string={{ len: 1400, color: 'rgba(244,241,232,0.6)' }}>
            <TagIBack chip={chip} />
          </Card>
        </div>
      </AbsoluteFill>
      {/* seçilme ışığı */}
      <AbsoluteFill style={{ background: `radial-gradient(circle 260px at 540px ${heroScreenY}px, rgba(244,241,232,0.16), rgba(244,241,232,0) 100%)`, opacity: spot }} />

      {/* metin */}
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,20,20,0.85) 0%, rgba(20,20,20,0.55) 24%, rgba(20,20,20,0) 36%)', opacity: hard }} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1400, textAlign: 'center', opacity: easy, transform: `translateY(${(1 - easy) * 14}px)`, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 104, color: P.paper, lineHeight: 1 }}>
        is the easy part.
      </div>
      <div style={{ position: 'absolute', left: 72, top: 250, opacity: hard, transform: `translateY(${(1 - hard) * 14}px)`, fontFamily: FONT.sans, fontWeight: 600, fontSize: 88, letterSpacing: '-0.03em', color: P.paper, lineHeight: 1 }}>
        The hard part:
      </div>
      <div style={{ position: 'absolute', left: 72, top: 352, opacity: chosen, transform: `translateY(${(1 - chosen) * 14}px)`, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 120, color: P.paper, lineHeight: 1 }}>
        being chosen.
      </div>
    </AbsoluteFill>
  );
};
