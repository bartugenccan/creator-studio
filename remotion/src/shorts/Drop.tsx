/**
 * Drop geçişi (FORMAT_KIT): sessizlik → flaş → sarsıntı → şok halkası. Zamanlar timeline.ts `cues()`'tan gelir;
 * ses motoru (beatengine.py) aynı ipuçlarını events.json'dan okur, ikisi aynı karede buluşur.
 * Her şey karenin saf fonksiyonudur (useFrame yok, rastgelelik kare tohumlu).
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { HTG, SHORT } from './tokens';
import { type ShortEvent, type ShortSpec, beatToFrame, cues } from './timeline';

export interface DropFrames {
  silenceFrom: number;
  impact: number;
}

export function dropFrames(spec: ShortSpec): DropFrames | null {
  const cs = cues(spec);
  const sil = cs.find((c) => c.kind === 'silence');
  const imp = cs.find((c) => c.kind === 'impact');
  if (!sil || !imp) return null;
  return { silenceFrom: beatToFrame(spec, sil.from), impact: beatToFrame(spec, imp.from) };
}

/** Kare tohumlu yön (−1…1). */
const jitter = (f: number, k: number): number => {
  const x = Math.sin(f * 12.9898 + k * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

/**
 * Çıktı pikseli cinsinden sarsıntı: drop vuruşunda büyük (24 px, ~6 kare sönüm), drop'taki her kick'te küçük (6 px).
 * PixelPost bunu sahne piksel ızgarasına yuvarlar.
 */
export function dropShake(d: DropFrames | null, frame: number, kicks: ShortEvent[]): [number, number] {
  if (!d) return [0, 0];
  let amp = 0;
  const since = frame - d.impact;
  if (since >= 0 && since < 18) amp = Math.max(amp, 24 * Math.exp(-since / 6));
  for (const e of kicks) {
    const s = frame - e.frame;
    if (s >= 0 && s < 5 && e.frame > d.impact) amp = Math.max(amp, 6 * Math.exp(-s / 1.5));
  }
  if (amp < 0.5) return [0, 0];
  return [amp * jitter(frame, 1), amp * jitter(frame, 2)];
}

/** HUD katmanı (tam çözünürlük): sessizlikte kararma, vuruşta flaş + şok halkası. */
export const DropOverlay: React.FC<{ d: DropFrames | null; frame: number }> = ({ d, frame }) => {
  if (!d) return null;
  const inSilence = frame >= d.silenceFrom && frame < d.impact;
  const since = frame - d.impact;
  const flash = since >= 0 && since < 12 ? Math.exp(-since / 2.5) : 0;
  const ring = since >= 0 && since < 16 ? since / 16 : null;
  if (!inSilence && flash === 0 && ring === null) return null;
  // Halka yarıçapı sahne pikseline (3 px) basamaklı: piksel estetiği.
  const r = ring === null ? 0 : Math.round(((1 - (1 - ring) ** 2) * 1300) / SHORT.scale) * SHORT.scale;
  const w = ring === null ? 0 : Math.max(SHORT.scale, Math.round((36 * (1 - ring)) / SHORT.scale) * SHORT.scale);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {inSilence ? <AbsoluteFill style={{ background: HTG.night, opacity: 0.72 }} /> : null}
      {ring !== null ? (
        <svg width={SHORT.width} height={SHORT.height} style={{ position: 'absolute', inset: 0 }}>
          <circle cx={SHORT.width / 2} cy={SHORT.height * 0.45} r={r} fill="none" stroke={HTG.spectrum.coral} strokeWidth={w} opacity={1 - ring} shapeRendering="crispEdges" />
        </svg>
      ) : null}
      {flash > 0 ? <AbsoluteFill style={{ background: HTG.cream, opacity: 0.85 * flash }} /> : null}
    </AbsoluteFill>
  );
};
