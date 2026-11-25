/** Faz 4 test fikstürleri: onaylı senaryo, words.json, edit-plan, manifest. Gerçek kayıt yok; test tonu kullanılır. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { csvCell } from '../src/csv.ts';
import { EDIT_PLAN_SCHEMA, type Scene, WORDS_SCHEMA, type Word } from '../src/editplan.ts';
import { MANIFEST_FIELDS, type ManifestRow } from '../src/manifest.ts';
import { type Channel, type Config, mediaProductionDir } from '../src/paths.ts';
import { loadState, saveState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { startedProduction, write } from './helpers.ts';

export const CH: Channel = 'gaming-entertainment';

export const SCRIPT = `---
title: test
---

# Hook

This is a short test of the narration pipeline today.

[B-ROLL: test pattern]
`;

/** Kayıtta: "short" tekrarlandı, "the" eksik. */
export const WORDS: Word[] = [
  { w: 'This', start: 0.5, end: 0.8 },
  { w: 'is', start: 0.85, end: 1.0 },
  { w: 'a', start: 1.05, end: 1.1 },
  { w: 'short', start: 1.15, end: 1.5 },
  { w: 'short', start: 1.55, end: 1.9 },
  { w: 'test', start: 2.0, end: 2.4 },
  { w: 'of', start: 2.45, end: 2.6 },
  { w: 'narration', start: 2.7, end: 3.3 },
  { w: 'pipeline', start: 3.4, end: 4.0 },
  { w: 'today.', start: 4.1, end: 5.5 },
];

export function media(cfg: Config, id: string, rel = ''): string {
  return join(mediaProductionDir(cfg.mediaDir!, CH, id), rel);
}

export function setStage(cfg: Config, id: string, stage: number): void {
  const s = loadState(cfg, id);
  s.stage = stage;
  saveState(cfg, s);
}

/** Prodüksiyon + script.v1.md + G2 kaydı (inceleme akışı g2.test.ts'te sınanır). */
export function approvedProduction(cfg: Config, id: string): void {
  startedProduction(cfg, id, CH);
  const p = write(cfg, CH, id, 'script.v1.md', SCRIPT);
  const s = loadState(cfg, id);
  s.gates.G2 = { gate: 'G2', approved_at: '2026-11-25T00:00:00Z', approved_by: 'user', recorded_by: 'EP', files: { 'script.v1.md': sha256FileSync(p) } };
  s.stage = 13;
  saveState(cfg, s);
}

export function writeMediaFile(cfg: Config, id: string, rel: string, content: string | Buffer): string {
  const p = media(cfg, id, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
  return p;
}

/** words.json, `audio` dosyasının gerçek hash'iyle. */
export function writeWords(cfg: Config, id: string, audioRel = 'audio/raw/take1.wav', words = WORDS): void {
  const sha = sha256FileSync(media(cfg, id, audioRel));
  write(cfg, CH, id, 'words.json', JSON.stringify({ schema: WORDS_SCHEMA, audio: audioRel, audio_sha256: sha, model: 'test', language: 'en', words }, null, 2));
}

export const SCENES: Scene[] = [
  { id: 's1', words: [0, 2], visual: { type: 'color', color: '#000000' } },
  { id: 's2', words: [3, 5], visual: { type: 'own', file: 'graphics/card.png' } },
  { id: 's3', words: [6, 9], visual: { type: 'clip', asset_id: 'clip1', in: 1 } },
];

export function writePlan(cfg: Config, id: string, scenes: Scene[] = SCENES, extra: Record<string, unknown> = {}): void {
  write(cfg, CH, id, 'edit-plan.json', JSON.stringify({ schema: EDIT_PLAN_SCHEMA, production: id, narration: 'audio/post/narration.wav', scenes, ...extra }, null, 2));
}

export function row(id: string, over: Partial<ManifestRow> = {}): ManifestRow {
  const base = Object.fromEntries(MANIFEST_FIELDS.map((f) => [f, ''])) as ManifestRow;
  return {
    ...base,
    asset_id: 'clip1',
    file: `productions/${CH}/${id}/assets/clip1.mp4`,
    source_type: 'official_media',
    source_title: 'Test trailer',
    license_type: 'publisher press kit',
    segment_start: '0',
    segment_end: '8',
    attribution_text: 'Test footage courtesy of Test Publisher',
    rights_status: 'VERIFIED',
    verified_by: 'user',
    verified_at: '2026-11-25T00:00:00Z',
    ...over,
  };
}

export function writeManifest(cfg: Config, id: string, rows: ManifestRow[]): void {
  const lines = [MANIFEST_FIELDS.join(','), ...rows.map((r) => MANIFEST_FIELDS.map((f) => csvCell(r[f])).join(','))];
  write(cfg, CH, id, 'asset-manifest.csv', lines.join('\n') + '\n');
}
