/**
 * CC-009 proto-ref katmanları. Görsel kaynakları assets.json'dan (props) gelir; burada yalnız çizim vardır.
 * Prototipe özeldir, genel kit değildir.
 */
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { P } from '../../../cost-culture/tokens';

export type Pt = { x: number; y: number };
export type WatchAsset = {
  src: string;
  w: number;
  h: number;
  temp?: boolean;
  /** Kadran merkezi ve bezel yarıçapı (kaynak px). Kadraj bu noktaya bağlıdır. */
  dial: Pt & { r: number };
  /** Açılış makrosunun odak noktası (kaynak px). */
  macro: Pt;
  /** Kordon söndürme (görsel yüksekliğinin oranı): top0 saydam → top1 opak … bottom1 opak → bottom0 saydam. */
  fade: { top0: number; top1: number; bottom1: number; bottom0: number };
};
export type StoreAsset = {
  src: string;
  w: number;
  h: number;
  temp?: boolean;
  /** 9:16 kadraj: kaynak merkez ve kadraj genişliği. */
  frame: { cx: number; cy: number; w: number };
  /** Dolly odağı (kaynak px). */
  focus: Pt;
  /** Vitrin/kapı açıklıkları (kaynak px poligonları): iç düzlem bunların arkasından görünür. */
  openings: [number, number][][];
  /** Ön plan örtücü olarak kullanılan koyu pervaz kırpımı (kaynak px). */
  occluder: { x: number; y: number; w: number; h: number };
};
export type MarketAsset = { src: string | null; w: number; h: number; kind: 'image' | 'video'; temp?: boolean };
export type RefAssets = { watch: WatchAsset; store: StoreAsset; market: MarketAsset };

const W = 1080;
const H = 1920;

/** Sanal kamera düzlemi: derinlik d (0 = sonsuz, 1 = özne, >1 = ön plan). */
export const Plane: React.FC<{ z: number; px: number; py: number; d: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  z,
  px,
  py,
  d,
  style,
  children,
}) => (
  <AbsoluteFill style={{ transformOrigin: `${W / 2}px ${H / 2}px`, transform: `translate(${px * d}px, ${py * d}px) scale(${1 + (z - 1) * d})`, ...style }}>
    {children}
  </AbsoluteFill>
);

const fadeMask = (f: WatchAsset['fade']) =>
  `linear-gradient(to bottom, transparent ${f.top0 * 100}%, #000 ${f.top1 * 100}%, #000 ${f.bottom1 * 100}%, transparent ${f.bottom0 * 100}%)`;

