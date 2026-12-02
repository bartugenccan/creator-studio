/**
 * CC-009 varlıkları (Direction B — Refined Editorial): yalnız SVG, yalnız palet token'larından türetilmiş tonlar.
 * A01 Daytona (çelik, beyaz kadran, siyah alt kadran halkaları; logo/yazı/rakam YOK) · A02 askı etiketi (RatioTags
 * oranlarıyla aynı) · A03 vitrin parçaları (duvar, kadife yastık, cam, metal çerçeve, tezgâh) · A04 para destesi
 * (simgesiz) · A05 kontur Daytona (çizilerek gelir).
 * Deterministik: rastgelelik yok; her değer parametreden/kareden.
 */
import React, { useId } from 'react';
import { P } from '../../cost-culture/tokens';
import { withAlpha } from '../../shared/color';
import { cleanId } from '../../shared/fx/math';

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const rgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const body = m?.[1];
  if (body === undefined) throw new Error(`[cc009] 6 haneli hex değil: ${hex}`);
  const n = parseInt(body, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const h2 = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0');
/** İki palet rengi arasında doğrusal karışım (t=0 → a, t=1 → b). Sabit renk yazmadan ara ton üretir. */
export const mix = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = rgb(a);
  const [br, bg, bb] = rgb(b);
  return `#${h2(ar + (br - ar) * t)}${h2(ag + (bg - ag) * t)}${h2(ab + (bb - ab) * t)}`;
};

/** Malzeme tonları: hepsi P (paper/white/ash/ink) karışımı; lime burada YOK (lime yalnız RatioTags fark dolgusu). */
export const TONE = {
  steelHi: mix(P.paper, P.white, 0.4),
  steel: mix(P.paper, P.ash, 0.45),
  steelMid: mix(P.paper, P.ash, 0.75),
  steelDark: mix(P.ash, P.ink, 0.45),
  dial: mix(P.white, P.paper, 0.35),
  wall: mix(P.ink, P.ash, 0.07),
  velvet: mix(P.ink, P.ash, 0.2),
  velvetHi: mix(P.ink, P.ash, 0.36),
  counter: mix(P.ink, P.ash, 0.16),
  counterTop: mix(P.ink, P.ash, 0.3),
  bill: mix(P.paper, P.ash, 0.18),
  billTop: mix(P.paper, P.white, 0.25),
  billEdge: mix(P.paper, P.ash, 0.6),
  band: mix(P.paper, P.ink, 0.14),
} as const;

/** Bileşen başına benzersiz SVG kimlikleri (aynı karede birden çok örnek çakışmaz). */
export const useSvgIds = (prefix: string): ((key: string) => string) => {
  const base = `cc009-${prefix}-${cleanId(useId())}`;
  return (key: string) => `${base}-${key}`;
};

/** Gravür taraması: ince paralel çizgiler (desen, kullanan elemanın kullanıcı uzayında). */
export const HatchPattern: React.FC<{ id: string; gap: number; width: number; color: string; angle?: number }> = ({ id, gap, width, color, angle = 45 }) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={gap} height={gap} patternTransform={`rotate(${angle})`}>
    <rect x={0} y={0} width={width} height={gap} fill={color} />
  </pattern>
);

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Saat açısı (12'den saat yönünde, derece) → yerel nokta (12 = -y). */
const clockPt = (r: number, deg: number) => ({ x: r * Math.sin(rad(deg)), y: -r * Math.cos(rad(deg)) });
const circlePath = (cx: number, cy: number, r: number) => `M ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy}`;
const rectPath = (x: number, y: number, w: number, h: number) => `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
/** Yay (SVG açısı: 0 = +x, saat yönünde). */
const arcPath = (r: number, a0: number, a1: number) => {
  const p0 = { x: r * Math.cos(rad(a0)), y: r * Math.sin(rad(a0)) };
  const p1 = { x: r * Math.cos(rad(a1)), y: r * Math.sin(rad(a1)) };
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y}`;
};

// ───────────────────────── A01 / A05 Daytona ─────────────────────────

/** Yerleşim: kasa merkezi (cx, cy), çerçeve yarıçapı R (px), dönüş (derece; -90 = 12 solda, kurma kolu yukarıda). */
export type Pose = { cx: number; cy: number; R: number; rot: number };
/** Kordon: kasanın 12 tarafında `up`, 6 tarafında `down` sıra; `claspAfter` = 6 tarafında kaçıncı sıradan sonra kilit. */
export type Bracelet = { up: number; down: number; claspAfter?: number };
export type LinkRow = { y0: number; y1: number; hw: number; clasp: boolean; side: -1 | 1; i: number };

