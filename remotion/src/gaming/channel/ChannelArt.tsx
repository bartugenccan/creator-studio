/**
 * Press Start Theory kanal görselleri (EP, 2026-11-26; prodüksiyon dışı, kanal düzeyi).
 * Ölçüler [resmi, support.google.com/youtube/answer/10456525, 2026-11-26]:
 * - Profil resmi: 98×98'de görünür, daire kırpılır. Burada 800×800 üretilir (öneri boyutu resmi sayfada yok [belirsiz]).
 * - Banner: en az 2048×1152 (16:9); önerilen 2560×1440; ≤6 MB. Metin/logo güvenli alanı en küçük boyutta 1235×338,
 *   2560×1440'ta oranla ≈ 1544×423, ortada. Bu alanın dışı yalnız masaüstü/TV'de görünür; orada yalnız süs vardır.
 * Marka: G-C palet, F-1 yazı tipleri, U-3 sinematik minimal. Kırmızı (signal) küçük metinde kullanılmaz; yalnız piksel karede.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FONT } from '../fonts';
import { FontLoader } from '../FontLoader';
import { GAMING } from '../tokens';
import { withAlpha } from '../../shared/color';

const P = GAMING.palette;

export const PROFILE = { width: 800, height: 800 } as const;
export const BANNER = { width: 2560, height: 1440 } as const;
/** 1235×338 @ 2048 genişliği → 2560 genişliğine oranlanır (×1.25). */
export const BANNER_SAFE = { width: Math.round(1235 * 1.25), height: Math.round(338 * 1.25) } as const;

export const CHANNEL_TEXT = {
  name: 'PRESS START THEORY',
  label: 'PRESS START',
  tagline: 'Why games feel the way they do.',
} as const;

const Backdrop: React.FC<{ glow: number }> = ({ glow }) => (
  <AbsoluteFill
    style={{
      backgroundColor: P.background,
      backgroundImage: `radial-gradient(ellipse at 50% 50%, ${withAlpha(P.text, glow)} 0%, ${withAlpha(P.text, 0)} 62%)`,
    }}
  />
);

/** Piksel "imleç" karesi: PRESS START ekranındaki yanıp sönen imleç. Marka işaretinin tek renkli öğesi. */
const Cursor: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{ width: size, height: size, backgroundColor: P.signal, flexShrink: 0, ...style }} />
);

// ---------- Profil resmi ----------

export type ProfileVariant = 'A' | 'B';
export type ProfileProps = { variant: ProfileVariant };
export const profileDefaultProps: ProfileProps = { variant: 'A' };

/**
 * A: "PST" monogramı + kırmızı imleç karesi (sağ altta, satır tabanında).
 * B: tek büyük "P" + kırmızı imleç karesi. 98 px'te en okunaklı olanı.
 * İçerik çapı ≈ %70 daire içinde kalır (daire kırpma güvenli).
 */
export const ChannelProfile: React.FC<ProfileProps> = ({ variant }) => {
  const mono = variant === 'A' ? 'PST' : 'P';
  const size = variant === 'A' ? 400 : 600;
  const cursor = variant === 'A' ? 62 : 92;
  return (
    <FontLoader>
      <Backdrop glow={0.07} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', transform: `translate(${variant === 'A' ? 0 : -11}px, ${variant === 'A' ? 14 : 22}px)` }}>
          <div style={{ fontFamily: FONT.title, fontSize: size, lineHeight: 0.74, color: P.text, letterSpacing: variant === 'A' ? '0.02em' : 0 }}>
            {mono}
          </div>
          {/* Kare tabanı harf tabanına hizalı (Bebas satır kutusu tabanın altında boşluk bırakır; render'da ölçüldü). */}
          <Cursor size={cursor} style={{ marginLeft: variant === 'A' ? 14 : 22, marginBottom: variant === 'A' ? 27 : 41 }} />
        </div>
      </AbsoluteFill>
    </FontLoader>
  );
};

/** İnceleme: daire maskesi + 98 px küçültme yan yana (yalnız EP/kullanıcı kontrolü; yüklenmez). */
export const ChannelProfilePreview: React.FC<ProfileProps> = (props) => (
  <AbsoluteFill style={{ backgroundColor: '#272727' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 800, height: 800, borderRadius: '50%', overflow: 'hidden' }}>
      <ChannelProfile {...props} />
    </div>
  </AbsoluteFill>
);

// ---------- Banner ----------

export type BannerProps = { guides: boolean };
export const bannerDefaultProps: BannerProps = { guides: false };

const Hairline: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div
    style={{
      height: 2,
      width: 520,
      backgroundImage: `linear-gradient(${side === 'left' ? 'to left' : 'to right'}, ${withAlpha(P.muted, 0.7)}, ${withAlpha(P.muted, 0)})`,
    }}
  />
);

/** Güvenli alan ve görünürlük kılavuzları (yalnız guides=true; yüklenen dosyada yok). */
const Guides: React.FC = () => {
  const box = (w: number, h: number, color: string, label: string) => (
    <div
      style={{
        position: 'absolute',
        left: (BANNER.width - w) / 2,
        top: (BANNER.height - h) / 2,
        width: w,
        height: h,
        border: `3px dashed ${color}`,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ position: 'absolute', left: 8, top: 6, fontFamily: FONT.body, fontSize: 26, color }}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      {box(BANNER_SAFE.width, BANNER_SAFE.height, '#3DDC97', `güvenli alan ${BANNER_SAFE.width}×${BANNER_SAFE.height} (tüm cihazlar)`)}
    </AbsoluteFill>
  );
};

export const ChannelBanner: React.FC<BannerProps> = ({ guides }) => (
  <FontLoader>
    <Backdrop glow={0.06} />
    {/* Kenar vinyeti: masaüstü/TV'de görünen dış bölge sade kalır. */}
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(ellipse at 50% 50%, ${withAlpha('#000000', 0)} 45%, ${withAlpha('#000000', 0.55)} 100%)` }} />
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Hairline side="left" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Cursor size={22} />
            <div style={{ fontFamily: FONT.retro, fontSize: 26, color: P.muted, letterSpacing: '0.08em' }}>{CHANNEL_TEXT.label}</div>
          </div>
          <Hairline side="right" />
        </div>
        <div style={{ fontFamily: FONT.title, fontSize: 210, lineHeight: 0.9, color: P.text, letterSpacing: '0.03em', marginTop: 30, whiteSpace: 'nowrap' }}>
          {CHANNEL_TEXT.name}
        </div>
        <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: 46, color: withAlpha(P.text, 0.78), marginTop: 22, letterSpacing: '0.01em' }}>
          {CHANNEL_TEXT.tagline}
        </div>
      </div>
    </AbsoluteFill>
    {guides ? <Guides /> : null}
  </FontLoader>
);
