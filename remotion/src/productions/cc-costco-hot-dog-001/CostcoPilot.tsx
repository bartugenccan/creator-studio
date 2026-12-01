/**
 * cc-costco-hot-dog-001 — Görsel dünya A "Sabit Nokta": CCNarratedShort + prodüksiyona özel sabit etiket katmanı
 * (storyboard "Sabit etiket katmanı"). PriceTag ve kit bileşenleri değişmez. Zamanlar kelime indeksine bağlıdır.
 * Etiket: büyük (x merkezi 501, üst kenar 248) → üstte küçük → büyük → kareyi kaplar → büyük. Rakam: C1, C2.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from 'remotion';
import { CCFontLoader, FONT } from '../../cost-culture/fonts';
import { monoStyle } from '../../cost-culture/kit/Frame';
import { lerp, useMotion } from '../../cost-culture/kit/motion';
import { calculateNarratedShortMetadata, CCNarratedShort, narratedShortFrames, type NarratedShortProps } from '../../cost-culture/NarratedShort';
import { CC, P } from '../../cost-culture/tokens';
import { cueFrame, type Word } from '../../shared/timing';

/** Etiket anahtar kareleri (kelime indeksi). */
export type Pin = { shrink: number; grow: number; cover: number; second: number; back: number };
export type CostcoPilotProps = NarratedShortProps & { pin?: Pin };

const CX = 501;
const TOP = 248;
const W = 720;
const H = 340;
const NOTCH = 104;
const SMALL = 340 / W;
/** Rakamın etiket içindeki merkezi (büyük durum). */
const TEXT = { x: CX - W / 2 + (NOTCH * 1.35 + (W - 24)) / 2, y: TOP + H / 2 };
const COVER = { x: CX, y: 880 };
const DIGITS = 240;

const PinnedTag: React.FC<{ pin: Pin; words: readonly Word[] }> = ({ pin, words }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { s, prog, progInOut, underline } = useMotion();
  const at = (i: number) => cueFrame(words, i, fps);

  const drop = prog(f, 0, s(0.333));
  const shrink = progInOut(f, at(pin.shrink), s(0.4));
  const grow = progInOut(f, at(pin.grow), s(0.3));
  const back = progInOut(f, at(pin.back), s(0.3));
  const cover = progInOut(f, at(pin.cover), s(0.4)) * (1 - back);
  const scale = lerp(grow, lerp(shrink, 1, SMALL), 1);
  const dy = (1 - drop) * -40;
  /** Son hanenin lime bandı yalnız açılıştaki büyük durumda. */
  const lime = prog(f, s(0.333), underline) * (1 - shrink);

  const left = CX - W / 2;
  const sw = 8;
  const path = `M ${NOTCH} 0 H ${W} V ${H} H ${NOTCH} L 0 ${H / 2} Z`;
  const digitX = lerp(cover, CX + (TEXT.x - CX) * scale, COVER.x);
  const digitY = lerp(cover, TOP + (TEXT.y - TOP) * scale, COVER.y) + dy;
  const digitScale = lerp(cover, (172 / DIGITS) * scale, 1);
  /** Lime bant, rakam yerine oturmaya yakınken soldan açılır. */
  const band = Math.max(0, (cover - 0.6) / 0.4);
  const word = (i: number) => prog(f, at(i) + (i === pin.cover ? s(0.2) : 0), s(0.267));

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left, top: TOP + dy, width: W, height: H, transform: `scale(${scale})`, transformOrigin: `${W / 2}px 0px`, filter: 'drop-shadow(0 18px 34px rgba(0,0,0,0.5))' }}>
        <svg width={W + sw * 2} height={H + sw * 2} viewBox={`${-sw} ${-sw} ${W + sw * 2} ${H + sw * 2}`} style={{ position: 'absolute', left: -sw, top: -sw, overflow: 'visible' }}>
          <path d={path} fill={P.paper} stroke={P.ink} strokeWidth={sw} strokeLinejoin="round" />
          <circle cx={NOTCH * 0.74} cy={H / 2} r={22} fill={P.ink} />
        </svg>
      </div>
      {cover > 0 ? (
        <div style={{ position: 'absolute', left: lerp(cover, left, 0), top: lerp(cover, TOP, 0), width: lerp(cover, W, 1080), height: lerp(cover, H, 1920), backgroundColor: P.paper }} />
      ) : null}
      {cover > 0 ? (
        <div style={{ position: 'absolute', left: 72, top: 748, width: 858, height: 264, backgroundColor: P.lime, transform: `scaleX(${band})`, transformOrigin: 'left center' }} />
      ) : null}
      <div style={{ position: 'absolute', left: digitX - 450, top: digitY - 160, width: 900, height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${digitScale})` }}>
        <span style={{ ...monoStyle(DIGITS, P.ink), whiteSpace: 'nowrap', lineHeight: 1 }}>
          $1.5
          <span style={{ display: 'inline-block', backgroundImage: `linear-gradient(${P.lime}, ${P.lime})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 88%', backgroundSize: `${lime * 100}% 34%` }}>0</span>
        </span>
      </div>
      {cover > 0 ? (
        <div style={{ position: 'absolute', left: 72, width: 858, top: 1110, display: 'flex', justifyContent: 'center', gap: 22, fontFamily: FONT.sans, fontWeight: CC.weights.sans_display, fontSize: 84, color: P.ink, opacity: 1 - back }}>
          {[
            ['comes', word(pin.cover)],
            ['first.', word(pin.second)],
          ].map(([t, p]) => (
            <span key={t as string} style={{ opacity: p as number, transform: `translateY(${(1 - (p as number)) * 24}px)` }}>
              {t}
            </span>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const calculateCostcoMetadata: CalculateMetadataFunction<CostcoPilotProps> = (o) => calculateNarratedShortMetadata(o as never);

export const CostcoPilot: React.FC<CostcoPilotProps> = ({ pin, ...props }) => {
  const { fps } = useVideoConfig();
  const body = narratedShortFrames(props, fps).body;
  return (
    <AbsoluteFill>
      <CCNarratedShort {...props} />
      {pin && props.words ? (
        <Sequence from={0} durationInFrames={body} name="PinnedTag" layout="none">
          <CCFontLoader>
            <PinnedTag pin={pin} words={props.words} />
          </CCFontLoader>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
