/**
 * YouTube OAuth değişkenleri `.env` içinde tutulur (kullanıcı kararı, 2026-11-26).
 * Değerler hiçbir zaman yazdırılmaz. cs açılışta YOUTUBE_* değişkenlerini process.env'den alır ve siler;
 * böylece ffmpeg, Remotion, whisper gibi alt süreçler bunları devralmaz.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Config } from '../paths.ts';
import { fail, writeFileAtomic } from '../util.ts';

export const ENV_KEYS = ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REDIRECT_URI', 'YOUTUBE_REFRESH_TOKEN'] as const;
export type YoutubeEnvKey = (typeof ENV_KEYS)[number];
export type YoutubeEnv = Partial<Record<YoutubeEnvKey, string>>;

let captured: YoutubeEnv | null = null;

/** process.env'deki YOUTUBE_* değerlerini belleğe alır ve ortamdan siler. Birden çok çağrı güvenlidir. */
export function captureYoutubeEnv(env: NodeJS.ProcessEnv = process.env): YoutubeEnv {
  const got: YoutubeEnv = { ...(captured ?? {}) };
  for (const k of ENV_KEYS) {
    if (env[k] !== undefined) {
      got[k] = env[k];
      delete env[k];
    }
  }
  captured = got;
  return got;
}

/** Testler için. */
export function resetCapturedEnv(): void {
  captured = null;
}

export function envPath(cfg: Config): string {
  return join(cfg.repoRoot, '.env');
}

/** Eksik ya da yer tutucu bir değer için açıklayıcı hata; değeri asla yazmaz. */
export function requireEnv(env: YoutubeEnv, key: YoutubeEnvKey): string {
  const v = env[key]?.trim();
  if (!v) fail(`.env içinde ${key} yok ya da boş.`);
  return v;
}

export function looksLikeRefreshToken(v: string | undefined): boolean {
  return !!v && v.startsWith('1//') && v.length > 30;
}

/**
 * `.env` içinde tek bir anahtarı ekler ya da değiştirir; diğer satırlara, yorumlara ve satır sonu biçimine dokunmaz.
 * Değer tırnaksız yazılır; yalnız güvenli karakterlere izin verilir (token/URI biçimleri).
 */
export function setEnvVar(path: string, key: string, value: string): void {
  if (!/^[A-Z][A-Z0-9_]*$/.test(key)) fail(`Geçersiz .env anahtarı: ${key}`);
  if (!/^[A-Za-z0-9._~:/\-+=@]+$/.test(value)) fail(`${key} değeri beklenmeyen karakter içeriyor; .env'e yazılmadı.`);
  const raw = existsSync(path) ? readFileSync(path, 'utf8') : '';
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.length ? raw.split(/\r?\n/) : [];
  const trailing = lines.length > 0 && lines[lines.length - 1] === '';
  if (trailing) lines.pop();
  const re = new RegExp(`^\\s*(export\\s+)?${key}\\s*=`);
  let found = false;
  const out = lines.map((l) => {
    if (re.test(l)) {
      found = true;
      return `${key}=${value}`;
    }
    return l;
  });
  if (!found) out.push(`${key}=${value}`);
  writeFileAtomic(path, out.join(eol) + eol);
  // Yeniden oku ve doğrula (değeri yazdırmadan).
  const check = readFileSync(path, 'utf8').split(/\r?\n/).filter((l) => re.test(l));
  if (check.length !== 1 || check[0] !== `${key}=${value}`) fail(`.env yazımı doğrulanamadı (${key}).`);
}

/** Hata metinlerinden sır değerlerini çıkarır. */
export function redact(text: string, env: YoutubeEnv, extra: string[] = []): string {
  let t = text;
  for (const v of [env.YOUTUBE_CLIENT_SECRET, env.YOUTUBE_REFRESH_TOKEN, ...extra]) {
    if (v && v.length >= 8) t = t.split(v).join('[gizli]');
  }
  return t;
}
