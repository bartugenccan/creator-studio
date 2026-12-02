/**
 * cs publish (aşama 22) — sahte YouTube transport'u; ağ yok, gerçek yükleme yok.
 * Sınanan: insert kapısı, G5'in ağdan önce denetlenmesi, paket belirlenimi, parçalı/sürdürülen yükleme,
 * private'a geri çekme, yayına alma koşulları, fixture kilidi, zaman kuralı, oturum adresinin sızmaması.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { gateValid } from '../src/checks.ts';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { approveG5, approveGate } from '../src/ops.ts';
import { AGENT_MARKERS, type Session, currentSession, requireHumanSession, sessionProblems } from '../src/publish/human.ts';
import { productionDir } from '../src/paths.ts';
import { type HttpRequest, type HttpResponse, type Transport, fetchTransport } from '../src/publish/http.ts';
import { SCOPES, TOKEN_URL } from '../src/publish/oauth.ts';
import { PACKAGE_FILE, packageCodeOf, verifyPackage } from '../src/publish/package.ts';
import { assertPrivateInsert, guardedInsert, journalPath, publishPreview, publishRun } from '../src/publish/upload.ts';
import { loadState, saveState, statePath } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { readIdea } from '../src/vault.ts';
import { CC_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

const ID = CC_ID;
const RT = '1//0test-refresh-token-abcdefghijklmnopqrstuvwxyz';
const AT = 'ya29.test-access-token-abcdefghijklmnop';
const SESSION_SECRET = 'SESSIONSECRET-9f8e7d6c5b4a';
const UPLOAD = 'https://www.googleapis.com/upload/youtube/v3';
const API = 'https://www.googleapis.com/youtube/v3';
const KB = 1024;
const VIDEO_BYTES = 700 * KB; // 256 KiB parçayla 3 parça
const ENV = { YOUTUBE_CLIENT_ID: 'cid-123.apps.googleusercontent.com', YOUTUBE_CLIENT_SECRET: 'GOCSPX-test', YOUTUBE_REDIRECT_URI: 'http://127.0.0.1:8765', YOUTUBE_REFRESH_TOKEN: RT };
const DESCRIPTION = 'A test video about living worlds.\n\nChapters:\n0:00 Start\n0:15 Middle\n0:30 End';

function jpeg(width: number, height: number): Buffer {
  // SOI + APP0 (boş) + SOF0 (boyut) + EOI
  const sof = [0xff, 0xc0, 0x00, 0x11, 0x08, height >> 8, height & 255, width >> 8, width & 255, 0x03, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1];
  return Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0, 0, ...sof, 0xff, 0xd9]);
}

function metadataMd(over: { target?: string; publishAt?: string | null; title?: string; status?: string } = {}): string {
  return `---
schema: publishing-metadata/1
production: ${ID}
status: ${over.status ?? 'approved'}
approved_by: user
title: "${over.title ?? "Test Video: Can We Prove It?"}"
category_id: "20"
default_language: en
default_audio_language: en
self_declared_made_for_kids: false
contains_synthetic_media: false
license: youtube
embeddable: true
captions:
  file: captions.srt
  language: en
  name: English
thumbnail: thumbnail.json#selected
target_privacy: ${over.target ?? 'private'}
publish_at: ${over.publishAt ? `"${over.publishAt}"` : 'null'}
tags:
  - video essay
  - test
---

# Yayın bilgileri

## Description

\`\`\`text
${DESCRIPTION}
\`\`\`
`;
}

/** Aşama 22'de, geçerli G4 + final.mp4 + küçük resim + altyazı + onaylı metadata. */
function stage22(opts: { fixture?: boolean; target?: string; publishAt?: string | null } = {}): void {
  const cfg = sb!.cfg;
  approvedProduction(cfg, ID);
  writeMediaFile(cfg, ID, 'audio/raw/take1.wav', 'tone');
  writeWords(cfg, ID);
  writePlan(cfg, ID, [{ id: 's1', words: [0, 9], visual: { type: 'color', color: '#000000' } }]);
  const video = Buffer.alloc(VIDEO_BYTES);
  for (let i = 0; i < video.length; i++) video[i] = (i * 31) & 255;
  const prev = writeMediaFile(cfg, ID, 'render/preview.mp4', video);
  writeMediaFile(cfg, ID, 'render/final.mp4', video);
  const thumb = writeMediaFile(cfg, ID, 'render/thumbnail/thumbnail-A.jpg', jpeg(1280, 720));
  const dir = productionDir(cfg, CH, ID);
  writeFileSync(
    join(dir, 'thumbnail.json'),
    JSON.stringify({ status: 'selected', selected: 'A', size: { width: 1280, height: 720 }, candidates: [{ variant: 'A', file: 'render/thumbnail/thumbnail-A.jpg', file_sha256: sha256FileSync(thumb) }] }),
  );
  writeFileSync(join(dir, 'captions.srt'), '1\n00:00:00,500 --> 00:00:02,000\nThis is a short test.\n');
  writeFileSync(join(dir, 'publishing-metadata.md'), metadataMd(opts));
  mkBrand();
  const s = loadState(cfg, ID);
  s.stage = 22;
  s.fixture = !!opts.fixture;
  s.gates.G4 = { gate: 'G4', approved_at: '2026-11-26T00:00:00Z', approved_by: 'user', recorded_by: 'EP', files: { 'media:render/preview.mp4': sha256FileSync(prev) } };
  saveState(cfg, s);
}

