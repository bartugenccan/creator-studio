import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { WORDS_SCHEMA, type Word, type WordsFile } from './editplan.ts';
import { ffmpegOk } from './media.ts';
import { spokenText } from './narration.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { addEvent, saveState, type State } from './state.ts';
import { fail, fileExists, readJson, sha256FileSync, sha256Text, writeJson } from './util.ts';
import { approvedScript, mask, requestSpeech, voiceCheck, voiceEnv, voiceProblem, type VoiceEnv, type VoiceSettings } from './voice.ts';

type Alias = { term: string; speak_as: string };
type Profile = { model: string; settings: VoiceSettings; aliases: Alias[] };
interface Alignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}
interface Receipt {
  binding: string;
  display: string;
  text: string;
  mp3_sha256: string;
  wav_sha256: string;
  alignment: Alignment;
  header_credits: string | null;
}

export function animeVoiceEnv(env: NodeJS.ProcessEnv = process.env): VoiceEnv {
  if (!env.ANIME_IN_BITS_ELEVENLABS_VOICE_ID?.trim()) fail('Set ANIME_IN_BITS_ELEVENLABS_VOICE_ID for Anime in Bits.');
  return voiceEnv({
    ELEVENLABS_API_KEY: env.ANIME_IN_BITS_ELEVENLABS_API_KEY || env.ELEVENLABS_API_KEY,
    ELEVENLABS_VOICE_ID: env.ANIME_IN_BITS_ELEVENLABS_VOICE_ID,
  });
}

export function applyAnimeAliases(display: string, aliases: Alias[]): string {
  const escaped = (value: string) => value.replace(/[.*+?^$|()[\]{}\\]/g, '\\$&');
  let text = display;
  for (const { term, speak_as } of [...aliases].sort((a, b) => b.term.length - a.term.length)) {
    if (!term?.trim() || !speak_as?.trim() || term.trim() !== term || speak_as.trim() !== speak_as ||
        term.split(/\s+/).length !== speak_as.split(/\s+/).length) {
      fail('Each pronunciation alias must preserve the number of display words.');
    }
    text = text.replace(new RegExp('(?<![\\p{L}-])' + escaped(term) + '(?![\\p{L}-])', 'giu'), () => speak_as);
  }
  return text;
}

/** Speaker-only aliases never become caption text. */
export function animeAlignedWords(display: string, text: string, a: Alignment): Word[] {
  if (!a || !Array.isArray(a.characters) || a.characters.join('') !== text) fail('Provider alignment does not match the submitted narration.');
  const groups: { start: number; end: number }[] = [];
  a.characters.forEach((ch, i) => {
    if (/\s/u.test(ch)) return;
    const start = a.character_start_times_seconds[i];
    const end = a.character_end_times_seconds[i];
    if (start === undefined || end === undefined || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start) {
      fail('Provider alignment contains an invalid timestamp.');
    }
    if (i === 0 || /\s/u.test(a.characters[i - 1]!)) groups.push({ start, end });
    else groups[groups.length - 1]!.end = end;
  });
  const names = display.split(/\s+/);
  if (groups.length !== names.length || !groups.length) fail('Provider words do not map to canonical display words.');
  if (groups.some((word, i) => i > 0 && word.start < groups[i - 1]!.start)) fail('Provider word times are out of order.');
  return groups.map((timing, i) => ({ w: names[i]!, ...timing }));
}

function context(cfg: Config, s: State) {
  if (s.channel !== 'anime-in-bits' || s.paused || s.stage < 12) fail('Anime in Bits narration requires an active production at stage 12 or later.');
  const dir = productionDir(cfg, s.channel, s.id);
  const media = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const script = approvedScript(cfg, s);
  const profile = readJson<Profile>(join(cfg.repoRoot, 'channels', s.channel, 'pronunciation.json'));
  const episodePath = join(dir, 'pronunciation.json');
  const episode = fileExists(episodePath) ? readJson<{ aliases: Alias[] }>(episodePath).aliases : [];
  const byTerm = new Map([...profile.aliases, ...episode].map((a) => [a.term.toLowerCase(), a]));
  const aliases = [...byTerm.values()];
  return { dir, media, script, profile, aliases };
}

