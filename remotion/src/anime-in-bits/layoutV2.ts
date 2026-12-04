/**
 * Anime Explained PoC 01 · V2 — yerleşim + zaman çizelgesi (izole deney; kanal değil).
 * Sprite ölçüleri work/sprites-v2/sprites.json'dan (make_v2_assets.py çıktısı).
 * Anlatım tek ElevenLabs dosyasıdır; cümle sınırlarında bölünür ve aralara bırakma pozu, orijinal
 * "Bankai!" klibi, açılış duruşu ve gırtlak anı tutuşu yerleştirilir. Kelimeye bağlı vuruşlar sözcük
 * indeksinden (W) okunur; elle yazılan saniyeler yalnız anlatımdan bağımsız boşluk/efekt süreleridir.
 */
import type { Word } from '../shared/timing';

export const V2_SPRITES = {
  'ichigo-shikai': { canvas: [401, 424], baseline: 413, frontFoot: 204 },
  'ichigo-bankai': { canvas: [389, 420], baseline: 410, frontFoot: 202 },
  byakuya: { canvas: [213, 422], baseline: 411, frontFoot: 138 },
  'ichigo-release': { canvas: [601, 424], baseline: 413, frontFoot: 244 },
  'ichigo-bankai-throat': { canvas: [469, 420], baseline: 410, frontFoot: 202 },
} as const;
export type V2Sprite = keyof typeof V2_SPRITES;

export const SCALE = 1.4;
export const GROUND_Y = 1398;
export const ICHIGO_FOOT_X = 300;
export const BYAKUYA_FOOT_X = 951;
/** Gırtlak pozunda kılıç ucu (sprite pikseli) ve Byakuya'nın gırtlağı (sprite pikseli). */
export const THROAT_TIP = [435, 68] as const;
export const BYAKUYA_THROAT = [68, 66] as const;

export const box = (name: V2Sprite, footX: number) => {
  const s = V2_SPRITES[name];
  return {
    left: Math.round(footX - s.frontFoot * SCALE),
    top: Math.round(GROUND_Y - s.baseline * SCALE),
    w: Math.round(s.canvas[0] * SCALE),
    h: Math.round(s.canvas[1] * SCALE),
  };
};

/** Gırtlak pozunun ayak x'i: kılıç ucu Byakuya'nın gırtlağının 4 px önünde durur (temas efekti yok). */
export const throatFootX = () => {
  const by = box('byakuya', BYAKUYA_FOOT_X);
  const throatX = by.left + BYAKUYA_THROAT[0] * SCALE;
  const s = V2_SPRITES['ichigo-bankai-throat'];
  return Math.round(throatX - 4 - THROAT_TIP[0] * SCALE + s.frontFoot * SCALE);
};

/** Anlatım sözcük indeksleri (NARRATION_V2, experiments/anime-explained-poc-01/voice-v2.ts). */
export const W = {
  ichigo: 0,
  byakuya: 10,
  sokyoku: 13,
  arc: 19,
  opposite: 31,
  tensa: 32,
  enormous: 35,
  slim: 40,
  sword: 42,
  robes: 45,
  long: 48,
  coat: 50,
  concentrating: 52,
  compact: 59,
  speed: 64,
  mobility: 67,
  byakuya2: 68,
  bankaiDot: 80,
  but: 81,
  react: 85,
  ichigo2: 86,
  placed: 89,
  against: 92,
  throat: 94,
  tensa2: 95,
  faster: 107,
} as const;
export const WORD_COUNT = 108;

/** Anlatım öbekleri (sözcük aralığı) ve aralarına giren boşluklar (s). */
export const CHUNKS: readonly (readonly [number, number])[] = [
  [0, 31], // tanıtım + "did the opposite."
  [32, 80], // "Tensa Zangetsu." … "could be a Bankai."
  [81, 94], // doruk cümlesi
  [95, 107], // kapanış
];
export const GAP = {
  lead: 0.5, // ilk sözcükten önce sahne kurulur
  release: 1.3, // A bitince bırakma pozu + reiatsu birikimi, sonra klip
  clip: 2.0, // orijinal "Bankai!" klibi; anlatım susar
  shoutInClip: 0.44, // FFmpeg: ilk hecenin başlangıcı 0.439 s
  shoutEndInClip: 1.41, // FFmpeg: son hecenin bitişi 1.409 s
  burstInClip: 1.55, // son heceden sonra toz halkalara ayrılır
  revealHold: 1.1, // sessiz açılış duruşu
  preClimax: 0.35,
  throatHold: 2.0, // gırtlak yakın planı, anlatım yok
  tail: 1.6,
} as const;

export type Seg = { w0: number; w1: number; src0: number; src1: number; t0: number };
export type Timeline = {
  segs: Seg[];
  clipStart: number;
  releaseStart: number;
  total: number;
  /** Sözcüğün zaman çizelgesindeki başlangıç/bitişi (s). */
  ws: (i: number) => number;
  we: (i: number) => number;
  /** Altyazı için zaman çizelgesine taşınmış sözcükler. */
  words: Word[];
};

const PAD0 = 0.06;
const PAD1 = 0.14;

export const buildTimeline = (words: Word[]): Timeline => {
  const segs: Seg[] = [];
  let t = GAP.lead;
  let clipStart = 0;
  let releaseStart = 0;
  CHUNKS.forEach(([w0, w1], k) => {
    const src0 = Math.max(0, words[w0]!.start - PAD0);
    const src1 = words[w1]!.end + PAD1;
    segs.push({ w0, w1, src0, src1, t0: t });
    t += src1 - src0;
    if (k === 0) {
      releaseStart = t;
      clipStart = t + GAP.release;
      t = clipStart + GAP.clip + GAP.revealHold;
    } else if (k === 1) t += GAP.preClimax;
    else if (k === 2) t += GAP.throatHold;
    else t += GAP.tail;
  });
  const segOf = (i: number) => segs.find((s) => i >= s.w0 && i <= s.w1)!;
  const map = (i: number, v: number) => {
    const s = segOf(i);
    return s.t0 + (v - s.src0);
  };
  return {
    segs,
    clipStart,
    releaseStart,
    total: t,
    ws: (i) => map(i, words[i]!.start),
    we: (i) => map(i, words[i]!.end),
    words: words.map((w, i) => ({ ...w, start: map(i, w.start), end: map(i, w.end) })),
  };
};
