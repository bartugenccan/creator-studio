/** Bileşenlerin kelime indeksini kareye çevirmesi için ortak bağlam (tek kaynak: timing.ts). */
import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { cueEndFrame, cueFrame, type Word } from './timing';

type TimingValue = { words: readonly Word[]; tailSeconds: number; fps: number };

const TimingCtx = createContext<TimingValue | null>(null);

export const TimingProvider: React.FC<TimingValue & { children: React.ReactNode }> = ({ words, tailSeconds, fps, children }) => {
  const value = useMemo(() => ({ words, tailSeconds, fps }), [words, tailSeconds, fps]);
  return <TimingCtx.Provider value={value}>{children}</TimingCtx.Provider>;
};

export const useTiming = (): TimingValue => {
  const v = useContext(TimingCtx);
  if (v === null) throw new Error('[timing] TimingProvider missing');
  return v;
};

/** (kelime indeksi) → mutlak kare, words[at].start. */
export const useCue = (): ((at: number) => number) => {
  const { words, fps } = useTiming();
  return useCallback((at: number) => cueFrame(words, at, fps), [words, fps]);
};

/** (kelime indeksi) → mutlak kare, words[at].end. */
export const useCueEnd = (): ((at: number) => number) => {
  const { words, fps } = useTiming();
  return useCallback((at: number) => cueEndFrame(words, at, fps), [words, fps]);
};
