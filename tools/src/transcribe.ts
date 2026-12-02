/**
 * cs transcribe (aşama 13). Ham kaydı faster-whisper'a (tools/transcribe, uv + Python 3.12) verir,
 * kelime zamanlarını `creator-studio/words@1` biçiminde prodüksiyonun words.json dosyasına yazar.
 * Python yalnız okur ve stdout'a JSON basar; dosyayı ve audio_sha256'yı burada Node yazar.
 * G3'ten sonra çalışmaz: G3 words.json'ın hash'ine bağlıdır.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { WORDS_SCHEMA, type Word, type WordsFile, loadWords } from './editplan.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { addEvent, saveState, type State } from './state.ts';
import { dirExists, fail, fileExists, sha256FileSync, writeJson } from './util.ts';

export const DEFAULT_MODEL = 'small.en';

export interface WhisperOutput {
  model: string;
  language: string;
  duration?: number;
  words: Word[];
}

/** Test için değiştirilebilir: ses dosyasının mutlak yolu → faster-whisper çıktısı. */
export type WhisperRunner = (cfg: Config, audioAbs: string, model: string) => WhisperOutput;

export const runWhisper: WhisperRunner = (cfg, audioAbs, model) => {
  const project = join(cfg.repoRoot, 'tools', 'transcribe');
  if (!fileExists(join(project, 'pyproject.toml'))) fail(`tools/transcribe yok: ${project}`);
  const r = spawnSync('uv', ['run', '--frozen', '--project', project, 'python', join(project, 'transcribe.py'), '--audio', audioAbs, '--model', model], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    windowsHide: true,
  });
  if (r.error) fail(`uv çalıştırılamadı: ${r.error.message} (kurulum: docs/edit-plan.md § Transkripsiyon)`);
  if (r.status !== 0) fail(`faster-whisper başarısız (çıkış ${r.status}):\n${(r.stderr ?? '').trim().split('\n').slice(-8).join('\n')}`);
  try {
    return JSON.parse(r.stdout) as WhisperOutput;
  } catch {
    return fail('faster-whisper çıktısı JSON değil.');
  }
};

/** audio/raw/ altında tek kayıt varsa onu, yoksa --file ister. */
export function pickRawAudio(mediaProd: string, file?: string): string {
  if (file) {
    const rel = file.replace(/\\/g, '/');
    if (!/^audio\/raw\/[^/]+$/.test(rel) || rel.split('/').includes('..')) fail(`--file audio/raw/<dosya> olmalı: ${file}`);
    if (!fileExists(join(mediaProd, rel))) fail(`Kayıt yok: ${rel}`);
    return rel;
  }
  const dir = join(mediaProd, 'audio', 'raw');
  const found = dirExists(dir) ? readdirSync(dir).filter((f) => /\.(wav|flac)$/i.test(f)) : [];
  if (found.length === 0) fail('audio/raw/ altında .wav/.flac kayıt yok (aşama 12: AI kanalında Audacity kaydı, Cost & Culture için cs voice generate; MEDIA_DIR altına).');
  if (found.length > 1) fail(`audio/raw/ altında birden çok kayıt var (${found.join(', ')}); --file ile seçin.`);
  return `audio/raw/${found[0]}`;
}

export function transcribe(cfg: Config, s: State, opts: { file?: string; model?: string } = {}, run: WhisperRunner = runWhisper): { file: string; words: number; model: string } {
  if (s.gates.G3) fail('G3 onaylı: words.json G3 hash\'ine bağlı, yeniden transkripsiyon yapılmaz.');
  const media = requireMediaDir(cfg);
  const mediaProd = mediaProductionDir(media, s.channel, s.id);
  const rel = pickRawAudio(mediaProd, opts.file);
  const abs = join(mediaProd, rel);
  const model = opts.model?.trim() || DEFAULT_MODEL;
  if (!/^[A-Za-z0-9._/-]+$/.test(model)) fail(`--model geçersiz: ${model}`);

  const before = sha256FileSync(abs);
  const out = run(cfg, abs, model);
  if (sha256FileSync(abs) !== before) fail(`${rel} transkripsiyon sırasında değişti.`);
  if (!out || !Array.isArray(out.words)) fail('faster-whisper çıktısında words yok.');

  const words: Word[] = out.words.map((w) => ({ w: String(w.w), start: Number(w.start), end: Number(w.end), ...(w.p === undefined ? {} : { p: Number(w.p) }) }));
  if (words.length === 0) fail('faster-whisper çıktısında words boş (kayıt sessiz ya da çok kısa olabilir); words.json yazılmadı.');
  const bad = words.findIndex((w, i) => !Number.isFinite(w.start) || !Number.isFinite(w.end) || w.end < w.start || (i > 0 && w.start < words[i - 1]!.start));
  if (bad >= 0) fail(`faster-whisper çıktısında kelime ${bad} geçersiz; words.json yazılmadı.`);
  const doc: WordsFile = { schema: WORDS_SCHEMA, audio: rel, audio_sha256: before, model: String(out.model || model), language: String(out.language || 'en'), words };

  const prodDir = productionDir(cfg, s.channel, s.id);
  writeJson(join(prodDir, 'words.json'), doc);
  const chk = loadWords(prodDir);
  if (chk.problems.length) fail(`words.json geçersiz:\n  - ${chk.problems.join('\n  - ')}`);

  addEvent(s, 'transcribe', `${rel} → words.json · ${words.length} kelime · ${doc.model}`);
  saveState(cfg, s);
  return { file: rel, words: words.length, model: doc.model! };
}