const ROW = 28;
const GAP = 2;
const LUG = 122;
const CLASP = 70;
const hwAt = (i: number) => 42 - Math.min(i, 3) * 2;

/** Kordon sıraları (yerel birim; R = 100). Sahneler bağlantı noktasını buradan hesaplar. */
export const braceletRows = (b: Bracelet): LinkRow[] => {
  const out: LinkRow[] = [];
  for (let i = 0; i < b.up; i++) {
    const y1 = -LUG - GAP - i * ROW;
    out.push({ y0: y1 - (ROW - GAP), y1, hw: hwAt(i), clasp: false, side: -1, i });
  }
  let d = LUG + GAP;
  for (let i = 0; i <= b.down; i++) {
    if (b.claspAfter === i) {
      out.push({ y0: d, y1: d + CLASP - GAP, hw: 37, clasp: true, side: 1, i });
      d += CLASP;
    }
    if (i < b.down) {
      out.push({ y0: d, y1: d + ROW - GAP, hw: hwAt(i), clasp: false, side: 1, i });
      d += ROW;
    }
  }
  return out;
};

/** Yerel saat noktası → kadraj noktası. */
export const toWorld = (pose: Pose, lx: number, ly: number): { x: number; y: number } => {
  const k = pose.R / 100;
  const a = rad(pose.rot);
  return { x: pose.cx + k * (lx * Math.cos(a) - ly * Math.sin(a)), y: pose.cy + k * (lx * Math.sin(a) + ly * Math.cos(a)) };
};

/** Kordon kilidinin (clasp) dış kenar ortası, kadrajda (ip bağlama noktası). `edge` = -1 / +1 yerel x kenarı. */
export const claspPoint = (pose: Pose, b: Bracelet, edge: -1 | 1 = -1): { x: number; y: number } => {
  const c = braceletRows(b).find((r) => r.clasp);
  if (!c) return toWorld(pose, 0, LUG);
  return toWorld(pose, edge * c.hw, (c.y0 + c.y1) / 2);
};
/** Kordonun `side` tarafında `i`. sırasının kenar ortası (kadrajda). */
export const rowPoint = (pose: Pose, b: Bracelet, side: -1 | 1, i: number, edge: -1 | 1 = -1): { x: number; y: number } => {
  const r = braceletRows(b).find((q) => q.side === side && q.i === i && !q.clasp);
  if (!r) return toWorld(pose, 0, side * LUG);
  return toWorld(pose, edge * r.hw, (r.y0 + r.y1) / 2);
};

/** Işık sol üstten (kadraja göre); gölge yönü yerel koordinatta. */
const shadeDir = (rot: number) => {
  const a = rad(-rot);
  const sx = 0.6;
  const sy = 0.8;
  return { x: sx * Math.cos(a) - sy * Math.sin(a), y: sx * Math.sin(a) + sy * Math.cos(a) };
};

const TACHY = [400, 300, 240, 200, 180, 160, 150, 140, 130, 120, 110, 100, 90, 85, 80, 75, 70, 65, 60];

