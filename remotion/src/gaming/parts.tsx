/**
 * Küçük retro parçalar (U-3: retro yalnız ikon ve kısa etikette). Hepsi div ile çizilir; glif ya da metin içermez,
 * belirli bir oyunun ikonunu taklit etmez.
 */
import React from 'react';
import { FONT } from './fonts';
import { COLOR } from './layout';

export const PixelSquare: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({ size, color = COLOR.signal, style }) => (
  <div style={{ width: size, height: size, backgroundColor: color, flexShrink: 0, ...style }} />
);

/** Kısa Press Start 2P etiketi (uzun metin için kullanılmaz). */
export const RetroTag: React.FC<{ text: string; size: number; color?: string; style?: React.CSSProperties }> = ({ text, size, color = COLOR.muted, style }) => (
  <div style={{ fontFamily: FONT.retro, fontSize: size, lineHeight: 1.4, color, letterSpacing: '0.04em', ...style }}>{text}</div>
);

/** Genel piksel figür (insan silueti). X = dolu hücre. */
const FIGURE = ['..XXX..', '..XXX..', '...X...', '.XXXXX.', 'X.XXX.X', '..XXX..', '..X.X..', '..X.X..', '.XX.XX.'];

export const PixelFigure: React.FC<{ cell: number; color?: string }> = ({ cell, color = COLOR.signal }) => (
  <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
    {FIGURE.map((row, r) => (
      <div key={r} style={{ display: 'flex' }}>
        {Array.from(row).map((c, i) => (
          <div key={i} style={{ width: cell, height: cell, backgroundColor: c === 'X' ? color : undefined }} />
        ))}
      </div>
    ))}
  </div>
);
