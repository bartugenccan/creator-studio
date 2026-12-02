/**
 * Prototip yardımcıları: kaynak piksel koordinatıyla kadraj (Ken Burns) ve basit tipografi.
 * Kadraj = kaynak görüntüde merkez (cx, cy) ve kutuya sığan kaynak genişliği (w). Yükseklik kutu oranından gelir.
 */
import React from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';

export type Photo = { src: string; w: number; h: number };
export type Frame = { cx: number; cy: number; w: number };
export type Box = { x: number; y: number; w: number; h: number };

export const PHOTO = {
  panda: { src: staticFile('assets/n1-rolex-cosmograph-daytona-panda.jpg'), w: 1382, h: 1712 },
  dadeland: { src: staticFile('assets/n2-rolex-store-dadeland-mall-july.jpg'), w: 3214, h: 2410 },
  hk: { src: staticFile('assets/n2-hk-cwb-causeway-bay-hysan-aven.jpg'), w: 3120, h: 4208 },
} satisfies Record<string, Photo>;

export const FULL: Box = { x: 0, y: 0, w: 1080, h: 1920 };
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const EASE = Easing.bezier(0.33, 0, 0.2, 1);
/** Yavaş, sabit hızlı kamera itişi (tek hareket). */
export const DRIFT = Easing.bezier(0.25, 0.1, 0.25, 1);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Bir fotoğrafı kutuya kadrajlar; `a`→`b` (yerel kare) boyunca `from`→`to` kadraja eğrisel geçer. */
export const Shot: React.FC<{
  img: Photo;
  from: Frame;
  to?: Frame;
  a?: number;
  b?: number;
  box?: Box;
  ease?: (t: number) => number;
  radius?: number | string;
  filter?: string;
  bg?: string;
}> = ({ img, from, to, a = 0, b = 1, box = FULL, ease = DRIFT, radius, filter, bg = '#141414' }) => {
  const frame = useCurrentFrame();
  const t = to ? interpolate(frame, [a, b], [0, 1], { ...clamp, easing: ease }) : 0;
  const k = to ?? from;
  const cx = lerp(from.cx, k.cx, t);
  const cy = lerp(from.cy, k.cy, t);
  const w = lerp(from.w, k.w, t);
  const s = box.w / w;
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden', borderRadius: radius, backgroundColor: bg }}>
      <Img
        src={img.src}
        style={{ position: 'absolute', left: box.w / 2 - cx * s, top: box.h / 2 - cy * s, width: img.w * s, height: img.h * s, filter }}
      />
    </div>
  );
};

export const Txt: React.FC<{
  x?: number;
  y: number;
  w?: number;
  fs: number;
  family?: string;
  weight?: number;
  track?: number;
  color: string;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
  lh?: number;
  opacity?: number;
  upper?: boolean;
  children: React.ReactNode;
}> = ({ x = 72, y, w = 936, fs, family = FONT.sans, weight = 600, track = -0.02, color, italic, align = 'left', lh = 1.05, opacity = 1, upper, children }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      fontFamily: family,
      fontSize: fs,
      fontWeight: weight,
      fontStyle: italic ? 'italic' : 'normal',
      letterSpacing: `${track}em`,
      lineHeight: lh,
      color,
      textAlign: align,
      opacity,
      textTransform: upper ? 'uppercase' : undefined,
      whiteSpace: 'pre',
    }}
  >
    {children}
  </div>
);

/** Yerel kare `a`'dan itibaren 8 karede beliren (16 px yükselen) sarmalayıcı. */
export const Rise: React.FC<{ a: number; dur?: number; dy?: number; children: React.ReactNode }> = ({ a, dur = 8, dy = 16, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [a, a + dur], [0, 1], { ...clamp, easing: EASE });
  if (frame < a) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - p) * dy}px)` }}>{children}</div>;
};
