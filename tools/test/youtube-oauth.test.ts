/** YouTube OAuth (cs youtube auth | check) — sahte transport; ağ yok, video yüklemesi yok. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { youtubeAuth, youtubeCheck } from '../src/publish/commands.ts';
import { type YoutubeEnv, captureYoutubeEnv, redact, resetCapturedEnv, setEnvVar } from '../src/publish/env.ts';
import type { HttpRequest, Transport } from '../src/publish/http.ts';
import { AUTH_SCOPES, SCOPES, TOKEN_URL, authorize, buildAuthUrl, makePkce, parseRedirect, refreshAccessToken } from '../src/publish/oauth.ts';
import { CsError } from '../src/util.ts';
import { type Sandbox, sandbox } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
  resetCapturedEnv();
});

const SECRET = 'GOCSPX-test-secret-value-1234567890';
const RT = '1//0test-refresh-token-abcdefghijklmnopqrstuvwxyz';
const AT = 'ya29.test-access-token-abcdefghijklmnop';
const SCOPE = SCOPES.join(' ');

function port(): number {
  return 20000 + Math.floor(Math.random() * 20000);
}

function env(extra: YoutubeEnv = {}): YoutubeEnv {
  return { YOUTUBE_CLIENT_ID: 'cid-123.apps.googleusercontent.com', YOUTUBE_CLIENT_SECRET: SECRET, YOUTUBE_REDIRECT_URI: `http://127.0.0.1:${port()}`, ...extra };
}

function bodyOf(req: HttpRequest): URLSearchParams {
  return new URLSearchParams(String(req.body ?? ''));
}

/** Google'ı taklit eden transport; istekleri kaydeder. */
function fakeGoogle(opts: { refreshStatus?: number; refreshBody?: object; tokenBody?: object; customUrl?: string } = {}): { t: Transport; calls: HttpRequest[] } {
  const calls: HttpRequest[] = [];
  const json = (status: number, b: object) => ({ status, headers: { 'content-type': 'application/json' }, text: JSON.stringify(b) });
  const t: Transport = async (req) => {
    calls.push(req);
    if (req.url === TOKEN_URL) {
      const b = bodyOf(req);
      if (b.get('grant_type') === 'authorization_code') return json(200, opts.tokenBody ?? { access_token: AT, expires_in: 3599, scope: SCOPE, refresh_token: RT, token_type: 'Bearer' });
      if (b.get('grant_type') === 'refresh_token') return json(opts.refreshStatus ?? 200, opts.refreshBody ?? { access_token: AT, expires_in: 3599, scope: SCOPE, token_type: 'Bearer' });
    }
    if (req.url.startsWith('https://www.googleapis.com/youtube/v3/channels'))
      return json(200, { items: [{ id: 'UC123', snippet: { title: 'Press Start Theory', customUrl: opts.customUrl ?? '@pressstarttheory' }, status: { privacyStatus: 'public', longUploadsStatus: 'allowed' } }] });
    if (req.url.startsWith('https://www.googleapis.com/youtube/v3/videoCategories')) return json(200, { items: [{ id: '20', snippet: { title: 'Gaming', assignable: true } }] });
    return json(404, { error: { message: 'unexpected' } });
  };
  return { t, calls };
}

function brand(cfg: Sandbox['cfg']): void {
  const d = join(cfg.repoRoot, 'channels', 'gaming-entertainment');
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, 'brand-tokens.json'), JSON.stringify({ channel: { handle: '@pressstarttheory' } }));
}

/** Tarayıcıyı taklit eder: Google'ın loopback'e yönlendirmesini yapar. */
function browser(mode: 'ok' | 'bad-state' | 'denied', seen: { url?: URL }) {
  return (url: string) => {
    const u = new URL(url);
    seen.url = u;
    const cb = new URL(u.searchParams.get('redirect_uri')!);
    if (mode === 'denied') cb.searchParams.set('error', 'access_denied');
    else cb.searchParams.set('code', '4/test-code');
    cb.searchParams.set('state', mode === 'bad-state' ? 'wrong' : u.searchParams.get('state')!);
    setTimeout(() => void fetch(cb).catch(() => undefined), 10);
    return true;
  };
}

