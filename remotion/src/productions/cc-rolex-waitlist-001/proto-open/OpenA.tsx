/**
 * A — Luxury Documentary. Ürün ve duyu önde; tipografi asgari, rakamlar saat konuştuktan sonra gelir.
 * Plan dizisi: kadran makrosu → ("two") tam saat → (nefes) temsili kurma kolu çekimi → Dadeland geniş plan + perakende →
 * bezel/takometre yakın planı yanal kayma + "≈2×" → tutuş, müzik keser, son tik.
 */
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { CC } from '../../../cost-culture/tokens';
import { Bed, Sfx } from './audio';
import { PHOTO, Rise, Shot, Txt } from './shot';
import { f, T, TOTAL_FRAMES } from './timing';

const { ink: INK, paper: PAPER, ash: ASH } = CC.palette;

/** Alt üçte okunabilirlik için yumuşak geçiş (tam karartma değil). */
const LowerScrim: React.FC<{ from?: number }> = ({ from = 1080 }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: from,
      width: 1080,
      height: 1920 - from,
      background: `linear-gradient(180deg, rgba(20,20,20,0) 0%, rgba(20,20,20,0.72) 34%, rgba(20,20,20,0.86) 100%)`,
    }}
  />
);

const S1 = 0;
const S2 = f(T.two);
const S3 = f(T.pricesEnd);
const S4 = f(T.the1);
const S5 = f(T.the2);

export const OpenA: React.FC = () => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {/* 1 — kadran makrosu: taç, ROLEX, kırmızı DAYTONA. Yavaş push. */}
      <Sequence from={S1} durationInFrames={S2 - S1} layout="none">
        <Shot img={PHOTO.panda} from={{ cx: 690, cy: 790, w: 640 }} to={{ cx: 688, cy: 770, w: 560 }} a={0} b={S2 - S1} />
      </Sequence>
      {/* 2 — "two": hard cut, tam saat orta plan, yavaş push. */}
      <Sequence from={S2} durationInFrames={S3 - S2} layout="none">
        <Shot img={PHOTO.panda} from={{ cx: 691, cy: 856, w: 963 }} to={{ cx: 691, cy: 846, w: 920 }} a={0} b={S3 - S2} />
      </Sequence>
      {/* 3 — nefes: temsili gerçek hareket (jenerik mekanik saat, Rolex değil). Metin yok. */}
      <Sequence from={S3} durationInFrames={S4 - S3} layout="none">
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('assets/broll-crown-wind-9x16.mp4')} startFrom={12} muted style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      {/* 4 — perakende: Dadeland geniş plan, vitrine doğru push; "$17" ile alt bilgi. */}
      <Sequence from={S4} durationInFrames={S5 - S4} layout="none">
        <Shot img={PHOTO.dadeland} from={{ cx: 1366, cy: 1205, w: 1356 }} to={{ cx: 1340, cy: 1180, w: 1160 }} a={0} b={S5 - S4} />
        <LowerScrim from={1060} />
        <Rise a={f(T.n17) - S4}>
          <Txt y={1196} fs={30} family={FONT.mono} weight={500} track={0.12} color={PAPER} upper>
            US retail
          </Txt>
          <Txt y={1240} fs={132} weight={600} track={-0.03} color={PAPER}>
            $16,900
          </Txt>
          <Txt y={1392} fs={30} family={FONT.mono} weight={400} track={0.04} color={ASH}>
            Sept 2026 · via Luxury Bazaar
          </Txt>
        </Rise>
      </Sequence>
      {/* 5 — bezel/takometre yakın plan, yanal kayma; "double" ile ≈2×. Kuyrukta tutulur. */}
      <Sequence from={S5} durationInFrames={TOTAL_FRAMES - S5} layout="none">
        <Shot img={PHOTO.panda} from={{ cx: 1000, cy: 780, w: 560 }} to={{ cx: 1045, cy: 780, w: 540 }} a={0} b={TOTAL_FRAMES - S5} />
        <LowerScrim from={1000} />
        <Rise a={f(T.double) - S5} dur={6}>
          <Txt y={1140} fs={200} family={FONT.serif} weight={400} italic track={-0.01} lh={1} color={PAPER}>
            ≈2×
          </Txt>
          <Txt y={1350} fs={30} family={FONT.mono} weight={500} track={0.04} color={PAPER}>
            est. resale, 126500LN white dial
          </Txt>
          <Txt y={1392} fs={30} family={FONT.mono} weight={400} track={0.04} color={PAPER} opacity={0.82}>
            WatchCharts · Nov 2026 · not a sale price
          </Txt>
        </Rise>
      </Sequence>

      {/* Ses: anlatım + yatak (8,5'te keskin kesilir) + seyrek SFX */}
      <Bed cutAt={8.5} />
      <Sfx at={0} file="sub-hit.wav" vol={1} />
      <Sfx at={T.pricesEnd + 0.08} file="sfx/tick.wav" vol={0.22} />
      <Sfx at={T.the1} file="sfx/glass-slide.wav" vol={0.08} />
      <Sfx at={T.double} file="sfx/glass-tone.wav" vol={0.1} />
      <Sfx at={8.6} file="sfx/tick.wav" vol={0.3} />
    </AbsoluteFill>
  </CCFontLoader>
);
