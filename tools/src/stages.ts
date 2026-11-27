/**
 * 23 aşamalı üretim hattı (plan §2.10) veri olarak.
 * Yol desenleri kök önekiyle yazılır:
 *   repo:  repo köküne göre        → `repo:{prod}/research.md`
 *   media: MEDIA_DIR köküne göre   → `media:{prod}/audio/raw/*.wav`
 * Yer tutucular: {prod} = productions/<channel>/<id>, {channel}, {id}.
 * Vault'a hiçbir alt ajan yazamaz; vault yolu hiçbir ajan için listelenmez.
 */
import type { Channel } from './paths.ts';

export type Requirement =
  | { kind: 'gate'; gate: GateId }
  | { kind: 'files'; paths: string[]; channels?: Channel[] }
  | { kind: 'glob'; pattern: string }
  | { kind: 'research-no-critical' }
  | { kind: 'reviews-complete' }
  | { kind: 'manifest-valid' }
  | { kind: 'publish-status'; value: string };

export type GateId = 'G1' | 'G2' | 'G3' | 'G4' | 'G5';

export interface Stage {
  n: number;
  key: string;
  name: string;
  owner: string;
  outputs: string[];
  /** Bu aşamaya GİRİŞ koşulları (cs advance denetler). */
  requires: Requirement[];
  /** Yalnız bu kanallarda geçerli (yoksa ikisi). */
  channels?: Channel[];
}