test('parseRedirect: yalnız http loopback + açık port', () => {
  assert.equal(parseRedirect('http://127.0.0.1:8765').port, 8765);
  assert.equal(parseRedirect('http://127.0.0.1:8765').uri, 'http://127.0.0.1:8765');
  assert.throws(() => parseRedirect('http://localhost'), /açık bir port/);
  assert.throws(() => parseRedirect('https://127.0.0.1:8765'), /http:\/\//);
  assert.throws(() => parseRedirect('http://example.com:8765'), /127\.0\.0\.1/);
});

test('buildAuthUrl: offline, consent, iki kapsam, PKCE S256, state', () => {
  const p = makePkce();
  assert.equal(p.challenge, createHash('sha256').update(p.verifier).digest('base64url'));
  const u = new URL(buildAuthUrl('cid', 'http://127.0.0.1:8765', p, 'st'));
  assert.equal(u.searchParams.get('access_type'), 'offline');
  assert.equal(u.searchParams.get('prompt'), 'consent');
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.equal(u.searchParams.get('scope'), AUTH_SCOPES.join(' '));
  assert.ok(u.searchParams.get('scope')!.includes('https://www.googleapis.com/auth/youtube.upload'));
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(u.searchParams.get('code_challenge'), p.challenge);
  assert.equal(u.searchParams.get('state'), 'st');
  assert.equal(u.searchParams.get('client_secret'), null);
});

test('captureYoutubeEnv: değerleri alır ve process ortamından siler', () => {
  const e: NodeJS.ProcessEnv = { YOUTUBE_CLIENT_SECRET: SECRET, YOUTUBE_REFRESH_TOKEN: RT, PATH: 'x' };
  const got = captureYoutubeEnv(e);
  assert.equal(got.YOUTUBE_CLIENT_SECRET, SECRET);
  assert.equal(got.YOUTUBE_REFRESH_TOKEN, RT);
  assert.equal(e.YOUTUBE_CLIENT_SECRET, undefined);
  assert.equal(e.YOUTUBE_REFRESH_TOKEN, undefined);
  assert.equal(e.PATH, 'x');
  // ikinci çağrı (ortam artık boş) yakalananı korur
  assert.equal(captureYoutubeEnv(e).YOUTUBE_REFRESH_TOKEN, RT);
});

test('setEnvVar: tek satırı değiştirir, diğerlerini ve CRLF/LF biçimini korur', () => {
  sb = sandbox();
  const p = join(sb.root, '.env');
  writeFileSync(p, '# yorum\r\nMEDIA_DIR=D:\\creator-studio\r\nYOUTUBE_REFRESH_TOKEN=placeholder\r\nYOUTUBE_CLIENT_ID=abc\r\n');
  setEnvVar(p, 'YOUTUBE_REFRESH_TOKEN', RT);
  assert.equal(readFileSync(p, 'utf8'), `# yorum\r\nMEDIA_DIR=D:\\creator-studio\r\nYOUTUBE_REFRESH_TOKEN=${RT}\r\nYOUTUBE_CLIENT_ID=abc\r\n`);
  const q = join(sb.root, '.env2');
  writeFileSync(q, 'A=1\nB=2');
  setEnvVar(q, 'YOUTUBE_REDIRECT_URI', 'http://127.0.0.1:8765');
  assert.equal(readFileSync(q, 'utf8'), 'A=1\nB=2\nYOUTUBE_REDIRECT_URI=http://127.0.0.1:8765\n');
  assert.throws(() => setEnvVar(q, 'X', 'a b'), /beklenmeyen karakter/);
  assert.throws(() => setEnvVar(q, 'X', 'a\nY=1'), /beklenmeyen karakter/);
});

test('refreshAccessToken: başarı; invalid_grant yeniden yetkilendirme ister; sır sızmaz', async () => {
  const ok = fakeGoogle();
  const tok = await refreshAccessToken(env({ YOUTUBE_REFRESH_TOKEN: RT }), ok.t);
  assert.equal(tok.access_token, AT);
  const b = bodyOf(ok.calls[0]!);
  assert.equal(b.get('grant_type'), 'refresh_token');
  assert.equal(b.get('refresh_token'), RT);

  const bad = fakeGoogle({ refreshStatus: 400, refreshBody: { error: 'invalid_grant', error_description: `Token ${RT} has been expired or revoked.` } });
  await assert.rejects(refreshAccessToken(env({ YOUTUBE_REFRESH_TOKEN: RT }), bad.t), (e: Error) => {
    assert.ok(e instanceof CsError);
    assert.match(e.message, /youtube auth/);
    assert.ok(!e.message.includes(RT) && !e.message.includes(SECRET));
    return true;
  });

  const other = fakeGoogle({ refreshStatus: 400, refreshBody: { error: 'unauthorized_client', error_description: `secret ${SECRET}` } });
  await assert.rejects(refreshAccessToken(env({ YOUTUBE_REFRESH_TOKEN: RT }), other.t), (e: Error) => !e.message.includes(SECRET) && e.message.includes('[gizli]'));
});

test('redact: secret ve refresh token yerine [gizli]', () => {
  assert.equal(redact(`a ${SECRET} b ${RT}`, { YOUTUBE_CLIENT_SECRET: SECRET, YOUTUBE_REFRESH_TOKEN: RT }), 'a [gizli] b [gizli]');
});

test('authorize: loopback geri dönüşü → PKCE doğrulayıcıyla kod değişimi', async () => {
  const g = fakeGoogle();
  const seen: { url?: URL } = {};
  const e = env();
  const tok = await authorize(e, { transport: g.t, open: browser('ok', seen), log: () => undefined, timeoutMs: 5000 });
  assert.equal(tok.refresh_token, RT);
  const b = bodyOf(g.calls[0]!);
  assert.equal(b.get('grant_type'), 'authorization_code');
  assert.equal(b.get('code'), '4/test-code');
  assert.equal(b.get('redirect_uri'), e.YOUTUBE_REDIRECT_URI);
  assert.equal(createHash('sha256').update(b.get('code_verifier')!).digest('base64url'), seen.url!.searchParams.get('code_challenge'));
});

test('authorize: yanlış state ve reddedilen izin hata verir, token isteği yapılmaz', async () => {
  for (const [mode, re] of [
    ['bad-state', /state eşleşmiyor/],
    ['denied', /access_denied/],
  ] as const) {
    const g = fakeGoogle();
    await assert.rejects(authorize(env(), { transport: g.t, open: browser(mode, {}), log: () => undefined, timeoutMs: 5000 }), re);
    assert.equal(g.calls.length, 0);
  }
});

test('authorize: refresh token dönmezse ya da kapsam eksikse hata', async () => {
  const noRt = fakeGoogle({ tokenBody: { access_token: AT, expires_in: 3599, scope: SCOPE } });
  await assert.rejects(authorize(env(), { transport: noRt.t, open: browser('ok', {}), log: () => undefined, timeoutMs: 5000 }), /refresh token döndürmedi/);
  const narrow = fakeGoogle({ tokenBody: { access_token: AT, expires_in: 3599, scope: SCOPES[0], refresh_token: RT } });
  await assert.rejects(authorize(env(), { transport: narrow.t, open: browser('ok', {}), log: () => undefined, timeoutMs: 5000 }), /youtube\.force-ssl/);
});

test('youtube auth: token .env içine yazılır, çıktıda sır yok; ardından check geçer', async () => {
  sb = sandbox();
  brand(sb.cfg);
  writeFileSync(join(sb.cfg.repoRoot, '.env'), 'MEDIA_DIR=D:\\x\nYOUTUBE_REFRESH_TOKEN=placeholder\n');
  const g = fakeGoogle();
  const out: string[] = [];
  const e = env();
  const code = await youtubeAuth(sb.cfg, e, { transport: g.t, open: browser('ok', {}), log: (l) => out.push(l), timeoutMs: 5000 });
  assert.equal(code, 0);
  assert.equal(readFileSync(join(sb.cfg.repoRoot, '.env'), 'utf8'), `MEDIA_DIR=D:\\x\nYOUTUBE_REFRESH_TOKEN=${RT}\n`);
  const all = out.join('\n');
  for (const s of [SECRET, RT, AT, '4/test-code']) assert.ok(!all.includes(s), 'çıktıda sır var');
  assert.match(all, /kanal: Press Start Theory · UC123 · @pressstarttheory/);
  assert.match(all, /kategori 20 \(Gaming\) atanabilir/);
  // Hiçbir istek video yükleme uç noktasına gitmedi.
  assert.ok(g.calls.every((c) => !c.url.includes('/upload/') && !c.url.includes('/videos')));
});

test('youtube check: yer tutucu token → 1; yanlış kanal → 1', async () => {
  sb = sandbox();
  brand(sb.cfg);
  const out: string[] = [];
  assert.equal(await youtubeCheck(sb.cfg, env({ YOUTUBE_REFRESH_TOKEN: 'placeholder' }), { transport: fakeGoogle().t, open: () => false, log: (l) => out.push(l) }), 1);
  assert.match(out.join('\n'), /youtube auth/);
  const out2: string[] = [];
  assert.equal(await youtubeCheck(sb.cfg, env({ YOUTUBE_REFRESH_TOKEN: RT }), { transport: fakeGoogle({ customUrl: '@someoneelse' }).t, open: () => false, log: (l) => out2.push(l) }), 1);
  assert.match(out2.join('\n'), /beklenen @pressstarttheory/);
});