/** Çelik Daytona (ref. 126500LN çizgisi), gravür tarama, değişken çizgi kalınlığı. Logo, yazı, rakam yok. */
export const Daytona: React.FC<{ pose: Pose; bracelet: Bracelet }> = ({ pose, bracelet }) => {
  const id = useSvgIds('dt');
  const k = pose.R / 100;
  const sd = shadeDir(pose.rot);
  const tx = sd.x * 6;
  const ty = sd.y * 6;
  const lwO = Math.min(3.4, Math.max(1.4, 2.4 * k)) / k;
  const lwI = Math.min(1.8, Math.max(0.8, 1.2 * k)) / k;
  const lwH = Math.min(1, Math.max(0.5, 0.7 * k)) / k;
  const rows = braceletRows(bracelet);
  const shadeRight = sd.x > 0;
  const lightDeg = (Math.atan2(-sd.y, -sd.x) * 180) / Math.PI;

  const row = (r: LinkRow, n: number) => {
    const h = r.y1 - r.y0;
    const hw = r.hw;
    if (r.clasp) {
      return (
        <g key={n}>
          <rect x={-hw + tx * 0.6} y={r.y0 + ty * 0.6} width={hw * 2} height={h} rx={5} fill={TONE.steelDark} />
          <rect x={-hw} y={r.y0} width={hw * 2} height={h} rx={5} fill={TONE.steel} stroke={P.ink} strokeWidth={lwO} />
          <rect x={-hw + 6} y={r.y0 + 7} width={hw * 2 - 12} height={h - 14} rx={3} fill="none" stroke={P.ink} strokeWidth={lwH} opacity={0.55} />
          {[0.3, 0.5, 0.7].map((t) => (
            <line key={t} x1={-hw + 9} x2={hw - 9} y1={r.y0 + h * t} y2={r.y0 + h * t} stroke={P.ink} strokeWidth={lwH} opacity={0.22} />
          ))}
          <rect x={shadeRight ? 0 : -hw} y={r.y0} width={hw} height={h} rx={5} fill={`url(#${id('h')})`} opacity={0.5} />
          <line x1={-hw + 4} x2={-hw + 4} y1={r.y0 + 6} y2={r.y1 - 6} stroke={TONE.steelHi} strokeWidth={lwI * 1.4} opacity={0.9} />
        </g>
      );
    }
    const hc = hw * 0.34;
    const ow = hw - hc - 1;
    return (
      <g key={n}>
        <rect x={-hw + tx * 0.5} y={r.y0 + ty * 0.5} width={hw * 2} height={h} rx={3} fill={TONE.steelDark} />
        <rect x={-hw} y={r.y0} width={ow} height={h} rx={3} fill={TONE.steel} stroke={P.ink} strokeWidth={lwI} />
        <rect x={hc + 1} y={r.y0} width={ow} height={h} rx={3} fill={TONE.steel} stroke={P.ink} strokeWidth={lwI} />
        {[1, 2, 3].map((j) => (
          <g key={j} opacity={0.32}>
            <line x1={-hw + 2} x2={-hc - 3} y1={r.y0 + (h * j) / 4} y2={r.y0 + (h * j) / 4} stroke={P.ink} strokeWidth={lwH * (0.6 + 0.25 * j)} />
            <line x1={hc + 3} x2={hw - 2} y1={r.y0 + (h * j) / 4} y2={r.y0 + (h * j) / 4} stroke={P.ink} strokeWidth={lwH * (0.6 + 0.25 * j)} />
          </g>
        ))}
        <rect x={shadeRight ? hc + 1 : -hw} y={r.y0} width={ow} height={h} rx={3} fill={`url(#${id('h')})`} opacity={0.5} />
        <rect x={-hc} y={r.y0} width={hc * 2} height={h} rx={3} fill={TONE.steelHi} stroke={P.ink} strokeWidth={lwI * 1.25} />
        <line x1={-hc * 0.3} x2={-hc * 0.3} y1={r.y0 + 4} y2={r.y1 - 4} stroke={P.white} strokeWidth={lwH * 1.5} opacity={0.75} />
      </g>
    );
  };

  const lug = (s: 1 | -1) => `M -50 ${s * 86} L -46 ${s * 124} L 46 ${s * 124} L 50 ${s * 86} Z`;
  const pusher = (deg: number) => (
    <g transform={`rotate(${deg})`}>
      <rect x={96} y={-9} width={8} height={18} rx={2} fill={TONE.steelMid} stroke={P.ink} strokeWidth={lwI} />
      <rect x={103} y={-7} width={14} height={14} rx={3} fill={TONE.steel} stroke={P.ink} strokeWidth={lwI} />
    </g>
  );
  const markers = [1, 2, 4, 5, 7, 8, 10, 11];
  const subdials: Array<{ x: number; y: number; hand: number }> = [
    { x: 40, y: 0, hand: 200 },
    { x: 0, y: 40, hand: 40 },
    { x: -40, y: 0, hand: 120 },
  ];
  const hand = (deg: number, len: number, w: number, ring: number) => (
    <g transform={`rotate(${deg})`}>
      <path d={`M ${-w / 2} 10 L ${-w / 2} ${-len + 6} L 0 ${-len} L ${w / 2} ${-len + 6} L ${w / 2} 10 Z`} fill={TONE.steelHi} stroke={P.ink} strokeWidth={lwH * 1.2} />
      {ring > 0 ? <circle cx={0} cy={-ring} r={5.5} fill={TONE.dial} stroke={P.ink} strokeWidth={lwH * 1.2} /> : null}
      <line x1={0} x2={0} y1={-12} y2={-len + 10} stroke={P.white} strokeWidth={lwH * 1.6} opacity={0.9} />
    </g>
  );

  return (
    <g transform={`translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${k})`}>
      <defs>
        <HatchPattern id={id('h')} gap={4.5 / k} width={1.1 / k} color={P.ink} />
        <mask id={id('m')}>
          <circle cx={0} cy={0} r={106} fill={P.white} />
          <circle cx={-sd.x * 26} cy={-sd.y * 26} r={104} fill={P.ink} />
        </mask>
      </defs>
      {rows.map(row)}
      {/* kasa kalınlığı (3/4 derinlik) */}
      <g transform={`translate(${tx} ${ty})`} fill={TONE.steelDark}>
        <path d={lug(1)} />
        <path d={lug(-1)} />
        <circle cx={0} cy={0} r={104} />
      </g>
      <path d={lug(1)} fill={TONE.steel} stroke={P.ink} strokeWidth={lwO} strokeLinejoin="round" />
      <path d={lug(-1)} fill={TONE.steel} stroke={P.ink} strokeWidth={lwO} strokeLinejoin="round" />
      {/* kurma kolu + basmalı düğmeler */}
      {pusher(-32)}
      {pusher(32)}
      <rect x={100} y={-14} width={24} height={28} rx={4} fill={TONE.steel} stroke={P.ink} strokeWidth={lwI} />
      {[105, 109, 113, 117, 121].map((x) => (
        <line key={x} x1={x} x2={x} y1={-12} y2={12} stroke={P.ink} strokeWidth={lwH} opacity={0.5} />
      ))}
      <circle cx={0} cy={0} r={104} fill={TONE.steel} stroke={P.ink} strokeWidth={lwO} />
      <circle cx={0} cy={0} r={104} fill={`url(#${id('h')})`} mask={`url(#${id('m')})`} opacity={0.6} />
      <path d={arcPath(102, lightDeg - 38, lightDeg + 38)} fill="none" stroke={P.white} strokeWidth={lwI * 1.6} opacity={0.6} strokeLinecap="round" />
      {/* çerçeve (siyah seramik), takimetre çentikleri — yazı/rakam yok */}
      <circle cx={0} cy={0} r={99} fill={P.ink} stroke={P.ash} strokeWidth={lwH} />
      {TACHY.map((v) => {
        const deg = (3600 / v) * 6;
        const a = clockPt(90, deg);
        const b = clockPt(97, deg);
        return <line key={v} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.paper} strokeWidth={lwH * 1.3} opacity={0.85} />;
      })}
      <circle cx={0} cy={0} r={82} fill="none" stroke={TONE.steelMid} strokeWidth={lwH} />
      {/* kadran */}
      <circle cx={0} cy={0} r={81} fill={TONE.dial} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = clockPt(i % 5 === 0 ? 74.5 : 76.5, i * 6);
        const b = clockPt(79.5, i * 6);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.ink} strokeWidth={i % 5 === 0 ? lwH * 1.2 : lwH * 0.7} />;
      })}
      {subdials.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          {Array.from({ length: 12 }, (_, j) => {
            const a = clockPt(12.5, j * 30);
            const b = clockPt(15, j * 30);
            return <line key={j} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.ink} strokeWidth={lwH * 0.6} />;
          })}
          <circle cx={0} cy={0} r={19} fill="none" stroke={P.ink} strokeWidth={4} />
          <g transform={`rotate(${s.hand})`}>
            <line x1={0} y1={3} x2={0} y2={-13} stroke={P.ink} strokeWidth={lwI * 1.1} />
          </g>
          <circle cx={0} cy={0} r={1.8} fill={P.ink} />
        </g>
      ))}
      {markers.map((h) => (
        <g key={h} transform={`rotate(${h * 30})`}>
          <rect x={-2.2} y={-72} width={4.4} height={13} rx={1} fill={TONE.steelHi} stroke={P.ink} strokeWidth={lwH * 0.9} />
        </g>
      ))}
      <rect x={-6} y={-73} width={4.4} height={14} rx={1} fill={TONE.steelHi} stroke={P.ink} strokeWidth={lwH * 0.9} />
      <rect x={1.6} y={-73} width={4.4} height={14} rx={1} fill={TONE.steelHi} stroke={P.ink} strokeWidth={lwH * 0.9} />
      {/* 10:10 akrep/yelkovan + kronograf saniye 12'de */}
      {hand(305, 44, 6, 30)}
      {hand(60, 68, 4.6, 0)}
      <line x1={0} y1={14} x2={0} y2={-77} stroke={P.ink} strokeWidth={lwI} />
      <circle cx={0} cy={0} r={4} fill={TONE.steel} stroke={P.ink} strokeWidth={lwH} />
      {/* cam parlaması */}
      <path d={arcPath(72, lightDeg - 30, lightDeg + 18)} fill="none" stroke={P.white} strokeWidth={6} opacity={0.18} strokeLinecap="round" />
      <path d={arcPath(64, lightDeg - 22, lightDeg + 4)} fill="none" stroke={P.white} strokeWidth={2.5} opacity={0.14} strokeLinecap="round" />
    </g>
  );
};