export const STAGES: Stage[] = [
  { n: 1, key: 'idea-inbox', name: 'IDEA INBOX', owner: 'EP', outputs: ['vault not (inbox)'], requires: [] },
  { n: 2, key: 'idea-evaluation', name: 'IDEA EVALUATION', owner: 'idea-evaluator', outputs: ['evaluations/<channel>/<id>.md'], requires: [] },
  { n: 3, key: 'idea-selected', name: 'IDEA SELECTED', owner: 'user/EP', outputs: ['vault selected'], requires: [{ kind: 'gate', gate: 'G1' }] },
  { n: 4, key: 'research', name: 'RESEARCH', owner: 'research-agent', outputs: ['research.md', 'sources.csv', 'claim-ledger.md'], requires: [] },
  {
    n: 5, key: 'story-development', name: 'STORY DEVELOPMENT', owner: 'scriptwriter', outputs: ['story-analysis.md', 'outline.md'],
    requires: [{ kind: 'files', paths: ['repo:{prod}/research.md', 'repo:{prod}/sources.csv', 'repo:{prod}/claim-ledger.md'] }, { kind: 'research-no-critical' }],
  },
  {
    n: 6, key: 'script-draft', name: 'SCRIPT DRAFT', owner: 'scriptwriter', outputs: ['script.vN.md'],
    requires: [{ kind: 'files', paths: ['repo:{prod}/story-analysis.md', 'repo:{prod}/outline.md'] }],
  },
  { n: 7, key: 'script-review', name: 'SCRIPT REVIEW', owner: 'critics → EP', outputs: ['review-*.md', 'script-review.md'], requires: [{ kind: 'glob', pattern: 'repo:{prod}/script.v*.md' }] },
  { n: 8, key: 'user-script-approval', name: 'USER SCRIPT APPROVAL', owner: 'user', outputs: ['G2'], requires: [{ kind: 'reviews-complete' }] },
  { n: 9, key: 'creative-direction', name: 'CREATIVE DIRECTION', owner: 'creative-director', outputs: ['director-notes.md'], requires: [{ kind: 'gate', gate: 'G2' }] },
  { n: 10, key: 'storyboard', name: 'STORYBOARD', owner: 'creative-director', outputs: ['storyboard.md'], requires: [{ kind: 'gate', gate: 'G2' }, { kind: 'files', paths: ['repo:{prod}/director-notes.md'] }] },
  {
    n: 11, key: 'shot-list', name: 'SHOT LIST', owner: 'creative-director (+ gameplay-researcher yalnız dış kaynak; açık karar 21)', outputs: ['shot-list.csv', 'footage-plan.md'],
    requires: [{ kind: 'gate', gate: 'G2' }, { kind: 'files', paths: ['repo:{prod}/storyboard.md'] }],
  },
  {
    n: 12, key: 'voice-recording', name: 'VOICE RECORDING', owner: 'user (Audacity)', outputs: ['media:{prod}/audio/raw/*.wav'],
    requires: [
      { kind: 'gate', gate: 'G2' },
      { kind: 'files', paths: ['repo:{prod}/shot-list.csv'] },
      { kind: 'files', paths: ['repo:{prod}/footage-plan.md'], channels: ['gaming-entertainment'] },
    ],
  },
  { n: 13, key: 'transcription', name: 'TRANSCRIPTION & TIMING', owner: 'EP (cs narration-diff)', outputs: ['transcript.md', 'words.json', 'narration-deviations.md'], requires: [{ kind: 'gate', gate: 'G2' }, { kind: 'glob', pattern: 'media:{prod}/audio/raw/*.wav' }] },
  {
    n: 14, key: 'asset-collection', name: 'ASSET COLLECTION', owner: 'EP cs asset add (kullanıcının dosyası) / gameplay-researcher (dış kaynak) / sound-designer', outputs: ['asset-manifest.csv', 'sound-design-plan.md', 'audio-cue-sheet.csv'],
    requires: [{ kind: 'gate', gate: 'G3' }],
  },
  {
    n: 15, key: 'motion-graphics', name: 'MOTION GRAPHICS', owner: 'motion-graphics', outputs: ['remotion/src/productions/<id>/'],
    requires: [{ kind: 'gate', gate: 'G3' }, { kind: 'files', paths: ['repo:{prod}/sound-design-plan.md', 'repo:{prod}/audio-cue-sheet.csv'] }, { kind: 'files', paths: ['repo:{prod}/asset-manifest.csv'], channels: ['gaming-entertainment'] }],
  },
  { n: 16, key: 'video-assembly', name: 'VIDEO ASSEMBLY', owner: 'video-editor', outputs: ['edit-plan.json'], requires: [{ kind: 'gate', gate: 'G3' }] },
  { n: 17, key: 'audio-post', name: 'AUDIO POST', owner: 'EP (cs audio-post)', outputs: ['media:{prod}/audio/post/'], requires: [{ kind: 'files', paths: ['repo:{prod}/edit-plan.json'] }] },
  { n: 18, key: 'preview', name: 'PREVIEW', owner: 'EP (cs render)', outputs: ['media:{prod}/render/preview.mp4'], requires: [{ kind: 'glob', pattern: 'media:{prod}/audio/post/*.wav' }, { kind: 'manifest-valid' }] }, // açık karar 10 (2026-11-25): manifest koşulu 16'dan buraya
  { n: 19, key: 'quality-control', name: 'QUALITY CONTROL', owner: 'quality-control', outputs: ['qc-report.md'], requires: [{ kind: 'files', paths: ['media:{prod}/render/preview.mp4'] }] },
  { n: 20, key: 'user-final-approval', name: 'USER FINAL APPROVAL', owner: 'user', outputs: ['G4'], requires: [{ kind: 'files', paths: ['repo:{prod}/qc-report.md'] }, { kind: 'manifest-valid' }] },
  { n: 21, key: 'final-export', name: 'FINAL EXPORT', owner: 'EP (cs export-final)', outputs: ['final.mp4', 'SRT', 'thumbnail', 'atıf bloğu'], requires: [{ kind: 'gate', gate: 'G4' }] },
  { n: 22, key: 'publishing', name: 'PUBLISHING', owner: 'EP (cs publish)', outputs: ['publish-package.md', 'upload journal', 'publish_status'], requires: [{ kind: 'gate', gate: 'G4' }, { kind: 'files', paths: ['media:{prod}/render/final.mp4'] }] },
  { n: 23, key: 'published', name: 'PUBLISHED', owner: 'EP', outputs: ['vault published'], requires: [{ kind: 'gate', gate: 'G5' }, { kind: 'publish-status', value: 'published' }] },
];

export const FIRST_PRODUCTION_STAGE = 4;

export function stageByNumber(n: number): Stage {
  const s = STAGES.find((x) => x.n === n);
  if (!s) throw new Error(`Aşama yok: ${n}`);
  return s;
}

/**
 * Ajan → yazabileceği yol desenleri. EP (ana oturum) denetlenmez; state.json ve vault
 * hiçbir ajanın listesinde yoktur.
 */
