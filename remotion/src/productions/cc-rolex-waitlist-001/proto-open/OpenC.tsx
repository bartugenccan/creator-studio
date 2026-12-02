/**
 * C — Economic Storytelling. İlk kare doğrudan çelişki: tek saat, ortadan ikiye; "two" ile "$16,900", "prices" ile "?" etiketi.
 * "The first" ile iki sütunlu ekonomi görseli: sol sütun Dadeland perakende karosu yükselir, sayaç "$17" ile $16,900'e iner.
 * "The second" ile sağ sütun saat karosuyla yükselir, "double" ile üstüne ikinci saat oturur: ≈2× (lime tek odak) + kaynak.
 */
import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { CCFontLoader, FONT } from '../../../cost-culture/fonts';
import { CC } from '../../../cost-culture/tokens';
import { Bed, Sfx } from './audio';
import { clamp, EASE, Frame, Photo, PHOTO, Rise, Shot, Txt } from './shot';
import { f, T, TOTAL_FRAMES } from './timing';

const { ink: INK, paper: PAPER, lime: LIME, ash: ASH } = CC.palette;

/* ---------- 1: bölünmüş saat ---------- */
const SPLIT_END = f(T.the1);

const Half: React.FC<{ side: 'L' | 'R'; gap: number; frame: Frame }> = ({ side, gap, frame }) => (
  <div style={{ position: 'absolute', left: side === 'L' ? 0 : 540, top: 0, width: 540, height: 1920, overflow: 'hidden', transform: `translateX(${side === 'L' ? -gap : gap}px)` }}>
    <div style={{ position: 'absolute', left: side === 'L' ? 0 : -540, top: 0, width: 1080, height: 1920 }}>
      <Shot img={PHOTO.panda} from={frame} />
    </div>
  </div>
);

const Tag: React.FC<{ x: number; y: number; bg: string; fg: string; children: React.ReactNode; p: number }> = ({ x, y, bg, fg, children, p }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      padding: '14px 26px 18px',
      backgroundColor: bg,
      color: fg,
      fontFamily: FONT.sans,
      fontWeight: 600,
      fontSize: 92,
      letterSpacing: '-0.03em',
      lineHeight: 1,
      opacity: p,
      transform: `translateY(${(1 - p) * 18}px)`,
    }}
  >
    {children}
  </div>
);

const Split: React.FC = () => {
  const frame = useCurrentFrame();
  const gap = interpolate(frame, [0, f(T.has), f(T.has) + 8], [10, 10, 22], { ...clamp, easing: EASE });
  const push = interpolate(frame, [0, SPLIT_END], [0, 1], clamp);
  const fr: Frame = { cx: 691, cy: 856, w: 963 - 70 * push };
  const pL = interpolate(frame, [f(T.two), f(T.two) + 6], [0, 1], { ...clamp, easing: EASE });
  const pR = interpolate(frame, [f(T.prices), f(T.prices) + 6], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Half side="L" gap={gap} frame={fr} />
      <Half side="R" gap={gap} frame={fr} />
      <Tag x={72} y={300} bg={PAPER} fg={INK} p={pL}>
        $16,900
      </Tag>
      <Tag x={1008 - 132} y={300} bg={LIME} fg={INK} p={pR}>
        ?
      </Tag>
    </>
  );
};

/* ---------- 2–3: iki sütun ---------- */
const BASE = 1360;
const H = 480;
const COL_W = 450;
const LX = 72;
const RX = 558;

/** Tabanı sabit, yüksekliği `h` kadar görünen karo (içerik H yüksekliğinde, alttan açılır). */
const Tile: React.FC<{ x: number; bottom: number; h: number; img: Photo; crop: Frame }> = ({ x, bottom, h, img, crop }) => {
  if (h <= 0.5) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: bottom - h, width: COL_W, height: h, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -x, top: -(bottom - H), width: 1080, height: 1920 }}>
        <Shot img={img} from={crop} box={{ x, y: bottom - H, w: COL_W, h: H }} />
      </div>
    </div>
  );
};

const STORE: Frame = { cx: 1380, cy: 1020, w: 1500 };
const WATCH: Frame = { cx: 691, cy: 840, w: 1180 };

