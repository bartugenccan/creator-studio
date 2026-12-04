/**
 * Anime Explained PoC 01 · V2 — piksel efektleri. Hepsi tek yardımcı tuvalden geçer:
 * düşük çözünürlük (PX px blok), alfa eşiği (yarı saydam kenar yok), en yakın komşu büyütme,
 * 12 fps basamaklı zaman (retro ara sahne hissi). Gradyan ve vektör daire kullanılmaz.
 * Deterministik: yalnız useCurrentFrame + random(seed).
 */
import React from 'react';
import { random, useCurrentFrame, useVideoConfig } from 'remotion';

export const PX = 6;
/** 30 fps'te 12 fps'e yakın basamak: her 2–3 karede bir güncellenir (2.5 kare ortalama). */
export const step12 = (frame: number) => Math.floor(frame / 2.5);

type Draw = (g: CanvasRenderingContext2D, W: number, H: number, s: number) => void;

export const PixelCanvas: React.FC<{ draw: Draw; active: boolean; threshold?: number; px?: number }> = ({ draw, active, threshold = 110, px = PX }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const W = Math.ceil(width / px);
  const H = Math.ceil(height / px);
  const s = step12(frame);
  React.useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, W, H);
    if (!active) return;
    draw(g, W, H, s);
    const img = g.getImageData(0, 0, W, H);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i]! >= threshold ? 255 : 0;
    g.putImageData(img, 0, 0);
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, width: W * px, height: H * px, imageRendering: 'pixelated' }} />;
};

const rect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const REI = ['#2C6DFF', '#7FD3FF', '#F2FBFF'] as const;

/** Reiatsu sütunu: satır satır tırtıklı genişlikte üç bant (mavi / camgöbeği / beyaz çekirdek) + yükselen alev dilleri. */
export const ReiatsuPillar: React.FC<{ cx: number; groundY: number; from: number; peak: number; to: number }> = ({ cx, groundY, from, peak, to }) => {
  const frame = useCurrentFrame();
  const active = frame >= from && frame <= to;
  const p = frame < peak ? clamp01((frame - from) / Math.max(1, peak - from)) : clamp01((to - frame) / 8);
  return (
    <PixelCanvas
      active={active}
      draw={(g, _W, _H, s) => {
        const X = cx / PX;
        const G = groundY / PX;
        const top = G - (40 + 280 * p);
        for (let y = Math.floor(top); y <= G; y++) {
          const n = random(`rp-${y}-${s}`);
          const base = (6 + 30 * p) * (0.7 + 0.3 * Math.sin(y * 0.35 + s * 0.9)) * (0.85 + 0.3 * n);
          const fade = clamp01((y - top) / 18);
          const hw = base * fade;
          rect(g, X - hw, y, hw * 2, 1, REI[0]);
          rect(g, X - hw * 0.62, y, hw * 1.24, 1, REI[1]);
          rect(g, X - hw * 0.25, y, hw * 0.5, 1, REI[2]);
        }
        for (let k = 0; k < 40; k++) {
          const spd = 3 + random(`rt-v-${k}`) * 4;
          const yy = G - ((s * spd + random(`rt-y-${k}`) * 300) % (60 + 260 * p));
          const xx = X + (random(`rt-x-${k}`) - 0.5) * (30 + 90 * p);
          rect(g, xx, yy, 1, 3 + random(`rt-h-${k}`) * 4, k % 3 ? REI[1] : REI[2]);
        }
      }}
    />
  );
};

const DUST = ['#A87E4E', '#D9B784', '#E8CFA2'] as const;

/** Toz örtüsü: yükselir, karakteri tamamen örter; burst anında yassı halkalara ayrılıp dağılır (Ep58). */
export const DustBurst: React.FC<{ cx: number; cy: number; groundY: number; riseFrom: number; burst: number; ringLife: number; maxRx: number; extra?: [number, number, number][] }> = ({ cx, cy, groundY, riseFrom, burst, ringLife, maxRx, extra = [] }) => {
  const frame = useCurrentFrame();
  const active = frame >= riseFrom && frame <= burst + ringLife + 6;
  return (
    <PixelCanvas
      active={active}
      draw={(g, _W, _H, s) => {
        const rise = clamp01((frame - riseFrom) / Math.max(1, burst - 6 - riseFrom));
        const spread = frame >= burst ? frame - burst : 0;
        const out = clamp01(1 - (frame - burst) / 5);
        const blob = (x: number, y: number, r: number, c: string) => {
          // piksel "daire": satır satır dikdörtgen (vektör yay yok)
          const R = r / PX;
          for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) {
            const half = Math.sqrt(Math.max(0, R * R - dy * dy));
            rect(g, x / PX - half, y / PX + dy, half * 2, 1, c);
          }
        };
        if (frame < burst + 5) {
          for (let k = 0; k < 24; k++) {
            const a = random(`d-a-${k}`) * Math.PI * 2;
            const d = random(`d-d-${k}`);
            const r = (110 + random(`d-r-${k}`) * 90) * rise * (0.6 + 0.4 * out);
            const x = cx + Math.cos(a) * d * 230 + Math.cos(a) * spread * 55 + Math.sin(s * 0.7 + k) * 6;
            const y = cy + Math.sin(a) * d * 250 + (1 - rise) * 160 + Math.sin(a) * spread * 30;
            blob(x + 10, y + 14, r, DUST[0]);
            blob(x, y, r, DUST[1]);
            blob(x - r * 0.25, y - r * 0.3, r * 0.45, DUST[2]);
          }
          // ek bulutlar (ör. kılıç hattı, başın üstü): sert kesmenin hiçbir kenardan görünmemesi için
          extra.forEach(([ex, ey, er], k) => {
            const r = er * rise * (0.6 + 0.4 * out);
            const x = ex + (ex - cx) * spread * 0.08 + Math.sin(s * 0.8 + k) * 5;
            const y = ey + (1 - rise) * 120;
            blob(x + 8, y + 12, r, DUST[0]);
            blob(x, y, r, DUST[1]);
            blob(x - r * 0.25, y - r * 0.3, r * 0.42, DUST[2]);
          });
        }
        if (frame >= burst) {
          [0, 1, 2].forEach((k) => {
            const t = (frame - burst - k * 3) / ringLife;
            if (t < 0 || t > 1) return;
            const rx = (100 + t * (maxRx - 100 - k * 30)) / PX;
            const ry = rx * 0.3;
            const yc = (groundY - 110) / PX;
            const thick = Math.max(1, 3 - k);
            for (let i = 0; i < 160; i++) {
              const a = (i / 160) * Math.PI * 2;
              rect(g, cx / PX + Math.cos(a) * rx, yc + Math.sin(a) * ry, thick, thick, DUST[(k + 1) % 3]!);
            }
          });
        }
      }}
    />
  );
};