/** Kesilmiş saat: kadran merkezi ekranda (x, y), ölçek s. glare: 0..1 süpürme ilerlemesi (null = yok). */
export const Watch: React.FC<{ a: WatchAsset; x: number; y: number; s: number; rot?: number; blur?: number; glare?: number | null; fadeOn?: boolean; fade?: WatchAsset['fade'] }> = ({
  a,
  x,
  y,
  s,
  rot = 0,
  blur = 0,
  glare = null,
  fadeOn = true,
  fade,
}) => {
  const src = staticFile(a.src);
  const box: React.CSSProperties = { position: 'absolute', left: x - a.dial.x * s, top: y - a.dial.y * s, width: a.w * s, height: a.h * s };
  const mask = fadeOn ? fadeMask(fade ?? a.fade) : undefined;
  return (
    <div
      style={{
        ...box,
        transformOrigin: `${a.dial.x * s}px ${a.dial.y * s}px`,
        transform: `rotate(${rot}deg)`,
        WebkitMaskImage: mask,
        maskImage: mask,
        filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
      }}
    >
      <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      {glare !== null && glare > 0 && glare < 1 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${src})`,
            maskImage: `url(${src})`,
            WebkitMaskSize: '100% 100%',
            maskSize: '100% 100%',
            mixBlendMode: 'screen',
            background: `linear-gradient(115deg, transparent ${glare * 140 - 24}%, rgba(255,255,255,0.3) ${glare * 140 - 18}%, transparent ${glare * 140 - 12}%)`,
          }}
        />
      ) : null}
    </div>
  );
};

/** Mağaza fotoğrafını 9:16 kadraja yerleştirme ölçeği ve ofseti. */
export const storeFit = (a: StoreAsset) => {
  const s = W / a.frame.w;
  return { s, left: W / 2 - a.frame.cx * s, top: H / 2 - a.frame.cy * s };
};

/**
 * Tek fotoğraftan iki düzlem: iç (açıklıkların arkası, hafif bulanık, yavaş) + cephe (açıklıklar delik, keskin, hızlı).
 * Fotoğrafın içeriği değişmez; yalnız düzlemler arasında küçük ölçek farkı vardır (en fazla ~%3).
 */
export const StorePlanes: React.FC<{ a: StoreAsset; facadeZ: number; interiorZ: number; dx?: number; grade?: string }> = ({
  a,
  facadeZ,
  interiorZ,
  dx = 0,
  grade = 'saturate(0.92) contrast(1.04) brightness(0.9)',
}) => {
  const { s, left, top } = storeFit(a);
  const fx = left + a.focus.x * s;
  const fy = top + a.focus.y * s;
  const img = (extra: React.CSSProperties, filter: string) => (
    <Img src={staticFile(a.src)} style={{ position: 'absolute', left, top, width: a.w * s, height: a.h * s, filter, ...extra }} />
  );
  const holes = a.openings.map((poly) => 'M' + poly.map(([x, y]) => `${(x * s).toFixed(1)} ${(y * s).toFixed(1)}`).join(' L') + ' Z').join(' ');
  const facadePath = `path(evenodd, "M0 0 H${(a.w * s).toFixed(1)} V${(a.h * s).toFixed(1)} H0 Z ${holes}")`;
  const plane = (z: number): React.CSSProperties => ({ position: 'absolute', inset: 0, transformOrigin: `${fx}px ${fy}px`, transform: `translateX(${dx}px) scale(${z})` });
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <div style={plane(interiorZ)}>{img({}, `${grade} blur(2.2px)`)}</div>
      <div style={plane(facadeZ)}>{img({ clipPath: facadePath }, grade)}</div>
    </AbsoluteFill>
  );
};

/** Mağazanın kendi koyu pervazından ön plan örtücü (bulanık, çok büyütülmüş). x: sol kenarın ekran konumu. */
export const Occluder: React.FC<{ a: StoreAsset; x: number; width?: number }> = ({ a, x, width = 1900 }) => {
  const o = a.occluder;
  const sx = width / o.w;
  const sy = (H * 1.1) / o.h;
  return (
    <div style={{ position: 'absolute', left: x, top: -H * 0.05, width, height: H * 1.1, overflow: 'hidden', backgroundColor: '#1d1712' }}>
      <Img
        src={staticFile(a.src)}
        style={{ position: 'absolute', left: -o.x * sx, top: -o.y * sy, width: a.w * sx, height: a.h * sy, filter: 'blur(14px) brightness(0.55)' }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(20,20,20,0.55), rgba(20,20,20,0) 30%, rgba(20,20,20,0) 70%, rgba(20,20,20,0.55))' }} />
    </div>
  );
};

/** İkinci el dünyası: verilmişse görsel/video, yoksa prosedürel koyu showroom ışığı (kanıt değil, yer tutucu doku). */
export const MarketPlate: React.FC<{ a: MarketAsset; drift: number }> = ({ a, drift }) => {
  if (a.src) {
    const st: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.6) brightness(0.55)', transform: `scale(${1.04 + drift * 0.03})` };
    return (
      <AbsoluteFill style={{ backgroundColor: P.ink }}>
        {a.kind === 'video' ? <OffthreadVideo src={staticFile(a.src)} muted style={st} /> : <Img src={staticFile(a.src)} style={st} />}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 42% at 50% 34%, rgba(145,145,141,0.20), rgba(20,20,20,0) 70%)` }} />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: -200,
            left: 120 + i * 360 + drift * (40 + i * 25),
            width: 90 - i * 20,
            height: H + 400,
            transform: 'rotate(14deg)',
            background: 'linear-gradient(90deg, rgba(244,241,232,0), rgba(244,241,232,0.05), rgba(244,241,232,0))',
            filter: 'blur(18px)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Odak dışı ön plan ışık noktaları (az ve yavaş). */
