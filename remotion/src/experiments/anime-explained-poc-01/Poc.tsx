/**
 * Anime Explained PoC 01 — "Tensa Zangetsu" 15 sn dikey kesit (izole deney).
 * Deterministik: yalnız useCurrentFrame + random(seed). Sprite'lar en yakın komşu ile ölçeklenir.
 * Orijinal anime görüntüsü/sesi/müziği kullanılmaz; ses = kullanıcının onaylı ElevenLabs anlatımı.
 */
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, cancelRender, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { type Word, toFrame } from '../../shared/timing';
import { BYAKUYA_FOOT_X, CUE, DASH_PX, FX, GROUND_Y, ICHIGO_FOOT_X, SCALE, type SpriteName, spriteBox } from './layout';

export type PocProps = { words: Word[]; audioSeconds: number; previewLabel?: string };

const PIX: React.CSSProperties = { imageRendering: 'pixelated', position: 'absolute' };
const FONT = 'AEPixel';
const ORANGE = '#FF9A3C';
const REIATSU = '#8FDcFF';
const DUST = ['#D9B784', '#C49A62', '#E8CFA2'];

const usePixelFont = () => {
  const [h] = useState(() => delayRender('pixel font'));
  useEffect(() => {
    new FontFace(FONT, `url("${staticFile('fonts/pressstart2p/PressStart2P-Regular.ttf')}")`)
      .load()
      .then((f) => { document.fonts.add(f); continueRender(h); })
      .catch((e) => cancelRender(e));
  }, [h]);
};

/** 4 karelik idle, 6 fps (30 fps'te kare başına 5 video karesi). */
const Sprite: React.FC<{ name: SpriteName; footX: number; phase?: number; style?: React.CSSProperties }> = ({ name, footX, phase = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const i = (Math.floor((frame * 6) / fps) + phase) % 4;
  const b = spriteBox(name, footX);
  return <Img src={staticFile(`aepoc/idle/${name}_f${i}.png`)} style={{ ...PIX, left: b.left, top: b.top, width: b.w, height: b.h, ...style }} />;
};

/** Byakuya'nın etrafında süzülen az sayıda Senbonzakura parçacığı (yalnız ortam; saldırı yok). */
const Petals: React.FC = () => {
  const frame = useCurrentFrame();
  const n = 14;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const r0 = random(`petal-r-${k}`), a0 = random(`petal-a-${k}`) * Math.PI * 2, sp = 0.012 + random(`petal-s-${k}`) * 0.01;
        const a = a0 + frame * sp;
        const x = Math.round(BYAKUYA_FOOT_X - 90 + Math.cos(a) * (150 + r0 * 90));
        const y = Math.round(GROUND_Y - 330 + Math.sin(a * 1.3) * (180 + r0 * 60));
        const s = random(`petal-z-${k}`) > 0.5 ? 6 : 4;
        return <div key={k} style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.5, background: k % 3 ? '#F6B8D2' : '#FFDDEB', opacity: 0.85 }} />;
      })}
    </>
  );
};

/** Havada yavaş kayan toz zerreleri (ortam hareketi). */
const Motes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 18 }, (_, k) => {
        const x = Math.round((random(`m-x-${k}`) * 1200 + frame * (0.4 + random(`m-v-${k}`) * 0.6)) % 1180) - 50;
        const y = Math.round(GROUND_Y - 40 - random(`m-y-${k}`) * 260 + Math.sin(frame / 40 + k) * 6);
        return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 4, height: 4, background: '#F1DDB5', opacity: 0.55 }} />;
      })}
    </>
  );
};

