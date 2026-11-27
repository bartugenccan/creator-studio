/**
 * GamingOverlay için Studio / duman testi SENTETİK örnek props (pilotun sample-props.ts kopyası). Gerçek prodüksiyon verisi değildir:
 * kelimeler "word0".."word68", zamanlar düzenli aralıklı, metinler yer tutucudur.
 * Gerçek render'da EP `cs overlay-props` çıktısını `--props` ile verir.
 * Zaman `cs overlay-props` gibi video zamanındadır: 6 s intro (kelimeler 6.0'dan başlar), kelime 9 ile 10 arasında
 * 1.5 s es (bölüm kartı). Sahne start/end saniyeleri editplan.ts `sceneTimings` kuralıyla hesaplanır:
 * ilk sahne 0'da, es sonrası sahne önceki kelimenin bitişinde, diğerleri kendi ilk kelimesinin başında açılır.
 * Her `kind`'dan en az bir öğe içerir (saniye çapalı INTRO dahil).
 */
import type { Caption } from '@remotion/captions';
import type { OverlayProps, Scene, Word } from './types';

const WORD_COUNT = 69;
const INTRO_SECONDS = 6;
const PAUSE_SECONDS = 1.5;
const PAUSE_BEFORE = new Set([10]);
const TAIL_SECONDS = 2;
const round3 = (x: number): number => Math.round(x * 1000) / 1000;

const words: Word[] = Array.from({ length: WORD_COUNT }, (_, i) => {
  const start = round3(INTRO_SECONDS + i * 0.45 + (i >= 10 ? PAUSE_SECONDS : 0));
  return { w: `word${i}`, start, end: round3(start + 0.35) };
});

const wordAt = (i: number): Word => {
  const w = words[i];
  if (w === undefined) throw new Error(`sample-props: word ${i} missing`);
  return w;
};

const total = round3(wordAt(WORD_COUNT - 1).end + TAIL_SECONDS);

type SceneSpec = Pick<Scene, 'words' | 'type' | 'assetId'>;

const SCENE_SPECS: SceneSpec[] = [
  { words: [0, 9], type: 'clip', assetId: 'asset-a' },
  { words: [10, 18], type: 'clip', assetId: 'asset-b' },
  { words: [19, 31], type: 'own' },
  { words: [32, 41], type: 'clip', assetId: 'asset-a' },
  { words: [42, 46], type: 'own' },
  { words: [47, 49], type: 'clip', assetId: 'asset-b' },
  { words: [50, 55], type: 'own' },
  { words: [56, 59], type: 'clip', assetId: 'asset-a' },
  { words: [60, 62], type: 'own' },
  { words: [63, 66], type: 'clip', assetId: 'asset-a' },
  { words: [67, 68], type: 'color' },
];

const sceneStart = (k: number, i: number): number => {
  if (i === 0) return 0;
  return PAUSE_BEFORE.has(k) ? wordAt(k - 1).end : wordAt(k).start;
};

const starts = SCENE_SPECS.map((s, i) => sceneStart(s.words[0], i));

const scenes: Scene[] = SCENE_SPECS.map((s, i) => ({
  id: `S${String(i + 1).padStart(2, '0')}`,
  ...s,
  start: round3(starts[i] ?? 0),
  end: round3(starts[i + 1] ?? total),
}));

const CHUNK = 6;
const captions: Caption[] = [];
for (let c = 0; c < WORD_COUNT; c += CHUNK) {
  const chunk = words.slice(c, c + CHUNK);
  const first = chunk[0];
  const last = chunk[chunk.length - 1];
  if (first === undefined || last === undefined) continue;
  const names = chunk.map((w) => w.w);
  captions.push({
    text: `${names.slice(0, 3).join(' ')}\n${names.slice(3).join(' ')}`.trim(),
    startMs: Math.round(first.start * 1000),
    endMs: Math.round(last.end * 1000),
    timestampMs: null,
    confidence: null,
  });
}

