/**
 * cs analytics — sahte Google transport'u; ağ yok. Sınanan: yalnız okuma (yazma isteği yok), izin denetimi,
 * veri yokken davranış, tutma eğrisinin sahnelere eşlenmesi, çıktı dosyaları.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { productionDir } from '../src/paths.ts';
import { ANALYTICS_API, type AnalyticsSnapshot, analyticsRun, compareSearchTerms, isoDuration, renderReport, retentionAt, sceneRetention } from '../src/publish/analytics.ts';
import type { HttpRequest, HttpResponse } from '../src/publish/http.ts';
import { ANALYTICS_SCOPE, AUTH_SCOPES, SCOPES, TOKEN_URL, buildAuthUrl, makePkce } from '../src/publish/oauth.ts';
import { loadState, saveState } from '../src/state.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

const ID = GAMING_ID;
const AT = 'ya29.test-access-token-abcdefghijklmnop';
const ENV = {
  YOUTUBE_CLIENT_ID: 'cid-123.apps.googleusercontent.com',
  YOUTUBE_CLIENT_SECRET: 'GOCSPX-test',
  YOUTUBE_REDIRECT_URI: 'http://127.0.0.1:8765',
  YOUTUBE_REFRESH_TOKEN: '1//0test-refresh-token-abcdefghijklmnopqrstuvwxyz',
};
const NOW = new Date('2026-11-30T09:00:00Z');

function published(): void {
  const cfg = sb!.cfg;
  approvedProduction(cfg, ID);
  writeMediaFile(cfg, ID, 'audio/raw/take1.wav', 'tone');
  writeWords(cfg, ID);
  writePlan(cfg, ID); // s1 [0,2], s2 [3,5], s3 [6,9]
  const s = loadState(cfg, ID);
  s.stage = 22;
  s.upload_id = 'vid123';
  s.publish_status = 'published';
  saveState(cfg, s);
}

const json = (status: number, b: unknown): HttpResponse => ({ status, headers: { 'content-type': 'application/json' }, text: JSON.stringify(b) });

function fakeGoogle(opts: { scope?: string; empty?: boolean; disabled?: boolean; termsError?: boolean } = {}) {
  const calls: HttpRequest[] = [];
  const transport = async (req: HttpRequest): Promise<HttpResponse> => {
    calls.push(req);
    if (req.url === TOKEN_URL) return json(200, { access_token: AT, expires_in: 3599, scope: opts.scope ?? [...SCOPES, ANALYTICS_SCOPE].join(' '), token_type: 'Bearer' });
    if (req.headers?.Authorization !== `Bearer ${AT}`) return json(401, { error: { message: 'no auth' } });
    const u = new URL(req.url);
    if (u.pathname.endsWith('/youtube/v3/videos'))
      return json(200, { items: [{ id: 'vid123', snippet: { publishedAt: '2026-11-26T21:46:03Z' }, contentDetails: { duration: 'PT10S' } }] });
    if (req.url.startsWith(`${ANALYTICS_API}/reports`)) {
      if (opts.disabled) return json(403, { error: { code: 403, errors: [{ reason: 'accessNotConfigured' }], message: 'disabled' } });
      const q = u.searchParams;
      assert.equal(q.get('ids'), 'channel==MINE');
      const metrics = q.get('metrics')!.split(',');
      const dims = q.get('dimensions');
      if (dims === 'insightTrafficSourceDetail') {
        assert.equal(q.get('filters'), 'video==vid123;insightTrafficSourceType==YT_SEARCH');
        assert.equal(q.get('sort'), '-views');
        assert.equal(q.get('maxResults'), '25');
        if (opts.termsError) return json(400, { error: { code: 400, message: 'bad request' } });
      } else assert.equal(q.get('filters'), 'video==vid123');
      const cols = [...(dims ? [dims] : []), ...metrics].map((name) => ({ name }));
      if (opts.empty) return json(200, { columnHeaders: cols, rows: [] });
      if (!dims) return json(200, { columnHeaders: cols, rows: [metrics.map((m) => (m === 'averageViewPercentage' ? 42.5 : m === 'averageViewDuration' ? 4 : 10))] });
      if (dims === 'day') return json(200, { columnHeaders: cols, rows: [['2026-11-27', 6, 0.5], ['2026-11-28', 4, 0.3]] });
      if (dims === 'insightTrafficSourceType') return json(200, { columnHeaders: cols, rows: [['BROWSE', 6, 0.5], ['YT_SEARCH', 4, 0.3]] });
      if (dims === 'insightTrafficSourceDetail') return json(200, { columnHeaders: cols, rows: [['gta 6 npcs', 2, 0.2], ['gta vi map', 1, 0.1]] });
      if (dims === 'elapsedVideoTimeRatio')
        // 1.0 → 0.2: ikinci üçte bir sert düşüş (s2 civarı)
        return json(200, { columnHeaders: cols, rows: [[0.0, 1.0, 0.5], [0.3, 0.95, 0.5], [0.6, 0.4, 0.4], [1.0, 0.3, 0.4]] });
    }
    return json(404, { error: { message: `beklenmeyen ${req.method} ${u.pathname}` } });
  };
  return { transport, calls };
}

test('isoDuration ve retentionAt', () => {
  assert.equal(isoDuration('PT10M5S'), 605);
  assert.equal(isoDuration('PT1H'), 3600);
  assert.equal(isoDuration('P1DT1S'), 86401);
  assert.equal(isoDuration('garbage'), null);
  const pts = [
    { ratio: 0, watch: 1, relative: null },
    { ratio: 1, watch: 0.5, relative: null },
  ];
  assert.equal(retentionAt(pts, 0.5), 0.75);
  assert.equal(retentionAt(pts, 2), 0.5);
  const sc = sceneRetention([{ id: 'a', start: 0, end: 5 }], { a: 'x' }, pts, 10);
  assert.deepEqual(sc[0], { id: 'a', start: 0, end: 5, text: 'x', ret_start: 1, ret_end: 0.75, drop: 0.25 });
});

test('onay ekranı analitik iznini de ister; yayın için zorunlu izinler değişmedi', () => {
  const u = new URL(buildAuthUrl('cid', 'http://127.0.0.1:8765', makePkce(), 'st'));
  assert.equal(u.searchParams.get('scope'), AUTH_SCOPES.join(' '));
  assert.ok(u.searchParams.get('scope')!.includes(ANALYTICS_SCOPE));
  assert.ok(!(SCOPES as readonly string[]).includes(ANALYTICS_SCOPE));
});

test('analytics: yalnız okur, raporu ve sahne eşlemesini yazar', async () => {
  sb = sandbox();
  published();
  const f = fakeGoogle();
  const logs: string[] = [];
  assert.equal(await analyticsRun(sb.cfg, ID, { ...ENV }, { transport: f.transport, log: (l) => logs.push(l), now: () => NOW }), 0);

  // Token POST'u dışında her istek GET: YouTube'da hiçbir şey değişmez.
  assert.deepEqual(f.calls.filter((c) => c.url !== TOKEN_URL && c.method !== 'GET'), []);
  const reports = f.calls.filter((c) => c.url.startsWith(ANALYTICS_API));
  assert.equal(reports.length, 5);
  const q = new URL(reports[0].url).searchParams;
  assert.equal(q.get('startDate'), '2026-11-25'); // yayından bir gün önce
  assert.equal(q.get('endDate'), '2026-11-30');

  const dir = join(productionDir(sb.cfg, CH, ID), 'analytics');
  const snap = JSON.parse(readFileSync(join(dir, '2026-11-30.json'), 'utf8'));
  assert.equal(snap.video_id, 'vid123');
  assert.equal(snap.video_duration_s, 10);
  assert.equal(snap.totals.views, 10);
  assert.equal(snap.totals.averageViewPercentage, 42.5);
  assert.equal(snap.traffic[0].source, 'BROWSE');
  assert.equal(snap.retention.length, 4);
  assert.deepEqual(
    snap.scenes.map((s: { id: string }) => s.id),
    ['s1', 's2', 's3'],
  );
  for (const s of snap.scenes) assert.ok(s.ret_start >= s.ret_end - 1e-9);
  assert.deepEqual(snap.search_terms, [
    { term: 'gta 6 npcs', views: 2, minutes: 0.2 },
    { term: 'gta vi map', views: 1, minutes: 0.1 },
  ]);
  assert.equal(snap.keywords_targeted, null);

  const md = readFileSync(join(dir, 'report.md'), 'utf8');
  assert.match(md, /Ana Sayfa \/ göz atma/);
  assert.match(md, /En çok izleyici kaybedilen sahneler/);
  assert.match(md, /CTR/);
  assert.match(md, /## Arama terimleri: hedeflenen ↔ gelen/);
  assert.match(md, /\| `gta 6 npcs` \| 2 \| 0\.2 \|/);
  assert.match(md, /`cs keywords` çalıştırılmamış/);
  assert.match(md, /YouTube araması 4 izlenme, terim satırları 3: 1 izlenmenin terimi görünmüyor/);
  assert.ok(!md.includes(AT) && !logs.join('\n').includes(AT), 'access token yazılmamalı');

  const s = loadState(sb.cfg, ID);
  assert.equal(s.events.at(-1)?.type, 'analytics');
  assert.equal(s.publish_status, 'published');
});

test('analytics: analitik izni yoksa rapor çağrısı yapılmaz', async () => {
  sb = sandbox();
  published();
  const f = fakeGoogle({ scope: SCOPES.join(' ') });
  await assert.rejects(analyticsRun(sb.cfg, ID, { ...ENV }, { transport: f.transport, log: () => {}, now: () => NOW }), /yt-analytics\.readonly/);
  assert.equal(f.calls.filter((c) => c.url.startsWith(ANALYTICS_API)).length, 0);
  assert.ok(!existsSync(join(productionDir(sb.cfg, CH, ID), 'analytics')));
});

test('analytics: API etkin değilse açık ileti', async () => {
  sb = sandbox();
  published();
  const f = fakeGoogle({ disabled: true });
  await assert.rejects(analyticsRun(sb.cfg, ID, { ...ENV }, { transport: f.transport, log: () => {}, now: () => NOW }), /YouTube Analytics API .*etkin değil/);
});

test('analytics: veri henüz yoksa hata değil, rapor bunu söyler', async () => {
  sb = sandbox();
  published();
  const f = fakeGoogle({ empty: true });
  const logs: string[] = [];
  assert.equal(await analyticsRun(sb.cfg, ID, { ...ENV }, { transport: f.transport, log: (l) => logs.push(l), now: () => NOW }), 0);
  const dir = join(productionDir(sb.cfg, CH, ID), 'analytics');
  const snap = JSON.parse(readFileSync(join(dir, '2026-11-30.json'), 'utf8'));
  assert.equal(snap.totals, null);
  assert.deepEqual(snap.scenes, []);
  assert.match(readFileSync(join(dir, 'report.md'), 'utf8'), /Henüz veri yok/);
  assert.match(logs.join('\n'), /48–72 saat/);
});

test('analytics: yüklenmemiş videoda ağa çıkmadan durur', async () => {
  sb = sandbox();
  approvedProduction(sb.cfg, ID);
  const f = fakeGoogle();
  await assert.rejects(analyticsRun(sb.cfg, ID, { ...ENV }, { transport: f.transport, log: () => {}, now: () => NOW }), /upload_id boş/);
  assert.equal(f.calls.length, 0);
});

test('compareSearchTerms: iki yönlü tam kelime dizisi eşleşmesi', () => {
  const c = compareSearchTerms(
    ['gta 6 npcs', 'gta 6 trailer vs', 'gta 6 ai'],
    [
      { term: 'gta 6 npcs reacting', views: 3, minutes: 1 },
      { term: 'GTA 6 trailer', views: 2, minutes: 1 },
      { term: 'gta 6 aim', views: 1, minutes: 0 },
    ],
  );
  assert.deepEqual(c.matched, [
    { target: 'gta 6 npcs', terms: ['gta 6 npcs reacting'], views: 3 },
    { target: 'gta 6 trailer vs', terms: ['GTA 6 trailer'], views: 2 },
  ]);
  assert.deepEqual(c.missed, ['gta 6 ai'], '"ai" "aim" ile eşleşmez');
  assert.deepEqual(c.unexpected.map((s) => s.term), ['gta 6 aim']);
});

test('analytics: keywords/summary.json varsa hedeflenen ↔ gelen tablosu', async () => {
  sb = sandbox();
  published();
  const kdir = join(productionDir(sb.cfg, CH, ID), 'keywords');
  mkdirSync(kdir, { recursive: true });
  writeFileSync(join(kdir, 'summary.json'), JSON.stringify({ schema: 'creator-studio/keywords-summary@1', targeted_terms: ['gta 6 npcs', 'gta 6 trailer'] }));
  await analyticsRun(sb.cfg, ID, { ...ENV }, { transport: fakeGoogle().transport, log: () => {}, now: () => NOW });
  const dir = join(productionDir(sb.cfg, CH, ID), 'analytics');
  assert.deepEqual(JSON.parse(readFileSync(join(dir, '2026-11-30.json'), 'utf8')).keywords_targeted, ['gta 6 npcs', 'gta 6 trailer']);
  const md = readFileSync(join(dir, 'report.md'), 'utf8');
  assert.match(md, /\*\*Hedeflenip gelen:\*\* `gta 6 npcs` \(2; `gta 6 npcs`\)/);
  assert.match(md, /\*\*Hedeflenip gelmeyen:\*\* `gta 6 trailer`/);
  assert.match(md, /\*\*Hedeflenmeden gelen:\*\* `gta vi map` \(1\)/);
});

test('analytics: arama terimi raporu hata verirse diğerleri yazılır, hata nota düşer', async () => {
  sb = sandbox();
  published();
  assert.equal(await analyticsRun(sb.cfg, ID, { ...ENV }, { transport: fakeGoogle({ termsError: true }).transport, log: () => {}, now: () => NOW }), 0);
  const dir = join(productionDir(sb.cfg, CH, ID), 'analytics');
  const snap = JSON.parse(readFileSync(join(dir, '2026-11-30.json'), 'utf8'));
  assert.equal(snap.search_terms, undefined);
  assert.equal(snap.totals.views, 10);
  assert.ok(snap.notes.some((n: string) => n.startsWith('Arama terimleri çekilemedi')));
  assert.doesNotMatch(readFileSync(join(dir, 'report.md'), 'utf8'), /## Arama terimleri/);
});

test('renderReport: eski analytics@1 anlık görüntüsü (search_terms yok) okunur', () => {
  const old = {
    schema: 'creator-studio/analytics@1',
    production: ID,
    video_id: 'vid123',
    fetched_at: '2026-11-28T09:00:00Z',
    published_at: '2026-11-26T21:46:03Z',
    range: { start: '2026-11-25', end: '2026-11-28' },
    video_duration_s: 10,
    totals: null,
    daily: [],
    traffic: [{ source: 'YT_SEARCH', views: 4, minutes: 0.3 }],
    retention: [],
    scenes: [],
    notes: [],
  } as AnalyticsSnapshot;
  const md = renderReport(old);
  assert.match(md, /Henüz veri yok/);
  assert.doesNotMatch(md, /Arama terimleri/);
});
