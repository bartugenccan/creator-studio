/**
 * Anime Explained PoC 01 · V2 — "Ichigo's first Bankai" (~45 sn dikey, izole deney; yayın yok).
 * Ansiklopedi maddesi + retro RPG ara sahnesi tonu, ölçülü hareket. Deterministik: useCurrentFrame + random(seed).
 * Ses: ElevenLabs anlatımı (cümle sınırlarında bölünmüş) + kullanıcının verdiği orijinal "Bankai!" klibi
 * (yalnız iç PoC; rights-risks.md). Arka plan müziği YOK (platform müziği için boşluk bırakılır).
 */
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, cancelRender, continueRender, delayRender, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { type Word, toFrame } from '../shared/timing';
import { Converge, DustBurst, Kick, PX, Petals, ReiatsuPillar } from './fxPixel';
import { BYAKUYA_FOOT_X, GAP, GROUND_Y, ICHIGO_FOOT_X, SCALE, type Seg, type V2Sprite, W as V2_CUES, box, buildTimeline, throatFootX } from './layoutV2';

type Cue = 'byakuya' | 'byakuya2' | 'coat' | 'compact' | 'concentrating' | 'enormous' | 'faster' | 'ichigo' | 'ichigo2'
  | 'long' | 'mobility' | 'opposite' | 'react' | 'slim' | 'sokyoku' | 'speed' | 'sword' | 'throat';
export type NarrationEdit = {
  cues: Record<Cue, number>;
  segs: Pick<Seg, 'src0' | 'src1' | 't0'>[];
  releaseStart: number;
  clipStart: number;
  closeUpEnd: number;
  total: number;
};
export type PocV2Props = { words: Word[]; audioSeconds: number; previewLabel?: string; narrationEdit?: NarrationEdit; includeAudio?: boolean };

const FONT = 'AEPixel';
const ORANGE = '#FF9A3C';
const INK = '#0A0A14';
const PIXR: React.CSSProperties = { imageRendering: 'pixelated', position: 'absolute' };
const CU = { w: 180, h: 320, s: 6 } as const;

export const usePixelFont = () => {
  const [h] = useState(() => delayRender('pixel font'));
  useEffect(() => {
    new FontFace(FONT, `url("${staticFile('fonts/pressstart2p/PressStart2P-Regular.ttf')}")`)
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(h);
      })
      .catch((e) => cancelRender(e));
  }, [h]);
};

/** Büyük harf "Ō": fontun Ō glifi küçük harf gibi çizildiği için O + piksel makron çubuğu. Yazım kanonik kalır. */
const Txt: React.FC<{ s: string }> = ({ s }) => (
  <>
    {[...s].map((ch, i) =>
      ch === 'Ō' ? (
        <span key={i} style={{ position: 'relative', display: 'inline-block' }}>
          O<span style={{ position: 'absolute', left: '14%', right: '26%', top: '-0.16em', height: '0.125em', background: 'currentColor' }} />
        </span>
      ) : (
        <React.Fragment key={i}>{ch}</React.Fragment>
      ),
    )}
  </>
);

/** RPG pencere kutusu: koyu dolgu, beyaz iç çerçeve, siyah dış çerçeve (kare köşe, piksel). */
const Win: React.FC<{ x: number; y: number; w?: number; center?: boolean; children: React.ReactNode; size?: number; appear: number; until: number }> = ({ x, y, w, center, children, size = 26, appear, until }) => {
  const frame = useCurrentFrame();
  if (frame < appear || frame >= until) return null;
  // 3 karelik basamaklı açılış (yükseklik), retro pencere
  const open = Math.min(1, Math.floor((frame - appear) / 1.5 + 1) / 3);
  const close = until - frame <= 3 ? (until - frame) / 3 : 1;
  const sy = Math.min(open, close);
  return (
    <div
      style={{
        position: 'absolute',
        left: center ? undefined : x,
        right: center ? undefined : undefined,
        ...(center ? { left: 0, right: 0, display: 'flex', justifyContent: 'center' } : {}),
        top: y,
        transform: `scaleY(${sy})`,
        transformOrigin: 'center',
      }}
    >
      <div style={{ width: w, background: '#0C1030', border: '6px solid #F2F2FA', outline: `6px solid ${INK}`, padding: '18px 24px', fontFamily: FONT, fontSize: size, lineHeight: `${Math.round(size * 1.5)}px`, color: '#FFFFFF', textShadow: `3px 3px 0 ${INK}` }}>
        {children}
      </div>
    </div>
  );
};

