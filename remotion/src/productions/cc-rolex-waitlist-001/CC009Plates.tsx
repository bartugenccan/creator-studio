/**
 * CC-009 (cost-culture / cc-rolex-waitlist-001) — tam boy Direction B illüstrasyon plakası, 1080×1920.
 * EP bunu `motion/cc009-plates.mp4` olarak işler ve CCNarratedShort'ta tam boy MediaFill (scrim 'none', push 0)
 * olarak kullanır; kit metin/veri blokları üstte. Plakada başlık/anlatım metni ve RAKAM yoktur ("≈" dışında).
 * Sahne kesmeleri: her sahnenin ilk kelimesinin başlangıcı (cueFrame). Süre = son kelime sonu + tail
 * (SHORT_CLOSE eklenmez; kapanışı plaka çizmez). Sözleşme: LAYOUT.md.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useVideoConfig, type CalculateMetadataFunction } from 'remotion';
import { CCFontLoader } from '../../cost-culture/fonts';
import { CC, P } from '../../cost-culture/tokens';
import { cueFrame, totalFrames, type Word } from '../../shared/timing';
import { D, type SceneProps } from './scenes/common';
import { S01Split } from './scenes/S01Split';
import { S03Grow } from './scenes/S03Grow';
import { S04Vitrine } from './scenes/S04Vitrine';
import { S05Paper, S06Money } from './scenes/S05S06';
import { S07Gap } from './scenes/S07Gap';
import { S11Static } from './scenes/S11Static';
import { SPriceHang } from './scenes/SPriceHang';

export type CC009PlatesProps = { words: Word[]; tailSeconds: number };

export const CC009_DEFAULT_TAIL = 0.9;

export const calculateCC009PlatesMetadata: CalculateMetadataFunction<CC009PlatesProps> = ({ props }) => ({
  durationInFrames: totalFrames(props.words, props.tailSeconds, CC.motion.fps),
  fps: CC.motion.fps,
});

const S02: React.FC<SceneProps> = (p) => <SPriceHang {...p} mode="S02" />;
const S10: React.FC<SceneProps> = (p) => <SPriceHang {...p} mode="S10" />;

/** Sahne tablosu: `from` = sahnenin ilk kelime indeksi (storyboard). S07–S09 tek sürekli plaka (64–94). */
const SCENES: ReadonlyArray<{ id: string; from: number; C: React.FC<SceneProps> }> = [
  { id: 'S01', from: 0, C: S01Split },
  { id: 'S02', from: 7, C: S02 },
  { id: 'S03', from: 15, C: S03Grow },
  { id: 'S04', from: 31, C: S04Vitrine },
  { id: 'S05', from: 40, C: S05Paper },
  { id: 'S06', from: 55, C: S06Money },
  { id: 'S07-S09', from: 64, C: S07Gap },
  { id: 'S10', from: 95, C: S10 },
  { id: 'S11', from: 103, C: S11Static },
];

export const CC009Plates: React.FC<CC009PlatesProps> = ({ words, tailSeconds }) => {
  const { fps, width } = useVideoConfig();
  const total = totalFrames(words, tailSeconds, fps);
  const scenes = SCENES.map((s, n) => {
    const next = SCENES[n + 1];
    const start = cueFrame(words, s.from, fps);
    const end = next ? cueFrame(words, next.from, fps) : total;
    return { ...s, start, end };
  });
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.ink }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: D.width, height: D.height, transform: `scale(${width / D.width})`, transformOrigin: '0 0' }}>
          {scenes.map(({ id, C, start, end }) =>
            end > start ? (
              <Sequence key={id} name={id} from={start} durationInFrames={end - start}>
                <C words={words} fps={fps} start={start} end={end} />
              </Sequence>
            ) : null,
          )}
        </div>
      </AbsoluteFill>
    </CCFontLoader>
  );
};