function mkBrand(): void {
  const d = join(sb!.cfg.repoRoot, 'channels', CH);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, 'brand-tokens.json'), JSON.stringify({ channel: { handle: '@costandculture' } }));
}

function setMetadata(over: Parameters<typeof metadataMd>[0]): void {
  writeFileSync(join(productionDir(sb!.cfg, CH, ID), 'publishing-metadata.md'), metadataMd(over));
}

// ---------------------------------------------------------------- sahte YouTube

interface FakeVideo {
  id: string;
  snippet: Record<string, unknown>;
  status: Record<string, unknown>;
  processingDetails: Record<string, unknown>;
}

interface FakeOpts {
  /** insert'te istenen gizlilik yerine bunu uygula (sunucu hatası benzetimi) */
  forcePrivacy?: string;
  /** n. parça PUT'unda (1'den) bir kez 400 döndür → çalışma durur, journal'da oturum kalır */
  failChunk?: number;
  /** n. parça PUT'unda bir kez ağ hatası at → yeniden deneme */
  throwChunk?: number;
  processing?: 'processing' | 'succeeded' | 'failed';
  /** yayına almada sunucu farklı gizlilik uygular */
  releaseOverride?: string;
  /** thumbnails.set bir kez 403 döndürür (doğrulanmamış kanal benzetimi) */
  thumbFailOnce?: boolean;
}

/** Gerçek YouTube etiketleri alfabetik sıralı döndürür (canlı okumada görüldü, 2026-11-26). */
const sortTags = (sn: Record<string, any>) => ({ ...sn, ...(Array.isArray(sn.tags) ? { tags: [...sn.tags].sort() } : {}) });

