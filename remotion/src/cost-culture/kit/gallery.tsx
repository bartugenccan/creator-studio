/**
 * KitGallery (P2b görsel onay durağı): her blok 3,5 sn, iki oran. CCKitShortDemo: words.json'a bağlı sahne
 * listesi + açılış imzası. CCKitCompositionDemo: ürün kesiti + sinematik arka plan üstünde ~13 sn kompozisyon.
 * Buradaki tüm rakam ve metinler ÖRNEKTİR — veri değildir; künyeler "Sample — not data" yazar.
 * Kelime zamanları sabit formülle üretilmiş örnek fikstürdür (gerçek kayıt değil).
 *
 * Örnek görseller kendi üretimimizdir (brand/sample_assets_blender.py) ve repoda durmaz: render_kit.py bunları
 * geçici public klasörünün `cc-sample/` altına koyar. Studio'da açmak için aynı düzende `--public-dir` ver.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { toFrame, type Word } from '../../shared/timing';
import { CCFontLoader, FONT } from '../fonts';
import { CC, P, type Layout } from '../tokens';
import { resolveScene, SceneStack } from './SceneStack';
import type { BackdropMedia, RatioTagsTiming, SceneBlock, SceneList } from './types';

const fps = CC.motion.fps;
/** Galeri hücresi 3,5 sn (galeri yalnız varsayılan fps'te kaydedilir). */
export const BLOCK_FRAMES = toFrame(3.5, fps);

const CUP = 'cc-sample/cup.png';
const bg = (layout: Layout, scrimOpacity = 0.3): BackdropMedia => ({ src: `cc-sample/bg-${layout}.png`, scrim: 'ink', scrimOpacity, push: 0.07 });

/** Deterministik örnek kelime zamanlaması (uzunluğa göre süre; cümle sonunda es). */
export const sampleWords = (text: string, t0: number): Word[] => {
  let t = t0;
  return text.split(' ').map((w) => {
    const d = 0.16 + 0.032 * w.length;
    const word = { w, start: Number(t.toFixed(3)), end: Number((t + d).toFixed(3)) };
    t += d + (/[.?!]$/.test(w) ? 0.34 : 0.05);
    return word;
  });
};

const SAMPLE_SOURCE = 'Sample — not data';
const SERIES = [
  { value: 3.1, label: '2019' },
  { value: 3.25, label: '2020' },
  { value: 3.5, label: '2021' },
  { value: 3.95, label: '2022' },
  { value: 4.4, label: '2023' },
  { value: 4.85, label: '2024' },
];

type Entry = { name: string; blocks: (at: { start: number; end: number }) => SceneBlock[] };

