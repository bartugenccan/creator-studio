/**
 * B — Editorial Film. Premium dergi açılımı: Paper zemin, fotoğraf plakaları, künye ve rakam tipografisi görüntünün parçası.
 * Kapak (Fig. 1) → "has two prices" ile sayfa iki sütuna bölünür → match cut: kadran dairesi → Dadeland duvar saati →
 * perakende açılımı ($16,900) → "The second" ile sayfa iki sütun: sağda HK cephe, "roughly double", ≈2× + dipnot.
 */
import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { CC } from '../../../cost-culture/tokens';
import { Bed, Sfx } from './audio';
import { clamp, EASE, PHOTO, Rise, Shot, Txt } from './shot';
import { f, T, TOTAL_FRAMES } from './timing';

const { ink: INK, paper: PAPER, lime: LIME } = CC.palette;

const Rule: React.FC<{ y: number; x?: number; w?: number }> = ({ y, x = 72, w = 936 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 2, backgroundColor: INK }} />
);

const Masthead: React.FC<{ folio: string }> = ({ folio }) => (
  <>
    <Txt y={228} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} upper>
      Cost &amp; Culture
    </Txt>
    <Txt y={228} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} align="right">
      {folio}
    </Txt>
    <Rule y={276} />
  </>
);

/* ---------- 1–2: kapak, sonra ikiye bölünen sayfa ---------- */
const SPLIT = f(T.has);
const S = 936 / 1240; // plaka ölçeği (sabit: bölünme maske gibi davranır)

const Cover: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [SPLIT, SPLIT + 9], [0, 1], { ...clamp, easing: EASE });
  const leftW = 936 - (936 - 450) * p;
  const rightX = 1080 + (558 - 1080) * p;
  const push = interpolate(frame, [0, f(T.pricesEnd)], [0, 1], { ...clamp });
  const w = (bw: number) => bw / S / (1 + 0.06 * push);
  const twoPrices = frame >= f(T.two);
  return (
    <>
      <Masthead folio="No. 009" />
      <Shot img={PHOTO.panda} from={{ cx: 691, cy: 840, w: w(leftW) }} box={{ x: 72, y: 308, w: leftW, h: 900 }} bg={PAPER} />
      {p > 0 && <Shot img={PHOTO.panda} from={{ cx: 691, cy: 840, w: w(450) }} box={{ x: rightX, y: 308, w: 450, h: 900 }} bg={PAPER} />}
      {p >= 1 && (
        <>
          <Txt y={1226} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} upper>
            Price I
          </Txt>
          <Txt x={558} y={1226} w={450} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} upper>
            Price II
          </Txt>
        </>
      )}
      {!twoPrices ? (
        <>
          <Txt y={1262} fs={180} family={FONT.serif} weight={400} track={-0.02} lh={1} color={INK}>
            Daytona
          </Txt>
          <Txt y={1452} fs={30} family={FONT.mono} weight={400} track={0.02} color={INK}>
            Fig. 1 — Rolex Cosmograph Daytona, steel
          </Txt>
        </>
      ) : (
        <Txt y={1262} fs={180} family={FONT.serif} weight={400} italic track={-0.02} lh={1} color={INK}>
          two prices.
        </Txt>
      )}
    </>
  );
};

/* ---------- 3: match cut — aynı daire, iki yer ---------- */
const MC = f(T.pricesEnd);
const MC2 = f(2.9);
const CIRCLE = { x: 540 - 230, y: 760 - 230, w: 460, h: 460 };

const MatchCut: React.FC = () => {
  const frame = useCurrentFrame() + MC;
  return (
    <>
      <Masthead folio="No. 009" />
      {frame < MC2 ? (
        <Shot img={PHOTO.panda} from={{ cx: 663, cy: 754, w: 680 }} to={{ cx: 663, cy: 754, w: 640 }} a={0} b={MC2 - MC} box={CIRCLE} radius="50%" bg={PAPER} />
      ) : (
        <Shot img={PHOTO.dadeland} from={{ cx: 504, cy: 723, w: 136 }} box={CIRCLE} radius="50%" bg={PAPER} />
      )}
    </>
  );
};

/* ---------- 4–5: perakende açılımı, sonra iki sütun ---------- */
const R = f(T.the1);
const Q = f(T.the2);

