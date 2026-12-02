/** cs voice — sahte fetch ile birim testi; gerçek ElevenLabs çağrısı yapılmaz. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type FetchFn, checkFailed, checkText, mask, ttsText, voiceCheck, voiceEnv, voiceProblem } from '../src/voice.ts';

const KEY = 'sk_test_0123456789abcdef0123456789abcdef';
const VID = 'VoiceId0123456789abc';

function fakeFetch(routes: Record<string, { status?: number; body: unknown }>): FetchFn & { calls: { url: string; method: string; key?: string }[] } {
  const calls: { url: string; method: string; key?: string }[] = [];
  const fn = (async (url: string, init?: { method?: string; headers?: Record<string, string> }) => {
    calls.push({ url, method: init?.method ?? 'GET', key: init?.headers?.['xi-api-key'] });
    const path = new URL(url).pathname;
    const r = routes[path] ?? { status: 404, body: { detail: 'not found' } };
    const status = r.status ?? 200;
    return {
      ok: status < 400,
      status,
      headers: { get: () => null },
      json: async () => r.body,
      text: async () => JSON.stringify(r.body),
      arrayBuffer: async () => new ArrayBuffer(0),
    };
  }) as unknown as FetchFn & { calls: typeof calls };
  fn.calls = calls;
  return fn;
}

const OK_ROUTES = {
  '/v1/user/subscription': { body: { tier: 'creator', status: 'active', character_count: 1000, character_limit: 100000, next_character_count_reset_unix: 1767225600 } },
  [`/v1/voices/${VID}`]: { body: { voice_id: VID, name: 'Me', category: 'cloned' } },
  [`/v1/voices/${VID}/settings`]: { body: { stability: 0.5, similarity_boost: 0.75 } },
  '/v1/models': {
    body: [
      { model_id: 'm_a', can_do_text_to_speech: true, languages: [{ language_id: 'en' }], model_rates: { character_cost_multiplier: 1 } },
      { model_id: 'm_b', can_do_text_to_speech: true, languages: [{ language_id: 'en' }] },
      { model_id: 'sts', can_do_text_to_speech: false },
    ],
  },
};

test('voiceEnv: eksik değişken adı söylenir, değer söylenmez', () => {
  assert.throws(() => voiceEnv({ ELEVENLABS_API_KEY: KEY }), /ELEVENLABS_VOICE_ID/);
  assert.throws(() => voiceEnv({}), /ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID/);
  assert.deepEqual(voiceEnv({ ELEVENLABS_API_KEY: ` ${KEY} `, ELEVENLABS_VOICE_ID: VID }), { key: KEY, voiceId: VID });
});

test('voice check: yalnız GET, TTS modelleri süzülür, çıktıda anahtar ve tam voice ID yok', async () => {
  const f = fakeFetch(OK_ROUTES);
  const env = { key: KEY, voiceId: VID };
  const r = await voiceCheck(env, f);
  assert.ok(f.calls.every((c) => c.method === 'GET' && c.key === KEY));
  assert.ok(!f.calls.some((c) => c.url.includes('text-to-speech')));
  assert.deepEqual(r.models.map((m) => m.model_id), ['m_a', 'm_b']);
  const out = checkText(env, r);
  assert.ok(!out.includes(KEY));
  assert.ok(!out.includes(VID));
  assert.match(out, /kalan 99000/);
  assert.match(out, /m_b .*çarpan API vermiyor/);
  assert.match(out, /kategori cloned/);
  assert.match(out, /"stability":0.5/);
  assert.equal(checkFailed(r, env), false);
});

test('voice check: API başka voice_id döndürürse check başarısız', async () => {
  const f = fakeFetch({ ...OK_ROUTES, [`/v1/voices/${VID}`]: { body: { voice_id: 'Other0123456789abcde', name: 'X', category: 'cloned' } } });
  const env = { key: KEY, voiceId: VID };
  const r = await voiceCheck(env, f);
  assert.ok(checkFailed(r, env));
  assert.match(checkText(env, r), /DOĞRULANAMADI/);
});

test('voice check: API hatası yankılanan anahtarı gizler; her eksik izin ayrı raporlanır', async () => {
  const f = fakeFetch({ '/v1/user/subscription': { status: 401, body: { detail: `invalid key ${KEY}` } } });
  const env = { key: KEY, voiceId: VID };
  const r = await voiceCheck(env, f);
  assert.match(r.errors.subscription!, /HTTP 401/);
  assert.match(r.errors.voice!, /HTTP 404/);
  assert.ok(checkFailed(r, env));
  const out = checkText(env, r);
  assert.ok(!out.includes(KEY) && !out.includes(VID));
  assert.match(out, /ses: OKUNAMADI/);
});

test('voice check: kategori yalnız bilgi; kimlik doğrulanır', async () => {
  const f = fakeFetch({ ...OK_ROUTES, [`/v1/voices/${VID}`]: { body: { voice_id: VID, name: 'Remix', category: 'generated' } } });
  const env = { key: KEY, voiceId: VID };
  const out = checkText(env, await voiceCheck(env, f));
  assert.match(out, /kategori generated .*kimlik doğrulandı/);
  assert.match(out, /bilgi: kategori cloned\/professional değil/);
});

test('voice check: user_read izni yoksa ses ve modeller yine okunur, kredi okunamadı denir', async () => {
  const f = fakeFetch({ ...OK_ROUTES, '/v1/user/subscription': { status: 401, body: { detail: { status: 'missing_permissions', message: 'missing the permission user_read' } } } });
  const env = { key: KEY, voiceId: VID };
  const r = await voiceCheck(env, f);
  assert.equal(r.subscription, undefined);
  assert.match(r.errors.subscription!, /HTTP 401.*user_read/);
  assert.equal(r.models.length, 2);
  assert.match(checkText(env, r), /abonelik: OKUNAMADI/);
});

test('ttsText: yönerge, yorum, başlık çıkar; paragraflar kalır', () => {
  const md = '---\nversion: 3\n---\n# T\n## 1\nOne  two.\n\n[SCREEN: x]\n<!-- claims: C1 -->\n\nThree\nfour.\n';
  assert.equal(ttsText(md), 'One two.\n\nThree four.');
});

test('voiceProblem: yalnız .env kimliği aynen dönerse üretime geçer; kategori engel değil', () => {
  const env = { key: KEY, voiceId: VID };
  assert.equal(voiceProblem(env, { voice_id: VID, category: 'cloned' }), undefined);
  assert.equal(voiceProblem(env, { voice_id: VID, category: 'professional' }), undefined);
  assert.equal(voiceProblem(env, { voice_id: VID, category: 'generated' }), undefined);
  assert.equal(voiceProblem(env, { voice_id: VID, category: 'premade' }), undefined);
  assert.match(voiceProblem(env, { category: 'cloned' })!, /doğrulanamadı/);
});

test('mask', () => {
  assert.equal(mask(VID), 'Voic…bc');
  assert.equal(mask('short'), '****');
});
