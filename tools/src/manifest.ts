/**
 * cs manifest validate | attribution (plan §2.9).
 * Kapalı-güvenli: belirsiz her durum "geçmez". Yalnız VERIFIED satıra bağlı dış klip kullanılabilir.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CheckResult } from './checks.ts';
import { parseCsv } from './csv.ts';
import { INTERNAL_VISUALS, type EditPlan, loadEditPlan, loadWords, parseTime, sceneTimings } from './editplan.ts';
import { type Config, checkMediaDir, mediaProductionDir, productionDir } from './paths.ts';
import type { State } from './state.ts';
import { fileExists, sha256FileSync, toPosix } from './util.ts';

export const MANIFEST_FILE = 'asset-manifest.csv';

export const MANIFEST_FIELDS = [
  'asset_id', 'file', 'sha256', 'source_type', 'source_title', 'source_url', 'uploader', 'rights_holder', 'license_type',
  'game_title', 'game_publisher', 'publisher_policy_url', 'publisher_policy_snapshot', 'uploader_authority',
  'commercial_use_assessment', 'segment_start', 'segment_end', 'attribution_text', 'acquisition_method',
  'acquisition_evidence', 'terms_url', 'terms_snapshot', 'permission_evidence', 'restrictions', 'researched_at',
  'checked_at', 'rights_status', 'verified_by', 'verified_at', 'reviewer_note',
] as const;

// user_provided: açık karar 21 (2026-11-25) — görüntüyü kullanıcı hazırlar, hak sorumluluğu kullanıcıdadır.
export const SOURCE_TYPES = ['official_media', 'written_permission', 'licensed_stock', 'youtube_cc', 'user_provided'] as const;
export const RIGHTS_STATUSES = ['VERIFIED', 'PENDING RIGHTS REVIEW', 'REJECTED'] as const;

/** Kullanıcının kendi ekran kaydı (OBS). Kaynak türü her zaman `user_provided`'dır (açık karar 21). */
export const OWN_CAPTURE_METHOD = 'own-capture';

export type ManifestRow = Record<(typeof MANIFEST_FIELDS)[number], string>;

export interface ManifestRead {
  rows: Map<string, ManifestRow>;
  problems: string[];
}

/** Dosya yoksa undefined. Yapısal sorunlar problems'a yazılır. */
export function readManifest(prodDir: string): ManifestRead | undefined {
  const p = join(prodDir, MANIFEST_FILE);
  if (!fileExists(p)) return undefined;
  const table = parseCsv(readFileSync(p, 'utf8'));
  const problems: string[] = [];
  const rows = new Map<string, ManifestRow>();
  if (!table.length) return { rows, problems: [`${MANIFEST_FILE} boş`] };
  const header = table[0]!.map((h) => h.trim());
  const missing = MANIFEST_FIELDS.filter((f) => !header.includes(f));
  if (missing.length) problems.push(`${MANIFEST_FILE}: eksik sütun(lar): ${missing.join(', ')}`);
  table.slice(1).forEach((r, i) => {
    const row = Object.fromEntries(MANIFEST_FIELDS.map((f) => [f, (r[header.indexOf(f)] ?? '').trim()])) as ManifestRow;
    const line = i + 2;
    if (!row.asset_id) {
      problems.push(`${MANIFEST_FILE}:${line}: asset_id boş`);
      return;
    }
    if (rows.has(row.asset_id)) problems.push(`${MANIFEST_FILE}:${line}: asset_id tekrarlanıyor (${row.asset_id})`);
    if (!(RIGHTS_STATUSES as readonly string[]).includes(row.rights_status)) {
      problems.push(`${MANIFEST_FILE}:${line} (${row.asset_id}): rights_status '${row.rights_status}' geçersiz (${RIGHTS_STATUSES.join(' | ')})`);
    }
    if (!(SOURCE_TYPES as readonly string[]).includes(row.source_type)) {
      problems.push(`${MANIFEST_FILE}:${line} (${row.asset_id}): source_type '${row.source_type}' geçersiz (${SOURCE_TYPES.join(' | ')})`);
    }
    if (row.rights_status === 'VERIFIED' && (!row.verified_by || !row.verified_at)) {
      problems.push(`${MANIFEST_FILE}:${line} (${row.asset_id}): VERIFIED satırda verified_by ve verified_at zorunlu`);
    }
    if (row.source_type === 'user_provided' && row.rights_status === 'VERIFIED' && row.verified_by !== 'user') {
      problems.push(`${MANIFEST_FILE}:${line} (${row.asset_id}): user_provided satır yalnız verified_by=user ile VERIFIED olur (açık karar 21)`);
    }
    if (row.acquisition_method === OWN_CAPTURE_METHOD && row.source_type !== 'user_provided') {
      problems.push(`${MANIFEST_FILE}:${line} (${row.asset_id}): own-capture satırın source_type'ı user_provided olmalı (açık karar 21)`);
    }
    if (!rows.has(row.asset_id)) rows.set(row.asset_id, row);
  });
  return { rows, problems };
}

