/**
 * Tam çözünürlük HUD (1080×1920, keskin): hız rozeti, daktilo soru kartı, parçaya bağlı etiketler,
 * ses yansıması (onomatope), MIX paneli, dikiş sayacı, @HOWTHINGSGROOVE filigranı.
 * Konumlar kare-saf; parça noktaları sahneyle aynı kamera parametreleriyle CPU'da izdüşülür.
 */
import React from 'react';
import * as THREE from 'three';
import { FONT } from './fonts';
import { HTG, SHORT } from './tokens';
import { camPosition, type CamParams } from './camera';
import type { Section, ShortEvent, ShortSpec } from './timeline';
import { beatToFrame } from './timeline';

type V3 = [number, number, number];

/** Dünya noktası → çıktı pikseli (null = kameranın arkasında). */
export function project(cam: CamParams, p: V3): [number, number] | null {
  const c = new THREE.PerspectiveCamera(cam.fov, SHORT.sceneW / SHORT.sceneH, 0.05, 200);
  c.position.set(...camPosition(cam));
  c.lookAt(...cam.target);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  if (v.z > 1) return null;
  return [((v.x + 1) / 2) * SHORT.width, ((1 - v.y) / 2) * SHORT.height];
}

const SAFE = { top: 230, bottom: 1540, side: 64 };

const PauseIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" style={{ display: 'block' }} shapeRendering="crispEdges">
    <rect x="1.5" y="1" width="2.5" height="8" fill={color} />
    <rect x="6" y="1" width="2.5" height="8" fill={color} />
  </svg>
);
const PlayIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 10 10" style={{ display: 'block' }} shapeRendering="crispEdges">
    <polygon points="2,1 9,5 2,9" fill={color} />
  </svg>
);

const Badge: React.FC<{ section: Section; frame: number; spec: ShortSpec }> = ({ section, frame, spec }) => {
  const start = beatToFrame(spec, section.from);
  const pop = Math.max(0, 1 - (frame - start) / 6);
  const slow = section.kind === 'slow';
  const color = section.kind === 'drop' ? HTG.spectrum.coral : section.kind === 'x2' ? HTG.spectrum.yellow : HTG.cream;
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.side,
        top: SAFE.top,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '18px 26px',
        background: 'rgba(11,16,48,0.82)',
        border: `6px solid ${color}`,
        transform: `scale(${1 + 0.25 * pop})`,
        transformOrigin: '0 50%',
      }}
    >
      {slow ? <PauseIcon size={40} color={color} /> : section.kind === 'hook' || section.kind === 'outro' ? <PlayIcon size={40} color={color} /> : null}
      <span style={{ fontFamily: FONT.display, fontSize: 40, color, letterSpacing: 2 }}>{section.badge}</span>
    </div>
  );
};

const Card: React.FC<{ text: string; shown: number; top: number; size: number; color?: string }> = ({ text, shown, top, size, color = HTG.cream }) => (
  <div style={{ position: 'absolute', left: SAFE.side, right: SAFE.side, top, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: 'rgba(11,16,48,0.86)', border: `6px solid ${HTG.cream}`, padding: '26px 30px', maxWidth: 940 }}>
      <span style={{ fontFamily: FONT.display, fontSize: size, lineHeight: 1.45, color, whiteSpace: 'pre-wrap' }}>
        {text.slice(0, shown)}
        <span style={{ opacity: 0 }}>{text.slice(shown)}</span>
      </span>
    </div>
  </div>
);

export interface HudProps {
  spec: ShortSpec;
  frame: number;
  beat: number;
  phase: number;
  section: Section;
  cam: CamParams;
  anchors: Record<string, V3>;
  sounded: ShortEvent[];
  focus: string | null;
  /** parça → 0..1 flaş. */
  flash: (part: string) => number;
}

