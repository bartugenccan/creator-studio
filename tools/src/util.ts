import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

export class CsError extends Error {}

export function fail(msg: string): never {
  throw new CsError(msg);
}

export function sha256Text(text: string | Buffer): string {
  return createHash('sha256').update(text).digest('hex');
}

export function sha256FileSync(path: string): string {
  return sha256Text(readFileSync(path));
}

export async function sha256File(path: string): Promise<string> {
  const h = createHash('sha256');
  await new Promise<void>((res, rej) => {
    createReadStream(path).on('data', (c) => h.update(c)).on('end', () => res()).on('error', rej);
  });
  return h.digest('hex');
}

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

const RENAME_RETRY_CODES = new Set(['EPERM', 'EACCES', 'EBUSY']);

/**
 * Windows'ta hedef dosya o an başka bir süreçte açıksa (dosya izleyici, antivirüs) rename EPERM/EACCES/EBUSY verir.
 * Kısa beklemeyle yeniden dener (toplam ≤ ~0.9 sn); başka hata ya da son deneme olduğu gibi fırlatılır.
 */
export function renameWithRetry(from: string, to: string, rename: (a: string, b: string) => void = renameSync, tries = 10): void {
  for (let i = 0; ; i++) {
    try {
      rename(from, to);
      return;
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (!code || !RENAME_RETRY_CODES.has(code) || i >= tries - 1) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20 * (i + 1));
    }
  }
}

/** Atomic-ish write: temp file + rename. */
export function writeFileAtomic(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, content, 'utf8');
  renameWithRetry(tmp, path);
}

export function writeJson(path: string, data: unknown): void {
  writeFileAtomic(path, JSON.stringify(data, null, 2) + '\n');
}

export function toPosix(p: string): string {
  return p.split(sep).join('/');
}

/** Recursively list files under root, returned as posix paths relative to root. */
export function listFiles(root: string, exclude: (rel: string) => boolean = () => false): string[] {
  const out: string[] = [];
  if (!existsSync(root)) return out;
  const walk = (dir: string) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, ent.name);
      const rel = toPosix(relative(root, abs));
      if (exclude(rel)) continue;
      if (ent.isDirectory()) walk(abs);
      else if (ent.isFile()) out.push(rel);
    }
  };
  walk(root);
  return out.sort();
}

export function hashTree(root: string, exclude?: (rel: string) => boolean): Record<string, string> {
  const res: Record<string, string> = {};
  for (const rel of listFiles(root, exclude)) res[rel] = sha256FileSync(join(root, rel));
  return res;
}

/** Glob → RegExp. Supports `**`, `*`, `?`. Matches full posix path. */
export function globToRegExp(glob: string): RegExp {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]!;
    if (c === '*') {
      if (glob[i + 1] === '*') {
        i++;
        if (glob[i + 1] === '/') {
          i++;
          re += '(?:.*/)?';
        } else re += '.*';
      } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`, 'i');
}

export function matchesAny(path: string, globs: string[]): boolean {
  return globs.some((g) => globToRegExp(g).test(path));
}

const TZ = 'Europe/Istanbul';

/** YYYY-MM-DD in Europe/Istanbul. */
export function todayIstanbul(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** ISO 8601 timestamp (UTC). */
export function nowIso(d = new Date()): string {
  return d.toISOString();
}

export function fileExists(p: string): boolean {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

export function dirExists(p: string): boolean {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}