/**
 * A05 kontur Daytona: dolgu yok, gölge yok, tarama yok; yalnız `color` çizgi. `p` 0..1 çizim ilerlemesi
 * (kasa → çerçeve → alt kadranlar → kordon sıraları dışa doğru, kademeli).
 */
export const GhostDaytona: React.FC<{ pose: Pose; bracelet: Bracelet; p: number; color: string; px?: number }> = ({ pose, bracelet, p, color, px = 2.4 }) => {
  if (p <= 0) return null;
  const k = pose.R / 100;
  const sw = px / k;
  // eller 10:10 (akrep 305°, yelkovan 60°)
  const hA = clockPt(44, 305);
  const mA = clockPt(68, 60);
  const items: Array<{ d: string; delay: number }> = [
    { d: circlePath(0, 0, 104), delay: 0 },
    { d: `M -50 86 L -46 124 L 46 124 L 50 86`, delay: 0.06 },
    { d: `M -50 -86 L -46 -124 L 46 -124 L 50 -86`, delay: 0.06 },
    { d: rectPath(100, -14, 24, 28), delay: 0.1 },
    { d: circlePath(0, 0, 82), delay: 0.14 },
    { d: circlePath(40, 0, 19), delay: 0.22 },
    { d: circlePath(0, 40, 19), delay: 0.25 },
    { d: circlePath(-40, 0, 19), delay: 0.28 },
    { d: `M 0 0 L ${hA.x} ${hA.y} M 0 0 L ${mA.x} ${mA.y}`, delay: 0.3 },
  ];
  for (const r of braceletRows(bracelet)) {
    const delay = 0.3 + (0.3 * Math.min(r.i, 6)) / 6;
    items.push({ d: rectPath(-r.hw, r.y0, r.hw * 2, r.y1 - r.y0), delay });
    if (!r.clasp) {
      const hc = r.hw * 0.34;
      items.push({ d: `M ${-hc} ${r.y0} V ${r.y1} M ${hc} ${r.y0} V ${r.y1}`, delay: delay + 0.04 });
    }
  }
  return (
    <g transform={`translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${k})`}>
      {items.map((it, i) => {
        // En geç gecikme 0.64 → her öğe p = 1'de tamamlanır.
        const q = clamp01((p - it.delay) / 0.36);
        if (q <= 0) return null;
        return (
          <path
            key={i}
            d={it.d}
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - q}
          />
        );
      })}
    </g>
  );
};