export const Hud: React.FC<HudProps> = ({ spec, frame, beat, phase, section, cam, anchors, sounded, focus, flash }) => {
  // kareyle karşılaştır: vuruş karesi = beatToFrame (frameToBeat yuvarlamasıyla bir kare kaçmasın)
  const texts = spec.texts.filter((t) => frame >= beatToFrame(spec, t.from) && frame < beatToFrame(spec, t.to));
  const partColor = (id: string): string => {
    const p = spec.parts.find((x) => x.id === id);
    return p ? HTG.stems[p.instrument] : HTG.cream;
  };
  const nodes: React.ReactNode[] = [];
  for (const t of texts) {
    const f0 = beatToFrame(spec, t.from);
    // soru kartı ilk karede tam görünür (hook = akışta ilk okunan kare); diğerleri kare başı 3 harf yazılır
    // etiketler vuruş karesinde tam okunur (K1: ses + tepki + etiket aynı karede)
    const shown = t.style === 'question' || t.style === 'label' ? t.text.length : Math.max(0, Math.floor((frame - f0 + 1) * 3));
    if (t.style === 'question') nodes.push(<Card key={t.id} text={t.text} shown={shown} top={420} size={46} />);
    else if (t.style === 'note') nodes.push(<Card key={t.id} text={t.text} shown={shown} top={1180} size={36} color={HTG.spectrum.yellow} />);
    else if (t.style === 'big') nodes.push(<Card key={t.id} text={t.text} shown={shown} top={460} size={54} color={HTG.spectrum.yellow} />);
    else if (t.style === 'label' && t.part) {
      const a = anchors[t.part];
      const pt = a ? project(cam, a) : null;
      const col = partColor(t.part);
      const boxTop = 1240;
      nodes.push(
        <React.Fragment key={t.id}>
          {pt ? (
            <svg width={SHORT.width} height={SHORT.height} style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={pt[0]} y1={pt[1]} x2={SHORT.width / 2} y2={boxTop} stroke={col} strokeWidth={6} strokeDasharray="18 10" />
              <rect x={pt[0] - 14} y={pt[1] - 14} width={28} height={28} fill="none" stroke={col} strokeWidth={6} />
            </svg>
          ) : null}
          <div style={{ position: 'absolute', left: SAFE.side, right: SAFE.side, top: boxTop, display: 'flex', justifyContent: 'center' }}>
            <div style={{ background: col, padding: '20px 26px', border: `6px solid ${HTG.night}` }}>
              <span style={{ fontFamily: FONT.display, fontSize: 38, lineHeight: 1.4, color: HTG.night }}>{t.text.slice(0, shown)}</span>
            </div>
          </div>
        </React.Fragment>,
      );
    }
  }

  // ses yansıması: odaktaki parçanın (hero'da tüm parçaların) son 10 karedeki çalan olayı
  const onos: React.ReactNode[] = [];
  const seen = new Set<string>();
  for (let i = sounded.length - 1; i >= 0; i--) {
    const e = sounded[i]!;
    if (e.frame > frame) continue;
    const age = frame - e.frame;
    if (age > 10) break;
    if (seen.has(e.part) || (focus && e.part !== focus)) continue;
    seen.add(e.part);
    const part = spec.parts.find((p) => p.id === e.part);
    const a = anchors[e.part];
    const pt = a ? project(cam, a) : null;
    if (!part || !pt) continue;
    const s = age < 3 ? 0.6 + 0.2 * age : 1.2 - 0.02 * age;
    const x = Math.max(160, Math.min(SHORT.width - 160, pt[0] + 150));
    const y = Math.max(SAFE.top + 140, Math.min(SAFE.bottom - 120, pt[1] - 140));
    onos.push(
      <div key={`o-${e.part}`} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(-6deg)`, opacity: age > 7 ? 1 - (age - 7) / 4 : 1 }}>
        <span style={{ fontFamily: FONT.display, fontSize: 64, color: HTG.stems[part.instrument], WebkitTextStroke: `10px ${HTG.night}`, paintOrder: 'stroke' }}>{part.trigger.onomatopoeia}</span>
      </div>,
    );
  }

  return (
    <>
      <Badge section={section} frame={frame} spec={spec} />
      <div style={{ position: 'absolute', right: SAFE.side, top: SAFE.top + 10, fontFamily: FONT.display, fontSize: 30, color: HTG.cream, textAlign: 'right' }}>
        STITCH
        <div style={{ fontSize: 48, color: HTG.spectrum.yellow, marginTop: 10 }}>{String(Math.floor(phase)).padStart(3, '0')}</div>
      </div>
      {nodes}
      {onos}
      {/* MIX paneli */}
      <div style={{ position: 'absolute', left: SAFE.side, right: SAFE.side, top: SAFE.bottom - 120, display: 'flex', justifyContent: 'center', gap: 16 }}>
        {spec.parts.map((p) => {
          const f = flash(p.id);
          const col = HTG.stems[p.instrument];
          return (
            <div key={p.id} style={{ width: 150, padding: '12px 0', textAlign: 'center', border: `5px solid ${col}`, background: f > 0.05 ? col : 'rgba(11,16,48,0.8)' }}>
              <span style={{ fontFamily: FONT.display, fontSize: 20, color: f > 0.05 ? HTG.night : col }}>{p.instrument.toUpperCase()}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', width: '100%', top: SAFE.bottom + 10, textAlign: 'center', fontFamily: FONT.display, fontSize: 30, color: HTG.cream, opacity: 0.7 }}>{HTG.handle}</div>
    </>
  );
};