const Sprite: React.FC<{ name: V2Sprite; footX: number; src: string; style?: React.CSSProperties }> = ({ name, footX, src, style }) => {
  const b = box(name, footX);
  return <Img src={staticFile(src)} style={{ ...PIXR, left: b.left, top: b.top, width: b.w, height: b.h, ...style }} />;
};
const idle = (name: string, frame: number, fps: number, n = 4, phase = 0) => `aepoc2/idle/${name}_f${(Math.floor((frame * 6) / fps) + phase) % n}.png`;

const checker = (on: 'half' | 'quarter' | 'rows') => {
  const cell = PX;
  const rects =
    on === 'half'
      ? `<rect width='${cell}' height='${cell}' fill='white'/><rect x='${cell}' y='${cell}' width='${cell}' height='${cell}' fill='white'/>`
      : on === 'quarter'
        ? `<rect width='${cell}' height='${cell}' fill='white'/>`
        : `<rect width='${cell * 2}' height='${cell}' fill='white'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${cell * 2}' height='${cell * 2}'>${rects}</svg>`;
  const url = `url("data:image/svg+xml;utf8,${svg.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23')}")`;
  return { WebkitMaskImage: url, maskImage: url, WebkitMaskRepeat: 'repeat', maskRepeat: 'repeat' } as React.CSSProperties;
};

/** Ansiklopedi notu: 6 px piksel öncü çizgi (yatay + çapraz, crispEdges) ve küçük RPG etiket kutusu. */
const Callout: React.FC<{ label: string; tx: number; ty: number; lx: number; ly: number; appear: number; until: number }> = ({ label, tx, ty, lx, ly, appear, until }) => {
  const frame = useCurrentFrame();
  if (frame < appear || frame >= until) return null;
  const grow = Math.min(1, Math.floor((frame - appear) / 2 + 1) / 4);
  const ex = lx + (tx - lx) * grow;
  const ey = ly + (ty - ly) * grow;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1080} height={1920} shapeRendering="crispEdges">
        <polyline points={`${lx},${ly} ${ex},${ey}`} fill="none" stroke={INK} strokeWidth={12} />
        <polyline points={`${lx},${ly} ${ex},${ey}`} fill="none" stroke="#F2F2FA" strokeWidth={6} />
        {grow >= 1 ? <rect x={tx - 9} y={ty - 9} width={18} height={18} fill="#F2F2FA" stroke={INK} strokeWidth={6} /> : null}
      </svg>
      <div style={{ position: 'absolute', left: lx - (lx > 540 ? 0 : 0), top: ly - 66, padding: '12px 18px', background: '#0C1030', border: '6px solid #F2F2FA', outline: `6px solid ${INK}`, fontFamily: FONT, fontSize: 24, color: '#FFFFFF', whiteSpace: 'nowrap' }}>
        <Txt s={label} />
      </div>
    </>
  );
};