// ───────────────────────── A02 askı etiketi ─────────────────────────

/** RatioTags.tsx ile aynı üstü pahlı gövde (kit dışa aktarmaz; aynı formül). */
export const tagPath = (x: number, y: number, w: number, h: number, k: number): string => {
  const kk = Math.max(0, Math.min(k, h / 2));
  return `M ${x + kk} ${y} H ${x + w - kk} L ${x + w} ${y + kk} V ${y + h} H ${x} V ${y + kk} Z`;
};
/** RatioTags oranları: H = 1.25 W, pah 0.18 W, delik 0.16 W'de r 0.05 W, çizgi max(3, 0.012 W). */
export const tagGeom = (W: number) => ({ H: W * 1.25, c: W * 0.18, sw: Math.max(3, W * 0.012), holeY: W * 0.16, holeR: W * 0.05 });

/** Delik merkezinden (x, y) asılan etiket; `rot` delik etrafında (derece). Kâğıt gövde, ink kontur. */
export const HangTag: React.FC<{ x: number; y: number; W: number; rot?: number }> = ({ x, y, W, rot = 0 }) => {
  const g = tagGeom(W);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={tagPath(-W / 2, -g.holeY, W, g.H, g.c)} fill={P.paper} stroke={P.ink} strokeWidth={g.sw} strokeLinejoin="round" />
      <circle cx={0} cy={0} r={g.holeR} fill={P.ink} stroke={P.ink} strokeWidth={g.sw * 0.8} />
    </g>
  );
};

