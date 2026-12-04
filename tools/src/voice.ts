/**
 * cs voice (açık karar 29): Cost & Culture anlatımı kullanıcının ElevenLabs kişisel ses klonuyla üretilir.
 *
 *   voice check                 ücretsiz GET'ler: kredi, ses kimliği ve kayıtlı ayarları, TTS modelleri. Ses üretmez.
 *   voice generate <id> --model <model_id>            kuru çalıştırma: G2 senaryosu, karakter, API'deki
 *                                                      model çarpanıyla tahmini kredi, kalan kredi. Çağrı yapmaz.
 *   voice generate <id> --model <model_id> --confirm  tek ücretli TTS çağrısı → MEDIA_DIR audio/raw/
 *
 * ELEVENLABS_API_KEY ve ELEVENLABS_VOICE_ID yalnız ortamdan (.env) okunur. Anahtar hiçbir çıktıya,
 * dosyaya ya da olay günlüğüne yazılmaz; voice ID yalnız maskeli gösterilir. Model varsayılanı yoktur.
 * Çarpanı API'de olmayan model için tahmin yapılmaz ve --confirm reddedilir. Gerçek tüketim, çağrıdan
 * önce ve sonra okunan abonelik sayaçlarının farkıdır. Ses kategorisi (cloned/professional/generated…)
 * yalnız bilgidir: .env'deki voice ID kullanıcının açık seçimidir; API aynı kimliği döndürürse kabul edilir
 * (remix edilmiş klon farklı kategoride görünebilir). Başka sese geçilmez. Sesin ElevenLabs'te kayıtlı
 * ayarları (GET /v1/voices/{id}/settings) okunur ve TTS isteğinde voice_settings olarak açıkça gönderilir;
 * okunamazsa üretim engellenir (varsayılan davranış varsayılmaz).
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gateValid } from './checks.ts';
import { ffmpegOk } from './media.ts';
import { spokenText } from './narration.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { addEvent, saveState, type State } from './state.ts';
import { fail, fileExists, sha256FileSync, sha256Text } from './util.ts';

const API = 'https://api.elevenlabs.io';
/** Bütün planlarda olan MP3 çıkışı; WAV'a ffmpeg ile çevrilir (transcribe .wav/.flac ister). */
const OUTPUT_FORMAT = 'mp3_44100_128';

export type FetchFn = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<{
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
  text(): Promise<string>;
  arrayBuffer(): Promise<ArrayBuffer>;
}>;

export interface VoiceEnv {
  key: string;
  voiceId: string;
}

export function voiceEnv(env: NodeJS.ProcessEnv = process.env): VoiceEnv {
  const key = env.ELEVENLABS_API_KEY?.trim();
  const voiceId = env.ELEVENLABS_VOICE_ID?.trim();
  const missing = [!key && 'ELEVENLABS_API_KEY', !voiceId && 'ELEVENLABS_VOICE_ID'].filter(Boolean);
  if (missing.length) fail(`.env içinde eksik: ${missing.join(', ')} (repo kökündeki .env; değerler gösterilmez).`);
  return { key: key!, voiceId: voiceId! };
}

export const mask = (v: string): string => (v.length <= 8 ? '****' : `${v.slice(0, 4)}…${v.slice(-2)}`);

/** Yanıt gövdesindeki hata metni; anahtar geçiyorsa (yankı) silinir. */
async function apiError(r: Awaited<ReturnType<FetchFn>>, what: string, key: string): Promise<never> {
  let body = '';
  try {
    body = (await r.text()).slice(0, 400);
  } catch {
    /* gövde yok */
  }
  if (key) body = body.split(key).join('[gizli]');
  return fail(`ElevenLabs ${what}: HTTP ${r.status}${body ? ` · ${body}` : ''}`);
}

async function getJson<T>(f: FetchFn, env: VoiceEnv, path: string, what: string): Promise<T> {
  const r = await f(`${API}${path}`, { headers: { 'xi-api-key': env.key, accept: 'application/json' } });
  if (!r.ok) return apiError(r, what, env.key);
  return (await r.json()) as T;
}