/** Altyazı: ≤4 sözcüklük öbek, söylenen sözcük turuncu. */
export const Captions: React.FC<{ words: Word[]; top: number }> = ({ words, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 4 || /[.?!,]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  const idx = chunks.findIndex((c, i) => t >= c[0]!.start - 0.05 && t < Math.min(chunks[i + 1]?.[0]!.start ?? Infinity, c[c.length - 1]!.end + 0.5) - 0.05);
  const c = chunks[idx];
  if (!c) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top, textAlign: 'center', fontFamily: FONT, fontSize: 44, lineHeight: '68px', color: '#FFFFFF', textShadow: `4px 4px 0 ${INK}, -2px -2px 0 ${INK}, 2px -2px 0 ${INK}, -2px 2px 0 ${INK}` }}>
      {c.map((w, i) => (
        <span key={i} style={{ color: t >= w.start && t < (c[i + 1]?.start ?? w.end + 0.15) ? ORANGE : '#FFFFFF' }}>
          <Txt s={w.w.toUpperCase()} />
          {i < c.length - 1 ? ' ' : ''}
        </span>
      ))}
    </div>
  );
};

/** Doruk yakın planı: 180×320 piksel kompozisyon 6× (Ep58 BladeToTheNeck). */
const CloseUp: React.FC = () => {
  const layer: React.CSSProperties = { ...PIXR, left: 0, top: 0, width: CU.w * CU.s, height: CU.h * CU.s };
  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0C1A' }}>
      <Img src={staticFile('aepoc2/closeup/cu-surprised.png')} style={layer} />
      <Img src={staticFile('aepoc2/closeup/cu-blade.png')} style={layer} />
    </AbsoluteFill>
  );
};

