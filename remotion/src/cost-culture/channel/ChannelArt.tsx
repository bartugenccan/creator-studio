/**
 * Cost & Culture kanal varlıkları (P2a). Ölçüler YouTube kanal görseli kaynağından
 * [resmi, support.google.com/youtube/answer/10456525, 2026-11-26]: profil daire kırpılır; banner 2560×1440,
 * metin güvenli alanı ≈ 1544×423 ortada. Filigran: 150×150 [belirsiz — YouTube Studio "Branding" önerisi; yüklemeden önce Studio'da yeniden okunur].
 * Lime odak kuralı: karede sembol/logotype `&` dışında en fazla bir lime öğe.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { CCSymbol, Wordmark } from '../brand/Mark';
import { SerifWord, TaglineLockup } from '../brand/Emphasis';
import { CCFontLoader, FONT } from '../fonts';
import { CC, EASE_OUT, P } from '../tokens';
import { withAlpha } from '../../shared/color';
import { toFrame } from '../../shared/timing';
import { useMotion } from '../kit/motion';

export const PROFILE = { width: 800, height: 800 } as const;
export const BANNER = { width: 2560, height: 1440 } as const;
export const BANNER_SAFE = { width: Math.round(1235 * 1.25), height: Math.round(338 * 1.25) } as const;
export const WATERMARK = { width: 150, height: 150 } as const;
export const LANDSCAPE = { width: 1920, height: 1080 } as const;
export const VERTICAL = { width: 1080, height: 1920 } as const;

const ease = Easing.bezier(EASE_OUT.x1, EASE_OUT.y1, EASE_OUT.x2, EASE_OUT.y2);

// ---------- Profil ----------
export type ProfileProps = { variant: 'primary' | 'inverse'; circleGuide: boolean };
export const profileDefaultProps: ProfileProps = { variant: 'primary', circleGuide: false };

export const CCProfile: React.FC<ProfileProps> = ({ variant, circleGuide }) => (
  <AbsoluteFill style={{ backgroundColor: variant === 'primary' ? P.lime : P.ink }}>
    <CCSymbol size={PROFILE.width} variant={variant} />
    {circleGuide ? (
      <svg width={800} height={800} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <mask id="m">
            <rect width="800" height="800" fill="white" />
            <circle cx="400" cy="400" r="400" fill="black" />
          </mask>
        </defs>
        <rect width="800" height="800" fill={withAlpha(P.ink, 0.55)} mask="url(#m)" />
      </svg>
    ) : null}
  </AbsoluteFill>
);

// ---------- Filigran ----------
export const CCWatermark: React.FC = () => <CCSymbol size={WATERMARK.width} variant="primary" small />;

// ---------- Banner ----------
export type BannerProps = { guides: boolean };
export const bannerDefaultProps: BannerProps = { guides: false };

export const CCBanner: React.FC<BannerProps> = ({ guides }) => {
  const cap = 118;
  const top = (BANNER.height - BANNER_SAFE.height) / 2;
  const left = (BANNER.width - BANNER_SAFE.width) / 2;
  const label: React.CSSProperties = { position: 'absolute', fontFamily: FONT.mono, fontSize: 26, letterSpacing: `${CC.tracking_em.label}em`, color: P.ash, textTransform: 'uppercase' };
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.ink }}>
        {/* Masaüstü/TV'de görünen süs: kılçık çizgiler + künye (yalnız ash, dekoratif). */}
        {[top - 40, top + BANNER_SAFE.height + 40].map((y) => (
          <div key={y} style={{ position: 'absolute', left: 0, right: 0, top: y, height: 2, backgroundColor: withAlpha(P.ash, 0.28) }} />
        ))}
        <div style={{ ...label, left: 120, top: top - 88 }}>{CC.channel.positioning}</div>
        <div style={{ ...label, right: 120, top: top - 88 }}>{CC.channel.descriptor}</div>
        <div style={{ ...label, left: 120, top: top + BANNER_SAFE.height + 62 }}>No. 001</div>
        <div style={{ ...label, right: 120, top: top + BANNER_SAFE.height + 62 }}>@costandculture</div>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 44 }}>
          <Wordmark capHeight={cap} word={P.paper} amp={P.lime} />
          {/* Logotype `&`'si lime → slogan lime'sız (tek lime odak). */}
          <TaglineLockup size={56} surface="ink" accent={false} weight="body" />
        </AbsoluteFill>
        {guides ? (
          <div style={{ position: 'absolute', left, top, width: BANNER_SAFE.width, height: BANNER_SAFE.height, outline: `2px dashed ${withAlpha(P.lime, 0.6)}` }} />
        ) : null}
      </AbsoluteFill>
    </CCFontLoader>
  );
};

// ---------- Uzun form bitiş kartı (20 sn) ----------
export const ENDCARD_SECONDS = 20;
/** Varsayılan kompozisyon fps'inde (CC.motion.fps); başka fps'te toFrame(ENDCARD_SECONDS, fps). */
export const ENDCARD_FRAMES = toFrame(ENDCARD_SECONDS, CC.motion.fps);
export type EndCardProps = { guides: boolean };
export const endCardDefaultProps: EndCardProps = { guides: false };

/**
 * YouTube bitiş ekranı öğeleri Studio'da eklenir; burada yalnız boş alan bırakılır.
 * Sağda iki 16:9 video yuvası (608×342), sol altta abone ol dairesi (200 px, x128 y712) için boş yer. guides=true yuvaları gösterir.
 */