const galleryEntries = (layout: Layout, words: Word[]): Entry[] => {
  const v = layout === 'vertical';
  return [
    { name: 'SerifEmphasis · ink', blocks: (at) => [{ kind: 'SerifEmphasis', surface: 'ink', ...at, props: { lead: v ? 'Why the coffee\nstill costs' : 'Why the coffee still\ncosts', word: 'more' } }] },
    {
      name: 'DataCard series + SourceStamp · paper',
      blocks: (at) => [{ kind: 'DataCard', surface: 'paper', ...at, props: { value: 4.85, decimals: 2, prefix: '$', label: 'Average cup · sample', unit: 'per cup', source: SAMPLE_SOURCE, claimId: 'C-000', points: SERIES } }],
    },
    { name: 'KineticCaption · paper', blocks: (at) => [{ kind: 'KineticCaption', surface: 'paper', ...at, props: { from: 0, to: words.length - 1, focus: [6, 12] } }] },
    {
      name: 'DepthHeadline (tag) · ink',
      blocks: (at) => [{ kind: 'DepthHeadline', surface: 'ink', ...at, props: { kicker: 'The hidden economics', lines: [{ text: 'What', scale: 'l' }, { text: 'PRICE', scale: 'xl', behind: true }, { text: 'hides', scale: 'l', serif: true }], object: 'tag' } }],
    },
    { name: 'ChapterNumeral · paper', blocks: (at) => [{ kind: 'ChapterNumeral', surface: 'paper', ...at, props: { n: 1, title: 'Who pays for the free refill', kicker: 'Chapter 01 · long form' } }] },
    { name: 'PriceTag · ink', blocks: (at) => [{ kind: 'PriceTag', surface: 'ink', ...at, props: { value: 4.85, from: 1.5, decimals: 2, revealSeconds: 0.667, caption: 'Same cup. New price.' } }] },
    {
      name: 'DataCard negative · ink',
      blocks: (at) => [{ kind: 'DataCard', surface: 'ink', ...at, props: { value: -38.2, decimals: 1, suffix: '%', label: 'Margin change · sample', tone: 'negative', source: SAMPLE_SOURCE, claimId: 'C-001' } }],
    },
    {
      name: 'DepthHeadline (receipt) · paper',
      blocks: (at) => [{ kind: 'DepthHeadline', surface: 'paper', ...at, props: { lines: [{ text: 'The', scale: 'm' }, { text: 'RECEIPT', scale: v ? 'l' : 'xl', behind: true }, { text: 'never lies', scale: 'l', serif: true }], object: 'receipt' } }],
    },
    { name: 'SerifEmphasis · paper', blocks: (at) => [{ kind: 'SerifEmphasis', surface: 'paper', ...at, props: { lead: 'There’s more\nto the', word: 'price.' } }] },
    {
      name: 'MoneyFlow · ink',
      blocks: (at) => [
        {
          kind: 'MoneyFlow',
          surface: 'ink',
          ...at,
          props: {
            total: 4.85,
            totalLabel: 'Where one cup goes · sample',
            items: [
              { label: 'Rent', value: 1.45 },
              { label: 'Labour', value: 1.6 },
              { label: 'Coffee and milk', value: 0.9 },
              { label: 'Cup and lid', value: 0.25 },
            ],
            focus: 0,
            source: SAMPLE_SOURCE,
            claimId: 'C-002',
          },
        },
      ],
    },
    {
      name: 'PartOfWhole · paper',
      blocks: (at) => [
        { kind: 'PartOfWhole', surface: 'paper', ...at, props: { part: 0.9, whole: 4.85, partLabel: 'Coffee and milk · sample', wholeLabel: 'is the drink itself', decimals: 2, currency: '$', source: SAMPLE_SOURCE, claimId: 'C-003' } },
      ],
    },
    {
      name: 'SideBySide + cutouts · paper',
      blocks: (at) => [
        {
          kind: 'SideBySide',
          surface: 'paper',
          ...at,
          props: {
            title: 'Two cups, one menu',
            a: { label: 'Small', value: 3.45, sublabel: '8 oz', image: { src: CUP, width: 0.7 } },
            b: { label: 'Large', value: 4.85, sublabel: '16 oz', image: { src: CUP, width: 0.95 } },
            prefix: '$',
            delta: 'diff',
            focus: 'b',
            source: SAMPLE_SOURCE,
            claimId: 'C-004',
          },
        },
      ],
    },
    {
      name: 'DocumentHighlight · ink',
      blocks: (at) => [
        {
          kind: 'DocumentHighlight',
          surface: 'ink',
          ...at,
          props: {
            docTitle: 'Sample filing · not a real document',
            lines: ['Revenue grew during the year.', 'Occupancy costs rose faster than sales, mainly because of lease renewals.', 'We expect this trend to continue.'],
            highlight: { line: 1, phrase: 'Occupancy costs rose faster than sales' },
            source: SAMPLE_SOURCE,
            claimId: 'C-005',
          },
        },
      ],
    },
    {
      name: 'DepthHeadline + cutout · cinematic backdrop',
      blocks: (at) => [
        { kind: 'DepthHeadline', surface: 'ink', backdrop: bg(layout), ...at, props: { kicker: 'Original render · sample', lines: [{ text: 'Inside', scale: 'l' }, { text: 'THE CUP', scale: 'xl', behind: true }], object: { src: CUP, width: 1.5 }, overlap: 0.2 } },
      ],
    },
    {
      name: 'PriceTag + product · cinematic backdrop',
      blocks: (at) => [
        { kind: 'PriceTag', surface: 'ink', backdrop: bg(layout), ...at, props: { value: 4.85, decimals: 2, revealSeconds: 0.4, product: { src: CUP, width: v ? 0.9 : 0.8 } } },
      ],
    },
    {
      name: 'DataCard + video backdrop',
      blocks: (at) => [
        {
          kind: 'DataCard',
          surface: 'ink',
          backdrop: { src: `cc-sample/clip-${layout}.mp4`, kind: 'video', scrim: 'ink', scrimOpacity: 0.55, push: 0 },
          ...at,
          props: { value: 4.85, decimals: 2, prefix: '$', label: 'Over footage · sample', unit: 'per cup', source: SAMPLE_SOURCE, claimId: 'C-006', points: SERIES },
        },
      ],
    },
    // RatioTags: bütün evreler 3,5 sn hücrede, exit (0,2 sn) öncesi biter. Zamanlar örnektir (prodüksiyon words.json'dan verir).
    { name: 'RatioTags (solid) · ink', blocks: (at) => [{ kind: 'RatioTags', surface: 'ink', ...at, props: { ratio: 2, gapStyle: 'solid', showSplit: true, showDetach: true, timing: RATIO_SAMPLE_TIMING } }] },
    { name: 'RatioTags (hatch) · paper', blocks: (at) => [{ kind: 'RatioTags', surface: 'paper', ...at, props: { ratio: 2, gapStyle: 'hatch', showSplit: true, showDetach: true, timing: RATIO_SAMPLE_TIMING } }] },
  ];
};

