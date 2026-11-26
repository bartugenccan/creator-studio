/**
 * words.json kelime indeksleri → saniye → kare. Kural `cs render` ile aynıdır (EP kararı, 2026-11-26):
 * - başlangıç = from === 0 ? 0 : words[from].start; leadIn 'pause' ise words[from-1].end
 * - bitiş     = to === 'END' || to + 1 >= words.length ? toplam : words[to+1].start
 * - toplam    = words[son].end + tailSeconds
 * - kare      = Math.round(t * fps); etkin aralık start <= kare < end
 * Öğe içi ipucu (`at`) = at === 0 ? 0 : words[at].start (başlangıç kuralıyla aynı).
 * Saniye uydurulmaz; geçersiz indeks hata fırlatır (render sessizce kaymaz).
 * `words` video zamanında verilebilir (intro + es kaydırılmış, `cs overlay-props`); kural aynı kalır, ek kaydırma yapılmaz.
 * Not: from 0 / at 0 her zaman kare 0'dır (video başı); intro varsa bu intro'nun başıdır.
 */
export type Word = { w: string; start: number; end: number };
export type WordSpan = { from: number; to: number | 'END'; leadIn?: 'pause' };
export type FrameSpan = { start: number; end: number };

const fail = (msg: string): never => {
  throw new Error(`[timing] ${msg}`);
};

const wordAt = (words: readonly Word[], i: number, what: string): Word => {
  if (!Number.isInteger(i)) return fail(`${what}: word index ${String(i)} is not an integer`);
  const w = words[i];
  if (w === undefined) return fail(`${what}: word index ${i} out of range (0..${words.length - 1})`);
  return w;
};

export const toFrame = (seconds: number, fps: number): number => Math.round(seconds * fps);

export const totalSeconds = (words: readonly Word[], tailSeconds: number): number => {
  const last = words[words.length - 1];
  return (last === undefined ? 0 : last.end) + tailSeconds;
};

export const totalFrames = (words: readonly Word[], tailSeconds: number, fps: number): number =>
  Math.max(1, toFrame(totalSeconds(words, tailSeconds), fps));

export const spanStartSeconds = (words: readonly Word[], from: number, leadIn?: 'pause'): number => {
  if (from === 0) return 0;
  if (leadIn === 'pause') return wordAt(words, from - 1, 'leadIn (from-1)').end;
  return wordAt(words, from, 'from').start;
};

export const spanEndSeconds = (words: readonly Word[], tailSeconds: number, to: number | 'END'): number => {
  if (to === 'END') return totalSeconds(words, tailSeconds);
  if (!Number.isInteger(to) || to < -1) return fail(`to: ${String(to)} must be an integer >= -1 or 'END'`);
  if (to + 1 >= words.length) return totalSeconds(words, tailSeconds);
  return wordAt(words, to + 1, 'to+1').start;
};

export const spanFrames = (words: readonly Word[], tailSeconds: number, fps: number, span: WordSpan): FrameSpan => ({
  start: toFrame(spanStartSeconds(words, span.from, span.leadIn), fps),
  end: toFrame(spanEndSeconds(words, tailSeconds, span.to), fps),
});

/** Kelimenin başladığı kare (öğe içi ipucu). */
export const cueFrame = (words: readonly Word[], at: number, fps: number): number =>
  toFrame(at === 0 ? 0 : wordAt(words, at, 'cue').start, fps);

/** Kelimenin bittiği kare (yalnız "satır bitince" ipuçları için). */
export const cueEndFrame = (words: readonly Word[], at: number, fps: number): number =>
  toFrame(wordAt(words, at, 'cue end').end, fps);

export const isActive = (frame: number, span: FrameSpan): boolean => frame >= span.start && frame < span.end;

/**
 * 0→1 ilerleme. `interpolate` kesin artan giriş aralığı ister; iki ipucu aynı kareye düşebileceği için
 * ham [cueA, cueB] aralığı yerine her animasyon bu yardımcıdan geçer (süre en az 1 kare).
 */
export const ramp = (frame: number, start: number, duration: number): number => {
  const d = Math.max(1, duration);
  return Math.min(1, Math.max(0, (frame - start) / d));
};

/** Kademeli (retro) ilerleme: ramp sonucunu `steps` basamağa yuvarlar. */
export const stepped = (p: number, steps: number): number => Math.floor(p * steps) / Math.max(1, steps);