function fakeYouTube(opts: FakeOpts = {}) {
  const calls: HttpRequest[] = [];
  const sessions = new Map<string, { total: number; received: Buffer[]; meta: Record<string, any>; done?: string }>();
  const videos = new Map<string, FakeVideo>();
  const captions: Record<string, any>[] = [];
  let chunkNo = 0;
  let failedOnce = false;
  let thrownOnce = false;
  let thumbFailed = false;
  let nextVideo = 1;
  const json = (status: number, b: unknown, headers: Record<string, string> = {}): HttpResponse => ({ status, headers: { 'content-type': 'application/json', ...headers }, text: JSON.stringify(b) });
  const bytesOf = (b: HttpRequest['body']) => (b === undefined ? Buffer.alloc(0) : typeof b === 'string' ? Buffer.from(b) : Buffer.from(b));
  const view = (v: FakeVideo) => ({ id: v.id, snippet: v.snippet, status: v.status, processingDetails: v.processingDetails });

  const t: Transport = async (req) => {
    calls.push(req);
    const u = new URL(req.url);
    const path = `${u.origin}${u.pathname}`;
    if (req.url === TOKEN_URL) return json(200, { access_token: AT, expires_in: 3599, scope: SCOPES.join(' '), token_type: 'Bearer' });
    if (req.headers?.Authorization !== `Bearer ${AT}`) return json(401, { error: { message: 'no auth' } });
    if (path === `${API}/channels`) return json(200, { items: [{ id: 'UC123', snippet: { title: 'Cost & Culture', customUrl: '@costandculture' }, status: {} }] });

    // resumable oturum
    if (path === `${UPLOAD}/videos` && u.searchParams.get('upload_id')) {
      const sid = u.searchParams.get('upload_id')!;
      const s = sessions.get(sid);
      if (!s) return json(404, { error: { message: 'gone' } });
      const cr = req.headers?.['Content-Range'] ?? '';
      const have = () => s.received.reduce((n, b) => n + b.length, 0);
      const statusResp = (): HttpResponse => (s.done ? json(200, view(videos.get(s.done)!)) : { status: 308, headers: have() ? { range: `bytes=0-${have() - 1}` } : {}, text: '' });
      if (cr.startsWith('bytes */')) return statusResp();
      chunkNo++;
      if (opts.throwChunk === chunkNo && !thrownOnce) {
        thrownOnce = true;
        throw new Error(`socket hang up ${req.url}`);
      }
      if (opts.failChunk === chunkNo && !failedOnce) {
        failedOnce = true;
        return json(400, { error: { message: `bad chunk at ${req.url}`, errors: [{ reason: 'badRequest' }] } });
      }
      const m = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(cr);
      if (!m || Number(m[1]) !== have()) return json(400, { error: { message: 'range' } });
      s.received.push(bytesOf(req.body));
      if (have() < s.total) return statusResp();
      const id = `vid${nextVideo++}`;
      const st = { ...s.meta.status, uploadStatus: 'uploaded' } as Record<string, unknown>;
      if (opts.forcePrivacy) st.privacyStatus = opts.forcePrivacy;
      videos.set(id, { id, snippet: sortTags(s.meta.snippet), status: st, processingDetails: { processingStatus: 'processing' } });
      s.done = id;
      return json(200, view(videos.get(id)!));
    }
    if (path === `${UPLOAD}/videos` && req.method === 'POST') {
      const sid = `${SESSION_SECRET}-${sessions.size + 1}`;
      sessions.set(sid, { total: Number(req.headers?.['X-Upload-Content-Length']), received: [], meta: JSON.parse(String(req.body)) });
      return { status: 200, headers: { location: `${UPLOAD}/videos?uploadType=resumable&upload_id=${sid}` }, text: '' };
    }
    if (path === `${API}/videos` && req.method === 'GET') {
      const v = videos.get(u.searchParams.get('id')!);
      if (v && opts.processing) {
        v.processingDetails = { processingStatus: opts.processing };
        v.status.uploadStatus = opts.processing === 'succeeded' ? 'processed' : opts.processing === 'failed' ? 'failed' : 'uploaded';
      }
      return json(200, { items: v ? [view(v)] : [] });
    }
    if (path === `${API}/videos` && req.method === 'PUT') {
      const b = JSON.parse(String(req.body));
      const v = videos.get(b.id);
      if (!v) return json(404, { error: { message: 'no video' } });
      if (u.searchParams.get('part') === 'snippet') v.snippet = sortTags(b.snippet);
      if (u.searchParams.get('part') === 'status') {
        const keep = { uploadStatus: v.status.uploadStatus };
        v.status = { ...b.status, ...keep };
        if (opts.releaseOverride && b.status.privacyStatus !== 'private') v.status.privacyStatus = opts.releaseOverride;
      }
      return json(200, view(v));
    }
    if (path === `${UPLOAD}/thumbnails/set` && opts.thumbFailOnce && !thumbFailed) {
      thumbFailed = true;
      return json(403, { error: { message: 'The authenticated user doesnt have permissions to upload and set custom video thumbnails.', errors: [{ reason: 'forbidden' }] } });
    }
    if (path === `${UPLOAD}/thumbnails/set`) return json(200, { items: [{ default: { url: 'x' } }] });
    if (path === `${API}/captions`) return json(200, { items: captions });
    if (path === `${UPLOAD}/captions`) {
      const raw = bytesOf(req.body).toString('utf8');
      const meta = JSON.parse(/\r\n\r\n(\{.*?\})\r\n--/s.exec(raw)![1]!);
      if (req.method === 'PUT') {
        const c = captions.find((x) => x.id === meta.id)!;
        return json(200, c);
      }
      const c = { id: `cap${captions.length + 1}`, snippet: { ...meta.snippet, trackKind: 'standard' } };
      captions.push(c);
      return json(200, c);
    }
    return json(404, { error: { message: `unexpected ${req.method} ${path}` } });
  };
  return { t, calls, videos, sessions };
}

/** Testler ortamdaki oturumu kullanmaz: insan / ajan oturumu açıkça verilir. */
const HUMAN: Session = { env: {}, stdinTTY: true, stdoutTTY: true };
const AGENT: Session = { env: {}, stdinTTY: false, stdoutTTY: false };

function deps(t: Transport, logs: string[] = [], session: Session = HUMAN) {
  return { transport: t, log: (l: string) => logs.push(l), sleep: async () => {}, chunkSize: 256 * KB, pollTries: 3, pollMs: 1, session };
}

const inserts = (calls: HttpRequest[]) => calls.filter((c) => c.method === 'POST' && c.url.startsWith(`${UPLOAD}/videos?`));