/** Reiatsu sütunu: piksel basamaklı titreşim, mavi (anime renklendirmesi). */
const Reiatsu: React.FC<{ from: number; to: number; footX: number }> = ({ from, to, footX }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const p = interpolate(frame, [from, from + 10, to - 12, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const flick = (Math.floor(frame / 2) % 2) * 0.12;
  const w = Math.round(260 + p * 220);
  return (
    <>
      <div style={{ position: 'absolute', left: footX - 60 - w / 2, top: 0, width: w, height: GROUND_Y, background: `linear-gradient(90deg, transparent, ${REIATSU} 30%, #FFFFFF 50%, ${REIATSU} 70%, transparent)`, opacity: (0.55 + flick) * p }} />
      {Array.from({ length: 26 }, (_, k) => {
        const x = Math.round(footX - 60 + (random(`ra-x-${k}`) - 0.5) * w * 1.1);
        const y = Math.round(GROUND_Y - ((frame - from) * (14 + random(`ra-v-${k}`) * 18) + random(`ra-y-${k}`) * 900) % 1100);
        return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 8, height: 20, background: '#E9F8FF', opacity: 0.9 * p }} />;
      })}
    </>
  );
};

/** Toz bulutu (piksel): 6 px bloklu düşük çözünürlüklü tuvale çizilir, alfa eşiklenir, en yakın komşu ile büyütülür.
 *  Yükselir, sprite'ı ve kılıcı tamamen örter; "Tensa"da eş merkezli halkalara ayrılıp dağılır (Ep58). */
const DUST_PX = 6;
const DustCover: React.FC<{ riseFrom: number; burst: number; cx: number; cy: number }> = ({ riseFrom, burst, cx, cy }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const ringLife = toFrame(FX.ringLife, fps);
  const active = frame >= riseFrom && frame <= burst + ringLife + 6;
  const W = Math.ceil(width / DUST_PX), H = Math.ceil(height / DUST_PX);
  React.useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.clearRect(0, 0, W, H);
    if (!active) return;
    const rise = interpolate(frame, [riseFrom, burst - 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const spread = frame >= burst ? (frame - burst) : 0;
    const out = interpolate(frame, [burst, burst + 5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const circle = (x: number, y: number, r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(x / DUST_PX, y / DUST_PX, r / DUST_PX, 0, Math.PI * 2); g.fill(); };
    if (out > 0) {
      const puffs = Array.from({ length: 26 }, (_, k) => {
        const a = random(`d-a-${k}`) * Math.PI * 2, d = random(`d-d-${k}`);
        const r = (100 + random(`d-r-${k}`) * 90) * rise * (0.6 + 0.4 * out) * (k < 4 ? 0.55 : 1);
        const ex = k < 4 ? 230 + k * 28 : 0; // kılıç ucu tarafı (Byakuya'ya taşmaz)
        const x = cx + ex + Math.cos(a) * d * (k < 4 ? 60 : 240) + Math.cos(a) * spread * 55;
        const y = cy + Math.sin(a) * d * 250 + (1 - rise) * 160 + Math.sin(a) * spread * 30;
        return { x, y, r };
      });
      for (const q of puffs) circle(q.x + 10, q.y + 14, q.r, '#A87E4E');
      for (const q of puffs) circle(q.x, q.y, q.r, DUST[0]!);
      for (const q of puffs) circle(q.x - q.r * 0.25, q.y - q.r * 0.3, q.r * 0.45, DUST[2]!);
    }
    if (frame >= burst) {
      g.lineWidth = 2;
      [0, 1, 2].forEach((k) => {
        const t = (frame - burst - k * 3) / ringLife;
        if (t < 0 || t > 1) return;
        const rx = 100 + t * (300 + k * 60); // Byakuya'ya ulaşmaz
        g.strokeStyle = DUST[k]!;
        g.lineWidth = Math.max(1, 3 - k);
        g.beginPath(); g.ellipse(cx / DUST_PX, (GROUND_Y - 120) / DUST_PX, rx / DUST_PX, (rx * 0.32) / DUST_PX, 0, 0, Math.PI * 2); g.stroke();
      });
    }
    // alfa eşiği: yarı saydam kenar kalmaz (piksel görünüm)
    const img = g.getImageData(0, 0, W, H);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i]! >= 110 ? 255 : 0;
    g.putImageData(img, 0, 0);
  }, [frame, active, riseFrom, burst, cx, cy, W, H, ringLife]);
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, width: W * DUST_PX, height: H * DUST_PX, imageRendering: 'pixelated' }} />;
};

