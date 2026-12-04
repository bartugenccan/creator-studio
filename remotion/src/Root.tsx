/**
 * Ana kompozisyon kaydı (src/index.ts): ortak duman testleri, AI & Product Building ve Anime in Bits.
 * Cost & Culture kendi giriş noktasındadır: src/cost-culture/index.ts (K3, kullanıcı 2026-11-29).
 * Prodüksiyon kompozisyonunu motion-graphics ajanı `src/productions/<id>/` içinde export eder;
 * buraya kaydı EP ekler (ajan bu dosyayı yazamaz).
 * Video sözleşmesi docs/edit-plan.md ile aynıdır: 1920×1080, 30 fps.
 */
import React from 'react';
import { AbsoluteFill, Composition, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { VIDEO } from './shared/video';
import { AnimeInBitsCompositions } from './anime-in-bits/compositions';
import { ByakuyaCompositions } from './productions/aib-byakuya-bankai-002/BankaiEpisode';

const Blank: React.FC = () => <AbsoluteFill style={{ backgroundColor: '#000000' }} />;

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
      <div style={{ fontFamily: 'InterLocal, monospace', fontSize: 44, color: '#FFFFFF', opacity: Math.min(1, frame / 15) }}>
        Alpha smoke — Inter 0123
      </div>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    {/* Windows render duman testleri (plan §4). Prodüksiyon çıktısı değildir. */}
    <Composition id="AlphaSmoke" component={AlphaSmoke} durationInFrames={VIDEO.fps * 5} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <Composition id="Blank" component={Blank} durationInFrames={VIDEO.fps * 2} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <AnimeInBitsCompositions />
    <ByakuyaCompositions />
  </>
);
