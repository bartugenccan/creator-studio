// Isolated V3 narration. Each audition and the full take have separate attempt records.
// Use no arguments or a --preview-* flag to inspect requests offline.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { mask, voiceCheck, voiceEnv, voiceProblem } from '../../tools/src/voice.ts';

const work = 'D:/creator-studio/inbox/anime-explained-poc-01/work';
const out = join(work, 'audio-v3');
const args = process.argv.slice(2);
const [command] = args;
const selection = command?.match(/^--(preview|confirm)-(test|name-test|pace-test|voice-test|kuchiki-test|full)$/);
if (args.length > 1 || (command !== undefined && !selection)) {
  throw new Error('Use --preview or --confirm with -test, -name-test, -pace-test, -voice-test, -kuchiki-test or -full. A paid call requires its own explicit confirmation.');
}
const variant = selection?.[2] ?? 'test';
const kuchiki = variant === 'kuchiki-test';
const full = variant === 'full';
const alternateVoice = variant === 'voice-test' || kuchiki || full;
const pace = variant === 'pace-test' || alternateVoice;
const revised = variant !== 'test';
const preview = command === undefined || selection?.[1] === 'preview';
const ceiling = full ? 642 : kuchiki ? 84 : revised ? 133 : 158;
const baseName = 'narration-test-v3';
const labels = {
  test: baseName,
  'name-test': `${baseName}-names`,
  'pace-test': `${baseName}-pace`,
  'voice-test': `${baseName}-voice`,
  'kuchiki-test': `${baseName}-kuchiki`,
  full: 'narration-v3',
};
const label = labels[variant as keyof typeof labels];
const displayText = {
  initial: 'Ichigo Kurosaki faced Byakuya Kuchiki on Sōkyoku Hill. He revealed his Bankai, Tensa Zangetsu. But the real difference wasn’t its appearance.',
  revised: 'Ichigo Kurosaki faced Byakuya Kuchiki on Sōkyoku Hill. His Bankai was Tensa Zangetsu. But the real difference wasn’t its appearance.',
  kuchiki: 'During the Soul Society arc, Ichigo Kurosaki faced Byakuya Kuchiki on Sōkyoku Hill.',
};
const display = full
  ? readFileSync(join(work, 'script-v3.md'), 'utf8').split(/\r?\n/).map((line) => line.trim())
      .filter((line) => line && !line.startsWith('# ') && line !== '[Original Bankai audio]').join(' ')
  : displayText[kuchiki ? 'kuchiki' : revised ? 'revised' : 'initial'];

function initialTtsText(text: string) {
  const keepAliases = new Set(['Bankai', 'Byakuya', 'Sōkyoku', 'Zangetsu']);
  const { terms } = JSON.parse(
    readFileSync(new URL('./pronunciation/anime-ja-v1.json', import.meta.url), 'utf8'),
  ) as { terms: { display: string; alias: string }[] };
  const aliases = terms.filter((term) => keepAliases.has(term.display));
  if (aliases.length !== keepAliases.size) throw new Error('A retained pronunciation alias is missing.');
  return aliases.reduce(
    (value, term) => value.replace(new RegExp(`\\b${term.display}\\b`, 'gu'), term.alias),
    text,
  );
}

const ttsText = full
  ? display.replace(/\bKuchiki\b/g, 'Koochiki').replace(/\bBankai\b/g, 'Bahnkai')
  : kuchiki ? display.replace('Kuchiki', 'Koochiki') : revised ? display.replace('Bankai', 'Bahnkai') : initialTtsText(display);
const request = {
  text: ttsText,
  model_id: 'eleven_multilingual_v2',
  voice_settings: {
    speed: pace ? 1.05 : 0.90,
    stability: 0.45,
    similarity_boost: 0.75,
    style: 0,
    use_speaker_boost: true,
  },
};

if (preview) {
  console.log(JSON.stringify({ display, request, characters: ttsText.length, ceiling }, null, 2));
  process.exit(0);
}

const audio = join(out, `${label}.mp3`);
const alignment = join(out, `${label}.alignment.json`);
const attempt = join(out, `${label}.request.json`);
if ([audio, alignment, attempt].some(existsSync)) throw new Error('This V3 take already exists or was attempted. Review its existing files.');