/** Gücün yoğunlaşması: halkadan kılıç çizgisine akan reiatsu parçacıkları (12 fps basamak). */
export const Converge: React.FC<{ from: number; to: number; cx: number; cy: number; line: [number, number, number, number] }> = ({ from, to, cx, cy, line }) => {
  const frame = useCurrentFrame();
  const active = frame >= from && frame <= to;
  return (
    <PixelCanvas
      active={active}
      draw={(g) => {
        const dur = Math.max(1, to - from);
        for (let k = 0; k < 70; k++) {
          const delay = random(`cv-d-${k}`) * 0.55;
          const t = clamp01(((frame - from) / dur - delay) / 0.45);
          if (t <= 0 || t >= 1) continue;
          const e = 1 - (1 - t) ** 2;
          const a = random(`cv-a-${k}`) * Math.PI * 2;
          const R = 300 + random(`cv-r-${k}`) * 160;
          const u = random(`cv-u-${k}`);
          const tx = line[0] + (line[2] - line[0]) * u;
          const ty = line[1] + (line[3] - line[1]) * u;
          const x = (cx + Math.cos(a) * R) * (1 - e) + tx * e;
          const y = (cy + Math.sin(a) * R * 0.8) * (1 - e) + ty * e;
          rect(g, x / PX, y / PX, 2, 2, k % 4 ? REI[1] : REI[2]);
        }
      }}
    />
  );
};

/** Senbonzakura yaprakları: mode 'drift' (ortam), 'gather' (Byakuya'nın etrafında toplanır), 'scatter' (dağılır). */
export const Petals: React.FC<{ cx: number; cy: number; gatherFrom: number; scatterAt: number; n?: number }> = ({ cx, cy, gatherFrom, scatterAt, n = 22 }) => {
  const frame = useCurrentFrame();
  return (
    <PixelCanvas
      active
      threshold={1}
      draw={(g, _W, _H, s) => {
        const gather = clamp01((frame - gatherFrom) / 40) * (frame < scatterAt ? 1 : 0);
        const scat = frame >= scatterAt ? (frame - scatterAt) : 0;
        for (let k = 0; k < n; k++) {
          const r0 = random(`pt-r-${k}`);
          const a = random(`pt-a-${k}`) * Math.PI * 2 + s * (0.03 + random(`pt-s-${k}`) * 0.02) * (1 + gather * 1.5);
          const R = (170 + r0 * 110) * (1 - 0.45 * gather) + scat * (18 + r0 * 14);
          const x = cx + Math.cos(a) * R + scat * 6;
          const y = cy + Math.sin(a * 1.3) * (200 + r0 * 60) * (1 - 0.3 * gather) - scat * 4;
          rect(g, x / PX, y / PX, 1, 2, k % 3 ? '#F6B8D2' : '#FFDDEB');
        }
      }}
    />
  );
};

/** Varış tozu: gırtlak pozunda belirdiği yerde kısa, alçak piksel toz. */
export const Kick: React.FC<{ x: number; groundY: number; at: number }> = ({ x, groundY, at }) => {
  const frame = useCurrentFrame();
  const active = frame >= at && frame < at + 14;
  return (
    <PixelCanvas
      active={active}
      draw={(g) => {
        const t = (frame - at) / 14;
        for (let k = 0; k < 18; k++) {
          const dir = k % 2 ? 1 : -1;
          const xx = x + dir * (20 + t * (80 + random(`kk-${k}`) * 120));
          const yy = groundY - 6 - random(`ky-${k}`) * 40 * (1 - t);
          rect(g, xx / PX, yy / PX, 2, 1, DUST[k % 3]!);
        }
      }}
    />
  );
};
