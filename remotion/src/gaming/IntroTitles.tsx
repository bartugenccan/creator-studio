/**
 * IntroTitles: anlatımdan önceki açılış (saydam bindirme, tam kare DEĞİL; altında açılış görüntüsü akar).
 * data: {
 *   channel: string,                 kanal adı, olduğu gibi gösterilir (harf dönüştürme yok)
 *   channelAt: [inSec, outSec],      MUTLAK video saniyesi (kelime indeksi değil); kare = Math.round(s·fps)
 *   title: string,                   video başlığı (VideoTitleCard görsel dili, VideoTitleText)
 *   titleAt: [inSec, outSec],        MUTLAK video saniyesi
 *   tag?: string                     isteğe bağlı kısa Press Start 2P etiketi (verilmezse çizilmez)
 * }
 * - Zemin: görüntüyü öldürmeden alttan ve ortadan G-C zemine doğru koyu gradient.
 * - Kanal adı Bebas Neue; retro vurgu yanında yanıp sönen sinyal renkli blok imleç (div, metin değil).
 * - Giriş easeOut, çıkış easeInOut (adımlı değil); her ilerleme useCurrentFrame()'den, rastgelelik yok.
 * - Her şey öğe bitişinden bir kare önce (end - 1) tamamen kaybolmuş olur; öğe bitişinde anlatım girer.
 */
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { withAlpha } from '../shared/color';
import { getNumList, getStr } from '../shared/data';
import { useTiming } from '../shared/TimingContext';
import { ramp, toFrame } from '../shared/timing';
import { FONT } from './fonts';
import { COLOR, TEXT_SHADOW } from './layout';
import { PixelSquare, RetroTag } from './parts';
import type { CardProps } from './types';
import { easeInOut, easeOut } from './types';
import { VideoTitleText } from './VideoTitleCard';

/** Giriş ve çıkış uzunluğu (kare). Aralık kısaysa ikisi de aralığa sığacak şekilde kısalır. */
const IN_FRAMES = 15;
const OUT_FRAMES = 10;
const BLINK_FRAMES = 12;
const CHANNEL_SIZE = 132;

const BACKDROP = [
  `radial-gradient(ellipse 70% 55% at 50% 50%, ${withAlpha(COLOR.bg, 0.5)} 0%, ${withAlpha(COLOR.bg, 0)} 100%)`,
  `linear-gradient(to top, ${withAlpha(COLOR.bg, 0.85)} 0%, ${withAlpha(COLOR.bg, 0.4)} 45%, ${withAlpha(COLOR.bg, 0.1)} 100%)`,
].join(', ');

/** [giriş, çıkış] saniye çifti → mutlak kare; çift yoksa fallback. Çıkış en geç `last` karesidir. */
const pairFrames = (list: readonly number[], fps: number, fallback: readonly [number, number], last: number): [number, number] => {
  const a = list[0];
  const b = list[1];
  const s = a === undefined || b === undefined ? fallback[0] : toFrame(a, fps);
  const e = a === undefined || b === undefined ? fallback[1] : toFrame(b, fps);
  const end = Math.min(e, last);
  return [s, Math.max(s + 1, end)];
};

/** s'de easeOut giriş, e'de biten easeInOut çıkış. reveal: giriş ilerlemesi; alpha: çıkış çarpanı (e'de 0). */
const envelope = (frame: number, s: number, e: number): { reveal: number; alpha: number } => {
  const len = Math.max(1, e - s);
  const inLen = Math.max(1, Math.min(IN_FRAMES, Math.floor(len / 2)));
  const outLen = Math.max(1, Math.min(OUT_FRAMES, len - inLen));
  return {
    reveal: easeOut(ramp(frame, s, inLen)),
    alpha: 1 - easeInOut(ramp(frame, e - outLen, outLen)),
  };
};

export const IntroTitles: React.FC<CardProps> = ({ data, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useTiming();
  const last = Math.max(start + 1, end - 1);
  const span = last - start;

  const channel = getStr(data, 'channel');
  const title = getStr(data, 'title');
  const tag = getStr(data, 'tag');
  const [chS, chE] = pairFrames(getNumList(data, 'channelAt'), fps, [start, start + Math.round(span * 0.4)], last);
  const [tiS, tiE] = pairFrames(getNumList(data, 'titleAt'), fps, [start + Math.round(span * 0.45), last], last);

  const ch = envelope(frame, chS, chE);
  const ti = envelope(frame, tiS, tiE);

  // Zemin: öğe başında açılır, başlığın çıkışıyla birlikte söner ve end - 1'de sıfırdır.
  const bgIn = easeOut(ramp(frame, start, IN_FRAMES));
  const bgOutStart = Math.min(Math.max(start + 1, tiE - OUT_FRAMES), last - 1);
  const bgOut = 1 - easeInOut(ramp(frame, bgOutStart, last - bgOutStart));
  const bgAlpha = bgIn * bgOut;

  // İmleç: giriş boyunca sabit, sonra BLINK_FRAMES aralıkla yanıp söner (kareye bağlı, deterministik).
  const blinkOn = frame < chS + IN_FRAMES || Math.floor((frame - chS - IN_FRAMES) / BLINK_FRAMES) % 2 === 0;
  const channelOpacity = ch.reveal * ch.alpha;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: BACKDROP, opacity: bgAlpha }} />
      {channel !== undefined && channelOpacity > 0 ? (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: channelOpacity }}>
            {tag !== undefined ? <RetroTag text={tag} size={18} color={COLOR.muted} /> : null}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                transform: `translateY(${interpolate(ch.reveal, [0, 1], [14, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT.title,
                  fontSize: CHANNEL_SIZE,
                  lineHeight: 0.95,
                  color: COLOR.text,
                  textShadow: TEXT_SHADOW,
                  letterSpacing: `${interpolate(ch.reveal, [0, 1], [0.16, 0.06])}em`,
                }}
              >
                {channel}
              </div>
              <PixelSquare size={Math.round(CHANNEL_SIZE * 0.7)} style={{ width: 20, opacity: blinkOn ? 1 : 0 }} />
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
      {title !== undefined && ti.reveal * ti.alpha > 0 ? (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <VideoTitleText title={title} reveal={ti.reveal} opacity={ti.alpha} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