process.loadEnvFile(new URL('../../.env', import.meta.url));
const selectedVoiceId = alternateVoice ? process.env.ANIME_POC_V3_TEST_VOICE_ID : process.env.ANIME_POC_ELEVENLABS_VOICE_ID;
if (!selectedVoiceId) throw new Error('The requested Anime PoC voice is missing.');
const env = voiceEnv({ ...process.env, ELEVENLABS_VOICE_ID: selectedVoiceId });
const voiceId = mask(env.voiceId);
if (full) {
  const approvedLabel = labels['kuchiki-test'];
  const approved = JSON.parse(readFileSync(join(out, `${approvedLabel}.request.json`), 'utf8'));
  const receipt = JSON.parse(readFileSync(join(out, `${approvedLabel}.alignment.json`), 'utf8'));
  const approvedAudio = readFileSync(join(out, `${approvedLabel}.mp3`));
  const audioHash = createHash('sha256').update(approvedAudio).digest('hex');
  if (approved.voiceId !== voiceId || approved.request.model_id !== request.model_id
      || JSON.stringify(approved.request.voice_settings) !== JSON.stringify(request.voice_settings)
      || !ttsText.startsWith(approved.request.text) || audioHash !== receipt.mp3Sha256) {
    throw new Error('The configured full take does not match the approved Kuchiki audition.');
  }
}
if (!alternateVoice) {
  const history = JSON.parse(readFileSync(join(work, 'audio-v2', 'voice-log-v2.json'), 'utf8')) as { name: string; voice_id: string }[];
  if (history.find((entry) => entry.name === 'narration-v2')?.voice_id !== voiceId) {
    throw new Error('The configured Anime PoC voice differs from the recorded V2 voice.');
  }
}

const check = await voiceCheck(env);
const voiceIssue = voiceProblem(env, check.voice);
if (voiceIssue) throw new Error(voiceIssue);
const model = check.models.find(({ model_id }) => model_id === request.model_id);
const multiplier = model?.model_rates?.character_cost_multiplier;
const before = check.subscription?.character_count;
const limit = check.subscription?.character_limit;
if (multiplier === undefined || !Number.isFinite(multiplier) || multiplier <= 0 || before === undefined || limit === undefined || !check.settings) {
  throw new Error('Could not verify the current voice settings, model rate and subscription balance.');
}
const estimate = Math.ceil(ttsText.length * multiplier);
const remaining = limit - before;
console.log(`V3 ${full ? 'narration' : 'audition'}: ${ttsText.length} characters, estimated ${estimate} credits, ${remaining} remaining, voice ${voiceId}.`);
if (estimate > ceiling || estimate > remaining) throw new Error('The estimate exceeds the authorized cap or the available balance.');

mkdirSync(out, { recursive: true });
const writeNew = (file: string, value: unknown) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
// Reserve the single attempt before sending the request. A failed or ambiguous response requires explicit review.
writeNew(attempt, { at: new Date().toISOString(), voiceId, display, request, estimate, counterBefore: before });
const response = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(env.voiceId)}/with-timestamps?output_format=mp3_44100_128`,
  { method: 'POST', headers: { 'xi-api-key': env.key, 'content-type': 'application/json' }, body: JSON.stringify(request) },
);
if (!response.ok) throw new Error(`ElevenLabs returned HTTP ${response.status}. The attempt record was retained.`);
const { audio_base64, alignment: rawAlignment, normalized_alignment } = await response.json() as {
  audio_base64?: string;
  alignment?: unknown;
  normalized_alignment?: unknown;
};
const data = Buffer.from(audio_base64 ?? '', 'base64');
if (data.length < 1024) throw new Error('The response did not contain usable narration audio.');
writeFileSync(audio, data, { flag: 'wx' });
const result = {
  headerCharacterCost: response.headers.get('character-cost'),
  mp3Sha256: createHash('sha256').update(data).digest('hex'),
};
writeNew(alignment, { display, tts_text: request.text, alignment: rawAlignment, normalized_alignment, ...result });
console.log(JSON.stringify(result, null, 2));
