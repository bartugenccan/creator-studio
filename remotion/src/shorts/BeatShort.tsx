/**
 * How Things Groove dikey Short kompozisyonu: short.json → kamera, kısma, flaş, sahne, HUD.
 * `view` verilirse kamera sabitlenir ve kısma kapanır (model onayı still'leri, FORMAT_KIT § K3).
 */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { PixelPost } from './PixelPost';
import { DropOverlay, dropFrames, dropShake } from './Drop';
import { Hud } from './Hud';
import { useShortFonts } from './fonts';
import { HTG } from './tokens';
import { DimContext, FlashContext } from './kit';
import { camPosition, cameraAt, focusAt, type CamParams } from './camera';
import { TOPICS } from './topics';
import type { CloseUp, ShortSpec } from './timeline';
import { expandEvents, frameToBeat, phaseAt, rateAt, sectionAt, totalFrames } from './timeline';

export interface BeatShortProps extends Record<string, unknown> {
  spec: ShortSpec;
  view?: CloseUp | null;
  hud?: boolean;
}

const CameraRig: React.FC<{ cam: CamParams }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  React.useLayoutEffect(() => {
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 200;
    camera.position.set(...camPosition(cam));
    camera.lookAt(...cam.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

export const BeatShort: React.FC<BeatShortProps> = ({ spec, view = null, hud = true }) => {
  useShortFonts();
  const frame = useCurrentFrame();
  const topic = TOPICS[spec.id];
  if (!topic) throw new Error(`konu sahnesi kayıtlı değil: ${spec.id}`);
  const sounded = React.useMemo(() => expandEvents(spec).filter((e) => e.sounded), [spec]);
  const beat = frameToBeat(spec, frame);
  const phase = phaseAt(spec, beat);
  const rate = rateAt(spec, beat);
  const section = sectionAt(spec, beat);
  const cam: CamParams = view ? { target: [...view.target], distance: view.distance, yaw: view.yaw, pitch: view.pitch, fov: view.fov ?? 40 } : cameraAt(spec, beat);
  const focus = view ? null : focusAt(spec, beat);
  const keep = focus ? new Set(topic.focusGroups[focus] ?? [focus]) : null;
  const xray = focus ? new Set(topic.xray?.[focus] ?? []) : null;
  const dim = (id: string): number => (xray?.has(id) ? 1 : keep && id && !keep.has(id) ? 0.55 : 0);
  const flash = (id: string): number => {
    let best = 0;
    for (let i = sounded.length - 1; i >= 0; i--) {
      const e = sounded[i]!;
      if (e.frame > frame) continue;
      if (frame - e.frame > 16) break;
      if (e.part === id) best = Math.max(best, Math.exp(-(frame - e.frame) / 4));
    }
    return best;
  };
  const Scene = topic.Scene;
  const drop = React.useMemo(() => dropFrames(spec), [spec]);
  const kicks = React.useMemo(() => sounded.filter((e) => e.instrument === 'kick'), [sounded]);
  const shake = view ? ([0, 0] as [number, number]) : dropShake(drop, frame, kicks);
  return (
    <PixelPost
      background={HTG.night}
      shake={shake}
      hud={
        hud ? (
          <>
            <DropOverlay d={drop} frame={frame} />
            <Hud spec={spec} frame={frame} beat={beat} phase={phase} section={section} cam={cam} anchors={topic.anchors(phase)} sounded={sounded} focus={focus} flash={flash} />
          </>
        ) : null
      }
    >
      <CameraRig cam={cam} />
      <DimContext.Provider value={dim}>
        <FlashContext.Provider value={flash}>
          <Scene spec={spec} frame={frame} beat={beat} phase={phase} rate={rate} sectionKind={section.kind} sounded={sounded} />
        </FlashContext.Provider>
      </DimContext.Provider>
    </PixelPost>
  );
};

export const beatShortDuration = (spec: ShortSpec): number => totalFrames(spec);