function identity(ctx: ReturnType<typeof context>, env: VoiceEnv) {
  return sha256Text(JSON.stringify({
    script: ctx.script.sha,
    voice: sha256Text(env.voiceId),
    model: ctx.profile.model,
    settings: ctx.profile.settings,
    aliases: ctx.aliases,
  }));
}

function testDirectory(ctx: ReturnType<typeof context>, env: VoiceEnv): string {
  const sample = join(ctx.dir, 'pronunciation-test.txt');
  if (!fileExists(sample)) fail('Missing pronunciation-test.txt with a short, representative audition.');
  const take = sha256Text(identity(ctx, env) + sha256FileSync(sample));
  return join(ctx.media, 'audio', 'voice-test', take);
}

function matchedAudition(ctx: ReturnType<typeof context>, env: VoiceEnv): string {
  const dir = testDirectory(ctx, env);
  const receiptPath = join(dir, 'receipt.json');
  if (!fileExists(receiptPath)) fail('Generate the short pronunciation audition first.');
  const receipt = readJson<Receipt>(receiptPath);
  if (receipt.binding !== identity(ctx, env) || receipt.mp3_sha256 !== sha256FileSync(join(dir, 'test.mp3'))) {
    fail('The audition does not match the approved script, audio, voice, or pronunciation settings.');
  }
  return sha256FileSync(receiptPath);
}

export function approveAnimeAudition(cfg: Config, s: State, env: VoiceEnv): void {
  if (s.stage !== 12) fail('Pronunciation approval is recorded at stage 12.');
  const ctx = context(cfg, s);
  const audition_sha256 = matchedAudition(ctx, env);
  writeJson(join(testDirectory(ctx, env), 'approval.json'), { audition_sha256, approved_at: new Date().toISOString() });
  addEvent(s, 'voice_test_approved', 'Anime audition receipt ' + audition_sha256.slice(0, 12));
  saveState(cfg, s);
}