/** Karşılaştırma: Zangetsu'nun silik hayaleti, Bankai kılıcının üstünde (aynı el çapası). */
const Ghost: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const p = interpolate(frame, [from, from + 6, to - 8, to], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const blink = frame < from + 12 ? (Math.floor((frame - from) / 3) % 2 ? 0.4 : 1) : 1;
  // Kabzayı Bankai elinin tutuşuna hizala: shikai tutuşu (108,226) → Bankai tutuşu (193,196), kaynak piksel.
  const b = spriteBox('ichigo-shikai', ICHIGO_FOOT_X);
  const k = spriteBox('ichigo-bankai', ICHIGO_FOOT_X);
  const dx = Math.round(k.left + 193 * SCALE - (b.left + 108 * SCALE));
  const dy = Math.round(k.top + 196 * SCALE - (b.top + 226 * SCALE));
  return <Img src={staticFile('aepoc/shikai-blade.png')} style={{ ...PIX, left: b.left + dx, top: b.top + dy, width: b.w, height: b.h, opacity: 0.5 * p * blink, filter: 'grayscale(1) brightness(2.2)' }} />;
};

const Label: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <div style={{ fontFamily: FONT, fontSize: 24, lineHeight: '34px', color: '#FFFFFF', textShadow: '3px 3px 0 #000', display: 'flex', alignItems: 'center', gap: 14 }}>
    <div style={{ width: 22, height: 22, background: color, border: '3px solid #000' }} />
    {children}
  </div>
);

