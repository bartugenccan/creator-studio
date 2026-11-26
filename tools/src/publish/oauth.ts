/**
 * Google OAuth 2.0 — masaüstü (installed app) akışı: loopback yönlendirme + PKCE S256 + state.
 * Kaynak [resmi, developers.google.com/identity/protocols/oauth2/native-app, 2026-11-26 okundu].
 * Token ve client secret hiçbir zaman yazdırılmaz; hata metinleri redact() ile temizlenir.
 */
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fail } from '../util.ts';
import { type YoutubeEnv, redact, requireEnv } from './env.ts';
import { type Transport, form, parseJson } from './http.ts';

export const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const TOKEN_URL = 'https://oauth2.googleapis.com/token';
/**
 * youtube.upload: videos.insert, thumbnails.set. youtube.force-ssl: videos.list/update, channels.list, captions.
 * Yalnız upload, CLAUDE.md yayın gizlilik kuralının 5. ve 7. maddelerini (insert sonrası doğrulama, private'a çekme) uygulanamaz kılar.
 */
export const SCOPES = ['https://www.googleapis.com/auth/youtube.upload', 'https://www.googleapis.com/auth/youtube.force-ssl'] as const;
/** cs analytics için (yalnız okuma). Yayın için zorunlu değil: verilmezse yükleme/yayın yine çalışır, analytics durur. */
export const ANALYTICS_SCOPE = 'https://www.googleapis.com/auth/yt-analytics.readonly';
/** Onay ekranında istenen izinler. */
export const AUTH_SCOPES = [...SCOPES, ANALYTICS_SCOPE] as const;

export interface Loopback {
  host: '127.0.0.1' | 'localhost';
  port: number;
  path: string;
  uri: string;
}

/** YOUTUBE_REDIRECT_URI yalnız http loopback ve açık port olabilir. */
export function parseRedirect(uri: string): Loopback {
  let u: URL;
  try {
    u = new URL(uri);
  } catch {
    fail('YOUTUBE_REDIRECT_URI geçerli bir URL değil.');
  }
  if (u.protocol !== 'http:') fail('YOUTUBE_REDIRECT_URI http:// ile başlamalı (masaüstü loopback akışı).');
  if (u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') fail('YOUTUBE_REDIRECT_URI yalnız 127.0.0.1 ya da localhost olabilir.');
  if (!u.port) fail('YOUTUBE_REDIRECT_URI açık bir port içermeli (ör. http://127.0.0.1:8765).');
  return { host: u.hostname as Loopback['host'], port: Number(u.port), path: u.pathname || '/', uri: `${u.protocol}//${u.host}${u.pathname === '/' ? '' : u.pathname}` };
}

export interface Pkce {
  verifier: string;
  challenge: string;
}

export function makePkce(): Pkce {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url') };
}

export function buildAuthUrl(clientId: string, redirectUri: string, pkce: Pkce, state: string): string {
  const p = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: AUTH_SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'false',
    code_challenge: pkce.challenge,
    code_challenge_method: 'S256',
    state,
  });
  return `${AUTH_URL}?${p.toString()}`;
}

export interface TokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  refresh_token?: string;
  /** Yalnız süreli refresh token'larda (ör. External + Testing: 7 gün) döner. */
  refresh_token_expires_in?: number;
}

function tokenError(status: number, text: string, env: YoutubeEnv, extra: string[]): never {
  const j = parseJson(text);
  const code = typeof j?.error === 'string' ? j.error : `HTTP ${status}`;
  const desc = typeof j?.error_description === 'string' ? j.error_description : '';
  if (code === 'invalid_grant') {
    fail(
      "Google refresh token'ı kabul etmedi (invalid_grant). Token iptal edilmiş, 6 ay kullanılmamış ya da " +
        'uygulama Testing modundaysa 7 günlük süresi dolmuş olabilir. Yeniden yetkilendir: npm run cs -- youtube auth',
    );
  }
  if (code === 'invalid_client') fail('Google client kimliğini kabul etmedi (invalid_client): .env içindeki YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET Desktop app istemcisiyle eşleşmiyor.');
  fail(redact(`Token isteği başarısız: ${code}${desc ? ` — ${desc}` : ''}`, env, extra));
}

