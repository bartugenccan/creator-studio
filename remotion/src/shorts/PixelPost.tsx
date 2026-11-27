import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { SHORT } from './tokens';

/**
 * Sahne 360×640 tuvalde (dpr 1) çizilir ve CSS ile 3× pixelated büyütülür (FORMAT_KIT § Görsel sözleşme).
 * `hud` tam çözünürlükte (1080×1920) üstte keskin kalır. `shake` piksel cinsinden çıktı ötelemesidir (drop).
 */
export const PixelPost: React.FC<{
  children: React.ReactNode;
  hud?: React.ReactNode;
  background: string;
  shake?: [number, number];
}> = ({ children, hud, background, shake = [0, 0] }) => (
  <AbsoluteFill style={{ backgroundColor: background, overflow: 'hidden' }}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: SHORT.sceneW,
        height: SHORT.sceneH,
        transformOrigin: '0 0',
        transform: `translate(${Math.round(shake[0] / SHORT.scale) * SHORT.scale}px, ${Math.round(shake[1] / SHORT.scale) * SHORT.scale}px) scale(${SHORT.scale})`,
        imageRendering: 'pixelated',
      }}
    >
      <ThreeCanvas
        width={SHORT.sceneW}
        height={SHORT.sceneH}
        dpr={1}
        gl={{ antialias: false, preserveDrawingBuffer: true }}
        flat
        style={{ imageRendering: 'pixelated', width: SHORT.sceneW, height: SHORT.sceneH }}
      >
        {children}
      </ThreeCanvas>
    </div>
    {hud ? <AbsoluteFill>{hud}</AbsoluteFill> : null}
  </AbsoluteFill>
);
