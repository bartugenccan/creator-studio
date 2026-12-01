/** cs youtube auth | check. Sır değerleri yazdırılmaz; yalnız durum satırları. Video yüklemez. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHANNELS, type Config } from '../paths.ts';
import { type YoutubeEnv, envPath, looksLikeRefreshToken, requireEnv, setEnvVar } from './env.ts';
import { type Transport, fetchTransport } from './http.ts';
import { ANALYTICS_SCOPE, type AuthorizeDeps, authorize, grantedAll, openInBrowser, parseRedirect, refreshAccessToken, resolveBrowser } from './oauth.ts';
import { channelsMine, sameHandle } from './youtube.ts';

export interface CmdDeps {
  transport: Transport;
  open: AuthorizeDeps['open'];
  log: (line: string) => void;
  timeoutMs?: number;
}

export const realDeps = (browser?: string): CmdDeps => {
  const exe = resolveBrowser(browser);
  return { transport: fetchTransport, open: (url) => openInBrowser(url, exe), log: (l) => console.log(l) };
};

export function expectedHandle(cfg: Config, channel: string): string | null {
  const p = join(cfg.repoRoot, 'channels', channel, 'brand-tokens.json');
  if (!existsSync(p)) return null;
  const j = JSON.parse(readFileSync(p, 'utf8')) as { channel?: { handle?: string } };
  return j.channel?.handle ?? null;
}

/** Repodaki markaların tanımlı handle'ları (bağlantı testi hesabın bunlardan birine ait olduğunu doğrular). */
export function knownHandles(cfg: Config): string[] {
  return CHANNELS.map((c) => expectedHandle(cfg, c)).filter((h): h is string => !!h);
}

function days(sec: number): string {
  return `${Math.round((sec / 86400) * 10) / 10} gün`;
}

export async function youtubeAuth(cfg: Config, env: YoutubeEnv, deps: CmdDeps): Promise<number> {
  const tok = await authorize(env, deps);
  setEnvVar(envPath(cfg), 'YOUTUBE_REFRESH_TOKEN', tok.refresh_token);
  env.YOUTUBE_REFRESH_TOKEN = tok.refresh_token;
  deps.log('Refresh token alındı ve .env içine YOUTUBE_REFRESH_TOKEN olarak kaydedildi (değer gösterilmez).');
  deps.log(`Verilen izinler: ${tok.scope.split(/\s+/).map((s) => s.replace('https://www.googleapis.com/auth/', '')).join(', ')}`);
  if (tok.refresh_token_expires_in)
    deps.log(`UYARI: Bu refresh token ${days(tok.refresh_token_expires_in)} sonra geçersiz olur (uygulama büyük olasılıkla Testing modunda). Kalıcı token için OAuth uygulamasını In production'a al.`);
  else deps.log('Refresh token süresiz (Google tarafında süre bildirilmedi).');
  return youtubeCheck(cfg, env, deps);
}

export async function youtubeCheck(cfg: Config, env: YoutubeEnv, deps: CmdDeps): Promise<number> {
  requireEnv(env, 'YOUTUBE_CLIENT_ID');
  requireEnv(env, 'YOUTUBE_CLIENT_SECRET');
  parseRedirect(requireEnv(env, 'YOUTUBE_REDIRECT_URI'));
  if (!looksLikeRefreshToken(env.YOUTUBE_REFRESH_TOKEN)) {
    deps.log('YOUTUBE_REFRESH_TOKEN yok ya da yer tutucu. Önce: npm run cs -- youtube auth');
    return 1;
  }
  const tok = await refreshAccessToken(env, deps.transport);
  deps.log(`OK   token yenileme: yeni access token alındı (${Math.round(tok.expires_in / 60)} dk geçerli; saklanmaz)`);
  const missing = grantedAll(tok.scope);
  if (missing.length) deps.log(`HATA izin eksik: ${missing.join(', ')} → npm run cs -- youtube auth`);
  else deps.log('OK   izinler: youtube.upload + youtube.force-ssl');
  if (tok.scope.split(/\s+/).includes(ANALYTICS_SCOPE)) deps.log('OK   analitik izni: yt-analytics.readonly');
  else deps.log('NOT  analitik izni yok (cs analytics için gerekli; yayını etkilemez) → npm run cs -- youtube auth');

  const chans = await channelsMine(deps.transport, tok.access_token);
  let bad = missing.length > 0;
  if (chans.length === 0) {
    deps.log('HATA Bu Google hesabında YouTube kanalı yok (ya da yetkilendirmede kanal seçilmedi).');
    bad = true;
  }
  const want = knownHandles(cfg);
  for (const c of chans) {
    const match = want.length ? want.some((h) => sameHandle(c.customUrl, h)) : null;
    deps.log(
      `${match === false ? 'HATA' : 'OK  '} kanal: ${c.title} · ${c.id} · ${c.customUrl || '(handle yok)'}` +
        (match === false ? ` — beklenen ${want.join(' ya da ')}` : '') +
        ` · kanal gizliliği ${c.privacyStatus || '?'} · uzun video ${c.longUploadsStatus || '?'}`,
    );
    if (match === false) bad = true;
  }
  deps.log('Video yüklenmedi; bu yalnız bağlantı testidir.');
  return bad ? 1 : 0;
}