export interface ManifestValidation extends CheckResult {
  /** edit-plan'da kullanılan dış klip satırları, ilk kullanım sırasıyla (tekrarsız) */
  used: ManifestRow[];
  plan?: EditPlan;
}

/**
 * edit-plan.json'daki her dış klip bir asset_id'ye bağlı, satırı VERIFIED (verified_by/at dolu),
 * dosyası bu prodüksiyonun assets/ klasöründe, diskteki sha256'sı satırdakiyle aynı ve kullanılan
 * kesit onaylı segment_start–segment_end içinde olmalı. edit-plan.json yoksa geçmez.
 */
export function validateManifest(cfg: Config, s: Pick<State, 'channel' | 'id'>): ManifestValidation {
  const dir = productionDir(cfg, s.channel, s.id);
  if (s.channel === 'anime-in-bits' && fileExists(join(dir, 'pilot-review.json'))) {
    return { ok: false, used: [], problems: ['Pilot V3 is an approved internal review with restricted original episode audio. Use a separately cleared production cut for G4/export.'] };
  }
  const problems: string[] = [];
  const ep = loadEditPlan(dir);
  if (!ep.plan) return { ok: false, problems: ep.problems, used: [] };
  const plan = ep.plan;
  if (plan.production !== s.id) problems.push(`edit-plan.json: production '${plan.production}' ≠ '${s.id}'`);

  const wr = loadWords(dir);
  const timing = wr.words ? sceneTimings(plan, wr.words.words) : undefined;
  if (!wr.words) problems.push(...wr.problems.map((p) => `süre denetimi için: ${p}`));
  else problems.push(...timing!.problems);
  const durationOf = new Map(timing?.timings.map((t) => [t.id, t.duration]) ?? []);

  const external = plan.scenes.filter((sc) => !(INTERNAL_VISUALS as readonly string[]).includes(sc.visual.type));
  const own = plan.scenes.filter((sc) => sc.visual.type === 'own');

  const media = checkMediaDir(cfg);
  const mediaRoot = media.ok ? media.media! : undefined;
  if (!mediaRoot && (external.length || own.length || (s.channel === 'anime-in-bits' && plan.music?.length))) {
    problems.push(`dosya denetimi yapılamadı: ${media.errors.join('; ')}`);
  }
  const prodMedia = mediaRoot ? mediaProductionDir(mediaRoot, s.channel, s.id) : undefined;

  for (const sc of own) {
    const f = String(sc.visual.file);
    if (prodMedia && !fileExists(join(prodMedia, f))) problems.push(`sahne ${sc.id}: own dosyası yok: ${f}`);
  }

  const used: ManifestRow[] = [];
  if (external.length) {
    const m = readManifest(dir);
    if (!m) problems.push(`${MANIFEST_FILE} yok ama edit-plan ${external.length} dış klip kullanıyor`);
    else {
      problems.push(...m.problems);
      const assetsPrefix = `productions/${s.channel}/${s.id}/assets/`;
      const hashCache = new Map<string, string>();
      for (const sc of external) {
        const v = sc.visual;
        const where = `sahne ${sc.id}`;
        if (!v.asset_id) {
          problems.push(`${where}: dış klip asset_id'siz`);
          continue;
        }
        const row = m.rows.get(v.asset_id);
        if (!row) {
          problems.push(`${where}: ${v.asset_id} manifest'te yok`);
          continue;
        }
        if (row.rights_status !== 'VERIFIED') {
          problems.push(`${where}: ${v.asset_id} durumu '${row.rights_status}' — yalnız VERIFIED kullanılabilir`);
          continue;
        }
        if (!row.verified_by || !row.verified_at) {
          problems.push(`${where}: ${v.asset_id} VERIFIED ama verified_by/verified_at boş`);
          continue;
        }
        const rel = toPosix(row.file);
        if (!rel.startsWith(assetsPrefix) || rel.includes('..')) {
          problems.push(`${where}: ${v.asset_id} dosyası ${assetsPrefix} altında değil: ${row.file}`);
          continue;
        }
        if (!/^[0-9a-f]{64}$/.test(row.sha256)) {
          problems.push(`${where}: ${v.asset_id} sha256 alanı geçersiz`);
          continue;
        }
        if (mediaRoot) {
          const abs = join(mediaRoot, rel);
          if (!fileExists(abs)) problems.push(`${where}: ${v.asset_id} dosyası diskte yok: ${rel}`);
          else {
            const h = hashCache.get(abs) ?? sha256FileSync(abs);
            hashCache.set(abs, h);
            if (h !== row.sha256) problems.push(`${where}: ${v.asset_id} dosyasının sha256'sı manifest'tekiyle eşleşmiyor (dosya değişmiş ya da başka dosya)`);
          }
        }
        const segStart = parseTime(row.segment_start);
        const segEnd = parseTime(row.segment_end);
        // Donuk kare (freeze) kaynaktan yalnız in anındaki kareyi kullanır.
        const dur = v.freeze ? 0.04 : durationOf.get(sc.id);
        // Durağan görsel (png/jpg/webp) satırında kesit 0–0 olur; zaman ekseni yoktur.
        const still = /\.(png|jpe?g|webp)$/i.test(rel);
        if (still && segStart === 0 && segEnd === 0 && !v.in) {
          // geçerli
        } else if (Number.isNaN(segStart) || Number.isNaN(segEnd) || segEnd <= segStart) {
          problems.push(`${where}: ${v.asset_id} segment_start/segment_end eksik ya da geçersiz (onaylı kesit belirsiz)`);
        } else if (typeof v.in === 'number' && dur !== undefined && (v.in < segStart - 1e-6 || v.in + dur > segEnd + 1e-6)) {
          problems.push(`${where}: ${v.asset_id} kullanılan kesit ${v.in}–${(v.in + dur).toFixed(3)} sn, onaylı ${segStart}–${segEnd} sn dışına taşıyor`);
        }
        if (!used.includes(row)) used.push(row);
      }
    }
  }
  if (s.channel === 'anime-in-bits' && prodMedia && mediaRoot && plan.music?.length) {
    const manifest = readManifest(dir);
    if (manifest) problems.push(...manifest.problems);
    const prefix = `productions/${s.channel}/${s.id}/`;
    for (const cue of plan.music) {
      const row = [...(manifest?.rows.values() ?? [])].find((entry) => toPosix(entry.file) === prefix + cue.file);
      const audio = join(prodMedia, cue.file);
      const from = cue.in ?? 0;
      if (!row || row.rights_status !== 'VERIFIED' || row.verified_by !== 'user' || !row.verified_at || !row.permission_evidence ||
          !fileExists(audio) || row.sha256 !== sha256FileSync(audio) ||
          cue.duration === undefined || !(parseTime(row.segment_start) <= from && from + cue.duration <= parseTime(row.segment_end) + 1e-6)) {
        problems.push(`Audio cue ${cue.id}: record the user's rights approval, evidence, hash, and approved time range in the asset manifest.`);
      } else if (!used.includes(row)) used.push(row);
    }
  }
  return { ok: problems.length === 0, problems, used, plan };
}