const RATIO_SAMPLE_TIMING: RatioTagsTiming = {
  split: { start: 0.1, dur: 0.333 },
  grow: { start: 0.6, dur: 0.8 },
  gap: { start: 1.55, dur: 0.4 },
  detach: { start: 2.1, dur: 0.6 },
  outline: { start: 2.8, dur: 0.4 },
};

const build = (layout: Layout): { scene: SceneList; names: string[]; surfaces: ('ink' | 'paper')[] } => {
  const captionIndex = 2;
  const words = sampleWords('The cup costs less than the lid. The rent costs more than both.', (captionIndex * BLOCK_FRAMES) / fps + 0.2);
  const entries = galleryEntries(layout, words);
  const perEntry = entries.map((e, i) => e.blocks({ start: i * BLOCK_FRAMES, end: (i + 1) * BLOCK_FRAMES }));
  const blocks = perEntry.flat();
  // SourceStamp bindirmesi yalnız ikinci girişte örneklenir.
  blocks.push({ kind: 'SourceStamp', start: BLOCK_FRAMES, end: 2 * BLOCK_FRAMES, props: { source: SAMPLE_SOURCE, claimId: 'claim-ledger · C-000', corner: 'tl' } });
  return {
    scene: { layout, surface: 'ink', words, blocks, durationInFrames: entries.length * BLOCK_FRAMES },
    names: entries.map((e) => e.name),
    surfaces: perEntry.map((b) => b[0]!.surface ?? 'ink'),
  };
};

export const galleryScene = (layout: Layout): SceneList => build(layout).scene;
export const GALLERY_NAMES = build('vertical').names;
export const GALLERY_FRAMES = GALLERY_NAMES.length * BLOCK_FRAMES;

/** Galeri etiketi — yalnız inceleme için, yayın kompozisyonlarında yoktur. */
const GalleryLabel: React.FC<{ layout: Layout }> = ({ layout }) => {
  const f = useCurrentFrame();
  const i = Math.min(GALLERY_NAMES.length - 1, Math.floor(f / BLOCK_FRAMES));
  const onInk = build(layout).surfaces[i] === 'ink';
  return (
    <div style={{ position: 'absolute', right: 24, top: 24, fontFamily: FONT.mono, fontSize: 20, letterSpacing: '0.06em', textTransform: 'uppercase', color: onInk ? P.ash : P.ink, opacity: 0.9 }}>
      KIT {String(i + 1).padStart(2, '0')} · {GALLERY_NAMES[i]} · sample, not data
    </div>
  );
};