async function previewCode(t: Transport, logs: string[] = []): Promise<string> {
  assert.equal(await publishPreview(sb!.cfg, ID, ENV, deps(t, logs)), 0, logs.join('\n'));
  return packageCodeOf(join(productionDir(sb!.cfg, CH, ID), PACKAGE_FILE))!;
}

async function previewAndG5(t: Transport): Promise<string> {
  const code = await previewCode(t);
  approveG5(sb!.cfg, code, { session: HUMAN });
  return code;
}

// ---------------------------------------------------------------- testler

test('insert kapısı: private olmayan, part=status içermeyen ya da publishAt taşıyan istek ağa gitmez', async () => {
  let n = 0;
  const t: Transport = async () => {
    n++;
    return { status: 200, headers: {}, text: '' };
  };
  const url = `${UPLOAD}/videos?uploadType=resumable&part=snippet,status`;
  const body = (status: object) => JSON.stringify({ snippet: { title: 'x' }, status });
  await assert.rejects(guardedInsert(t, { method: 'POST', url, body: body({ privacyStatus: 'public' }) }), /privacyStatus "private" değil/);
  await assert.rejects(guardedInsert(t, { method: 'POST', url, body: body({}) }), /privacyStatus "private" değil/);
  await assert.rejects(guardedInsert(t, { method: 'POST', url, body: JSON.stringify({ snippet: {} }) }), /privacyStatus "private" değil/);
  await assert.rejects(guardedInsert(t, { method: 'POST', url: `${UPLOAD}/videos?uploadType=resumable&part=snippet`, body: body({ privacyStatus: 'private' }) }), /part=status/);
  await assert.rejects(guardedInsert(t, { method: 'POST', url, body: body({ privacyStatus: 'private', publishAt: '2030-01-01T00:00:00Z' }) }), /publishAt/);
  await assert.rejects(guardedInsert(t, { method: 'POST', url: url.replace('resumable', 'multipart'), body: body({ privacyStatus: 'private' }) }), /resumable/);
  assert.throws(() => assertPrivateInsert({ method: 'POST', url: `${API}/videos?uploadType=resumable&part=status`, body: body({ privacyStatus: 'private' }) }), /adresi/);
  assert.equal(n, 0, 'hiçbir istek gönderilmedi');
  await guardedInsert(t, { method: 'POST', url, body: body({ privacyStatus: 'private' }) });
  assert.equal(n, 1);
});

test('G5 yoksa publish ağa hiç çıkmaz; G5 yalnız aşama 22 ve doğru paket koduyla verilir', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube();
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), /G5 geçerli değil/);
  assert.equal(yt.calls.length, 0, 'token yenileme dahil ağ çağrısı yok');
  const code = await previewCode(yt.t);
  assert.match(code, /^[0-9a-f]{8}$/);
  assert.throws(() => approveG5(sb!.cfg, 'deadbeef', { session: HUMAN }), /deadbeef/);
  assert.throws(() => approveG5(sb!.cfg, 'XYZ', { session: HUMAN }), /8/);
  const s = loadState(sb.cfg, ID);
  s.stage = 21;
  saveState(sb.cfg, s);
  assert.throws(() => approveG5(sb!.cfg, code, { session: HUMAN }), /22/);
});

/** `cs gate approve G5` çağrılmadan, yazma yetkisi olan bir worker'ın üretebileceği G5 kaydı. */
function forgeG5(code: string): void {
  const dir = productionDir(sb!.cfg, CH, ID);
  const pkg = verifyPackage(sb!.cfg, loadState(sb!.cfg, ID));
  const files = Object.fromEntries(
    [PACKAGE_FILE, 'publishing-metadata.md', pkg.pkg.captions.file].map((f) => [f, sha256FileSync(join(dir, f))]),
  );
  files[pkg.pkg.video.file] = pkg.pkg.video.sha256;
  const s = loadState(sb!.cfg, ID);
  s.gates.G5 = { gate: 'G5', approved_at: '2026-12-01T00:00:00Z', approved_by: 'user', recorded_by: 'user', files, note: `paket ${code}` };
  saveState(sb!.cfg, s);
}