export const CCEndCard: React.FC<EndCardProps> = ({ guides }) => {
  const f = useCurrentFrame();
  const t = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const { s, enter, underline } = useMotion();
  const tile = t(0, enter);
  const rule = t(enter - s(0.067), enter - s(0.067) + underline);
  const head = t(s(0.267), s(0.267) + enter);
  const band = t(s(0.533), s(0.533) + underline);
  const slots = [
    { x: 1184, y: 196 },
    { x: 1184, y: 196 + 342 + 48 },
  ];
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.paper }}>
        <div style={{ position: 'absolute', left: 128, top: 196 }}>
          <CCSymbol size={112} tile={tile} rule={rule} />
        </div>
        <div style={{ position: 'absolute', left: 128, top: 360, opacity: head, transform: `translateY(${(1 - head) * 24}px)`, fontFamily: FONT.sans, fontWeight: CC.weights.sans_display, fontSize: 104, lineHeight: 1.02, letterSpacing: `${CC.tracking_em.display}em`, color: P.ink }}>
          {CC.channel.tagline_parts.sans}
          <br />
          <SerifWord surface="paper" size={104} progress={band}>{CC.channel.tagline_parts.serif}</SerifWord>
        </div>
        <div style={{ position: 'absolute', left: 128, bottom: 112, fontFamily: FONT.mono, fontSize: 22, letterSpacing: `${CC.tracking_em.label}em`, color: P.ink, textTransform: 'uppercase', opacity: head }}>
          Cost &amp; Culture · @costandculture
        </div>
        <div style={{ position: 'absolute', left: 1184, top: 140, fontFamily: FONT.mono, fontSize: 22, letterSpacing: `${CC.tracking_em.label}em`, color: P.ink, textTransform: 'uppercase', opacity: head }}>
          Watch next
        </div>
        {guides
          ? slots.map((s) => (
              <div key={s.y} style={{ position: 'absolute', left: s.x, top: s.y, width: 608, height: 342, outline: `2px dashed ${withAlpha(P.ink, 0.4)}` }} />
            ))
          : null}
        {guides ? <div style={{ position: 'absolute', left: 128, top: 712, width: 200, height: 200, borderRadius: 100, outline: `2px dashed ${withAlpha(P.ink, 0.4)}` }} /> : null}
      </AbsoluteFill>
    </CCFontLoader>
  );
};

// ---------- Short künyeleri ----------
/**
 * Açılış imzası (kullanıcı kararı 2026-11-29): bağımsız intro DEĞİL. İlk içerik sahnesi (hook) 0. karede başlar;
 * imza onun üstünde, güvenli alanın sol üstünde çalışır: giriş 0,333 sn, bekleme, çıkış 0,2 sn (toplam 1,6 sn).
 * Hook'u geciktirmez, sahneyi örtmez (88 px sembol + künye). Zemine göre künye rengi (surface).
 */
export const SHORT_OPEN_SECONDS = 1.6;
export const SHORT_CLOSE_SECONDS = 2;
/** Varsayılan kompozisyon fps'inde kare karşılıkları (başka fps'te toFrame(…_SECONDS, fps)). */
export const SHORT_OPEN_FRAMES = toFrame(SHORT_OPEN_SECONDS, CC.motion.fps);
export const SHORT_CLOSE_FRAMES = toFrame(SHORT_CLOSE_SECONDS, CC.motion.fps);

export const OpenSignature: React.FC<{ surface?: 'ink' | 'paper' }> = ({ surface = 'ink' }) => {
  const f = useCurrentFrame();
  const sa = CC.safe_area.vertical;
  const c = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const { s, enter, underline, exit } = useMotion();
  const open = s(SHORT_OPEN_SECONDS);
  const tile = c(0, enter);
  const rule = c(s(0.2), s(0.2) + underline);
  const label = c(s(0.267), s(0.267) + enter);
  const out = 1 - c(open - exit, open);
  return (
    <div style={{ position: 'absolute', left: sa.left, top: sa.top, display: 'flex', alignItems: 'center', gap: 22, opacity: out, transform: `translateY(${(1 - out) * -12}px)` }}>
      <CCSymbol size={88} tile={tile} rule={rule} />
      <div style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 28, letterSpacing: `${CC.tracking_em.label}em`, textTransform: 'uppercase', color: surface === 'ink' ? P.paper : P.ink, opacity: label, transform: `translateX(${(1 - label) * -16}px)` }}>
        Cost &amp; Culture
      </div>
    </div>
  );
};

/** Bindirme olarak dışa aktarım (ProRes 4444 alfa). backdrop yalnız önizleme içindir. */
export const CCShortOpen: React.FC<{ backdrop: boolean; surface: 'ink' | 'paper' }> = ({ backdrop, surface }) => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: backdrop ? (surface === 'ink' ? P.ink : P.paper) : 'transparent' }}>
      <OpenSignature surface={surface} />
    </AbsoluteFill>
  </CCFontLoader>
);

/** Kapanış künyesi (2 sn): Ink zemin, büyük sembol, yığılmış logotype (Georgia `&`), slogan. */
export const CCShortClose: React.FC = () => {
  const f = useCurrentFrame();
  const t = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const { s, enter, underline } = useMotion();
  const tile = t(0, enter);
  const rule = t(s(0.267), s(0.267) + underline);
  const wm = t(s(0.333), s(0.333) + enter);
  const tag = t(s(0.6), s(0.6) + enter);
  return (
    <CCFontLoader>
      <AbsoluteFill style={{ backgroundColor: P.ink, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 64, paddingBottom: 180 }}>
        <CCSymbol size={300} tile={tile} rule={rule} />
        <div style={{ opacity: wm, transform: `translateY(${(1 - wm) * 20}px)` }}>
          <Wordmark capHeight={84} stacked word={P.paper} amp={P.paper} />
        </div>
        <div style={{ opacity: tag }}>
          <TaglineLockup size={54} surface="ink" reveal={tag} weight="body" />
        </div>
      </AbsoluteFill>
    </CCFontLoader>
  );
};
