/**
 * CC-009 plaka sahneleri — ortak yardımcılar. Tasarım uzayı 1080×1920 (kit frameSize('vertical')).
 * Zaman yalnız words.json kelime indekslerinden (cueFrame); saniye uydurulmaz.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { PrintTexture } from '../../../cost-culture/kit/fx';
import { frameSize } from '../../../cost-culture/kit/motion';
import type { Texture } from '../../../cost-culture/kit/types';
import { surfaceColors, type Surface } from '../../../cost-culture/tokens';
import { cueEndFrame, cueFrame, type Word } from '../../../shared/timing';

export type SceneProps = { words: readonly Word[]; fps: number; start: number; end: number };

export const D = frameSize('vertical');

/** İndeks 70 ("value.", 29.14–29.22) ASR halüsinasyonudur: hiçbir ipucu ona bağlanamaz. */
export const HALLUCINATED_INDEX = 70;
const guard = (i: number) => {
  if (i === HALLUCINATED_INDEX) throw new Error('[cc009] kelime 70 halüsinasyon; ipucu bağlanamaz');
  return i;
};
/** Kelime başlangıcı → sahne yerel karesi. */
export const cueL = (p: SceneProps, i: number): number => cueFrame(p.words, guard(i), p.fps) - p.start;
/** Kelime bitişi → sahne yerel karesi. */
export const cueEndL = (p: SceneProps, i: number): number => cueEndFrame(p.words, guard(i), p.fps) - p.start;

/** Plaka dokusu: tüm sahnelerde aynı (tutarlı gren + vinyet). EP plakanın üstüne ayrıca sahne dokusu koymaz. */
export const TEXTURE: Record<Surface, Texture> = {
  ink: { grain: 0.05, vignette: 0.3 },
  paper: { grain: 0.06, vignette: 0.18 },
};

export const Plate: React.FC<{ surface: Surface; children?: React.ReactNode }> = ({ surface, children }) => (
  <AbsoluteFill style={{ backgroundColor: surfaceColors(surface).bg, overflow: 'hidden' }}>
    {children}
    <PrintTexture surface={surface} texture={TEXTURE[surface]} />
  </AbsoluteFill>
);

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={D.width} height={D.height} viewBox={`0 0 ${D.width} ${D.height}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {children}
  </svg>
);

/** Kamera itmesi: (ox, oy) etrafında ölçek. */
export const Push: React.FC<{ k: number; ox: number; oy: number; children: React.ReactNode }> = ({ k, ox, oy, children }) => (
  <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
);

/** Taşıyıcı (rig): önce öteleme sonra ölçek, köken sol üst → kadraj = (tx, ty) + k · dünya. */
export const Rig: React.FC<{ tx: number; ty: number; k?: number; children: React.ReactNode }> = ({ tx, ty, k = 1, children }) => (
  <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${k})`, transformOrigin: '0 0' }}>{children}</AbsoluteFill>
);