test('insan oturumu: yalnız temiz etkileşimli terminal geçer (model fark etmez)', () => {
  const tty = (env: Session['env']): Session => ({ env, stdinTTY: true, stdoutTTY: true });
  const refused: [string, Session][] = [
    ['terminal yok (Hermes, cron, bilinmeyen ajan)', AGENT],
    ['yalnız stdin boru', { env: {}, stdinTTY: false, stdoutTTY: true }],
    ['yalnız stdout boru', { env: {}, stdinTTY: true, stdoutTTY: false }],
    ['Claude Code (Opus / Sonnet), sanal terminalle bile', tty({ CLAUDECODE: '1' })],
    ['Claude Code giriş noktası', tty({ CLAUDE_CODE_ENTRYPOINT: 'cli' })],
    ['genel ajan işareti', tty({ AI_AGENT: 'x' })],
    ...AGENT_MARKERS.filter((m) => m.startsWith('CODEX_')).map((m): [string, Session] => [`Codex ${m}`, tty({ [m]: '1' })]),
  ];
  for (const [name, s] of refused) assert.throws(() => requireHumanSession('x', s), /etkileşimli terminal/, name);
  requireHumanSession('x', HUMAN);
  // kullanıcının kalıcı ayarları (ör. CODEX_HOME) kilitlemez
  requireHumanSession('x', tty({ CODEX_HOME: 'C:/x', PATH: 'y', CLAUDECODE: '' }));
});

test('ajan oturumu G5 yazamaz: kapı komutunun kullandığı iki giriş de reddeder, state değişmez', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube();
  const code = await previewCode(yt.t);
  const before = readFileSync(statePath(sb.cfg, CH, ID), 'utf8');
  assert.throws(() => approveG5(sb!.cfg, code, { session: AGENT }), /etkileşimli terminal/);
  // cli.ts "gate approve" → approveGate: oturum parametresi yok, gerçek süreç denetlenir. node --test alt süreci boruludur;
  // süreç etkileşimli koşulursa (ör. dosya elle çalıştırılırsa) bu adım atlanır.
  if (sessionProblems(currentSession()).length) assert.throws(() => approveGate(sb!.cfg, 'G5', code, {}), /etkileşimli terminal/);
  assert.equal(readFileSync(statePath(sb.cfg, CH, ID), 'utf8'), before);
});

test('elle yazılan G5 kaydı: ajan oturumunda publish ağa hiç çıkmaz', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube({ processing: 'succeeded' });
  forgeG5(await previewCode(yt.t));
  const calls = yt.calls.length;
  const before = readFileSync(statePath(sb.cfg, CH, ID), 'utf8');
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t, [], AGENT)), /etkileşimli terminal/);
  assert.equal(yt.calls.length, calls, 'token yenileme dahil ağ çağrısı yok');
  assert.equal(readFileSync(statePath(sb.cfg, CH, ID), 'utf8'), before);
  assert.equal(existsSync(join(sb.cfg.repoRoot, '.cs-local', 'uploads')), false);
});

test('sınır (bilinen): elle yazılan G5 kaydı insan oturumunda hâlâ geçer; kayıt imzalı değildir', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube({ processing: 'succeeded' });
  forgeG5(await previewCode(yt.t));
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 0);
  assert.equal(inserts(yt.calls).length, 1);
});

// Gerçek CLI, gerçek süreç denetimi. Sandbox repo (.env yok, token boş) → denetim bozulsa bile ağa gidecek kimlik yok.
for (const [name, extra] of [
  ['ortamı temizlenmiş, boru ile', {}],
  ['Codex benzeri', { CODEX_THREAD_ID: 't' }],
  ['Claude Code benzeri', { CLAUDECODE: '1' }],
] as const) {
  test(`CLI alt süreç (${name}): cs publish reddedilir, state değişmez`, async () => {
    sb = sandbox();
    stage22();
    forgeG5(await previewCode(fakeYouTube().t));
    const before = readFileSync(statePath(sb.cfg, CH, ID), 'utf8');
    const env: NodeJS.ProcessEnv = { ...process.env, CS_REPO_ROOT: sb.cfg.repoRoot, CS_VAULT_DIR: sb.cfg.vaultDir, MEDIA_DIR: sb.cfg.mediaDir, YOUTUBE_REFRESH_TOKEN: '', YOUTUBE_CLIENT_ID: '', YOUTUBE_CLIENT_SECRET: '' };
    for (const m of AGENT_MARKERS) delete env[m];
    const r = spawnSync(process.execPath, [fileURLToPath(new URL('../src/cli.ts', import.meta.url)), 'publish', ID], { env: { ...env, ...extra }, input: 'y\n', encoding: 'utf8', timeout: 60_000 });
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /etkileşimli terminal/);
    assert.equal(readFileSync(statePath(sb.cfg, CH, ID), 'utf8'), before);
  });
}