/** Etiket ipi (RatioTags ip rengiyle: ink zeminde ash). */
export const Cord: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; opacity?: number }> = ({ x1, y1, x2, y2, w = 2.2, opacity = 1 }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={P.ash} strokeWidth={w} strokeLinecap="round" opacity={opacity} />
);

// ───────────────────────── A03 vitrin ─────────────────────────

/** Arka duvar + yumuşak spot (yalnız beyaz alfa). */
export const Wall: React.FC<{ width: number; height: number; spot?: { cx: number; cy: number; r: number } }> = ({ width, height, spot }) => {
  const id = useSvgIds('wall');
  return (
    <g>
      <rect x={0} y={0} width={width} height={height} fill={TONE.wall} />
      {spot ? (
        <>
          <defs>
            <radialGradient id={id('g')} cx={spot.cx} cy={spot.cy} r={spot.r} gradientUnits="userSpaceOnUse">
              <stop offset={0} stopColor={P.white} stopOpacity={0.075} />
              <stop offset={1} stopColor={P.white} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect x={0} y={0} width={width} height={height} fill={`url(#${id('g')})`} />
        </>
      ) : null}
    </g>
  );
};

/** Kadife yastık: yuvarlak gövde, üst kenar ışığı, gölge tarafında gravür tarama. */
export const Cushion: React.FC<{ cx: number; cy: number; w: number; h: number }> = ({ cx, cy, w, h }) => {
  const id = useSvgIds('cush');
  const x = cx - w / 2;
  const y = cy - h / 2;
  const rx = h * 0.38;
  return (
    <g>
      <defs>
        <clipPath id={id('c')}>
          <rect x={x} y={y} width={w} height={h} rx={rx} />
        </clipPath>
        <HatchPattern id={id('h')} gap={5} width={1.2} color={P.ink} />
      </defs>
      <rect x={x + 6} y={y + 10} width={w} height={h} rx={rx} fill={P.ink} opacity={0.55} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={TONE.velvet} />
      <g clipPath={`url(#${id('c')})`}>
        <rect x={cx + w * 0.12} y={y} width={w} height={h} fill={`url(#${id('h')})`} opacity={0.55} />
        <rect x={x} y={y + h * 0.72} width={w} height={h} fill={`url(#${id('h')})`} opacity={0.4} />
      </g>
      <path d={`M ${x + rx * 0.7} ${y + 5} H ${x + w - rx * 0.7}`} stroke={TONE.velvetHi} strokeWidth={3} strokeLinecap="round" opacity={0.9} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke={P.ink} strokeWidth={2} />
    </g>
  );
};

/** Cam: neredeyse saydam; yansımalar YALNIZ kenarlarda (orta bant metin için sakin). */
export const GlassPane: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={withAlpha(P.white, 0.03)} />
    <path d={`M ${x + 10} ${y + 40} L ${x + 48} ${y + 40} L ${x + 10} ${y + 300} Z`} fill={withAlpha(P.white, 0.07)} />
    <line x1={x + 24} y1={y + 30} x2={x + 24} y2={y + h * 0.42} stroke={withAlpha(P.white, 0.16)} strokeWidth={2} />
    <path d={`M ${x + w - 10} ${y + h - 320} L ${x + w - 10} ${y + h - 60} L ${x + w - 50} ${y + h - 60} Z`} fill={withAlpha(P.white, 0.06)} />
    <line x1={x + w - 22} y1={y + h * 0.6} x2={x + w - 22} y2={y + h - 30} stroke={withAlpha(P.white, 0.14)} strokeWidth={2} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={withAlpha(P.white, 0.22)} strokeWidth={2} />
  </g>
);