const Retail: React.FC = () => {
  const frame = useCurrentFrame() + R;
  return (
    <>
      <Masthead folio="I. Retail" />
      <Shot img={PHOTO.dadeland} from={{ cx: 1450, cy: 1150, w: 2600 }} to={{ cx: 1420, cy: 1120, w: 2280 }} a={0} b={Q - R} box={{ x: 72, y: 308, w: 936, h: 760 }} bg={PAPER} />
      <Txt y={1086} fs={30} family={FONT.mono} weight={400} track={0.02} color={INK}>
        Fig. 2 — Rolex store, Dadeland Mall, Florida · 2023
      </Txt>
      {frame >= f(T.n17) && (
        <Rise a={f(T.n17) - R}>
          <Txt y={1150} fs={220} weight={600} track={-0.04} lh={1} color={INK}>
            $16,900
          </Txt>
          <Txt y={1390} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} upper>
            US retail
          </Txt>
          <Txt y={1430} fs={30} family={FONT.mono} weight={400} track={0.02} color={INK}>
            Sept 2026 · via Luxury Bazaar
          </Txt>
        </Rise>
      )}
    </>
  );
};

const Second: React.FC = () => {
  const local = useCurrentFrame();
  const frame = local + Q;
  const rise = interpolate(local, [0, 10], [0, 1], { ...clamp, easing: EASE });
  const plateTop = 308 + 760 * (1 - rise);
  const doubled = frame >= f(T.double);
  const lime = interpolate(frame, [f(T.double), f(T.double) + 5], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Masthead folio="II. The second" />
      {/* sol sütun: perakende (küçülmüş) */}
      <Shot img={PHOTO.dadeland} from={{ cx: 1420, cy: 1120, w: 1150 }} box={{ x: 72, y: 308, w: 450, h: 760 }} bg={PAPER} />
      <Txt y={1100} w={450} fs={104} weight={600} track={-0.04} lh={1} color={INK}>
        $16,900
      </Txt>
      <Txt y={1220} w={450} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} upper>
        US retail
      </Txt>
      {/* sağ sütun: plaka aşağıdan yükselir (maske) */}
      <div style={{ position: 'absolute', left: 0, top: plateTop, width: 1080, height: 308 + 760 - plateTop, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: -plateTop, width: 1080, height: 1920 }}>
          <Shot img={PHOTO.hk} from={{ cx: 2340, cy: 900, w: 1012 }} to={{ cx: 2340, cy: 880, w: 900 }} a={0} b={TOTAL_FRAMES - Q} box={{ x: 558, y: 308, w: 450, h: 760 }} bg={PAPER} />
        </div>
      </div>
      {frame >= f(T.roughly) && !doubled && (
        <Txt x={558} y={1100} w={450} fs={72} family={FONT.serif} weight={400} italic lh={1} color={INK}>
          roughly double
        </Txt>
      )}
      {doubled && (
        <>
          <div style={{ position: 'absolute', left: 558, top: 1090, width: 240 * lime, height: 124, backgroundColor: LIME }} />
          <Txt x={574} y={1100} w={430} fs={104} weight={600} track={-0.04} lh={1} color={INK}>
            ≈2×
          </Txt>
          <Txt x={558} y={1220} w={450} fs={30} family={FONT.mono} weight={500} track={0.12} color={INK} upper>
            Est. resale
          </Txt>
        </>
      )}
      <Rule y={1400} />
      {doubled && (
        <Txt y={1424} fs={30} family={FONT.mono} weight={400} track={0.02} color={INK}>
          estimate, not a sale price · WatchCharts Nov 2026
        </Txt>
      )}
    </>
  );
};

export const OpenB: React.FC = () => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Sequence from={0} durationInFrames={MC} layout="none">
        <Cover />
      </Sequence>
      <Sequence from={MC} durationInFrames={R - MC} layout="none">
        <MatchCut />
      </Sequence>
      <Sequence from={R} durationInFrames={Q - R} layout="none">
        <Retail />
      </Sequence>
      <Sequence from={Q} durationInFrames={TOTAL_FRAMES - Q} layout="none">
        <Second />
      </Sequence>

      <Bed />
      <Sfx at={0} file="sfx/paper-slide.wav" vol={0.14} />
      <Sfx at={T.has} file="sfx/page-settle.wav" vol={0.2} />
      <Sfx at={T.pricesEnd} file="sfx/glass-tone.wav" vol={0.07} />
      <Sfx at={T.the1} file="sfx/paper-slide.wav" vol={0.14} />
      <Sfx at={T.the2} file="sfx/paper-slide.wav" vol={0.14} />
      <Sfx at={8.55} file="sfx/page-settle.wav" vol={0.22} />
    </AbsoluteFill>
  </CCFontLoader>
);