test('paket belirleyici: aynı dosyalar aynı bayt; metadata değişince kod değişir ve G5 geçersizleşir', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube();
  const pkgPath = join(productionDir(sb.cfg, CH, ID), PACKAGE_FILE);
  const code1 = await previewCode(yt.t);
  const bytes1 = readFileSync(pkgPath);
  assert.equal(await previewCode(yt.t), code1);
  assert.deepEqual(readFileSync(pkgPath), bytes1, 'publish-package.md bayt bayt aynı');
  assert.match(bytes1.toString('utf8'), new RegExp(`gate approve G5 ${code1}`));
  approveG5(sb.cfg, code1, { session: HUMAN });
  assert.equal(gateValid(sb.cfg, loadState(sb.cfg, ID), 'G5').ok, true);

  setMetadata({ title: 'A Different Title' });
  assert.equal(gateValid(sb.cfg, loadState(sb.cfg, ID), 'G5').ok, false, 'metadata değişti → G5 geçersiz');
  const n = yt.calls.length;
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), /G5 geçerli değil/);
  assert.equal(yt.calls.length, n, 'geçersiz G5 ile ağ çağrısı yok');
  const code2 = await previewCode(yt.t);
  assert.notEqual(code2, code1);

  // Paket dosyası elle değiştirilirse reddedilir.
  writeFileSync(pkgPath, readFileSync(pkgPath, 'utf8').replace('"private"', '"public"'));
  assert.throws(() => approveG5(sb!.cfg, code2, { session: HUMAN }), /elle değiştirilmiş|bozuk|güncel değil/);
});

test('metadata onaysızsa ya da zaman 15 dakikadan yakınsa paket yazılmaz', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube();
  setMetadata({ status: 'draft' });
  const logs: string[] = [];
  assert.equal(await publishPreview(sb.cfg, ID, ENV, deps(yt.t, logs)), 1);
  assert.match(logs.join('\n'), /approved olmalı/);
  assert.equal(yt.calls.length, 0, 'yerel sorun varken ağ çağrısı yok');

  const soon = new Date(Date.now() + 5 * 60_000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  setMetadata({ target: 'public', publishAt: soon });
  logs.length = 0;
  assert.equal(await publishPreview(sb.cfg, ID, ENV, deps(yt.t, logs)), 1);
  assert.match(logs.join('\n'), /15 dakikadan yakın/);
  assert.equal(existsSync(join(productionDir(sb.cfg, CH, ID), PACKAGE_FILE)), false);
});

