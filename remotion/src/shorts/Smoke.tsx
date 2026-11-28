import React from 'react';
import { useCurrentFrame } from 'remotion';
import { PixelPost } from './PixelPost';
import { FONT, useShortFonts } from './fonts';
import { HTG } from './tokens';

/** Duman testi: 360×640 three.js küpü 3× pixelated + keskin HUD yazısı. Prodüksiyon çıktısı değildir. */
export const ShortsSmoke: React.FC = () => {
  useShortFonts();
  const f = useCurrentFrame();
  return (
    <PixelPost
      background={HTG.night}
      hud={
        <div style={{ position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: FONT.display, fontSize: 40, color: HTG.cream }}>
          SMOKE 0123
        </div>
      }
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 4]} intensity={1.6} />
      <mesh rotation={[0.5, 0.6 + f * 0.05, 0]}>
        <boxGeometry args={[1.4, 1.4, 1.4]} />
        <meshLambertMaterial color={HTG.stems.kick} flatShading />
      </mesh>
    </PixelPost>
  );
};