/** Kelime zamanlı altyazı: ≤4 kelimelik öbek, söylenen kelime turuncu. Güvenli alan: gökyüzü bandı. */
const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 4 || /[.?!]$/.test(w.w)) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  const idx = chunks.findIndex((c, i) => t >= c[0]!.start - 0.05 && t < (chunks[i + 1]?.[0]!.start ?? c[c.length - 1]!.end + 0.6) - 0.05);
  const c = chunks[idx];
  if (!c || t > c[c.length - 1]!.end + 0.6) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 430, textAlign: 'center', fontFamily: FONT, fontSize: 46, lineHeight: '70px', color: '#FFFFFF', textShadow: '4px 4px 0 #0A0A14, -2px -2px 0 #0A0A14, 2px -2px 0 #0A0A14, -2px 2px 0 #0A0A14' }}>
      {c.map((w, i) => (
        <span key={i} style={{ color: t >= w.start && t < (c[i + 1]?.start ?? w.end + 0.15) ? ORANGE : '#FFFFFF' }}>{w.w}{i < c.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
};

export const AnimeExplainedPoc01: React.FC<PocProps> = ({ words, previewLabel }) => {
  usePixelFont();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (i: number) => toFrame(words[i]!.start, fps);
  const endAt = (i: number) => toFrame(words[i]!.end, fps);

  const burst = at(CUE.tensa);
  const swap = burst - toFrame(FX.swapBeforeTensa, fps);
  const riseFrom = swap - toFrame(FX.dustRise, fps);
  const reiFrom = endAt(CUE.hookEnd) - toFrame(FX.reiatsuLead, fps) - 6;
  const cmpFrom = at(CUE.compareFrom), cmpTo = endAt(CUE.compareTo) + 6;
  const dash0 = at(CUE.closed), dash1 = dash0 + toFrame(FX.dashDur, fps);

  const dashP = interpolate(frame, [dash0, dash1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3 });
  const ichigoX = Math.round(ICHIGO_FOOT_X + DASH_PX * dashP);
  const shake = frame >= dash1 && frame < dash1 + 6 ? Math.round((random(`sh-${frame}`) - 0.5) * 6) : 0;
  const isBankai = frame >= swap;
  const ghostTrail = isBankai && frame >= dash0 && frame < dash1 + 14
    ? [3, 6, 9].map((lag, k) => {
        const p = interpolate(frame - lag, [dash0, dash1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3 });
        const fade = interpolate(frame, [dash1, dash1 + 14], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        if (p <= 0 || p >= dashP) return null;
        return <Sprite key={lag} name="ichigo-bankai" footX={Math.round(ICHIGO_FOOT_X + DASH_PX * p)} style={{ opacity: (0.5 - k * 0.13) * fade, filter: 'brightness(0.35) sepia(1) hue-rotate(180deg) saturate(3)' }} />;
      })
    : null;
  const cmpO = interpolate(frame, [cmpFrom + 4, cmpFrom + 12, cmpTo - 8, cmpTo], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const qO = interpolate(frame, [at(CUE.byakuya), at(CUE.byakuya) + 6, endAt(CUE.byakuyaEnd) + 6, endAt(CUE.byakuyaEnd) + 12], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: '#1B4FD8', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <Img src={staticFile('aepoc/sokyoku-background.png')} style={{ ...PIX, left: -10, top: -18, width: 1100, height: 1955, objectFit: 'cover' }} />
        <Motes />
        <Reiatsu from={reiFrom} to={burst + 18} footX={ICHIGO_FOOT_X} />
        <Sprite name="byakuya" footX={BYAKUYA_FOOT_X} phase={2} />
        <Petals />
        {ghostTrail}
        {isBankai ? <Sprite name="ichigo-bankai" footX={ichigoX} /> : <Sprite name="ichigo-shikai" footX={ICHIGO_FOOT_X} />}
        <Ghost from={cmpFrom} to={cmpTo} />
        <DustCover riseFrom={riseFrom} burst={burst} cx={ICHIGO_FOOT_X - 40} cy={GROUND_Y - 300} />
        {frame >= dash0 && frame < dash1 + 4
          ? Array.from({ length: 7 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: ICHIGO_FOOT_X - 260 + Math.round(random(`sl-x-${k}`) * 200), top: GROUND_Y - 520 + k * 66, width: 260 + Math.round(random(`sl-w-${k}`) * 260), height: 6, background: '#FFFFFF', opacity: 0.7 }} />
            ))
          : null}
      </AbsoluteFill>

      {/* Bağlam künyesi */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FONT, fontSize: 24, color: '#FFFFFF', opacity: 0.85, textShadow: '3px 3px 0 #0A0A14' }}>
        BLEACH · EPISODE 58
      </div>

      {/* Karşılaştırma etiketleri (uçurum bandında, yüz ve kılıçların dışında) */}
      <div style={{ position: 'absolute', left: 70, top: 1470, padding: '18px 26px', background: 'rgba(10,10,20,0.72)', opacity: cmpO, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Label color="#E6E6F0">SHIKAI · ZANGETSU (ghost)</Label>
        <Label color="#1A1A24">BANKAI · TENSA ZANGETSU</Label>
      </div>

      {/* Byakuya'nın inanmaması: başının üstünde tek işaret (alıntı uydurulmaz) */}
      <div style={{ position: 'absolute', left: BYAKUYA_FOOT_X - 120, top: GROUND_Y - 640, fontFamily: FONT, fontSize: 64, color: '#FFFFFF', opacity: qO, textShadow: '5px 5px 0 #0A0A14' }}>?</div>

      <Captions words={words} />
      {previewLabel ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT, fontSize: 22, color: '#FFE45C', textShadow: '3px 3px 0 #000' }}>{previewLabel}</div>
      ) : null}
      <Audio src={staticFile('aepoc/narration.wav')} />
    </AbsoluteFill>
  );
};