export const Bokeh: React.FC<{ dx: number; dy: number; tint: string; opacity: number }> = ({ dx, dy, tint, opacity }) => {
  const dots = [
    { x: 90, y: 300, r: 150 },
    { x: 980, y: 520, r: 110 },
    { x: 860, y: 1650, r: 190 },
    { x: 140, y: 1500, r: 90 },
  ];
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: d.x - d.r + dx * (1 + i * 0.15),
            top: d.y - d.r + dy,
            width: d.r * 2,
            height: d.r * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${tint} 0%, rgba(0,0,0,0) 68%)`,
            filter: 'blur(6px)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/**
 * Kuyumcu fiyat etiketi: yukarıdan ip ile asılı, pivot çevresinde sarkaç, kendi ekseninde çevrilebilir (flip 0..180).
 * (x, y) = deliğin ekran konumu. Ölçek s. h = kart yüksekliği (büyüyebilir).
 */
export const SwingTag: React.FC<{
  x: number;
  y: number;
  s: number;
  swing: number;
  flip?: number;
  w?: number;
  h?: number;
  front: React.ReactNode;
  back?: React.ReactNode;
  fill?: number;
  opacity?: number;
  blur?: number;
}> = ({ x, y, s, swing, flip = 0, w = 300, h = 250, front, back, fill = 0, opacity = 1, blur = 0 }) => {
  const pivotY = -60;
  const cw = w * s;
  const ch = h * s;
  const clip = `polygon(${18 * s}px 0, ${cw - 18 * s}px 0, ${cw}px ${18 * s}px, ${cw}px ${ch}px, 0 ${ch}px, 0 ${18 * s}px)`;
  const face = (content: React.ReactNode, rot: number, withFill: boolean): React.ReactNode => (
    <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: `rotateY(${rot}deg)`, clipPath: clip, backgroundColor: P.paper }}>
      {withFill && fill > 0 ? <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, backgroundColor: P.lime }} /> : null}
      <div style={{ position: 'absolute', left: cw / 2 - 9 * s, top: 18 * s, width: 18 * s, height: 18 * s, borderRadius: '50%', backgroundColor: P.ink, boxShadow: `0 0 0 ${3 * s}px rgba(20,20,20,0.18)` }} />
      <div style={{ position: 'absolute', inset: 0, padding: `${52 * s}px ${22 * s}px ${20 * s}px`, fontSize: 16 * s }}>{content}</div>
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: `${x}px ${pivotY}px`,
        transform: `rotate(${swing}deg)`,
        opacity,
        filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
      }}
    >
      <div style={{ position: 'absolute', left: x - 1, top: pivotY, width: 2, height: y - pivotY + 27 * s, background: 'linear-gradient(rgba(244,241,232,0), rgba(244,241,232,0.75) 40%)' }} />
      <div style={{ position: 'absolute', left: x - cw / 2, top: y, width: cw, height: ch, perspective: 1400 * s, filter: 'drop-shadow(0 18px 28px rgba(0,0,0,0.45))' }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip}deg)` }}>
          {face(front, 0, true)}
          {back ? face(back, 180, false) : null}
        </div>
      </div>
    </div>
  );
};

/** Etiket içi metin (em = etiket ölçeği × 16 px). */
export const TagText: React.FC<{ kind: 'mono' | 'sans' | 'serif'; size: number; weight?: number; color?: string; track?: number; mt?: number; italic?: boolean; children: React.ReactNode }> = ({
  kind,
  size,
  weight = 400,
  color = P.ink,
  track = 0,
  mt = 0,
  italic,
  children,
}) => (
  <div
    style={{
      fontFamily: FONT[kind],
      fontSize: `${size}em`,
      fontWeight: weight,
      fontStyle: italic ? 'italic' : 'normal',
      color,
      letterSpacing: `${track}em`,
      lineHeight: 1,
      marginTop: `${mt}em`,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);
