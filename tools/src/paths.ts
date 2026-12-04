import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fail } from './util.ts';

/** Hiçbir komutun erişmediği yol (CLAUDE.md → Yollar). Yalnız sözcüksel olarak karşılaştırılır; fs ile dokunulmaz. */
export const FORBIDDEN_MEDIA = 'D:\\creator-studio-media';
export const DEFAULT_VAULT = 'C:\\Users\\bartu\\Desktop\\personal\\workflowsetup';

export interface Config {
  repoRoot: string;
  vaultDir: string;
  ideasDir: string;
  /** Tanımsız olabilir; medya yazan komutlar `requireMediaDir` ile denetler. */
  mediaDir: string | undefined;
}

const HERE = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO = resolve(HERE, '..', '..');

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const repoRoot = resolve(env.CS_REPO_ROOT || DEFAULT_REPO);
  const vaultDir = resolve(env.CS_VAULT_DIR || DEFAULT_VAULT);
  const media = env.MEDIA_DIR?.trim();
  return {
    repoRoot,
    vaultDir,
    ideasDir: join(vaultDir, 'icerik', 'fikirler'),
    mediaDir: media ? media : undefined,
  };
}

/** Yolu bileşenlerine ayırır; Windows'ta büyük-küçük harf duyarsız. */
export function components(p: string, platform = process.platform): string[] {
  const norm = resolve(p);
  const parts = norm.split(/[\\/]+/).filter(Boolean);
  return platform === 'win32' ? parts.map((s) => s.toLowerCase()) : parts;
}

/** a, b'nin içinde mi ya da ona eşit mi (bileşen bazında). */
export function isWithinOrEqual(a: string, b: string): boolean {
  const ca = components(a);
  const cb = components(b);
  if (ca.length < cb.length) return false;
  return cb.every((s, i) => ca[i] === s);
}

export function samePath(a: string, b: string): boolean {
  const ca = components(a);
  const cb = components(b);
  return ca.length === cb.length && ca.every((s, i) => s === cb[i]);
}

export function isForbidden(p: string): boolean {
  return isWithinOrEqual(p, FORBIDDEN_MEDIA);
}

export type RealpathFn = (p: string) => string;

/**
 * Var olmayan yollar için: var olan en yakın üst klasörü gerçek yola çevirir, kalanını ekler.
 * Yasak yol ÖNCE sözcüksel olarak reddedilir; realpath hiç çağrılmaz.
 */
export function realpathLoose(p: string, realpath: RealpathFn = realpathSync.native): string {
  const abs = resolve(p);
  if (isForbidden(abs)) fail(`Yasak yol: ${FORBIDDEN_MEDIA} ve altına erişilmez.`);
  const rest: string[] = [];
  let cur = abs;
  for (;;) {
    if (existsSync(cur)) {
      const real = realpath(cur);
      return rest.length ? join(real, ...rest.reverse()) : real;
    }
    const parent = dirname(cur);
    if (parent === cur) return abs;
    rest.push(basename(cur));
    cur = parent;
  }
}

export interface PathCheck {
  ok: boolean;
  errors: string[];
  repo?: string;
  media?: string;
  vault?: string;
}

/** plan §3: MEDIA_DIR denetimi. Medya yazan her komut bunu çağırır. */
export function checkMediaDir(cfg: Config, realpath: RealpathFn = realpathSync.native): PathCheck {
  const errors: string[] = [];
  if (!cfg.mediaDir) return { ok: false, errors: ['MEDIA_DIR tanımsız (.env ya da ortam değişkeni).'] };
  if (!isAbsolute(cfg.mediaDir)) errors.push(`MEDIA_DIR mutlak yol olmalı: ${cfg.mediaDir}`);
  // Sözcüksel yasak-yol kontrolü, fs erişiminden önce.
  if (isForbidden(cfg.mediaDir)) {
    return { ok: false, errors: [`MEDIA_DIR yasak yolda: ${FORBIDDEN_MEDIA} ve altı kullanılamaz.`] };
  }
  const repo = realpathLoose(cfg.repoRoot, realpath);
  const media = realpathLoose(cfg.mediaDir, realpath);
  const vault = realpathLoose(cfg.vaultDir, realpath);
  if (isForbidden(media)) errors.push(`MEDIA_DIR gerçek yolu yasak yolda: ${media}`);
  if (samePath(media, repo)) errors.push('MEDIA_DIR repo ile aynı.');
  else if (isWithinOrEqual(media, repo)) errors.push('MEDIA_DIR repo içinde.');
  else if (isWithinOrEqual(repo, media)) errors.push('Repo MEDIA_DIR içinde.');
  if (isWithinOrEqual(media, vault)) errors.push('MEDIA_DIR vault içinde.');
  else if (isWithinOrEqual(vault, media)) errors.push('Vault MEDIA_DIR içinde.');
  return { ok: errors.length === 0, errors, repo, media, vault };
}

export function requireMediaDir(cfg: Config, realpath?: RealpathFn): string {
  const r = checkMediaDir(cfg, realpath);
  if (!r.ok) fail(`MEDIA_DIR denetimi başarısız:\n  - ${r.errors.join('\n  - ')}`);
  return r.media!;
}

/** Current production channels. Removed channels remain in Git history. */
export const CHANNELS = ['ai-product-building', 'cost-culture', 'anime-in-bits'] as const;
export type Channel = (typeof CHANNELS)[number];

export function isChannel(c: string): c is Channel {
  return (CHANNELS as readonly string[]).includes(c);
}

export function productionRel(channel: Channel, id: string): string {
  return `productions/${channel}/${id}`;
}

export function productionDir(cfg: Config, channel: Channel, id: string): string {
  return join(cfg.repoRoot, 'productions', channel, id);
}

export function mediaProductionDir(media: string, channel: Channel, id: string): string {
  return join(media, 'productions', channel, id);
}

export function ideaPath(cfg: Config, id: string): string {
  return join(cfg.ideasDir, `${id}.md`);
}

export function evaluationsDir(cfg: Config, channel: Channel): string {
  return join(cfg.repoRoot, 'evaluations', channel);
}

export function localDir(cfg: Config, ...parts: string[]): string {
  return join(cfg.repoRoot, '.cs-local', ...parts);
}

export { sep };
