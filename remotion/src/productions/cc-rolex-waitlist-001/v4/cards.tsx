/** V4 asılı kart (fiyat etiketi dilinin serbest sürümü): kendi ipi, isteğe bağlı arka yüz ve çevirme. em = 16 px × s. */
import React from 'react';
import { P } from '../../../cost-culture/tokens';

export const Card: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  s?: number;
  rot?: number;
  flip?: number;
  bg?: string;
  backBg?: string;
  string?: { len: number; color: string } | null;
  shadow?: string;
  hole?: boolean;
  chamfer?: boolean;
  opacity?: number;
  filter?: string;
  children?: React.ReactNode;
  back?: React.ReactNode;
}> = ({ x, y, w = 300, h = 230, s = 1, rot = 0, flip = 0, bg = P.paper, backBg, string = null, shadow = 'drop-shadow(0 18px 28px rgba(0,0,0,0.45))', hole = true, chamfer = true, opacity = 1, filter, children, back }) => {
  const cw = w * s;
  const ch = h * s;
  const k = chamfer ? 18 * s : 0;
  const clip = `polygon(${k}px 0, ${cw - k}px 0, ${cw}px ${k}px, ${cw}px ${ch}px, 0 ${ch}px, 0 ${k}px)`;
  const face = (content: React.ReactNode, deg: number, color: string) => (
    <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: `rotateY(${deg}deg)`, clipPath: clip, backgroundColor: color, overflow: 'hidden' }}>
      {hole ? <div style={{ position: 'absolute', left: cw / 2 - 9 * s, top: 18 * s, width: 18 * s, height: 18 * s, borderRadius: '50%', backgroundColor: P.ink }} /> : null}
      <div style={{ position: 'absolute', inset: 0, padding: `${52 * s}px ${22 * s}px ${20 * s}px`, fontSize: 16 * s }}>{content}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x - cw / 2, top: y, width: cw, height: ch, transformOrigin: `${cw / 2}px 0px`, transform: `rotate(${rot}deg)`, opacity, filter }}>
      {string ? <div style={{ position: 'absolute', left: cw / 2 - 1, top: -string.len, width: 2, height: string.len + 27 * s, backgroundColor: string.color }} /> : null}
      <div style={{ position: 'absolute', inset: 0, perspective: 1400 * s, filter: shadow }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip}deg)` }}>
          {face(children, 0, bg)}
          {back !== undefined ? face(back, 180, backBg ?? bg) : null}
        </div>
      </div>
    </div>
  );
};