const Columns: React.FC = () => {
  const local = useCurrentFrame();
  const frame = local + SPLIT_END;
  const hL = interpolate(frame, [f(T.the1), f(4.9)], [0, H], { ...clamp, easing: EASE });
  const count = Math.round(interpolate(frame, [f(T.n17), f(4.9)], [0, 16900], { ...clamp, easing: EASE }) / 100) * 100;
  const h1 = interpolate(frame, [f(T.second), f(7.3)], [0, H], { ...clamp, easing: EASE });
  const h2 = interpolate(frame, [f(T.double), f(T.double) + 5], [0, H], { ...clamp, easing: EASE });
  const second = frame >= f(T.the2);
  const doubled = frame >= f(T.double);
  const pLime = interpolate(frame, [f(T.double), f(T.double) + 5], [0, 1], { ...clamp, easing: EASE });
  const rightTop = BASE - h1 - h2;
  return (
    <>
      {/* künye: aynı nesne, iki fiyat */}
      <Txt y={250} fs={30} family={FONT.mono} weight={500} track={0.12} color={ASH} upper opacity={doubled ? 0 : 1}>
        Steel Daytona · 126500LN
      </Txt>
      <Txt y={296} fs={68} weight={600} track={-0.02} color={PAPER} opacity={doubled ? 0 : 1}>
        One watch,
      </Txt>
      <Txt y={376} fs={68} family={FONT.serif} weight={400} italic track={-0.01} color={PAPER} opacity={doubled ? 0 : 1}>
        two prices.
      </Txt>
      {/* taban çizgisi */}
      <div style={{ position: 'absolute', left: 72, top: BASE, width: 936, height: 2, backgroundColor: ASH }} />
      {/* sol: perakende */}
      <Tile x={LX} bottom={BASE} h={hL} img={PHOTO.dadeland} crop={STORE} />
      {frame >= f(T.n17) && (
        <Txt x={LX} y={BASE - hL - 112} w={COL_W} fs={96} weight={600} track={-0.04} lh={1} color={PAPER}>
          ${count.toLocaleString('en-US')}
        </Txt>
      )}
      <Rise a={0}>
        <Txt x={LX} y={BASE + 22} w={COL_W} fs={30} family={FONT.mono} weight={500} track={0.12} color={PAPER} upper>
          US retail
        </Txt>
      </Rise>
      {/* sağ: ikinci fiyat — önce boş çerçeve + "?" */}
      {!second && (
        <div style={{ position: 'absolute', left: RX, top: BASE - H, width: COL_W, height: H, border: `2px dashed ${ASH}`, boxSizing: 'border-box' }}>
          <Txt x={0} y={H / 2 - 60} w={COL_W} fs={120} weight={600} color={ASH} align="center" lh={1}>
            ?
          </Txt>
        </div>
      )}
      <Tile x={RX} bottom={BASE} h={h1} img={PHOTO.panda} crop={WATCH} />
      <Tile x={RX} bottom={BASE - H} h={h2} img={PHOTO.panda} crop={WATCH} />
      {doubled && <div style={{ position: 'absolute', left: RX, top: BASE - H - 1, width: COL_W, height: 2, backgroundColor: INK }} />}
      {doubled && (
        <div
          style={{
            position: 'absolute',
            left: RX,
            top: rightTop - 128,
            padding: '10px 22px 14px',
            backgroundColor: LIME,
            color: INK,
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: 96,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            opacity: pLime,
          }}
        >
          ≈2×
        </div>
      )}
      {second && (
        <Rise a={f(T.second) - SPLIT_END}>
          <Txt x={RX} y={BASE + 22} w={COL_W} fs={30} family={FONT.mono} weight={500} track={0.12} color={PAPER} upper>
            Est. resale
          </Txt>
        </Rise>
      )}
      {/* kaynak satırları */}
      <Rise a={f(T.n17) - SPLIT_END}>
        <Txt y={BASE + 66} fs={30} family={FONT.mono} weight={400} track={0.02} color={ASH}>
          retail: Sept 2026 · via Luxury Bazaar
        </Txt>
      </Rise>
      {doubled && (
        <Txt y={BASE + 106} fs={30} family={FONT.mono} weight={400} track={0.02} color={ASH}>
          estimate, not a sale price · WatchCharts Nov 2026
        </Txt>
      )}
    </>
  );
};

export const OpenC: React.FC = () => (
  <CCFontLoader>
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Sequence from={0} durationInFrames={SPLIT_END} layout="none">
        <Split />
      </Sequence>
      <Sequence from={SPLIT_END} durationInFrames={TOTAL_FRAMES - SPLIT_END} layout="none">
        <Columns />
      </Sequence>

      <Bed />
      <Sfx at={T.two} file="sfx/tag-split.wav" vol={0.2} />
      <Sfx at={T.prices} file="sfx/tick.wav" vol={0.2} />
      <Sfx at={T.n17} file="sfx/tick.wav" vol={0.12} />
      <Sfx at={4.3} file="sfx/tick.wav" vol={0.12} />
      <Sfx at={4.55} file="sfx/tick.wav" vol={0.12} />
      <Sfx at={4.85} file="sfx/tick.wav" vol={0.16} />
      <Sfx at={T.second} file="sfx/glass-slide.wav" vol={0.08} />
      <Sfx at={T.double} file="sfx/tag-split.wav" vol={0.24} />
      <Sfx at={8.6} file="sfx/tick.wav" vol={0.22} />
    </AbsoluteFill>
  </CCFontLoader>
);
