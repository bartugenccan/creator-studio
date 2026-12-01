/**
 * Gerçek görsel katmanları (P2b revizyonu, 2026-11-29). Yeni bir altyapı değil: mevcut bloklar bu iki parçayla
 * fotoğraf, özgün üretilmiş görsel, sinematik arka plan, saydam ürün kesiti ve izinli görüntüyle birleşir.
 *  - MediaFill: tam kare görüntü/video zemini + okunurluk perdesi (scrim) + yavaş, deterministik itme.
 *  - Cutout: saydam PNG (ürün kesiti) — ön katman nesnesi olarak (DepthHeadline, SideBySide, PriceTag).
 * `src` public dizinine görelidir (staticFile). Repo public/ yalnız fontları taşır; medya MEDIA_DIR'den
 * render anında `--public-dir` ile verilir (render_kit.py hazırlık dizini kurar). Hak durumu manifestte izlenir;
 * montajda yalnız VERIFIED dosya kullanılır — bu bileşen hak denetimi yapmaz.
 */
import React from 'react';
import { Img, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { P } from '../tokens';
import { lerp, useMotion } from './motion';

export type MediaRef = {
  src: string;
  kind?: 'image' | 'video';
  /** object-fit (varsayılan cover). */
  fit?: 'cover' | 'contain';
  /** object-position, ör. "60% 40%". */
  position?: string;
  /** Video başlangıcı (kare). */
  startFrom?: number;
};

export type BackdropMedia = MediaRef & {
  /** Okunurluk perdesi: ink (açık metin için), paper (koyu metin için) ya da none. Varsayılan block surface'i. */
  scrim?: 'ink' | 'paper' | 'none';
  /** Perde yoğunluğu 0..1 (varsayılan 0.5). */
  scrimOpacity?: number;
  /** Blok boyunca ölçek artışı (0.06 = %6 itme). Varsayılan 0.04. */
  push?: number;
  /** px bulanıklık (metin ağırlıklı sahnelerde arka planı geriye iter). */
  blur?: number;
};

export type CutoutRef = {
  /** Saydam PNG/WebP. */
  src: string;
  /** Genişlik: metin boyutuna göre çarpan (DepthHeadline) ya da px (diğerleri). */
  width?: number;
  /** Yere düşen gölge (varsayılan true). */
  shadow?: boolean;
};

const isRemote = (s: string) => /^(https?:|data:|blob:)/.test(s);
export const mediaSrc = (s: string): string => (isRemote(s) ? s : staticFile(s.replace(/^\/+/, '')));

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const MediaFill: React.FC<{ media: BackdropMedia; duration: number; surface: 'ink' | 'paper' }> = ({ media, duration, surface }) => {
  const f = useCurrentFrame();
  const { progInOut } = useMotion();
  const t = progInOut(f, 0, Math.max(1, duration));
  const scale = lerp(t, 1, 1 + (media.push ?? 0.04));
  const style: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: media.fit ?? 'cover',
    objectPosition: media.position ?? '50% 50%',
    transform: `scale(${scale})`,
    filter: media.blur ? `blur(${media.blur}px)` : undefined,
  };
  const scrim = media.scrim ?? surface;
  const a = media.scrimOpacity ?? 0.5;
  const base = scrim === 'paper' ? P.paper : P.ink;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: base }}>
      {media.kind === 'video' ? (
        <OffthreadVideo src={mediaSrc(media.src)} startFrom={media.startFrom} muted style={style} />
      ) : (
        <Img src={mediaSrc(media.src)} style={style} />
      )}
      {scrim === 'none' ? null : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            // Düz perde + kenar kararması: metin güvenli alanda okunur, görselin merkezi nefes alır.
            background: `radial-gradient(ellipse at 50% 45%, ${rgba(base, a * 0.55)} 0%, ${rgba(base, a)} 70%, ${rgba(base, Math.min(1, a * 1.35))} 100%)`,
          }}
        />
      )}
    </div>
  );
};

/** Saydam ürün kesiti. Gölge ink zeminde koyu ve yumuşak, paper zeminde hafif (iki katman: temas + ortam). */
export const Cutout: React.FC<{ cut: CutoutRef; widthPx: number; surface: 'ink' | 'paper'; style?: React.CSSProperties }> = ({ cut, widthPx, surface, style }) => {
  const s = cut.shadow ?? true;
  const k = surface === 'ink' ? 1 : 0.45;
  return (
    <Img
      src={mediaSrc(cut.src)}
      style={{
        width: widthPx,
        height: 'auto',
        display: 'block',
        filter: s ? `drop-shadow(0 ${widthPx * 0.02}px ${widthPx * 0.02}px rgba(0,0,0,${0.5 * k})) drop-shadow(0 ${widthPx * 0.08}px ${widthPx * 0.09}px rgba(0,0,0,${0.45 * k}))` : undefined,
        ...style,
      }}
    />
  );
};