/** Metal çerçeve çubuğu (dikme/korniş/kaide): koyu çelik, uzun eksende parlak çizgi. */
export const MetalBar: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const vertical = h > w;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={TONE.steelDark} stroke={P.ink} strokeWidth={1.5} />
      {vertical ? (
        <line x1={x + w * 0.3} y1={y + 4} x2={x + w * 0.3} y2={y + h - 4} stroke={TONE.steel} strokeWidth={2} opacity={0.7} />
      ) : (
        <line x1={x + 4} y1={y + h * 0.3} x2={x + w - 4} y2={y + h * 0.3} stroke={TONE.steel} strokeWidth={2} opacity={0.7} />
      )}
    </g>
  );
};

/** Tezgâh: üst yüzey bandı (açık), ön yüz (koyu), kenarda çelik çizgi. */
export const Counter: React.FC<{ x0: number; x1: number; top: number; depth: number; bottom: number }> = ({ x0, x1, top, depth, bottom }) => (
  <g>
    <rect x={x0} y={top} width={x1 - x0} height={depth} fill={TONE.counterTop} />
    <rect x={x0} y={top + depth} width={x1 - x0} height={bottom - top - depth} fill={TONE.counter} />
    <line x1={x0} y1={top + depth} x2={x1} y2={top + depth} stroke={TONE.steel} strokeWidth={2} opacity={0.8} />
    <line x1={x0} y1={top} x2={x1} y2={top} stroke={P.ink} strokeWidth={2} />
  </g>
);

// ───────────────────────── A04 para destesi ─────────────────────────

/**
 * Simgesiz banknot destesi (3/4): ön yüz yaprak çizgileri, üst yüz iç çerçeve, ortada kâğıt bant.
 * (x, base) = ön yüz sol alt köşesi. `shadow` 0..1 temas gölgesi.
 */
export const MoneyStack: React.FC<{ x: number; base: number; w: number; h: number; dx?: number; dy?: number; shadow?: number }> = ({
  x,
  base,
  w,
  h,
  dx = 46,
  dy = 34,
  shadow = 1,
}) => {
  const id = useSvgIds('money');
  const top = base - h;
  const bx = x + w * 0.42;
  const bw = w * 0.16;
  const sheets = Math.floor(h / 6);
  return (
    <g>
      <defs>
        <HatchPattern id={id('h')} gap={5} width={1.1} color={P.ink} />
      </defs>
      {shadow > 0 ? (
        <ellipse cx={x + w / 2 + dx * 0.4} cy={base + 4} rx={(w / 2 + 30) * (0.6 + 0.4 * shadow)} ry={14 * (0.5 + 0.5 * shadow)} fill={P.ink} opacity={0.6 * shadow} />
      ) : null}
      {/* sağ yan yüz */}
      <path d={`M ${x + w} ${base} V ${top} L ${x + w + dx} ${top - dy} V ${base - dy} Z`} fill={TONE.billEdge} stroke={P.ink} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={`M ${x + w} ${base} V ${top} L ${x + w + dx} ${top - dy} V ${base - dy} Z`} fill={`url(#${id('h')})`} opacity={0.5} />
      {/* ön yüz */}
      <rect x={x} y={top} width={w} height={h} fill={TONE.bill} stroke={P.ink} strokeWidth={1.8} />
      {Array.from({ length: Math.max(0, sheets - 1) }, (_, i) => (
        <line key={i} x1={x + 2} x2={x + w - 2} y1={top + (i + 1) * (h / sheets)} y2={top + (i + 1) * (h / sheets)} stroke={TONE.billEdge} strokeWidth={0.9} opacity={0.85} />
      ))}
      {/* üst yüz */}
      <path d={`M ${x} ${top} H ${x + w} L ${x + w + dx} ${top - dy} H ${x + dx} Z`} fill={TONE.billTop} stroke={P.ink} strokeWidth={1.8} strokeLinejoin="round" />
      <path
        d={`M ${x + 18} ${top - 4} H ${x + w - 14} L ${x + w + dx - 18} ${top - dy + 4} H ${x + dx + 14} Z`}
        fill="none"
        stroke={TONE.billEdge}
        strokeWidth={1.2}
      />
      {/* kâğıt bant */}
      <rect x={bx} y={top} width={bw} height={h} fill={TONE.band} stroke={P.ink} strokeWidth={1.4} />
      <path d={`M ${bx} ${top} H ${bx + bw} L ${bx + bw + dx} ${top - dy} H ${bx + dx} Z`} fill={TONE.band} stroke={P.ink} strokeWidth={1.4} strokeLinejoin="round" />
    </g>
  );
};