export interface Subscription {
  tier?: string;
  status?: string;
  character_count?: number;
  character_limit?: number;
  next_character_count_reset_unix?: number;
  can_extend_character_limit?: boolean;
}
export interface VoiceInfo {
  voice_id?: string;
  name?: string;
  category?: string;
  fine_tuning?: { state?: Record<string, string>; is_allowed_to_fine_tune?: boolean };
  labels?: Record<string, string>;
}
export interface ModelInfo {
  model_id: string;
  name?: string;
  can_do_text_to_speech?: boolean;
  languages?: { language_id: string }[];
  model_rates?: { character_cost_multiplier?: number };
  max_characters_request_subscribed_user?: number;
  max_characters_request_free_user?: number;
}

export type VoiceSettings = Record<string, number | boolean | null>;

/** Share the provider request between standard narration and timestamped narration. */
export async function requestSpeech(
  env: VoiceEnv,
  body: { text: string; model_id: string; voice_settings?: VoiceSettings },
  options: { timestamps?: boolean; fetch?: FetchFn } = {},
): Promise<Awaited<ReturnType<FetchFn>>> {
  const f = options.fetch ?? (fetch as unknown as FetchFn);
  const endpoint = options.timestamps ? '/with-timestamps' : '';
  const r = await f(`${API}/v1/text-to-speech/${encodeURIComponent(env.voiceId)}${endpoint}?output_format=${OUTPUT_FORMAT}`, {
    method: 'POST',
    headers: { 'xi-api-key': env.key, 'content-type': 'application/json', accept: options.timestamps ? 'application/json' : 'audio/mpeg' },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    if (options.timestamps) fail(`ElevenLabs TTS: HTTP ${r.status}. Check the local request record before any retry.`);
    return apiError(r, 'TTS', env.key);
  }
  return r;
}

export interface CheckResult {
  /** Her okuma ayrı denenir; anahtarda izin eksikse ilgili alan boş kalır, hata `errors`a yazılır. */
  subscription?: Subscription;
  voice?: VoiceInfo;
  settings?: VoiceSettings;
  models: ModelInfo[];
  errors: { subscription?: string; voice?: string; settings?: string; models?: string };
}

/** Hata mesajı (fail) yakalanır; anahtar zaten apiError'da gizlenmiştir. */
async function attempt<T>(fn: () => Promise<T>): Promise<{ v?: T; err?: string }> {
  try {
    return { v: await fn() };
  } catch (e) {
    return { err: (e as Error).message };
  }
}

export async function voiceCheck(env: VoiceEnv, f: FetchFn = fetch as unknown as FetchFn): Promise<CheckResult> {
  const vid = encodeURIComponent(env.voiceId);
  const sub = await attempt(() => getJson<Subscription>(f, env, '/v1/user/subscription', 'abonelik okuma'));
  const voice = await attempt(() => getJson<VoiceInfo>(f, env, `/v1/voices/${vid}`, 'ses kimliği okuma'));
  const settings = await attempt(() => getJson<VoiceSettings>(f, env, `/v1/voices/${vid}/settings`, 'ses ayarları'));
  const models = await attempt(() => getJson<ModelInfo[]>(f, env, '/v1/models', 'model listesi'));
  return {
    subscription: sub.v,
    voice: voice.v,
    settings: settings.v,
    models: (models.v ?? []).filter((m) => m.can_do_text_to_speech),
    errors: { subscription: sub.err, voice: voice.err, settings: settings.err, models: models.err },
  };
}

const remaining = (s?: Subscription): number | undefined =>
  s?.character_limit !== undefined && s.character_count !== undefined ? s.character_limit - s.character_count : undefined;

const multiplier = (m: ModelInfo): number | undefined => m.model_rates?.character_cost_multiplier;

/**
 * Üretimi durduran ses sorunu: yalnız API'nin .env'deki voice ID'yi aynen döndürmemesi.
 * Kategori engel değildir (kullanıcı kararı 2026-12-01: remix edilmiş kişisel ses başka kategoride görünebilir).
 */
export function voiceProblem(env: VoiceEnv, v: VoiceInfo | undefined): string | undefined {
  if (v?.voice_id !== env.voiceId) return 'ses kimliği API yanıtında doğrulanamadı';
  return undefined;
}

/** Okunamayan alan varsa check başarısız sayılır (ayarlar hariç: isteğe bağlı bilgi). */
export const checkFailed = (r: CheckResult, env: VoiceEnv): boolean =>
  !!(r.errors.subscription || r.errors.voice || r.errors.models || r.errors.settings || voiceProblem(env, r.voice));

export function checkText(env: VoiceEnv, r: CheckResult): string {
  const s = r.subscription;
  const reset = s?.next_character_count_reset_unix ? new Date(s.next_character_count_reset_unix * 1000).toISOString().slice(0, 10) : '?';
  const v = r.voice;
  const clone = v?.category === 'cloned' || v?.category === 'professional';
  const lines = [
    `bağlantı: ${checkFailed(r, env) ? 'EKSİK (aşağıda okunamayan alanlar var)' : 'OK'} (anahtar ${env.key.length} karakter; değer gösterilmez)`,
    s
      ? `abonelik: ${s.tier ?? '?'} · durum ${s.status ?? '?'} · kullanılan ${s.character_count ?? '?'} / ${s.character_limit ?? '?'} kredi · kalan ${remaining(s) ?? '?'} · yenilenme ${reset}`
      : `abonelik: OKUNAMADI · ${r.errors.subscription ?? '?'}`,
    v
      ? `ses: "${v.name ?? '?'}" · kategori ${v.category ?? '?'} · id ${mask(env.voiceId)} · kimlik ${v.voice_id === env.voiceId ? 'doğrulandı' : 'DOĞRULANAMADI'}${clone ? '' : '  (bilgi: kategori cloned/professional değil; .env seçimi geçerli, ses değiştirilmez)'}`
      : `ses: OKUNAMADI · id ${mask(env.voiceId)} · ${r.errors.voice ?? '?'}`,
    `ses ayarları (ElevenLabs'te kayıtlı; TTS isteğinde açıkça gönderilir): ${r.settings ? JSON.stringify(r.settings) : `okunamadı · ${r.errors.settings ?? '?'}`}`,
    r.errors.models ? `TTS modelleri: OKUNAMADI · ${r.errors.models}` : `TTS modelleri (${r.models.length}):`,
    ...r.models.map((m) => {
      const mul = multiplier(m);
      const en = m.languages?.some((l) => l.language_id === 'en') ? 'en' : 'en?';
      return `  ${m.model_id.padEnd(28)} çarpan ${mul ?? 'API vermiyor'} · ${en} · istek başına en çok ${m.max_characters_request_subscribed_user ?? '?'} karakter`;
    }),
  ];
  return lines.join('\n');
}

/** G2'de onaylı senaryodan TTS metni: paragraflar korunur, satır içi boşluk tekleşir. */
export function ttsText(md: string): string {
  return spokenText(md)
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
}

export function approvedScript(cfg: Config, s: State): { file: string; abs: string; sha: string } {
  const g = gateValid(cfg, s, 'G2');
  if (!g.ok) fail(`G2 geçerli değil; ses üretilmez:\n- ${g.problems.join('\n- ')}`);
  const file = Object.keys(s.gates.G2!.files).find((f) => /^script\.v\d+\.md$/.test(f));
  if (!file) fail('G2 kaydında script.vN.md yok.');
  const abs = join(productionDir(cfg, s.channel, s.id), file);
  return { file, abs, sha: sha256FileSync(abs) };
}

export interface Plan {
  voice: string;
  script: string;
  text: string;
  chars: number;
  model: ModelInfo;
  settings?: VoiceSettings;
  multiplier?: number;
  estimate?: number;
  remaining?: number;
  out: { mp3: string; wav: string };
  problems: string[];
}

export function plan(cfg: Config, s: State, env: VoiceEnv, modelId: string, chk: CheckResult): Plan {
  const sc = approvedScript(cfg, s);
  if (chk.errors.models) fail(`Model listesi okunamadı: ${chk.errors.models}`);
  const text = ttsText(readFileSync(sc.abs, 'utf8'));
  const model = chk.models.find((m) => m.model_id === modelId);
  if (!model) fail(`Model TTS listesinde yok: ${modelId}. Seçenekler: ${chk.models.map((m) => m.model_id).join(', ')}`);
  const mul = multiplier(model);
  const chars = text.length;
  const estimate = mul === undefined ? undefined : Math.ceil(chars * mul);
  const rem = remaining(chk.subscription);
  const problems: string[] = [];
  const vp = voiceProblem(env, chk.voice);
  if (vp) problems.push(vp);
  if (mul === undefined) problems.push('modelin kredi çarpanı API yanıtında yok: maliyet doğrulanamadı');
  if (!chk.settings) problems.push(`sesin kayıtlı ayarları okunamadı; istekte gönderilecek voice_settings belirsiz (${chk.errors.settings ?? '?'})`);
  if (!chk.subscription) problems.push(`kalan kredi okunamadı; maliyet teyidi ve gerçek tüketim ölçümü için gerekli (${chk.errors.subscription ?? '?'})`);
  if (estimate !== undefined && rem !== undefined && estimate > rem) problems.push(`tahmini ${estimate} kredi > kalan ${rem}`);
  const max = model.max_characters_request_subscribed_user;
  if (max !== undefined && chars > max) problems.push(`metin ${chars} karakter > model sınırı ${max}`);
  const base = `audio/raw/${s.id}-${sc.file.replace(/\.md$/, '')}-elevenlabs`;
  const voice = `"${chk.voice?.name ?? '?'}" · kategori ${chk.voice?.category ?? '?'} · id ${mask(env.voiceId)}`;
  return { voice, script: sc.file, text, chars, model, settings: chk.settings, multiplier: mul, estimate, remaining: rem, out: { mp3: `${base}.mp3`, wav: `${base}.wav` }, problems };
}

export function planText(p: Plan): string {
  return [
    `ses: ${p.voice}`,
    `senaryo: ${p.script} (G2 geçerli) · ${p.chars} karakter`,
    `voice_settings: ${p.settings ? JSON.stringify(p.settings) : '?'}`,
    `model: ${p.model.model_id} · çarpan ${p.multiplier ?? '?'} → tahmini ${p.estimate ?? '?'} kredi · kalan ${p.remaining ?? '?'}`,
    `çıktı: ${p.out.mp3} + ${p.out.wav}`,
    ...p.problems.map((x) => `ENGEL: ${x}`),
  ].join('\n');
}

/** Tek ücretli çağrı. Önce/sonra abonelik sayacı okunur; fark gerçek tüketimdir. */
export async function generate(
  cfg: Config,
  s: State,
  env: VoiceEnv,
  p: Plan,
  opts: { replace?: boolean } = {},
  f: FetchFn = fetch as unknown as FetchFn,
  toWav: (mp3: string, wav: string) => void = (a, b) => void ffmpegOk(['-nostats', '-y', '-i', a, '-c:a', 'pcm_s16le', b], 'mp3 → wav'),
): Promise<{ mp3: string; wav: string; used?: number; headerCost?: string; sha256: string }> {
  if (p.problems.length) fail(`Ses üretilmedi:\n- ${p.problems.join('\n- ')}`);
  const media = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const mp3 = join(media, p.out.mp3);
  const wav = join(media, p.out.wav);
  if (!opts.replace && (fileExists(mp3) || fileExists(wav))) fail(`Çıktı zaten var: ${p.out.mp3} (üzerine yazmak için --replace; yeniden üretim yeni kredi harcar).`);
  const before = await getJson<Subscription>(f, env, '/v1/user/subscription', 'abonelik okuma');
  const r = await requestSpeech(env, { text: p.text, model_id: p.model.model_id, voice_settings: p.settings }, { fetch: f });
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 1024) fail(`TTS yanıtı beklenenden küçük (${buf.length} bayt); dosya yazılmadı.`);
  mkdirSync(join(media, 'audio', 'raw'), { recursive: true });
  writeFileSync(`${mp3}.tmp`, buf);
  renameSync(`${mp3}.tmp`, mp3);
  toWav(mp3, wav);
  const after = await getJson<Subscription>(f, env, '/v1/user/subscription', 'abonelik okuma');
  const used = before.character_count !== undefined && after.character_count !== undefined ? after.character_count - before.character_count : undefined;
  const headerCost = r.headers.get('character-cost') ?? undefined;
  const sha256 = sha256FileSync(wav);
  addEvent(
    s,
    'voice_generated',
    `${p.script} → ${p.out.wav} · model ${p.model.model_id} · ${p.chars} karakter · tüketim ${used ?? '?'} kredi · metin sha256 ${sha256Text(p.text).slice(0, 12)} · wav sha256 ${sha256.slice(0, 12)}`,
  );
  saveState(cfg, s);
  return { mp3: p.out.mp3, wav: p.out.wav, used, headerCost, sha256 };
}