export const AnimeExplainedPoc01V2: React.FC<PocV2Props> = ({ words, previewLabel, narrationEdit, includeAudio = true }) => {
  usePixelFont();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = narrationEdit?.cues ?? V2_CUES;
  const tl = narrationEdit
    ? { ...narrationEdit, words, ws: (i: number) => words[i]!.start, we: (i: number) => words[i]!.end }
    : buildTimeline(words);
  const F = (s: number) => toFrame(s, fps);
  const ws = (i: number) => F(tl.ws(i));
  const we = (i: number) => F(tl.we(i));

  // --- vuruşlar ---
  const relStart = F(tl.releaseStart);
  const clip = F(tl.clipStart);
  const shout = clip + F(GAP.shoutInClip);
  const burst = clip + F(GAP.burstInClip);
  const swap = clip + F(GAP.shoutEndInClip);
  const vanish = ws(W.react);
  const appear = ws(W.ichigo2);
  const cuFrom = ws(W.throat);
  const cuTo = F(narrationEdit?.closeUpEnd ?? tl.segs[3]!.t0);

  // --- Ichigo durumu ---
  const relIdx = frame < relStart ? -1 : frame >= shout ? 3 : Math.min(2, Math.floor((frame - relStart) / F(0.13)));
  const shake = frame >= shout && frame < burst ? Math.round((random(`sh-${Math.floor(frame / 2)}`) - 0.5) * 8) : 0;
  const tFoot = throatFootX();

  let ichigo: React.ReactNode = null;
  if (frame < swap) {
    ichigo =
      relIdx < 0 ? (
        <Sprite name="ichigo-shikai" footX={ICHIGO_FOOT_X} src={idle('ichigo-shikai', frame, fps)} />
      ) : (
        <Sprite name="ichigo-release" footX={ICHIGO_FOOT_X} src={`aepoc2/release/ichigo-release_f${relIdx}.png`} />
      );
  } else if (frame < vanish) {
    ichigo = <Sprite name="ichigo-bankai" footX={ICHIGO_FOOT_X} src={idle('ichigo-bankai', frame, fps)} />;
  } else if (frame < vanish + 3) {
    ichigo = <Sprite name="ichigo-bankai" footX={ICHIGO_FOOT_X} src={idle('ichigo-bankai', frame, fps)} style={checker(frame < vanish + 2 ? 'half' : 'quarter')} />;
  } else if (frame >= appear && frame < cuTo) {
    ichigo = <Sprite name="ichigo-bankai-throat" footX={tFoot} src={idle('ichigo-bankai-throat', frame, fps, 2)} />;
  } else if (frame >= cuTo) {
    ichigo = <Sprite name="ichigo-bankai" footX={ICHIGO_FOOT_X} src={idle('ichigo-bankai', frame, fps)} />;
  }
  // ardıl görüntü: eski yerde soluk, mavi, yatay tarama çizgili; basamaklı söner
  const afterO = frame >= vanish && frame < vanish + 18 ? 0.55 - 0.1 * Math.floor((frame - vanish) / 3) : 0;
  const speedLines = frame >= vanish + 2 && frame < appear + 3;

  // --- metin pencereleri ---
  const plateY = 690;
  const showCU = frame >= cuFrom && frame < cuTo;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1B4FD8', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <Img src={staticFile('aepoc2/sokyoku-background.png')} style={{ ...PIXR, left: -10, top: -18, width: 1100, height: 1955, objectFit: 'cover' }} />
        <ReiatsuPillar cx={ICHIGO_FOOT_X - 124} groundY={GROUND_Y} from={relStart} peak={shout} to={burst + F(0.26)} />
        <Sprite name="byakuya" footX={BYAKUYA_FOOT_X} src={idle('byakuya', frame, fps, 4, 2)} />
        <Petals cx={BYAKUYA_FOOT_X - 80} cy={GROUND_Y - 330} gatherFrom={ws(W.byakuya2)} scatterAt={appear} />
        {afterO > 0 ? (
          <Sprite name="ichigo-bankai" footX={ICHIGO_FOOT_X} src={idle('ichigo-bankai', vanish, fps)} style={{ opacity: afterO, filter: 'brightness(0.7) sepia(1) hue-rotate(170deg) saturate(2.6)', ...checker('rows') }} />
        ) : null}
        {ichigo}
        <Kick x={tFoot} groundY={GROUND_Y} at={appear} />
        <DustBurst cx={ICHIGO_FOOT_X - 70} cy={GROUND_Y - 300} groundY={GROUND_Y} riseFrom={shout} burst={burst} ringLife={F(0.5)} maxRx={420} extra={[[96, 880, 126], [246, 840, 160], [420, 955, 142], [578, 988, 128], [707, 920, 124]]} />
        <Converge from={ws(W.concentrating)} to={we(W.speed)} cx={ICHIGO_FOOT_X} cy={GROUND_Y - 300} line={[310, 1111, 549, 1174]} />
        {speedLines
          ? Array.from({ length: 6 }, (_, k) => (
              <div key={k} style={{ position: 'absolute', left: ICHIGO_FOOT_X - 120 + Math.round(random(`sl-x-${k}`) * 120), top: GROUND_Y - 540 + k * 78, width: tFoot - ICHIGO_FOOT_X + 200 - Math.round(random(`sl-w-${k}`) * 160), height: PX, background: '#FFFFFF', opacity: 0.8 }} />
            ))
          : null}
        {/* bıçak parıltısı: "compact" anında Bankai kılıcı boyunca piksel parıltı */}
        {frame >= ws(W.compact) && frame < ws(W.compact) + 10 ? (
          <div style={{ position: 'absolute', left: Math.round(310 + (549 - 310) * ((frame - ws(W.compact)) / 10)), top: Math.round(1111 + (1174 - 1111) * ((frame - ws(W.compact)) / 10)) - PX * 2, width: PX * 3, height: PX, background: '#FFFFFF' }} />
        ) : null}
      </AbsoluteFill>

      {/* Bağlam künyesi */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FONT, fontSize: 24, color: '#FFFFFF', opacity: 0.85, textShadow: `3px 3px 0 ${INK}` }}>BLEACH · EPISODE 58</div>

      {/* S1: isim plakaları + yer kartı */}
      <Win x={60} y={plateY} appear={ws(W.ichigo)} until={we(W.opposite) + F(0.3)} size={22}>
        ICHIGO KUROSAKI
      </Win>
      <Win x={600} y={plateY} appear={ws(W.byakuya)} until={we(W.opposite) + F(0.3)} size={22}>
        BYAKUYA KUCHIKI
      </Win>
      <Win x={0} y={1530} center appear={ws(W.sokyoku)} until={we(W.opposite) + F(0.3)} size={24}>
        <Txt s="SŌKYOKU HILL" />
        <div style={{ fontSize: 18, color: '#BFD3FF' }}>SOUL SOCIETY ARC</div>
      </Win>

      {/* S3: Bankai adı (klip sonrası sessiz açılış) */}
      <Win x={0} y={640} center appear={burst + F(0.35)} until={ws(W.enormous)} size={44}>
        TENSA ZANGETSU
      </Win>

      {/* S4: ÖNCE kartı (opak, çerçeveli; şeffaf bindirme yok) + ansiklopedi notları */}
      {frame >= ws(W.enormous) && frame < we(W.sword) + F(0.6) ? (
        <div style={{ position: 'absolute', left: 673, top: 553, width: 344, height: 260, background: '#0C1030', border: '6px solid #F2F2FA', outline: `6px solid ${INK}`, overflow: 'hidden' }}>
          <Img src={staticFile('aepoc2/ichigo-shikai.png')} style={{ ...PIXR, left: 40, top: 33, width: 401 * 0.64, height: 424 * 0.64 }} />
          <div style={{ position: 'absolute', left: 12, top: 10, fontFamily: FONT, fontSize: 18, color: '#FFE45C', textShadow: `3px 3px 0 ${INK}` }}>BEFORE · SHIKAI</div>
        </div>
      ) : null}
      <Callout label="SLIM BLACK DAITŌ" tx={470} ty={1150} lx={345} ly={1015} appear={ws(W.slim)} until={we(W.coat) + F(0.8)} />
      <Callout label="LONG BLACK COAT" tx={120} ty={1260} lx={90} ly={1560} appear={ws(W.long)} until={we(W.coat) + F(0.8)} />

      {/* S5: güç → biçim → hız */}
      <Win x={0} y={1530} center appear={ws(W.concentrating)} until={we(W.mobility) + F(0.5)} size={22}>
        POWER → COMPACT FORM → SPEED
      </Win>

      {/* S6: Byakuya plakası yeniden */}
      <Win x={600} y={plateY} appear={ws(W.byakuya2)} until={vanish} size={22}>
        BYAKUYA KUCHIKI
      </Win>

      {showCU ? <CloseUp /> : null}

      {/* S8: kapanış kartı */}
      <Win x={0} y={610} center appear={we(W.faster) - F(0.2)} until={F(tl.total) + 10} size={44}>
        TENSA ZANGETSU
        <div style={{ fontSize: 24, color: ORANGE, marginTop: 8 }}>BUILT FOR SPEED</div>
      </Win>

      <Captions words={tl.words} top={showCU ? 975 : 430} />
      {previewLabel ? <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT, fontSize: 22, color: '#FFE45C', textShadow: '3px 3px 0 #000' }}>{previewLabel}</div> : null}

      {includeAudio && tl.segs.map((s, k) => {
        const frames = F(s.src1 - s.src0) + Number(!narrationEdit);
        return (
          <Sequence key={k} from={F(s.t0)} durationInFrames={frames} layout="none">
            <Audio src={staticFile('aepoc2/narration.wav')} trimBefore={F(s.src0)} durationInFrames={frames} />
          </Sequence>
        );
      })}
      {includeAudio && <Sequence from={clip} durationInFrames={F(GAP.clip) + 2} layout="none">
        <Audio src={staticFile('aepoc2/ichigo-bankai.wav')} volume={0.9} />
      </Sequence>}
    </AbsoluteFill>
  );
};

export const v2Duration = (words: Word[], fps: number) => Math.round(buildTimeline(words).total * fps);
export const SCALE_V2 = SCALE;
