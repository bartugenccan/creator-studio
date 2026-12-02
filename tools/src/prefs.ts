/**
 * cs prefs — yaratıcı tercihlerin kapsamlı, kaynaklı okunması (salt okunur, danışma; kapı değildir).
 *
 * Veri: `channels/creative-preferences.json` (tek dosya; yeni veritabanı/framework yok).
 * Ayrımlar (görev §14):
 *   kapsam   global · channel · format · production   (daha dar kapsam yalnız kendi bağlamında yüklenir)
 *   durum    user-approved (kullanıcı açıkça onayladı/söyledi) · user-feedback (kullanıcı geri bildirimi, genel kurala çevrilmemiş)
 *            · model-suggestion (doğrulanmamış model önerisi; VARSAYILAN YÜKLENMEZ)
 *   tür      aesthetic · performance (retention/paketleme sonucu; estetik tercihle karıştırılmaz, VARSAYILAN YÜKLENMEZ)
 * Kaynak korunur: kullanıcı kaynaklı satır alıntı + tarih taşır; model kaynaklı satır asla kullanıcı durumunu alamaz.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from './paths.ts';
import { fail } from './util.ts';

export const PREFS_SCHEMA = 'creator-studio/creative-preferences@1';
export const PREFS_FILE = 'channels/creative-preferences.json';

export const LEVELS = ['global', 'channel', 'format', 'production'] as const;
export const STATUSES = ['user-approved', 'user-feedback', 'model-suggestion'] as const;
export const KINDS = ['aesthetic', 'performance'] as const;
export type Level = (typeof LEVELS)[number];
export type PrefStatus = (typeof STATUSES)[number];
export type PrefKind = (typeof KINDS)[number];

export interface PrefEntry {
  id: string;
  statement: string;
  status: PrefStatus;
  kind: PrefKind;
  scope: { level: Level; channel?: string; format?: string; production?: string };
  /** Kullanıcı kaynaklıysa alıntı + tarih zorunlu; model kaynaklıysa `type: model`. */
  source: { type: 'user' | 'model'; quote?: string; date: string; where?: string };
  /** Bu kuralın ne anlama GELMEDİĞİ (aşırı genellemeyi önler). */
  not_implied?: string;
}
export interface PrefsFile {
  schema: typeof PREFS_SCHEMA;
  entries: PrefEntry[];
}
export interface PrefContext {
  channel?: string;
  format?: string;
  production?: string;
}
export interface ResolveOptions {
  includeSuggestions?: boolean;
  includePerformance?: boolean;
}
export interface Resolved {
  applied: PrefEntry[];
  /** Neden yüklenmedi: kapsam dışı / model önerisi / performans. */
  skipped: { id: string; reason: string }[];
}

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

/** Şema + kaynak koruması: hatalar satır kimliğiyle döner (boş = geçerli). */
export function validatePrefs(raw: unknown): string[] {
  const errs: string[] = [];
  const f = raw as Partial<PrefsFile> | null;
  if (!f || f.schema !== PREFS_SCHEMA || !Array.isArray(f.entries)) return [`şema ${PREFS_SCHEMA} ve entries[] beklenir`];
  const seen = new Set<string>();
  for (const [i, e] of f.entries.entries()) {
    const w = isStr(e?.id) ? e.id : `#${i}`;
    if (!isStr(e?.id)) errs.push(`${w}: id yok`);
    else if (seen.has(e.id)) errs.push(`${w}: kimlik tekrarı`);
    else seen.add(e.id);
    if (!isStr(e?.statement)) errs.push(`${w}: statement yok`);
    if (!STATUSES.includes(e?.status as PrefStatus)) errs.push(`${w}: status ${STATUSES.join('|')} olmalı`);
    if (!KINDS.includes(e?.kind as PrefKind)) errs.push(`${w}: kind ${KINDS.join('|')} olmalı`);
    const sc = e?.scope;
    if (!sc || !LEVELS.includes(sc.level)) errs.push(`${w}: scope.level ${LEVELS.join('|')} olmalı`);
    else {
      if (sc.level === 'channel' && !isStr(sc.channel)) errs.push(`${w}: channel kapsamı için scope.channel gerekir`);
      if (sc.level === 'format' && !isStr(sc.format)) errs.push(`${w}: format kapsamı için scope.format gerekir`);
      if (sc.level === 'production' && !isStr(sc.production)) errs.push(`${w}: production kapsamı için scope.production gerekir`);
      if (sc.level === 'global' && (sc.channel || sc.format || sc.production)) errs.push(`${w}: global kapsam alan taşımaz`);
    }
    const src = e?.source;
    if (!src || (src.type !== 'user' && src.type !== 'model') || !isStr(src.date)) errs.push(`${w}: source.type (user|model) ve source.date gerekir`);
    else {
      const userStatus = e.status === 'user-approved' || e.status === 'user-feedback';
      if (userStatus && src.type !== 'user') errs.push(`${w}: kullanıcı durumu yalnız kullanıcı kaynağıyla yazılır (modelin önerisi kullanıcı tercihi olamaz)`);
      if (userStatus && !isStr(src.quote)) errs.push(`${w}: kullanıcı kaynaklı satırda source.quote (alıntı) zorunlu`);
      if (e.status === 'model-suggestion' && src.type !== 'model') errs.push(`${w}: model-suggestion kaynağı model olmalı`);
    }
  }
  return errs;
}