export const sampleProps: OverlayProps = {
  words,
  tailSeconds: TAIL_SECONDS,
  introSeconds: INTRO_SECONDS,
  captions,
  scenes,
  attributions: { 'asset-a': 'Source · Outlet', 'asset-b': 'Other Source · Outlet' },
  elements: [
    {
      id: 'INTRO',
      kind: 'IntroTitles',
      fromSeconds: 0,
      toSeconds: INTRO_SECONDS,
      data: { channel: 'Channel Name', channelAt: [0.3, 2.2], title: 'Video Title', titleAt: [2.5, 5.6] },
    },
    // from: 1 (0 değil): timing.ts'te from 0 → kare 0 olur ve intro'yla çakışırdı.
    { id: 'E01', kind: 'InfoCard', from: 1, to: 4, data: { variant: 'source', lines: ['Source line', 'Secondary line'], tag: 'TAG' } },
    { id: 'E02', kind: 'VideoTitleCard', from: 5, to: 9, data: { title: 'Video Title', revealAt: 7 } },
    { id: 'E03', kind: 'RetroTitleCard', from: 10, to: 9, leadIn: 'pause', data: { title: 'Section Title' } },
    { id: 'E04', kind: 'InfoCard', from: 10, to: 14, data: { variant: 'name', lines: ['Name', 'Role line', 'Detail line'], holdNote: { text: 'Hold note', at: 13 } } },
    { id: 'E05', kind: 'InfoCard', from: 15, to: 18, data: { variant: 'big', big: '100+', lines: ['Label for the number'] } },
    { id: 'E06', kind: 'TermCard', from: 19, to: 21, data: { label: 'TERM', text: 'Short definition of the term.' } },
    {
      id: 'E07',
      kind: 'BeatWords',
      from: 22,
      to: 24,
      fullFrame: true,
      data: { beats: [{ text: 'One', at: 22 }, { text: 'Two', at: 23 }, { text: 'Three', at: 24 }] },
    },
    {
      id: 'E08',
      kind: 'EvidenceBoard',
      from: 25,
      to: 31,
      data: {
        columns: ['Column A', 'Column B', 'Column C'],
        highlights: [{ column: 0, at: 26 }, { column: 'Column C', at: 29 }],
        entries: [
          { column: 0, text: 'Entry one', at: 27 },
          { column: 1, text: 'Entry two', at: 28 },
          { column: 2, text: 'Entry three', at: 30 },
        ],
        caption: 'Caption line',
        pullBackAt: 31,
      },
    },
    { id: 'E09', kind: 'HourRing', from: 32, to: 36, data: { label: ['Label line', 'Second label'], centerBeat: { text: '24', at: 35 } } },
    { id: 'E10', kind: 'InfoCard', from: 32, to: 36, data: { variant: 'statement', lines: ['Statement line'] } },
    {
      id: 'E11',
      kind: 'SplitReviewCards',
      from: 37,
      to: 41,
      data: {
        heading: { text: 'Heading', at: 37 },
        left: [{ lines: ['Outlet A', 'Review line'], at: 37 }],
        right: [{ lines: ['Outlet B', 'Review line'], at: 39 }],
        footer: { text: 'Footer line', at: 41 },
      },
    },
    {
      id: 'E12',
      kind: 'BarCounter',
      from: 42,
      to: 46,
      data: {
        bars: [
          { label: 'Item A', value: 250000, at: 42 },
          { label: 'Item B', value: 600000, display: '600,000+', at: 43 },
          { label: 'Item C', value: 100000, at: 44 },
        ],
        markOf: 'Item C',
        markAt: 45,
        markLabel: 'Mark label',
        footnote: 'Footnote line',
      },
    },
    { id: 'E13', kind: 'InfoCard', from: 47, to: 49, data: { variant: 'typewriter', lines: ['Typed line of text.'], typeAt: 47 } },
    {
      id: 'E14',
      kind: 'InfoCard',
      from: 50,
      to: 53,
      fullFrame: true,
      data: { variant: 'bullets', title: 'List Title', items: [{ text: 'First item', at: 51 }, { text: 'Second item', at: 52 }, { text: 'Third item', at: 53 }] },
    },
    { id: 'E15', kind: 'InfoCard', from: 54, to: 55, fullFrame: true, data: { variant: 'corner', lines: ['Corner Name', 'Corner line'], shrinkAt: 55 } },
    {
      id: 'E16',
      kind: 'LineageLine',
      from: 56,
      to: 59,
      data: {
        nodes: [{ label: 'Node A', sub: 'Year A' }, { label: 'Node B', sub: 'Year B' }, { label: 'Node C', sub: 'Year C' }],
        arrowLabels: ['Arrow one', 'Arrow two'],
        extendAt: 57,
        tags: [{ text: 'Tag line', at: 58 }],
        barLine: { label: 'Bar label', at: 59 },
      },
    },
    {
      id: 'E17',
      kind: 'SourceTimeline',
      from: 60,
      to: 62,
      data: {
        sources: [
          { name: 'Source A', sub: 'Outlet', stamp: 'STAMP A', at: 60 },
          { name: 'Source B', stamp: 'STAMP B' },
          { name: 'Source C', sub: 'Outlet', stamp: 'STAMP C', at: 61 },
        ],
        launch: { label: 'Launch label' },
        highlight: [{ text: 'Highlight line', at: 62 }],
        notes: [{ source: 'Source B', text: 'Note line' }],
      },
    },
    { id: 'E18', kind: 'ClosingLine', from: 63, to: 66, data: { lines: ['Closing line one', 'Closing line two'], lineAt: [63, 65], barAt: 64 } },
    { id: 'E19', kind: 'BarLine', from: 67, to: 68, data: { label: 'Bar label', at: 67 } },
    { id: 'E20', kind: 'EndCard', from: WORD_COUNT, to: 'END', leadIn: 'pause', data: { title: 'Channel Name' } },
  ],
};
