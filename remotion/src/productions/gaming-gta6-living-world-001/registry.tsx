/**
 * kind → bileşen.
 * - defaultFull: öğede `fullFrame` verilmezse kullanılan biçim
 *   (true = opak G-C zemin üstünde tam kare; false = görüntü üstünde saydam bindirme).
 * - fadeInFrames: öğede `fadeInFrames` verilmezse kullanılan giriş çapraz geçişi (kare; yoksa 0 = sert giriş).
 *   Öğe sarmalayıcısı (tam karede zemin dahil) öğe başlangıcından itibaren bu kadar karede opaklık 0→1 (doğrusal)
 *   belirir; bu sürede alttaki katmanlar (atıf satırı, saydam öğeler) çizilmeye devam eder.
 */
import type React from 'react';
import { BarCounter } from '../../gaming/BarCounter';
import { BarLine } from '../../gaming/BarLine';
import { BeatWords } from '../../gaming/BeatWords';
import { ClosingLine } from '../../gaming/ClosingLine';
import { END_CARD_FADE_FRAMES, EndCard } from '../../gaming/EndCard';
import { EvidenceBoard } from '../../gaming/EvidenceBoard';
import { HourRing } from '../../gaming/HourRing';
import { InfoCard } from '../../gaming/InfoCard';
import { IntroTitles } from '../../gaming/IntroTitles';
import { LineageLine } from '../../gaming/LineageLine';
import { RetroTitleCard } from '../../gaming/RetroTitleCard';
import { SourceTimeline } from '../../gaming/SourceTimeline';
import { SplitReviewCards } from '../../gaming/SplitReviewCards';
import { TermCard } from '../../gaming/TermCard';
import { VideoTitleCard } from '../../gaming/VideoTitleCard';
import type { CardProps } from '../../gaming/types';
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
