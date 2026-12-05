import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animeAlignedWords, animeVoiceEnv, applyAnimeAliases } from '../src/anime-voice.ts';
import { formatProfile } from '../src/formats.ts';
import { validateManifest } from '../src/manifest.ts';
import { sceneFilter } from '../src/render.ts';
import { CHANNEL_PREFIX, FORMATS, ID_RE } from '../src/vault.ts';
import { validateCatalog } from '../src/anime.ts';
import { sandbox, write } from './helpers.ts';

test('Anime uses the normal idea schema with a vertical output profile', () => {
  assert.equal(CHANNEL_PREFIX['anime-in-bits'], 'aib');
  assert.ok(ID_RE.test('aib-byakuya-bankai-002'));
  assert.deepEqual(FORMATS['anime-in-bits'], ['anime-explainer']);
  assert.deepEqual(formatProfile('anime-in-bits', 'anime-explainer'), {
    key: 'short-9x16', width: 1080, height: 1920, fps: 30, maxDuration: 180,
  });
});

test('Anime montage fits the source to its own vertical, limited-range canvas', () => {
  const profile = formatProfile('anime-in-bits', 'anime-explainer');
  const filter = sceneFilter({ type: 'own', file: 'motion/picture.mp4' }, 30, { profile, limitedRange: true });
  assert.match(filter, /scale=1080:1920:force_original_aspect_ratio=decrease:out_range=tv/);
  assert.match(filter, /pad=1080:1920/);
  assert.equal(formatProfile('cost-culture', 'narrated-short').maxDuration, 60);
});

test('Anime aliases retain canonical names in provider-derived alignment', () => {
  const display = 'Kuchiki revealed his Bankai.';
  const text = applyAnimeAliases(display, [{ term: 'Kuchiki', speak_as: 'Koochiki' }, { term: 'Bankai', speak_as: 'Bahnkai' }]);
  assert.equal(text, 'Koochiki revealed his Bahnkai.');
  const characters = [...text];
  const words = animeAlignedWords(display, text, {
    characters, character_start_times_seconds: characters.map((_, i) => i / 20),
    character_end_times_seconds: characters.map((_, i) => (i + 1) / 20),
  });
  assert.equal(words.map((w) => w.w).join(' '), display);
  assert.throws(() => animeVoiceEnv({ ELEVENLABS_API_KEY: 'fixture', ELEVENLABS_VOICE_ID: 'other-channel' }), /ANIME_IN_BITS_ELEVENLABS_VOICE_ID/);
});

test('the approved internal pilot cannot pass the publishable asset check', (t) => {
  const { cfg, cleanup } = sandbox();
  t.after(cleanup);
  const id = 'aib-ichigo-first-bankai-001';
  write(cfg, 'anime-in-bits', id, 'pilot-review.json', JSON.stringify({ approval: 'approved_internal' }));
  const r = validateManifest(cfg, { channel: 'anime-in-bits', id });
  assert.equal(r.ok, false);
  assert.match(r.problems.join(), /internal review.*restricted original episode audio/);
});

test('character catalog: every drawing is catalogued and forms never share pose-set slots', () => {
  const cat = (form_key: string) => ({ form_key, costume: 'c', weapon_state: 'w', facing: 'right' as const, pose_category: 'idle', action: 'a', mirror: 'unreviewed' as const });
  const item = (id: string, form_key?: string, kind = 'pose') => ({ id, kind, approval: 'approved_internal', rights: { status: 'review_required', usage: '' }, path: id + '.png', sha256: 'x', ...(form_key ? { catalog: cat(form_key) } : {}) });
  const sets: { kind: string; id: string; slots: Record<string, string | null>; missing: string[] }[] = [
    { kind: 'pose-set', id: 'ichigo-shikai', slots: { idle: 's-idle', attack: null }, missing: ['attack'] },
    { kind: 'pose-set', id: 'ichigo-bankai', slots: { idle: 'b-idle' }, missing: [] },
  ];
  const ok = [item('s-idle', 'ichigo-shikai', 'form'), item('b-idle', 'ichigo-bankai', 'form'), item('bg', undefined, 'environment')];
  validateCatalog(ok, sets);
  assert.throws(() => validateCatalog([...ok, item('loose')], sets), /loose: character pose has no catalog/);
  assert.throws(() => validateCatalog([...ok, item('x', 'renji-shikai')], sets), /no pose-set recipe/);
  const mixed = structuredClone(sets); mixed[1]!.slots = { idle: 's-idle' };
  assert.throws(() => validateCatalog(ok, mixed), /belongs to form ichigo-shikai; forms do not share drawings/);
  const stale = structuredClone(sets); stale[0]!.missing = [];
  assert.throws(() => validateCatalog(ok, stale), /missing does not match/);
  const badFacing = [{ ...ok[0]!, catalog: { ...cat('ichigo-shikai'), facing: 'up' as never } }, ...ok.slice(1)];
  assert.throws(() => validateCatalog(badFacing, sets), /catalog\.facing up/);
});
