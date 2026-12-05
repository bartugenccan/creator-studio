/** productions/<channel>/<id>/state.json — üretim durumunun tek kaynağı (plan §2.6). Yalnız EP yazar. */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Channel, type Config, CHANNELS, productionDir } from './paths.ts';
import type { GateId } from './stages.ts';
import { fail, nowIso, readJson, writeJson } from './util.ts';

export const STATE_SCHEMA = 'creator-studio/state@1';

export const PUBLISH_STATUSES = ['not_uploaded', 'uploading', 'uploaded_private', 'uploaded_unlisted', 'scheduled', 'published', 'upload_failed'] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export interface GateRecord {
  gate: GateId;
  approved_at: string;
  approved_by: string;
  recorded_by: 'EP' | 'user';
  /** onaylanan dosyalar: repo/media göreli yol → sha256 */
  files: Record<string, string>;
  note?: string;
  waiver?: string;
  /** G1 için: vault'taki seçim tarihi */
  vault_selected_at?: string | null;
}

export interface Waiver {
  at: string;
  gate: GateId;
  reason: string;
  by: string;
  /** hangi hash için geçerli */
  applies_to?: Record<string, string>;
}

export interface RunRecord {
  agent: string;
  snapshot_id: string;
  started_at: string;
  ended_at: string;
  result: 'accepted' | 'rejected';
  changed: string[];
  violations: string[];
}

export interface StateEvent {
  at: string;
  type: string;
  detail?: string;
}

export interface ScriptRevision {
  at: string;
  from_stage: number;
  minimum_version: number;
  gates: Partial<Record<GateId, GateRecord>>;
  recording_sha256?: string;
  preview_sha256?: string;
}

export interface State {
  schema: typeof STATE_SCHEMA;
  id: string;
  channel: Channel;
  title: string;
  format: string;
  fixture: boolean;
  stage: number;
  paused: boolean;
  created_at: string;
  gates: Partial<Record<GateId, GateRecord>>;
  waivers: Waiver[];
  publish_status: PublishStatus;
  upload_id: string | null;
  events: StateEvent[];
  runs: RunRecord[];
  script_revisions?: ScriptRevision[];
}

export function statePath(cfg: Config, channel: Channel, id: string): string {
  return join(productionDir(cfg, channel, id), 'state.json');
}

export function newState(input: { id: string; channel: Channel; title: string; format: string; fixture?: boolean; stage: number }): State {
  const at = nowIso();
  return {
    schema: STATE_SCHEMA,
    id: input.id,
    channel: input.channel,
    title: input.title,
    format: input.format,
    fixture: input.fixture ?? false,
    stage: input.stage,
    paused: false,
    created_at: at,
    gates: {},
    waivers: [],
    publish_status: 'not_uploaded',
    upload_id: null,
    events: [{ at, type: 'created' }],
    runs: [],
  };
}

function validateState(s: State): void {
  if (s.schema !== STATE_SCHEMA) fail(`state.json şeması tanınmıyor: ${String(s.schema)}`);
  if (!CHANNELS.includes(s.channel)) fail(`state.json kanal geçersiz: ${s.channel}`);
  if (!Number.isInteger(s.stage) || s.stage < 1 || s.stage > 23) fail(`state.json aşama geçersiz: ${s.stage}`);
  if (!(PUBLISH_STATUSES as readonly string[]).includes(s.publish_status)) fail(`publish_status geçersiz: ${s.publish_status}`);
}

/** id'den prodüksiyonu bulur (kanal klasörlerinde arar). */
export function findProduction(cfg: Config, id: string): { channel: Channel; dir: string } {
  const hits = CHANNELS.filter((c) => existsSync(join(productionDir(cfg, c, id), 'state.json')));
  if (hits.length === 0) fail(`Prodüksiyon yok: ${id} (cs start çalıştırılmadı mı?)`);
  if (hits.length > 1) fail(`Aynı id iki kanalda: ${id}`);
  return { channel: hits[0]!, dir: productionDir(cfg, hits[0]!, id) };
}

export function loadState(cfg: Config, id: string): State {
  const { channel } = findProduction(cfg, id);
  const s = readJson<State>(statePath(cfg, channel, id));
  validateState(s);
  if (s.id !== id) fail(`state.json id uyuşmuyor: ${s.id} ≠ ${id}`);
  return s;
}

export function saveState(cfg: Config, s: State): void {
  validateState(s);
  writeJson(statePath(cfg, s.channel, s.id), s);
}

export function addEvent(s: State, type: string, detail?: string): void {
  s.events.push(detail === undefined ? { at: nowIso(), type } : { at: nowIso(), type, detail });
}

export function listProductions(cfg: Config): { channel: Channel; id: string }[] {
  const out: { channel: Channel; id: string }[] = [];
  for (const c of CHANNELS) {
    const d = join(cfg.repoRoot, 'productions', c);
    if (!existsSync(d)) continue;
    for (const id of readdirSync(d).sort()) if (existsSync(join(d, id, 'state.json'))) out.push({ channel: c, id });
  }
  return out;
}