export function loadPrefs(cfg: Config): PrefsFile {
  const p = join(cfg.repoRoot, PREFS_FILE);
  if (!existsSync(p)) fail(`${PREFS_FILE} yok`);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(p, 'utf8'));
  } catch (e) {
    fail(`${PREFS_FILE} okunamadı: ${(e as Error).message}`);
  }
  const errs = validatePrefs(raw);
  if (errs.length) fail(`${PREFS_FILE} geçersiz:\n  ${errs.join('\n  ')}`);
  return raw as PrefsFile;
}

/** Saf: bağlama uyan satırlar. Kapsam kesişimi: dar kapsam yalnız tüm verilen alanlar eşleşirse uygulanır. */
export function resolvePrefs(f: PrefsFile, ctx: PrefContext, opts: ResolveOptions = {}): Resolved {
  const applied: PrefEntry[] = [];
  const skipped: Resolved['skipped'] = [];
  for (const e of f.entries) {
    const s = e.scope;
    let inScope = false;
    if (s.level === 'global') inScope = true;
    else if (s.level === 'channel') inScope = !!ctx.channel && s.channel === ctx.channel;
    else if (s.level === 'format') inScope = !!ctx.format && s.format === ctx.format && (!s.channel || s.channel === ctx.channel);
    else inScope = !!ctx.production && s.production === ctx.production;
    if (!inScope) {
      skipped.push({ id: e.id, reason: `kapsam dışı (${s.level}${s.channel ? `:${s.channel}` : ''}${s.format ? `:${s.format}` : ''}${s.production ? `:${s.production}` : ''})` });
      continue;
    }
    const why: string[] = [];
    if (e.status === 'model-suggestion' && !opts.includeSuggestions) why.push('doğrulanmamış model önerisi (--suggestions ile görünür)');
    if (e.kind === 'performance' && !opts.includePerformance) why.push('performans sonucu; estetik tercih değildir (--performance ile görünür)');
    if (why.length) {
      skipped.push({ id: e.id, reason: why.join('; ') });
      continue;
    }
    applied.push(e);
  }
  // dar kapsam önce: production > format > channel > global
  const rank: Record<Level, number> = { production: 0, format: 1, channel: 2, global: 3 };
  applied.sort((a, b) => rank[a.scope.level] - rank[b.scope.level]);
  return { applied, skipped };
}

const label = (e: PrefEntry): string => {
  const s = e.scope;
  return [s.level, s.channel, s.format, s.production].filter(Boolean).join(':');
};

export function prefsRun(cfg: Config, o: { channel?: string; format?: string; production?: string; suggestions?: boolean; performance?: boolean; all?: boolean }, log: (l: string) => void): number {
  const f = loadPrefs(cfg);
  if (!o.channel && !o.format && !o.production && !o.all) fail('Kullanım: prefs --channel <kanal> [--format <f>] [--production <id>] [--suggestions] [--performance] | prefs --all');
  const r = resolvePrefs(f, { channel: o.channel, format: o.format, production: o.production }, { includeSuggestions: !!o.suggestions || !!o.all, includePerformance: !!o.performance || !!o.all });
  log(`Bağlam: kanal=${o.channel ?? '—'} format=${o.format ?? '—'} üretim=${o.production ?? '—'} · danışma, kapı değildir`);
  for (const e of r.applied) {
    log(`\n[${e.status}] ${e.id} · ${label(e)} · ${e.kind}`);
    log(`  ${e.statement}`);
    if (e.not_implied) log(`  Anlamına gelmez: ${e.not_implied}`);
    log(`  Kaynak: ${e.source.type}${e.source.quote ? ` "${e.source.quote}"` : ''} · ${e.source.date}${e.source.where ? ` · ${e.source.where}` : ''}`);
  }
  if (!r.applied.length) log('\n(bu bağlama uyan tercih yok)');
  if (r.skipped.length && !o.all) log(`\nYüklenmeyen ${r.skipped.length}: ${r.skipped.map((s) => `${s.id} (${s.reason})`).join('; ')}`);
  return 0;
}