export async function animeSpeech(
  cfg: Config, s: State, env: VoiceEnv, opts: { test: boolean; confirm: boolean; maxCredits?: number },
): Promise<void> {
  if (s.stage !== 12) fail('Generate Anime in Bits narration at stage 12.');
  const ctx = context(cfg, s);
  const input = opts.test ? join(ctx.dir, 'pronunciation-test.txt') : ctx.script.abs;
  if (!fileExists(input)) fail('Missing pronunciation-test.txt with a short, representative audition.');
  const display = spokenText(readFileSync(input, 'utf8')).replace(/\s+/g, ' ').trim();
  if (!display) fail('No spoken text found.');
  const text = applyAnimeAliases(display, ctx.aliases);
  if (!opts.test && opts.confirm) {
    const approval = join(testDirectory(ctx, env), 'approval.json');
    if (!fileExists(approval) ||
        readJson<{ audition_sha256: string }>(approval).audition_sha256 !== matchedAudition(ctx, env)) {
      fail('Explicit listening approval via cs voice approve-test is required for this take.');
    }
  }
  const chk = await voiceCheck(env);
  const vp = voiceProblem(env, chk.voice);
  if (vp) fail(vp);
  const model = chk.models.find((m) => m.model_id === ctx.profile.model);
  const rate = model?.model_rates?.character_cost_multiplier;
  const used = chk.subscription?.character_count;
  const limit = chk.subscription?.character_limit;
  if (!Number.isFinite(rate) || rate! <= 0 || !Number.isFinite(used) || !Number.isFinite(limit)) {
    fail('Cannot verify the live model rate and balance.');
  }
  const estimate = Math.ceil(text.length * rate!);
  const available = limit! - used!;
  console.log('Anime in Bits · ' + mask(env.voiceId) + ' · ' + text.length + ' characters · ' + estimate + ' estimated credits · ' + available + ' available');
  if (model?.max_characters_request_subscribed_user !== undefined && text.length > model.max_characters_request_subscribed_user) fail('Text exceeds the model limit.');
  if (estimate > available) fail('Estimated credits exceed the available balance.');
  if (!opts.confirm) return;
  if (!Number.isSafeInteger(opts.maxCredits) || opts.maxCredits! < estimate) fail('Confirm this request with an explicit --max-credits at least as high as the estimate.');

  const root = opts.test ? testDirectory(ctx, env) : join(ctx.media, 'audio', 'raw');
  const stem = opts.test ? 'test' : 'anime-' + ctx.script.file.replace(/\.md$/, '');
  const mp3 = join(root, stem + '.mp3');
  const wav = join(root, stem + '.wav');
  const receiptPath = join(root, opts.test ? 'receipt.json' : stem + '.alignment.json');
  const attempt = join(root, stem + '.request.json');
  if ([mp3, wav, receiptPath, attempt].some(fileExists)) fail('This take already exists or was attempted. Check the existing files and billing before any separately authorized attempt.');
  mkdirSync(root, { recursive: true });
  const binding = identity(ctx, env);
  const body = { text, model_id: ctx.profile.model, voice_settings: ctx.profile.settings };
  writeFileSync(attempt, JSON.stringify({ at: new Date().toISOString(), binding, estimate, counter_before: used }), { flag: 'wx' });
  const response = await requestSpeech(env, body, { timestamps: true });
  const payload = await response.json() as { audio_base64?: string; alignment: Alignment };
  const data = Buffer.from(payload.audio_base64 ?? '', 'base64');
  if (data.length < 1024) fail('No usable speech returned. The request record was retained.');
  writeFileSync(mp3, data, { flag: 'wx' });
  if (!opts.test) ffmpegOk(['-nostdin', '-n', '-i', mp3, '-ar', '48000', '-c:a', 'pcm_s16le', wav], 'Anime narration MP3 to WAV');
  const receipt: Receipt = {
    binding, display, text, mp3_sha256: sha256FileSync(mp3),
    wav_sha256: opts.test ? '' : sha256FileSync(wav), alignment: payload.alignment,
    header_credits: response.headers.get('character-cost'),
  };
  writeJson(receiptPath, receipt);
  animeAlignedWords(display, text, receipt.alignment);
  addEvent(s, opts.test ? 'voice_test_generated' : 'voice_generated', 'Anime in Bits · estimated ' + estimate + ', header ' + (receipt.header_credits ?? 'unreported') + ' credits');
  saveState(cfg, s);
  console.log(mp3 + ' · response header credits: ' + (receipt.header_credits ?? 'unreported'));
}

export function importAnimeAlignment(cfg: Config, s: State): WordsFile {
  if (s.stage !== 13 || s.gates.G3) fail('Import Anime narration alignment at stage 13 before G3.');
  const ctx = context(cfg, s);
  const stem = 'audio/raw/anime-' + ctx.script.file.replace(/\.md$/, '');
  const receipt = readJson<Receipt>(join(ctx.media, stem + '.alignment.json'));
  const audio = stem + '.wav';
  if (receipt.display !== spokenText(readFileSync(ctx.script.abs, 'utf8')).replace(/\s+/g, ' ').trim() ||
      receipt.wav_sha256 !== sha256FileSync(join(ctx.media, audio)) ||
      receipt.mp3_sha256 !== sha256FileSync(join(ctx.media, stem + '.mp3'))) fail('Narration or script changed since timestamped synthesis.');
  const result: WordsFile = {
    schema: WORDS_SCHEMA, audio, audio_sha256: receipt.wav_sha256,
    model: ctx.profile.model + '/with-timestamps', language: 'en',
    words: animeAlignedWords(receipt.display, receipt.text, receipt.alignment),
  };
  const output = join(ctx.dir, 'words.json');
  if (fileExists(output)) fail('words.json already exists. Preserve the existing alignment before importing a different one.');
  writeJson(output, result);
  addEvent(s, 'transcribe', 'Provider alignment imported with canonical name spelling');
  saveState(cfg, s);
  return result;
}
