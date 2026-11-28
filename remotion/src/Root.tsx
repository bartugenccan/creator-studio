/**
 * Kompozisyon kaydı. Kanal ve prodüksiyon kompozisyonları ilgili fazda eklenir:
 * src/shared (ortak bileşenler), src/gaming, src/ai, src/productions/<id>.
 * Prodüksiyon kompozisyonunu motion-graphics ajanı `src/productions/<id>/index.tsx` içinde export eder;
 * buraya kaydı EP ekler (ajan bu dosyayı yazamaz).
 * Video sözleşmesi docs/edit-plan.md ile aynıdır: 1920×1080, 30 fps.
 */
import React from 'react';
import { AbsoluteFill, Composition, Still, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { GAMING, letterboxBar } from './gaming/tokens';
import { VIDEO } from './shared/video';
import { Compositions as GTA6 } from './productions/gaming-gta6-living-world-001';
import { GamingCompositions } from './gaming/compositions';
import { ShortsCompositions } from './shorts/compositions';
import { BANNER,ChannelBanner, ChannelProfile, ChannelProfilePreview, PROFILE, bannerDefaultProps, profileDefaultProps } from './gaming/channel/ChannelArt';

const Blank: React.FC = () => <AbsoluteFill style={{ backgroundColor: '#000000' }} />;

/** Token'ların bundle'a girdiğini gösteren duman testi: palet arka planı + E1-b letterbox çubukları. */
const GamingTokensSmoke: React.FC = () => {
  const bar = letterboxBar(VIDEO.width, VIDEO.height);
  return (
    <AbsoluteFill style={{ backgroundColor: GAMING.palette.background }}>
      <AbsoluteFill style={{ top: 0, height: bar, backgroundColor: '#000000' }} />
      <AbsoluteFill style={{ top: VIDEO.height - bar, height: bar, backgroundColor: '#000000' }} />
    </AbsoluteFill>
  );
};

/** Saydam bindirme yolu duman testi (EP, 2026-11-26): saydam arka plan + yerel Inter. */
const AlphaSmoke: React.FC = () => {
  const [handle] = React.useState(() => delayRender('font'));
  React.useEffect(() => {
    const f = new FontFace('InterLocal', `url(${staticFile('fonts/inter/Inter[opsz,wght].ttf').replace(/\[/g, '%5B').replace(/\]/g, '%5D')})`);
    f.load().then((ff) => { document.fonts.add(ff); continueRender(handle); }).catch((e) => cancelRender(e));
  }, [handle]);
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40 }}>
      <div style={{ fontFamily: 'InterLocal, monospace', fontSize: 44, color: GAMING.palette.text, opacity: Math.min(1, frame / 15) }}>
        Alpha smoke — Inter 0123
      </div>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AlphaSmoke" component={AlphaSmoke} durationInFrames={VIDEO.fps * 5} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    {/* Windows render duman testleri (plan §4). Prodüksiyon çıktısı değildir. */}
    <Composition id="Blank" component={Blank} durationInFrames={VIDEO.fps * 2} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    {/* Prodüksiyon: gaming-gta6-living-world-001 (aşama 15, EP kaydı 2026-11-26) */}
    <GTA6 />
    {/* Gaming kanal format kiti: GamingOverlay + GamingThumbnail (madde 14, EP kaydı 2026-11-27) */}
    <GamingCompositions />
    {/* How Things Groove dikey Short'ları (beat-explainers FORMAT_KIT, EP kaydı 2026-11-28) */}
    <ShortsCompositions />
    {/* Kanal görselleri: Press Start Theory profil + banner (EP, 2026-11-26) */}
    <Still id="ChannelProfile" component={ChannelProfile} defaultProps={profileDefaultProps} width={PROFILE.width} height={PROFILE.height} />
    <Still id="ChannelProfilePreview" component={ChannelProfilePreview} defaultProps={profileDefaultProps} width={PROFILE.width} height={PROFILE.height} />
    <Still id="ChannelBanner" component={ChannelBanner} defaultProps={bannerDefaultProps} width={BANNER.width} height={BANNER.height} />
    <Composition id="GamingTokensSmoke" component={GamingTokensSmoke} durationInFrames={1} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
  </>
);
