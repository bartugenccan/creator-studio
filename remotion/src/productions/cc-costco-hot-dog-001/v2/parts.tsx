/**
 * cc-costco-hot-dog-001 · V2 test render parts (outside production gates). Hand-choreographed scene pieces:
 * the price tag with rolling digits, conveyor, cost bar, business grid, waveform, member card, mini icons.
 * All drawn by us in SVG/CSS; the cutouts are representative 3D renders, not Costco photos.
 */
import React, { createContext, useContext, useRef } from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { FONT } from '../../../cost-culture/fonts';
import { LimeFocus, monoStyle, useLayoutProbe } from '../../../cost-culture/kit/Frame';
import { TagShape } from '../../../cost-culture/kit/objects';
import { P, type Surface } from '../../../cost-culture/tokens';

/** Scene context: absolute start frame, nominal (cut) length; the scene sequence may run a little longer under the next scene's entrance. */
export type SceneInfo = { abs0: number; cut: number; surface: Surface };
export const SceneCtx = createContext<SceneInfo>({ abs0: 0, cut: 1e9, surface: 'ink' });

/**
 * Probed text group: everything with `data-cc-tok` inside it is measured by `cs qc visual` rules.
 * Tokens stay mounted (reveals by opacity/transform) so the layout signature does not change within a key.
 * The group unmounts after the scene's nominal cut, so it never collides with the next scene's text.
 */
export const PText: React.FC<{ block: string; k?: string; surface?: Surface; onMedia?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  block,
  k = '-',
  surface,
  onMedia,
  style,
  children,
}) => {
  const sc = useContext(SceneCtx);
  const f = useCurrentFrame();
  const ref = useRef<HTMLDivElement>(null);
  const live = f < sc.cut;
  useLayoutProbe(ref, block, sc.abs0 + f, k, { surface: surface ?? sc.surface, onMedia });
  if (!live) return null;
  return (
    <div ref={ref} style={{ position: 'absolute', ...style }}>
      {children}
    </div>
  );
};

export const Tok: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div data-cc-tok="" style={style}>
    {children}
  </div>
);

export const cutout = (name: string) => staticFile(`cutouts/${name}.png`);

export const CutImg: React.FC<{ name: string; w: number; style?: React.CSSProperties }> = ({ name, w, style }) => (
  <Img src={cutout(name)} style={{ position: 'absolute', width: w, height: 'auto', ...style }} />
);

/** Price text: fixed "$1.50", rolling digits, or the unknown "$?.??". Monospace keeps the width constant. */
export const priceText = (mode: 'fixed' | 'roll' | 'unknown', f: number): string => {
  if (mode === 'fixed') return '$1.50';
  if (mode === 'unknown') return '$?.??';
  const d = (k: number) => (Math.floor(f / 2) * (3 + k * 2) + k * 7) % 10;
  return `$${(d(0) % 8) + 2}.${d(1)}${d(2)}`;
};

/**
 * Rolling digits as moving vertical strips. The offset is never digit-aligned, so no single frame shows a
 * readable price (the "higher price" is never named, C10).
 */
const RollText: React.FC<{ size: number; f: number }> = ({ size, f }) => {
  const lh = size * 1.15;
  const col = (k: number) => {
    const off = (f * (3 + k) + 0.45 + k * 0.05) % 10;
    return (
      <span key={k} style={{ display: 'inline-block', width: '1ch', height: lh, overflow: 'hidden', verticalAlign: 'top' }}>
        <span style={{ display: 'block', transform: `translateY(${-off * lh}px)`, lineHeight: `${lh}px` }}>
          {'01234567890'.split('').map((d, i) => (
            <span key={i} style={{ display: 'block', height: lh }}>
              {d}
            </span>
          ))}
        </span>
      </span>
    );
  };
  return (
    <span style={{ display: 'inline-flex', lineHeight: `${lh}px`, height: lh }}>
      $<span style={{ filter: 'blur(3.5px)', display: 'inline-flex' }}>{col(0)}</span>.<span style={{ filter: 'blur(3.5px)', display: 'inline-flex' }}>{col(1)}{col(2)}</span>
    </span>
  );
};

