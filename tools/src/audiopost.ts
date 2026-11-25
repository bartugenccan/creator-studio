/**
 * cs audio-post: kullanıcının ham anlatım kaydını (words.json'daki audio/raw/… dosyası, G3'te
 * kayıtlı) iki geçişli loudnorm ile işler → audio/post/narration.wav (48 kHz, 24 bit).
 * Süre değişmez (yalnız filtre + kazanç), bu yüzden words.json zaman damgaları geçerli kalır.
 * Sentetik ses üretmez; ücretli servis çağırmaz.
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadWords } from './editplan.ts';
import { ffmpegOk, ffprobe, parseLoudnormJson } from './media.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, writeJson } from './util.ts';

export const NARRATION_OUT = 'audio/post/narration.wav';
export const AUDIO_POST_LOG = 'audio/post/narration.json';

/** Anlatım hedefi: QC hedefi −14 LUFS; TP −1.5 ile AAC kodlama payı bırakılır. */
export const NARRATION_TARGET = { I: -14, TP: -1.5, LRA: 11 } as const;

export interface AudioPostResult {
  input: string;
  input_sha256: string;
  output: string;
  output_sha256: string;
  filters: string;
  first_pass: Record<string, number>;
  second_pass: Record<string, number>;
  normalization_type?: string;
  input_duration: number;
  output_duration: number;
  processed_at: string;
}

export function runAudioPost(cfg: Config, s: Pick<State, 'channel' | 'id'>, opts: { denoise?: boolean } = {}): AudioPostResult {
  const wr = loadWords(productionDir(cfg, s.channel, s.id));
  if (!wr.words) fail(`audio-post için geçerli words.json gerekli:\n- ${wr.problems.join('\n- ')}`);
  const media = requireMediaDir(cfg);
  const prodMedia = mediaProductionDir(media, s.channel, s.id);
  const input = join(prodMedia, wr.words.audio);
  if (!fileExists(input)) fail(`Ham kayıt yok: ${wr.words.audio}`);
  const inputSha = sha256FileSync(input);
  if (inputSha !== wr.words.audio_sha256) fail(`Ham kayıt words.json'daki sha256 ile eşleşmiyor (${wr.words.audio}); kayıt değişmiş olabilir — transkripsiyon ve G3 yeniden gerekir.`);

  const pre = ['highpass=f=80', ...(opts.denoise ? ['afftdn=nf=-25'] : [])];
  const { I, TP, LRA } = NARRATION_TARGET;
  const first = parseLoudnormJson(
    ffmpegOk(['-nostats', '-i', input, '-af', [...pre, `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`].join(','), '-f', 'null', '-'], 'loudnorm ölçüm').stderr,
  );
  if (!Number.isFinite(first.input_i) || !Number.isFinite(first.input_tp)) fail('Ham kayıt sessiz ya da ölçülemiyor (loudnorm -inf).');

  const measured = `measured_I=${first.input_i}:measured_TP=${first.input_tp}:measured_LRA=${first.input_lra}:measured_thresh=${first.input_thresh}:offset=${first.target_offset}`;
  const filters = [...pre, `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:${measured}:linear=true:print_format=json`].join(',');
  const output = join(prodMedia, NARRATION_OUT);
  mkdirSync(dirname(output), { recursive: true });
  const r2 = ffmpegOk(['-nostats', '-y', '-i', input, '-af', filters, '-ar', '48000', '-c:a', 'pcm_s24le', output], 'loudnorm uygulama');
  const second = parseLoudnormJson(r2.stderr);
  const typeMatch = /"normalization_type"\s*:\s*"(\w+)"/.exec(r2.stderr);

  const dur = (f: string): number => Number(ffprobe(f).format.duration ?? NaN);
  const result: AudioPostResult = {
    input: wr.words.audio,
    input_sha256: inputSha,
    output: NARRATION_OUT,
    output_sha256: sha256FileSync(output),
    filters,
    first_pass: first,
    second_pass: second,
    ...(typeMatch ? { normalization_type: typeMatch[1]! } : {}),
    input_duration: dur(input),
    output_duration: dur(output),
    processed_at: nowIso(),
  };
  if (Math.abs(result.input_duration - result.output_duration) > 0.05) {
    fail(`audio-post süreyi değiştirdi (${result.input_duration} → ${result.output_duration} sn); kelime zamanları kayar.`);
  }
  writeJson(join(prodMedia, AUDIO_POST_LOG), result);
  return result;
}