function parseToken(text: string): TokenResponse {
  const j = parseJson(text);
  if (!j || typeof j.access_token !== 'string' || typeof j.expires_in !== 'number') fail('Token yanıtı beklenen biçimde değil.');
  return j as unknown as TokenResponse;
}

export function grantedAll(scope: string): string[] {
  const got = new Set(scope.split(/\s+/));
  return SCOPES.filter((s) => !got.has(s));
}

/** Yetkilendirme kodunu token'a çevirir. */
export async function exchangeCode(env: YoutubeEnv, transport: Transport, code: string, redirectUri: string, verifier: string): Promise<TokenResponse> {
  const res = await transport({
    method: 'POST',
    url: TOKEN_URL,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({
      code,
      client_id: requireEnv(env, 'YOUTUBE_CLIENT_ID'),
      client_secret: requireEnv(env, 'YOUTUBE_CLIENT_SECRET'),
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  if (res.status !== 200) tokenError(res.status, res.text, env, [code, verifier]);
  return parseToken(res.text);
}

/** Refresh token ile yeni access token alır. Access token yalnız bellekte kalır. */
export async function refreshAccessToken(env: YoutubeEnv, transport: Transport): Promise<TokenResponse> {
  const rt = requireEnv(env, 'YOUTUBE_REFRESH_TOKEN');
  const res = await transport({
    method: 'POST',
    url: TOKEN_URL,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form({
      client_id: requireEnv(env, 'YOUTUBE_CLIENT_ID'),
      client_secret: requireEnv(env, 'YOUTUBE_CLIENT_SECRET'),
      refresh_token: rt,
      grant_type: 'refresh_token',
    }),
  });
  if (res.status !== 200) tokenError(res.status, res.text, env, []);
  return parseToken(res.text);
}

const CHROME_PATHS = [
  join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  join(process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  join(process.env.LOCALAPPDATA ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
];

/** --browser değeri: 'chrome' ya da bir tarayıcı .exe yolu. Yoksa varsayılan tarayıcı. */
export function resolveBrowser(choice: string | undefined): string | undefined {
  if (!choice) return undefined;
  if (choice.toLowerCase() === 'chrome') {
    const p = CHROME_PATHS.find((c) => existsSync(c));
    if (!p) fail('Chrome bulunamadı; --browser ile chrome.exe yolunu ver.');
    return p;
  }
  if (!existsSync(choice)) fail(`--browser yolu yok: ${choice}`);
  return choice;
}

/** URL'yi tarayıcıda açar (kabuk kullanmadan). browserExe verilirse o tarayıcı, yoksa varsayılan. */
export function openInBrowser(url: string, browserExe?: string): boolean {
  try {
    const [cmd, args] = browserExe
      ? [browserExe, [url]]
      : process.platform === 'win32'
        ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
        : process.platform === 'darwin'
          ? ['open', [url]]
          : ['xdg-open', [url]];
    const child = spawn(cmd as string, args as string[], { detached: true, stdio: 'ignore' });
    child.on('error', () => undefined);
    child.unref();
    return true;
  } catch {
    return false;
  }
}

export interface AuthorizeDeps {
  transport: Transport;
  /** Tarayıcıyı açar; testte sahte istemci çağırır. */
  open: (url: string) => boolean | Promise<boolean>;
  log: (line: string) => void;
  timeoutMs?: number;
}

const PAGE_OK = '<!doctype html><meta charset="utf-8"><title>Creator Studio</title><p>Yetkilendirme alındı. Bu sekmeyi kapatıp terminale dönebilirsin.</p>';
const PAGE_ERR = '<!doctype html><meta charset="utf-8"><title>Creator Studio</title><p>Yetkilendirme tamamlanamadı. Ayrıntı terminalde.</p>';

/**
 * Loopback sunucusunu açar, tarayıcıda Google girişini başlatır, kodu alıp token'a çevirir.
 * Refresh token dönmezse ya da istenen kapsamlar verilmezse hata verir.
 */
export async function authorize(env: YoutubeEnv, deps: AuthorizeDeps): Promise<TokenResponse & { refresh_token: string }> {
  const clientId = requireEnv(env, 'YOUTUBE_CLIENT_ID');
  requireEnv(env, 'YOUTUBE_CLIENT_SECRET');
  const lb = parseRedirect(requireEnv(env, 'YOUTUBE_REDIRECT_URI'));
  const pkce = makePkce();
  const state = randomBytes(16).toString('base64url');

  const code = await new Promise<string>((resolve, reject) => {
    let done = false;
    const server = createServer((req, res) => {
      const u = new URL(req.url ?? '/', `http://${lb.host}:${lb.port}`);
      if (u.pathname !== lb.path) {
        res.writeHead(404).end();
        return;
      }
      const err = u.searchParams.get('error');
      const got = u.searchParams.get('code');
      const st = u.searchParams.get('state');
      const finish = (e: Error | null, value?: string) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        res.writeHead(e ? 400 : 200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' }).end(e ? PAGE_ERR : PAGE_OK);
        server.close();
        server.closeAllConnections?.();
        if (e) reject(e);
        else resolve(value!);
      };
      if (st !== state) return finish(new Error('Yetkilendirme yanıtındaki state eşleşmiyor; istek reddedildi.'));
      if (err) return finish(new Error(err === 'access_denied' ? 'Google ekranında izin verilmedi (access_denied).' : `Google yetkilendirme hatası: ${err}`));
      if (!got) return finish(new Error('Yetkilendirme yanıtında kod yok.'));
      finish(null, got);
    });
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      server.close();
      server.closeAllConnections?.();
      reject(new Error('Yetkilendirme zaman aşımına uğradı (tarayıcıda giriş tamamlanmadı).'));
    }, deps.timeoutMs ?? 5 * 60_000);
    server.on('error', (e: NodeJS.ErrnoException) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(new Error(e.code === 'EADDRINUSE' ? `Port ${lb.port} kullanımda; YOUTUBE_REDIRECT_URI'de başka bir port seç.` : `Loopback sunucusu açılamadı: ${e.code ?? e.message}`));
    });
    server.listen(lb.port, lb.host === 'localhost' ? '127.0.0.1' : lb.host, async () => {
      deps.log(`Yetkilendirme bekleniyor: ${lb.uri} (en çok ${Math.round((deps.timeoutMs ?? 300_000) / 60_000)} dk)`);
      const url = buildAuthUrl(clientId, lb.uri, pkce, state);
      const opened = await deps.open(url);
      if (opened) deps.log('Tarayıcıda Google giriş ekranı açıldı. Kanalın bağlı olduğu hesabı ve Press Start Theory kanalını seç.');
      else deps.log('Tarayıcı açılamadı. Bu komutu kendi terminalinde çalıştır: npm run cs -- youtube auth');
    });
  }).catch((e: unknown) => fail(redact(e instanceof Error ? e.message : String(e), env)));

  const tok = await exchangeCode(env, deps.transport, code, lb.uri, pkce.verifier);
  if (!tok.refresh_token) fail("Google refresh token döndürmedi. Hesabın Google izinlerinden uygulamanın erişimini kaldırıp 'youtube auth'u yeniden çalıştır.");
  const missing = grantedAll(tok.scope);
  if (missing.length) fail(`Gerekli izin verilmedi: ${missing.join(', ')}. Google Cloud'da Data Access'e ekleyip yeniden yetkilendir; onay ekranında tüm kutuları işaretle.`);
  return tok as TokenResponse & { refresh_token: string };
}