/** Tag with price; `band` draws the single lime focus behind the price (paper-filled tag). */
export const PriceTag: React.FC<{
  w: number;
  mode?: 'fixed' | 'roll' | 'unknown';
  band?: number;
  fill?: string;
  jitter?: number;
  style?: React.CSSProperties;
}> = ({ w, mode = 'fixed', band = 0, fill = P.paper, jitter = 0, style }) => {
  const f = useCurrentFrame();
  const h = w * 0.56;
  const size = Math.round((w - h * 0.5 * 1.1 - w * 0.06) / 3.15);
  const txt = priceText(mode, f);
  const dy = mode === 'roll' ? ((f % 2) - 0.5) * size * 0.08 * (1 + jitter) : 0;
  return (
    <TagShape w={w} fill={fill} stroke={P.ink} style={{ position: 'absolute', ...style }}>
      <div style={{ ...monoStyle(size, P.ink), fontWeight: 600, transform: `translateY(${dy}px)`, filter: mode === 'roll' ? 'blur(1.2px)' : undefined }}>
        {mode === 'roll' ? (
          <RollText size={size} f={f} />
        ) : band > 0 ? (
          <LimeFocus surface="paper" size={size} progress={band}>
            {txt}
          </LimeFocus>
        ) : (
          txt
        )}
      </div>
    </TagShape>
  );
};

/** Procedural conveyor belt: moving slats + rollers. */
export const Belt: React.FC<{ x: number; y: number; w: number; h: number; speed: number; dim?: number }> = ({ x, y, w, h, speed, dim = 1 }) => {
  const f = useCurrentFrame();
  const off = (f * speed) % 64;
  const r = h * 0.42;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: dim }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: h / 2,
          backgroundColor: '#26231F',
          backgroundImage: `repeating-linear-gradient(90deg, #3A3530 0 6px, #26231F 6px 64px)`,
          backgroundPosition: `${off}px 0`,
          boxShadow: 'inset 0 6px 14px rgba(0,0,0,0.6), 0 18px 40px rgba(0,0,0,0.5)',
        }}
      />
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: h / 2 - r,
            left: i === 0 ? h / 2 - r : w - h / 2 - r,
            width: r * 2,
            height: r * 2,
            borderRadius: r,
            border: `4px solid ${P.ash}`,
            boxSizing: 'border-box',
            transform: `rotate(${f * speed * 3}deg)`,
            background: `conic-gradient(${P.ash} 0 8%, transparent 8% 50%, ${P.ash} 50% 58%, transparent 58%)`,
          }}
        />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: h, height: 10, backgroundColor: '#100E0C' }} />
    </div>
  );
};

/** Sound-wave strip (earnings call). Deterministic pseudo-noise. */
export const Waveform: React.FC<{ x: number; y: number; w: number; h: number; bars: number; color: string; level: number }> = ({ x, y, w, h, bars, color, level }) => {
  const f = useCurrentFrame();
  const bw = w / bars;
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={w} height={h}>
      {Array.from({ length: bars }, (_, i) => {
        const a = 0.5 + 0.5 * Math.sin(i * 0.9 + f * 0.31) * Math.sin(i * 0.37 + f * 0.13);
        const env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.21 + f * 0.05));
        const bh = Math.max(6, h * a * env * level);
        return <rect key={i} x={i * bw + bw * 0.2} y={(h - bh) / 2} width={bw * 0.6} height={bh} rx={bw * 0.3} fill={color} />;
      })}
    </svg>
  );
};

/** Mini line icons for the brief recap rows (no data, pictograms only). */
export const MiniIcon: React.FC<{ kind: 'factory' | 'coins' | 'card' | 'heart'; size: number; color: string }> = ({ kind, size, color }) => {
  const s = size;
  const st = { fill: 'none', stroke: color, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <svg width={s} height={s} viewBox="0 0 56 56">
      {kind === 'factory' && <path {...st} d="M6 50 V26 L18 34 V26 L30 34 V14 H40 V50 Z M6 50 H50 V22 H44" />}
      {kind === 'coins' && (
        <>
          <ellipse {...st} cx="22" cy="20" rx="14" ry="6" />
          <path {...st} d="M8 20 V30 C8 34 36 34 36 30 V20" />
          <ellipse {...st} cx="34" cy="38" rx="14" ry="6" />
          <path {...st} d="M20 38 V46 C20 50 48 50 48 46 V38" />
        </>
      )}
      {kind === 'card' && (
        <>
          <rect {...st} x="5" y="12" width="46" height="32" rx="5" />
          <path {...st} d="M5 22 H51 M12 36 H24" />
        </>
      )}
      {kind === 'heart' && <path {...st} d="M28 47 C10 34 6 26 8 18 C11 9 23 9 28 18 C33 9 45 9 48 18 C50 26 46 34 28 47 Z" />}
    </svg>
  );
};

export const serifStyle = (size: number, color: string, italic = true): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontStyle: italic ? 'italic' : 'normal',
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1,
  color,
  whiteSpace: 'nowrap',
});