export const KitGallery: React.FC<{ layout: Layout }> = ({ layout }) => (
  <AbsoluteFill>
    <SceneStack scene={galleryScene(layout)} />
    <CCFontLoader>
      <GalleryLabel layout={layout} />
    </CCFontLoader>
  </AbsoluteFill>
);

// ---------- Short demo: words.json'a bağlı sahne listesi ----------
const DEMO_WORDS = sampleWords('Your coffee costs $4.85. But the cup? Almost nothing. Here’s where the money really goes.', 0.15);

export const shortDemoScene: SceneList = {
  layout: 'vertical',
  surface: 'ink',
  words: DEMO_WORDS,
  tailSeconds: 0.9,
  signature: true,
  blocks: [
    { kind: 'PriceTag', surface: 'ink', span: { from: 0, to: 3 }, props: { value: 4.85, decimals: 2, revealSeconds: 0.4, caption: 'Your coffee.' } },
    { kind: 'SourceStamp', span: { from: 2, to: 3 }, props: { source: SAMPLE_SOURCE, claimId: 'claim-ledger · C-000', corner: 'bl' } },
    { kind: 'KineticCaption', surface: 'paper', span: { from: 4, to: 8 }, props: { from: 4, to: 8, focus: [8] } },
    { kind: 'SerifEmphasis', surface: 'ink', span: { from: 9, to: 'END' }, props: { lead: 'Here’s where\nthe money\nreally', word: 'goes.' } },
  ],
};
export const SHORT_DEMO_FRAMES = resolveScene(shortDemoScene).duration;

export const KitShortDemo: React.FC = () => <SceneStack scene={shortDemoScene} />;

// ---------- Kompozisyon demosu (~13 sn): PriceTag + KineticCaption + DepthHeadline + SerifEmphasis, ürün kesiti ----------
const COMP_HOOK = sampleWords('Four eighty-five. For one cup of coffee.', 0.2);
const COMP_MID = sampleWords('But what is actually inside the cup?', 4.35);
const COMP_END = sampleWords('There’s more to the price.', 8.9);
const COMP_WORDS = [...COMP_HOOK, ...COMP_MID, ...COMP_END];
const midFrom = COMP_HOOK.length;
const endFrom = midFrom + COMP_MID.length;

export const compositionDemoScene: SceneList = {
  layout: 'vertical',
  surface: 'ink',
  words: COMP_WORDS,
  durationInFrames: 390,
  signature: true,
  // Tek sinematik zemin bütün sahnenin altında sürer; bloklar boyamaz.
  media: [{ media: bg('vertical', 0.22), start: 0, end: 390 }],
  blocks: [
    { kind: 'PriceTag', backdrop: 'none', start: 0, end: 123, props: { value: 4.85, decimals: 2, revealSeconds: 0.4, product: { src: CUP, width: 0.7 } } },
    { kind: 'KineticCaption', start: 4, end: 123, props: { from: 0, to: midFrom - 1, position: 'lower' } },
    {
      kind: 'DepthHeadline',
      backdrop: 'none',
      start: 123,
      end: 258,
      props: { kicker: 'The hidden economics', lines: [{ text: 'What’s inside', scale: 'm' }, { text: 'THE CUP', scale: 'xl', behind: true }], object: { src: CUP, width: 1.5 }, overlap: 0.2 },
    },
    { kind: 'KineticCaption', start: 129, end: 258, props: { from: midFrom, to: endFrom - 1, position: 'lower' } },
    { kind: 'SerifEmphasis', backdrop: 'none', start: 258, end: 390, props: { lead: 'There’s more\nto the', word: 'price.', wordAt: COMP_WORDS.length - 1, align: 'center' } },
    { kind: 'SourceStamp', start: 306, end: 390, props: { source: SAMPLE_SOURCE, claimId: 'claim-ledger · C-000', corner: 'bl' } },
  ],
};
export const COMPOSITION_DEMO_FRAMES = resolveScene(compositionDemoScene).duration;

export const KitCompositionDemo: React.FC = () => <SceneStack scene={compositionDemoScene} />;