/** Attribution gerektiren lisanslar: CC ya da youtube_cc kaynakları metinsiz geçemez. */
function needsAttribution(row: ManifestRow): boolean {
  return row.source_type === 'youtube_cc' || /\bCC\b|creative commons/i.test(row.license_type);
}

export function attributionBlock(cfg: Config, s: Pick<State, 'channel' | 'id'>): { ok: boolean; text: string; problems: string[]; omitted: string[] } {
  const v = validateManifest(cfg, s);
  if (!v.ok) return { ok: false, text: '', problems: ['manifest doğrulaması geçmedi; atıf üretilmez', ...v.problems], omitted: [] };
  const problems: string[] = [];
  const omitted: string[] = [];
  const lines: string[] = [];
  for (const r of v.used) {
    if (!r.attribution_text) {
      if (needsAttribution(r)) problems.push(`${r.asset_id}: lisans atıf gerektiriyor (${r.source_type}, ${r.license_type}) ama attribution_text boş`);
      else omitted.push(r.asset_id);
      continue;
    }
    if (!lines.includes(r.attribution_text)) lines.push(r.attribution_text);
  }
  const text = lines.length ? ['Footage credits:', ...lines.map((l) => `- ${l}`)].join('\n') : '';
  return { ok: problems.length === 0, text, problems, omitted };
}

