import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animeAlignedWords, animeVoiceEnv, applyAnimeAliases } from '../src/anime-voice.ts';
import { formatProfile } from '../src/formats.ts';
import { validateManifest } from '../src/manifest.ts';
import { sceneFilter } from '../src/render.ts';
import { CHANNEL_PREFIX, FORMATS, ID_RE } from '../src/vault.ts';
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