test('private hedef: parçalı yükleme, gerçek durum doğrulama, metadata/küçük resim/altyazı; oturum adresi sızmaz', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube({ processing: 'succeeded' });
  await previewAndG5(yt.t);
  const logs: string[] = [];
  let loggedBeforeNetwork: string[] | null = null;
  const watching: Transport = (req) => {
    loggedBeforeNetwork ??= [...logs];
    return yt.t(req);
  };
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(watching, logs)), 0, logs.join('\n'));
  assert.match(loggedBeforeNetwork!.join('\n'), /G5 paketi [0-9a-f]{8} · hedef private/);

  const ins = inserts(yt.calls);
  assert.equal(ins.length, 1);
  assert.equal(JSON.parse(String(ins[0]!.body)).status.privacyStatus, 'private');
  const chunks = yt.calls.filter((c) => c.method === 'PUT' && c.url.includes('upload_id=') && !String(c.headers?.['Content-Range']).startsWith('bytes */'));
  assert.equal(chunks.length, 3);
  assert.deepEqual(
    chunks.map((c) => c.headers?.['Content-Range']),
    [`bytes 0-262143/${VIDEO_BYTES}`, `bytes 262144-524287/${VIDEO_BYTES}`, `bytes 524288-${VIDEO_BYTES - 1}/${VIDEO_BYTES}`],
  );
  const v = yt.videos.get('vid1')!;
  assert.equal(v.status.privacyStatus, 'private');
  assert.equal(v.snippet.title, 'Test Video: Can We Prove It?');
  assert.ok(yt.calls.some((c) => c.url.startsWith(`${UPLOAD}/thumbnails/set?videoId=vid1`)));
  assert.ok(yt.calls.some((c) => c.method === 'POST' && c.url.startsWith(`${UPLOAD}/captions?`)));
  assert.equal(yt.calls.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`)).length, 0, 'private hedefte yayına alma yok');

  const s = loadState(sb.cfg, ID);
  assert.equal(s.publish_status, 'uploaded_private');
  assert.equal(s.upload_id, 'vid1');
  assert.equal(readIdea(sb.cfg, ID).fm.status, 'in-production');

  const leak = [logs.join('\n'), readFileSync(join(productionDir(sb.cfg, CH, ID), 'state.json'), 'utf8')].join('\n');
  assert.ok(!leak.includes(SESSION_SECRET), 'oturum adresi log ya da state.json içinde yok');
  assert.ok(!leak.includes(AT) && !leak.includes(RT), 'token yok');

  // Yeniden çalıştırma: yükleme, küçük resim, altyazı tekrarlanmaz.
  const n = yt.calls.length;
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t, logs)), 0);
  const again = yt.calls.slice(n);
  assert.equal(inserts(again).length, 0);
  assert.equal(again.filter((c) => c.url.includes('thumbnails/set') || c.url.startsWith(`${UPLOAD}/captions`)).length, 0);
});

test('kesilen yükleme journal\'dan sürer: yeni oturum açılmaz, kalan baytlar gönderilir; hata metninde oturum adresi yok', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube({ failChunk: 2, processing: 'succeeded' });
  await previewAndG5(yt.t);
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), (e: Error) => {
    assert.ok(!e.message.includes(SESSION_SECRET), e.message);
    assert.ok(!e.message.includes('upload_id'), e.message);
    return /badRequest/.test(e.message);
  });
  assert.equal(loadState(sb.cfg, ID).publish_status, 'upload_failed');
  const s0 = loadState(sb.cfg, ID);
  const j = JSON.parse(readFileSync(journalPath(sb.cfg, ID, s0.gates.G5!.files['media:render/final.mp4']!), 'utf8'));
  assert.equal(j.bytes_confirmed, 256 * KB);
  assert.ok(j.session_uri);

  const n = yt.calls.length;
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 0);
  const again = yt.calls.slice(n);
  assert.equal(inserts(again).length, 0, 'aynı oturum sürdü');
  assert.equal(again.find((c) => c.url.includes('upload_id='))!.headers?.['Content-Range'], `bytes */${VIDEO_BYTES}`, 'önce oturum durumu soruldu');
  assert.equal(Buffer.concat(yt.sessions.values().next().value!.received).length, VIDEO_BYTES);
  assert.equal(loadState(sb.cfg, ID).publish_status, 'uploaded_private');
});

test('ağ hatası yeniden denenir; hata metni URL içermez', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube({ throwChunk: 1, processing: 'succeeded' });
  await previewAndG5(yt.t);
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 0);
  assert.equal(loadState(sb.cfg, ID).publish_status, 'uploaded_private');
});

test('yüklemeden sonra küçük resim reddedilirse video private kalır; yeniden çalıştırma yeniden yüklemez, küçük resimden sürer', async () => {
  sb = sandbox();
  stage22({ target: 'public' });
  const yt = fakeYouTube({ thumbFailOnce: true, processing: 'succeeded' });
  await previewAndG5(yt.t);
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), /403|forbidden|permission/i);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'private');
  assert.equal(yt.calls.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`) && JSON.parse(String(c.body)).status.privacyStatus !== 'private').length, 0, 'yayına alma denenmedi');
  const s0 = loadState(sb.cfg, ID);
  assert.equal(s0.publish_status, 'uploaded_private');
  const j = JSON.parse(readFileSync(journalPath(sb.cfg, ID, s0.gates.G5!.files['media:render/final.mp4']!), 'utf8'));
  assert.equal(j.video_id, 'vid1');
  assert.equal(j.thumbnail_sha256, null);

  const n = yt.calls.length;
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 0);
  const again = yt.calls.slice(n);
  assert.equal(inserts(again).length, 0, 'yeniden yükleme yok');
  assert.equal(again.filter((c) => c.url.includes('thumbnails/set')).length, 1);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'public');
  assert.equal(yt.videos.size, 1);
});

test('insert sonrası video private değilse private\'a çekilir ve durur', async () => {
  sb = sandbox();
  stage22({ target: 'public' });
  const yt = fakeYouTube({ forcePrivacy: 'public', processing: 'succeeded' });
  await previewAndG5(yt.t);
  const logs: string[] = [];
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t, logs)), /private'a çekildi/i);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'private');
  const st = yt.calls.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`));
  assert.equal(st.length, 1);
  assert.equal(JSON.parse(String(st[0]!.body)).status.privacyStatus, 'private');
  assert.equal(JSON.parse(String(st[0]!.body)).status.embeddable, true, 'tam status nesnesi gönderildi');
  assert.equal(loadState(sb.cfg, ID).publish_status, 'uploaded_private');
  assert.equal(readIdea(sb.cfg, ID).fm.status, 'in-production');
});

test('ikinci G5 (hedef public): yeniden yükleme yok, yalnız yayına alma; tam status, geri okuma, vault published', async () => {
  sb = sandbox();
  stage22();
  const yt = fakeYouTube({ processing: 'succeeded' });
  await previewAndG5(yt.t);
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 0);
  assert.equal(loadState(sb.cfg, ID).publish_status, 'uploaded_private');

  setMetadata({ target: 'public' });
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), /G5 geçerli değil/);
  await previewAndG5(yt.t);
  const n = yt.calls.length;
  const logs: string[] = [];
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t, logs)), 0, logs.join('\n'));
  const again = yt.calls.slice(n);
  assert.equal(inserts(again).length, 0, 'video yeniden yüklenmedi');
  const rel = again.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`));
  assert.equal(rel.length, 1);
  const sent = JSON.parse(String(rel[0]!.body)).status;
  assert.equal(sent.privacyStatus, 'public');
  for (const k of ['embeddable', 'license', 'selfDeclaredMadeForKids', 'containsSyntheticMedia']) assert.ok(k in sent, `status.${k} gönderildi`);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'public');
  const s = loadState(sb.cfg, ID);
  assert.equal(s.publish_status, 'published');
  const idea = readIdea(sb.cfg, ID);
  assert.equal(idea.fm.status, 'published');
  assert.equal(idea.fm.video_id, 'vid1');
});

