/**
 * Anime Explained PoC 01 — yerleşim ve zaman çizelgesi (izole deney; kanal değil).
 * Sprite ölçüleri work/sprites/layout.json'dan kopyalandı (make_extras.py çıktısı).
 * Zamanlar saniyede; kareye toFrame(s, fps) ile çevrilir. Anlatıma bağlı vuruşlar words.json kelime
 * indeksinden okunur (cueAt), elle saniye yazılan yalnız anlatımdan bağımsız efekt süreleridir.
 */
export const SPRITES = {
  'ichigo-shikai': { canvas: [401, 424], baseline: 413, frontFoot: 204 },
  'ichigo-bankai': { canvas: [389, 420], baseline: 410, frontFoot: 202 },
  byakuya: { canvas: [213, 422], baseline: 411, frontFoot: 138 },
} as const;
export type SpriteName = keyof typeof SPRITES;

/** Karakter ölçeği: ana referanstaki karakter/kare oranına yakın, hamle mesafesine yer bırakır. */
export const SCALE = 1.4;
/** Arka plan (941×1672) 1080 genişliğe ölçeklenince platonun ön kenarı. */
export const GROUND_Y = 1398;
/** Ichigo'nun ön ayağının video x'i (shikai ve Bankai aynı ayak çapasını paylaşır). */
export const ICHIGO_FOOT_X = 300;
/** Byakuya'nın arka (sağ) ayağının video x'i → sprite sol kenarı ≈ 758. */
export const BYAKUYA_FOOT_X = 951;
/** Hamle: Bankai kılıç ucu Byakuya'nın önünde durur (çarpışma yok). */
export const DASH_PX = 210;

/** Narration kelime indeksleri (props.words). */
export const CUE = {
  hookEnd: 12, // "Bankai?"
  tensa: 13, // "Tensa" — dumanın halkalara ayrıldığı an
  compareFrom: 15, // "condenses"
  compareTo: 24, // "speed."
  byakuya: 25, // "Byakuya"
  byakuyaEnd: 32, // "Bankai."
  closed: 35, // "closed"
  instant: 40, // "instant."
} as const;

/** Anlatımdan bağımsız efekt süreleri (s). */
export const FX = {
  reiatsuLead: 0.25, // "Bankai?"nin bitişinden önce
  dustRise: 0.45,
  swapBeforeTensa: 0.3, // sert kesme, duman tam örtüyken
  ringLife: 0.45,
  dashDur: 0.27,
  tail: 0.6,
} as const;

export const spriteBox = (name: SpriteName, footX: number) => {
  const s = SPRITES[name];
  const w = Math.round(s.canvas[0] * SCALE);
  const h = Math.round(s.canvas[1] * SCALE);
  const left = Math.round(footX - s.frontFoot * SCALE);
  const top = Math.round(GROUND_Y - s.baseline * SCALE);
  return { left, top, w, h };
};
