/**
 * GamingShortOverlay için Studio / duman testi örnek props. Gerçek render'da EP `cs overlay-props` çıktısını verir.
 * Kelimeler short01 words.json'dan iki parça, gerçek süreleriyle: 0–10 ("Right after … a clip") ve 67–76
 * ("What if … at all?"). İkinci parça 4.3 sn'ye kaydırıldı (sentetik birleştirme, gerçek zaman çizelgesi değil).
 * Atıf ve kart metinleri EP brifindeki değerlerdir. Son sahne SCOPE değildir (bitiş kartı SCOPE'u örtemez).
 */
import type { Caption } from '@remotion/captions';
import type { Scene, ShortOverlayProps, Word } from './types';

const round3 = (x: number): number => Math.round(x * 1000) / 1000;

const PART_A: Word[] = [
  { w: 'Right', start: 0, end: 0.28 },
  { w: 'after', start: 0.28, end: 0.66 },
  { w: 'GTA', start: 0.66, end: 1.08 },
  { w: '6', start: 1.08, end: 1.5 },
  { w: 'came', start: 1.5, end: 1.82 },
  { w: 'out,', start: 1.82, end: 2.18 },
  { w: 'one', start: 2.52, end: 2.76 },
  { w: 'player', start: 2.76, end: 3.1 },
  { w: 'posted', start: 3.1, end: 3.48 },
  { w: 'a', start: 3.48, end: 3.8 },
  { w: 'clip', start: 3.8, end: 3.94 },
];

const PART_B_REAL: Word[] = [
  { w: 'What', start: 27.9, end: 29.06 },
  { w: 'if', start: 29.06, end: 29.26 },
  { w: 'GTA', start: 29.26, end: 29.66 },
  { w: "6's", start: 29.66, end: 30.24 },
  { w: 'world', start: 30.24, end: 30.56 },
  { w: "doesn't", start: 30.56, end: 31.06 },
  { w: 'need', start: 31.06, end: 31.26 },
  { w: 'you', start: 31.26, end: 31.46 },
  { w: 'at', start: 31.46, end: 31.58 },
  { w: 'all?', start: 31.58, end: 31.88 },
];

const PART_B_START = 4.3;
const TAIL_SECONDS = 3;
const shift = PART_B_START - (PART_B_REAL[0]?.start ?? PART_B_START);

const words: Word[] = [
  ...PART_A,
  ...PART_B_REAL.map((w) => ({ w: w.w, start: round3(w.start + shift), end: round3(w.end + shift) })),
];

const total = round3((words[words.length - 1]?.end ?? 0) + TAIL_SECONDS);
const TITLE_FROM = PART_A.length;
const titleStart = words[TITLE_FROM]?.start ?? 0;
const partAEnd = PART_A[PART_A.length - 1]?.end ?? 0;

const scenes: Scene[] = [
  { id: 'S01', words: [0, PART_A.length - 1], type: 'clip', assetId: 'SCOPE', start: 0, end: titleStart },
  { id: 'S02', words: [TITLE_FROM, words.length - 1], type: 'clip', assetId: 'ART_COVER', start: titleStart, end: total },
];

/** Başlık aralığı hide_captions'ta varsayılır: yalnız ilk parçanın altyazısı. */
const captions: Caption[] = [
  { text: PART_A.map((w) => w.w).join(' '), startMs: 0, endMs: Math.round(partAEnd * 1000), timestampMs: null, confidence: null },
];

export const sampleShortProps: ShortOverlayProps = {
  words,
  tailSeconds: TAIL_SECONDS,
  introSeconds: 0,
  captions,
  scenes,
  attributions: {
    SCOPE: 'u/newmaker--- · r/GTA6unmoderated · Nov 2026',
    ART_COVER: 'Official artwork · Rockstar Games',
  },
  elements: [
    { id: 'TITLE', kind: 'ShortTitle', from: TITLE_FROM, to: words.length - 1, data: { text: "What if GTA 6's world doesn't need you at all?" } },
    {
      id: 'END',
      kind: 'ShortEndCard',
      from: words.length,
      to: 'END',
      leadIn: 'pause',
      data: { title: "GTA 6's NPCs Feel Alive. Can We Prove It?", cta: 'Full video on the channel', channel: 'Press Start Theory' },
    },
  ],
};