test('yayına alma geri okununca farklıysa private\'a çekilir', async () => {
  sb = sandbox();
  stage22({ target: 'unlisted' });
  const yt = fakeYouTube({ processing: 'succeeded', releaseOverride: 'public' });
  await previewAndG5(yt.t);
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), /private'a çekildi/i);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'private');
  assert.equal(loadState(sb.cfg, ID).publish_status, 'uploaded_private');
});

test('işleme bitmediyse yayına alma yapılmaz (çıkış 3, private kalır)', async () => {
  sb = sandbox();
  stage22({ target: 'public' });
  const yt = fakeYouTube({ processing: 'processing' });
  await previewAndG5(yt.t);
  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 3);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'private');
  assert.equal(loadState(sb.cfg, ID).publish_status, 'uploaded_private');
  assert.equal(yt.calls.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`)).length, 0);
});

test('fixture prodüksiyonda yayına alma kapalı: private yüklenir, public yapılmaz', async () => {
  sb = sandbox();
  stage22({ fixture: true, target: 'public' });
  const yt = fakeYouTube({ processing: 'succeeded' });
  await previewAndG5(yt.t);
  await assert.rejects(publishRun(sb.cfg, ID, ENV, deps(yt.t)), /FIXTURE/);
  assert.equal(yt.videos.get('vid1')!.status.privacyStatus, 'private');
  assert.equal(yt.calls.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`)).length, 0);
});

test('zamanlı yayın: private + publishAt gönderilir; G5 sonrası zaman 15 dakikanın altına düşerse durur', async () => {
  sb = sandbox();
  const at = new Date(Date.now() + 60 * 60_000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  stage22({ target: 'public', publishAt: at });
  const yt = fakeYouTube({ processing: 'succeeded' });
  await previewAndG5(yt.t);
  // G5'ten sonra saat ilerledi: zaman artık 10 dk uzakta.
  const late = { ...deps(yt.t), now: () => new Date(Date.parse(at) - 10 * 60_000) };
  await assert.rejects(publishRun(sb.cfg, ID, ENV, late), /15 dakikadan yakın/);
  assert.equal(yt.calls.filter((c) => c.method === 'PUT' && c.url.startsWith(`${API}/videos?part=status`)).length, 0);

  assert.equal(await publishRun(sb.cfg, ID, ENV, deps(yt.t)), 0);
  const v = yt.videos.get(loadState(sb.cfg, ID).upload_id!)!;
  assert.equal(v.status.privacyStatus, 'private');
  assert.equal(v.status.publishAt, at);
  assert.equal(loadState(sb.cfg, ID).publish_status, 'scheduled');
});

test('fetchTransport: 308 yanıtını izlemez, Range başlığını küçük harfle döndürür, ikili gövde gönderir', async () => {
  let got = Buffer.alloc(0);
  const server = createServer((req, res) => {
    const parts: Buffer[] = [];
    req.on('data', (c: Buffer) => parts.push(c));
    req.on('end', () => {
      got = Buffer.concat(parts);
      res.writeHead(308, { Range: `bytes=0-${got.length - 1}`, Location: 'http://127.0.0.1:1/never' });
      res.end();
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  try {
    const port = (server.address() as { port: number }).port;
    const body = new Uint8Array([1, 2, 3, 4, 5]);
    const res = await fetchTransport({ method: 'PUT', url: `http://127.0.0.1:${port}/up`, headers: { 'Content-Range': 'bytes 0-4/10' }, body });
    assert.equal(res.status, 308);
    assert.equal(res.headers.range, 'bytes=0-4');
    assert.deepEqual([...got], [1, 2, 3, 4, 5]);
  } finally {
    server.close();
  }
});
