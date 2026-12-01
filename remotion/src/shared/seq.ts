/**
 * seq() — küçük, saf koreografi yardımcısı (motion-playbook §6, §11; motion-implementation-plan C.2-2).
 * Adımlar saniyede yazılır; kare yalnız `toFrame(s, fps)` ile hesaplanır → aynı sıra 30 ve 60 fps'te aynı zamana düşer.
 *
 *   const s = seq([
 *     { id: 'kicker', at: 0, dur: 0.333 },
 *     { id: 'head', after: 'kicker', offset: -0.1, dur: 0.4 },
 *     { id: 'price', atWord: 7, dur: 0.267, ease: EASE.counter },
 *   ], { fps, words });
 *   s.progress('head', frame) // 0→1
 *
 * Çapa: `at` (sn) | `after` (önceki adımın bitişi) | `atWord` (words.json indeksi, timing.ts cueFrame kuralı); hiçbiri yoksa at 0.
 * `offset` (sn) çapaya eklenir. Geçersiz giriş hata fırlatır (sessizce kaymaz).
 * Bilinçli olarak küçük: zaman çizelgesi motoru değildir; GSAP/HyperFrames yerine geçmez.
 * Saf modül: yalnız ./timing.ts içe aktarır (Node tip ayıklamasıyla tools/ testleri de yükler).
 */
import { cueFrame, ramp, toFrame, type Word } from './timing.ts';

export type SeqStep = {
  id: string;
  at?: number;
  after?: string;
  atWord?: number;
  offset?: number;
  dur: number;
  ease?: (t: number) => number;
};
export type SeqSpan = { id: string; start: number; dur: number; end: number };
export type Seq = {
  spans: readonly SeqSpan[];
  start: (id: string) => number;
  end: (id: string) => number;
  /** 0→1; adımın `ease`'i varsa uygulanır. */
  progress: (id: string, frame: number) => number;
};

const fail = (msg: string): never => {
  throw new Error(`[seq] ${msg}`);
};

export const seq = (steps: readonly SeqStep[], opts: { fps: number; words?: readonly Word[] }): Seq => {
  const { fps, words = [] } = opts;
  if (!(fps > 0)) fail(`fps geçersiz: ${String(fps)}`);
  const byId = new Map<string, SeqSpan & { ease?: (t: number) => number }>();
  for (const st of steps) {
    if (!st.id) fail('id boş');
    if (byId.has(st.id)) fail(`id tekrar: ${st.id}`);
    const anchors = [st.at !== undefined, st.after !== undefined, st.atWord !== undefined].filter(Boolean).length;
    if (anchors > 1) fail(`${st.id}: at / after / atWord'den yalnız biri`);
    if (!(st.dur > 0)) fail(`${st.id}: dur > 0 olmalı (sn)`);
    let anchor = 0;
    if (st.at !== undefined) {
      if (!(st.at >= 0)) fail(`${st.id}: at ≥ 0 olmalı`);
      anchor = toFrame(st.at, fps);
    } else if (st.after !== undefined) {
      const prev = byId.get(st.after);
      if (!prev) fail(`${st.id}: after '${st.after}' önce tanımlanmalı`);
      anchor = prev!.end;
    } else if (st.atWord !== undefined) {
      anchor = cueFrame(words, st.atWord, fps);
    }
    const start = anchor + toFrame(st.offset ?? 0, fps);
    if (start < 0) fail(`${st.id}: başlangıç 0'dan önce`);
    const dur = Math.max(1, toFrame(st.dur, fps));
    byId.set(st.id, { id: st.id, start, dur, end: start + dur, ease: st.ease });
  }
  const get = (id: string) => byId.get(id) ?? fail(`bilinmeyen adım: ${id}`);
  return {
    spans: [...byId.values()].map(({ id, start, dur, end }) => ({ id, start, dur, end })),
    start: (id) => get(id).start,
    end: (id) => get(id).end,
    progress: (id, frame) => {
      const s = get(id);
      const p = ramp(frame, s.start, s.dur);
      return s.ease ? s.ease(p) : p;
    },
  };
};
