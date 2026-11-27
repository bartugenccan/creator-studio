/**
 * kind → bileşen (kanal format kiti). Yeni kind yalnız katalogda karşılığı yoksa eklenir; eklenince
 * channels/gaming-entertainment/FORMAT_KIT.md kataloğuna da yazılır (tools testi denetler).
 * - defaultFull: öğede `fullFrame` verilmezse kullanılan biçim
 *   (true = opak G-C zemin üstünde tam kare; false = görüntü üstünde saydam bindirme).
 * - fadeInFrames: öğede `fadeInFrames` verilmezse kullanılan giriş çapraz geçişi (kare; yoksa 0 = sert giriş).
 *   Öğe sarmalayıcısı (tam karede zemin dahil) öğe başlangıcından itibaren bu kadar karede opaklık 0→1 (doğrusal)
 *   belirir; bu sürede alttaki katmanlar (atıf satırı, saydam öğeler) çizilmeye devam eder.
 */
import type React from 'react';
import { BarCounter } from '../BarCounter';
import { BarLine } from '../BarLine';
import { BeatWords } from '../BeatWords';
import { ClosingLine } from '../ClosingLine';
import { END_CARD_FADE_FRAMES, EndCard } from '../EndCard';
import { EvidenceBoard } from '../EvidenceBoard';
import { HourRing } from '../HourRing';
import { InfoCard } from '../InfoCard';
import { IntroTitles } from '../IntroTitles';
import { LineageLine } from '../LineageLine';
import { RetroTitleCard } from '../RetroTitleCard';
import { SourceTimeline } from '../SourceTimeline';
import { SplitReviewCards } from '../SplitReviewCards';
import { TermCard } from '../TermCard';
import { VideoTitleCard } from '../VideoTitleCard';
import type { CardProps } from '../types';
import type { ElementKind } from './types';

export type RegistryEntry = { component: React.FC<CardProps>; defaultFull: boolean; fadeInFrames?: number };

export const REGISTRY: Record<ElementKind, RegistryEntry> = {
  IntroTitles: { component: IntroTitles, defaultFull: false },
  RetroTitleCard: { component: RetroTitleCard, defaultFull: true },
  VideoTitleCard: { component: VideoTitleCard, defaultFull: false },
  InfoCard: { component: InfoCard, defaultFull: false },
  TermCard: { component: TermCard, defaultFull: true },
  BeatWords: { component: BeatWords, defaultFull: false },
  EvidenceBoard: { component: EvidenceBoard, defaultFull: true },
  HourRing: { component: HourRing, defaultFull: false },
  SplitReviewCards: { component: SplitReviewCards, defaultFull: false },
  BarCounter: { component: BarCounter, defaultFull: true },
  LineageLine: { component: LineageLine, defaultFull: false },
  BarLine: { component: BarLine, defaultFull: false },
  SourceTimeline: { component: SourceTimeline, defaultFull: true },
  ClosingLine: { component: ClosingLine, defaultFull: false },
  EndCard: { component: EndCard, defaultFull: true, fadeInFrames: END_CARD_FADE_FRAMES },
};

export const isKind = (k: unknown): k is ElementKind =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(REGISTRY, k);