export const AGENT_WRITES: Record<string, string[]> = {
  // Faz 2
  'idea-evaluator': ['repo:evaluations/{channel}/{id}.md', 'repo:evaluations/{channel}/{id}.v*.md'],
  'research-agent': ['repo:{prod}/research.md', 'repo:{prod}/sources.csv', 'repo:{prod}/claim-ledger.md'],
  scriptwriter: ['repo:{prod}/story-analysis.md', 'repo:{prod}/outline.md', 'repo:{prod}/script.v*.md', 'repo:{prod}/CHANGELOG.md'],
  'viewer-critic': ['repo:{prod}/review-viewer.md'],
  'retention-critic': ['repo:{prod}/review-retention.md'],
  'script-doctor': ['repo:{prod}/review-script-doctor.md'],
  'gaming-enthusiast': ['repo:{prod}/review-enthusiast.md'],
  skeptic: ['repo:{prod}/review-skeptic.md'],
  // Faz 4
  'creative-director': ['repo:{prod}/director-notes.md', 'repo:{prod}/storyboard.md', 'repo:{prod}/shot-list.csv'],
  'gameplay-researcher': ['repo:{prod}/footage-plan.md', 'repo:{prod}/asset-manifest.csv', 'repo:{prod}/rights/**'], // indirme yok: medya dosyasını EP, kullanıcı onayıyla edinir (açık karar 4)
  'sound-designer': ['repo:{prod}/sound-design-plan.md', 'repo:{prod}/audio-cue-sheet.csv'],
  // İyileştirme turu 1: kontakt sayfalarını kare kimliğiyle etiketler ve çekim satırlarına aday önerir.
  // Saniye hesabı, kesim ve manifest satırı `cs footage` (EP) işidir; ajan medya yazmaz.
  'footage-scout': ['repo:{prod}/footage/scout/**'],
  'motion-graphics': ['repo:remotion/src/productions/{id}/**', 'repo:remotion/src/shared/**', 'repo:remotion/src/gaming/**', 'repo:remotion/src/ai/**'],
  // EP modeli: transcript.md, narration-deviations.md, captions.srt, audio/post, render ve
  // qc/measurements.json yalnız EP'nin çalıştırdığı `cs` komutlarıyla üretilir. Ajan bunları
  // yazabilseydi hash'leri doğru ama içeriği sahte bir fark raporu ya da ölçüm üretebilirdi.
  'video-editor': ['repo:{prod}/edit-plan.json'],
  'quality-control': ['repo:{prod}/qc-report.md'],
  // AI pilotu
  'screen-recording-agent': ['repo:{prod}/recording-guide.md'],
};

/** Kanal başına zorunlu inceleme dosyaları (plan §2.2; sıra önemlidir). */
export const REVIEWS: Record<Channel, { agent: string; file: string; role: string }[]> = {
  'gaming-entertainment': [
    { agent: 'viewer-critic', file: 'review-viewer.md', role: 'Target Viewer' },
    { agent: 'retention-critic', file: 'review-retention.md', role: 'Retention Critic' },
    { agent: 'script-doctor', file: 'review-script-doctor.md', role: 'Story Editor' },
    { agent: 'gaming-enthusiast', file: 'review-enthusiast.md', role: 'Gaming Enthusiast' },
    { agent: 'skeptic', file: 'review-skeptic.md', role: 'Skeptic' },
  ],
  'ai-product-building': [
    { agent: 'script-doctor', file: 'review-script-doctor.md', role: 'Script Doctor' },
    { agent: 'viewer-critic', file: 'review-viewer.md', role: 'Viewer Critic' },
  ],
};

/**
 * Ara taslak incelemesi (kullanıcı, 2026-11-27; iyileştirme turu madde 13): ara sürümlerde yalnız bu eleştirmenler.
 * Tam panel (REVIEWS) G2'den önceki son taslakta bir kez çalışır; G2 denetimi (reviewsComplete) yine tam paneli
 * güncel senaryo hash'iyle ister, bu liste kapıyı gevşetmez.
 */
export const INTERIM_REVIEWS: Record<Channel, string[]> = {
  'gaming-entertainment': ['retention-critic', 'skeptic'],
  'ai-product-building': ['script-doctor', 'viewer-critic'],
};

export const ALL_REVIEW_FILES = [...new Set(Object.values(REVIEWS).flat().map((r) => r.file))];

export function expandPattern(pattern: string, channel: string, id: string): string {
  return pattern
    .replaceAll('{prod}', `productions/${channel}/${id}`)
    .replaceAll('{channel}', channel)
    .replaceAll('{id}', id);
}

export function agentPatterns(agent: string, channel: string, id: string): string[] {
  const p = AGENT_WRITES[agent];
  if (!p) throw new Error(`Bilinmeyen ajan: ${agent}`);
  return p.map((x) => expandPattern(x, channel, id));
}
