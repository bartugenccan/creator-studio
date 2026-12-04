// Anime Explained PoC 01 · V2 — anlatım sesi + Japonca isim telaffuz sözlüğü (izole deney; prodüksiyon state'i YOK).
// Ses: yalnız bu PoC için ANIME_POC_ELEVENLABS_VOICE_ID (C&C'nin ELEVENLABS_VOICE_ID'sine dokunulmaz). Kimlik maskeli basılır.
// Model eleven_multilingual_v2: sözlük fonem (IPA) kurallarını bu modelde atlar → alias kuralları
// [resmi, elevenlabs.io/docs pronunciation dictionaries, okundu 2026-12-04].
//
//   node voice-v2.ts check                         ücretsiz: abonelik, ses, ayarlar, model çarpanı, sözlük durumu
//   node voice-v2.ts dict-create                   sözlüğü alias kurallarıyla oluşturur → pronunciation/dictionary.lock.json
//   node voice-v2.ts test <1|2> [--confirm]        telaffuz testi (kullanıcı onayı: 1 test + en çok 1 düzeltme, toplam ≤300 kredi)
//   node voice-v2.ts full [--confirm]              tam anlatım (kullanıcı test sesini onayladıktan sonra; tek çağrı, retry yok)
//
// --confirm olmadan yalnız maliyet planı basılır. Çıktı varsa çağrı yapılmaz. Anahtar hiçbir çıktıya yazılmaz.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mask, voiceCheck, voiceEnv, voiceProblem } from '../../tools/src/voice.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
process.loadEnvFile(join(repo, '.env'));
const OUT_DIR = 'D:/creator-studio/inbox/anime-explained-poc-01/work/audio-v2';
const MODEL = 'eleven_multilingual_v2';
const TEST_BUDGET = 300;
const API = 'https://api.elevenlabs.io';
const SRC = join(here, 'pronunciation', 'anime-ja-v1.json');
const LOCK = join(here, 'pronunciation', 'dictionary.lock.json');

/** Kanon denetiminden geçen V2 anlatımı (script-v2.md). Klip yalnız "Bankai!" der → "Tensa Zangetsu." anlatıcıda kalır. */
export const NARRATION_V2 = [
  'Ichigo Kurosaki revealed his first Bankai during his battle against Byakuya Kuchiki on Sōkyoku Hill, in the Soul Society Arc.',
  "While many Bankai take on massive, destructive forms, Ichigo's did the opposite.",
  'Tensa Zangetsu.',
  'His enormous blade transformed into a slim, black sword, and his robes became a long black coat.',
  'By concentrating his enormous spiritual power into a compact form, Ichigo gained incredible speed and combat mobility.',
  'Byakuya refused to believe that such an ordinary-looking sword could be a Bankai.',
  'But before Byakuya could react, Ichigo had already placed his blade against his throat.',
  "Tensa Zangetsu wasn't designed to be bigger. It was designed to be faster.",
].join(' ');

type Term = { display: string; ipa: string; alias: string };
type Src = { name: string; version: number; description: string; terms: Term[]; test_text: string };
type Lock = { name: string; source_sha256: string; pronunciation_dictionary_id: string; version_id: string; rules: number; created_at: string };
const src = JSON.parse(readFileSync(SRC, 'utf8')) as Src;
const srcSha = createHash('sha256').update(readFileSync(SRC)).digest('hex');

/** Uzun ifade önce (Tensa Zangetsu > Zangetsu); küçük harfli biçim ayrıca (reiatsu, shihakushō). */
function rules() {
  const out: { type: 'alias'; string_to_replace: string; alias: string }[] = [];
  const terms = [...src.terms].sort((a, b) => b.display.length - a.display.length);
  for (const t of terms) {
    for (const s of new Set([t.display, t.display.toLowerCase()])) out.push({ type: 'alias', string_to_replace: s, alias: t.alias });
  }
  return out;
}

const env = voiceEnv({ ...process.env, ELEVENLABS_VOICE_ID: process.env.ANIME_POC_ELEVENLABS_VOICE_ID });
const hide = (s: string) => s.split(env.key).join('***').split(env.voiceId).join(mask(env.voiceId));
const api = async (path: string, init?: RequestInit) => {
  const r = await fetch(`${API}${path}`, { ...init, headers: { 'xi-api-key': env.key, 'content-type': 'application/json', ...(init?.headers ?? {}) } });
  if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}: ${hide((await r.text()).slice(0, 400))}`);
  return r;
};

const [cmd, arg1, arg2] = process.argv.slice(2);
const chk = await voiceCheck(env);
const model = chk.models.find((m) => m.model_id === MODEL);
const mul = model?.model_rates?.character_cost_multiplier;
const sub = chk.subscription;
const used = () => sub?.character_count;
const remaining = sub?.character_limit !== undefined && sub?.character_count !== undefined ? sub.character_limit - sub.character_count : undefined;
const lock: Lock | undefined = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : undefined;

const problems: string[] = [];
const vp = voiceProblem(env, chk.voice);
if (vp) problems.push(vp);
if (!model) problems.push(`model yok: ${MODEL}`);
if (mul === undefined) problems.push('kredi çarpanı API yanıtında yok');
if (!chk.settings) problems.push('voice_settings okunamadı');
if (remaining === undefined) problems.push('kalan kredi okunamadı');

const head = `ses "${chk.voice?.name ?? '?'}" · kategori ${chk.voice?.category ?? '?'} · id ${mask(env.voiceId)} · model ${MODEL} · çarpan ${mul ?? '?'} · kullanılan ${used() ?? '?'} · kalan ${remaining ?? '?'}`;

if (cmd === 'check') {
  console.log(head);
  console.log(`ayarlar: ${chk.settings ? JSON.stringify(chk.settings) : 'OKUNAMADI'}`);
  console.log(`sözlük: ${lock ? `${lock.name} · ${lock.rules} kural · kaynak ${lock.source_sha256 === srcSha ? 'güncel' : 'DEĞİŞTİ (yeni sürüm gerekir)'}` : 'yok'}`);
  console.log(`test metni ${src.test_text.length} karakter · tam anlatım ${NARRATION_V2.length} karakter / ${NARRATION_V2.split(/\s+/).length} kelime`);
  for (const p of problems) console.log(`ENGEL: ${p}`);
  process.exit(problems.length ? 1 : 0);
}

if (cmd === 'dict-create') {
  if (lock && lock.source_sha256 === srcSha) {
    console.log(`sözlük zaten var ve kaynak güncel: ${lock.name} (yeniden oluşturulmadı)`);
    process.exit(0);
  }
  const rs = rules();
  const r = await api('/v1/pronunciation-dictionaries/add-from-rules', {
    method: 'POST',
    body: JSON.stringify({ name: `${src.name}-v${src.version}`, description: src.description, rules: rs }),
  });
  const j = (await r.json()) as Record<string, unknown>;
  const id = j.id as string | undefined;
  const ver = (j.version_id ?? j.latest_version_id) as string | undefined;
  if (!id || !ver) throw new Error(`yanıtta id/version_id yok; alanlar: ${Object.keys(j).join(', ')}`);
  const out: Lock = { name: `${src.name}-v${src.version}`, source_sha256: srcSha, pronunciation_dictionary_id: id, version_id: ver, rules: rs.length, created_at: new Date().toISOString() };
  writeFileSync(LOCK, JSON.stringify(out, null, 2) + '\n');
  const after = (await voiceCheck(env)).subscription?.character_count;
  console.log(`sözlük oluşturuldu: ${out.name} · ${rs.length} kural · kredi farkı ${after !== undefined && used() !== undefined ? after - used()! : '?'}`);
  process.exit(0);
}

if (cmd !== 'test' && cmd !== 'full') throw new Error('kullanım: check | dict-create | test <1|2> [--confirm] | full [--confirm]');
if (lock && lock.source_sha256 !== srcSha) problems.push('sözlük kaynağı değişti: önce dict-create');

/**
 * Sözlük yoksa (2026-12-04: API anahtarında pronunciation_dictionaries_write izni yok → 401) aynı alias'lar
 * yalnız TTS'e giden metne uygulanır. Ekran/altyazı metni kanonik kalır; alias'lar kelime sayısını korur
 * (her terim = aynı sayıda boşlukla ayrılmış sözcük), böylece hizalama 1:1 sözcük eşlemesiyle kanonik metne döner.
 */
export function toTts(display: string) {
  let s = display;
  for (const t of [...src.terms].sort((a, b) => b.display.length - a.display.length)) {
    if (t.display.split(' ').length !== t.alias.split(' ').length) throw new Error(`alias sözcük sayısı farklı: ${t.display}`);
    s = s.replace(new RegExp(`(?<![\\p{L}-])${t.display}(?![\\p{L}-])`, 'giu'), t.alias);
  }
  if (s.split(/\s+/).length !== display.split(/\s+/).length) throw new Error('TTS metni sözcük sayısı kanonikle eşleşmiyor');
  return s;
}

const isTest = cmd === 'test';
if (isTest && arg1 !== '1' && arg1 !== '2') throw new Error('test numarası 1 ya da 2 olmalı');
const display = isTest ? src.test_text : NARRATION_V2;
const mode = lock ? 'dictionary' : 'alias-text';
const text = lock ? display : toTts(display);
const confirm = (isTest ? arg2 : arg1) === '--confirm';
const name = isTest ? `pronunciation-test-${arg1}` : 'narration-v2';
const mp3 = join(OUT_DIR, `${name}.mp3`);
const logPath = join(OUT_DIR, 'voice-log-v2.json');
const log: Record<string, unknown>[] = existsSync(logPath) ? JSON.parse(readFileSync(logPath, 'utf8')) : [];
const estimate = mul === undefined ? undefined : Math.ceil(text.length * mul);

if (isTest) {
  const spent = log.filter((e) => String(e.name).startsWith('pronunciation-test')).reduce((a, e) => a + (Number(e.used) || Number(e.estimate) || 0), 0);
  if (arg1 === '2' && !log.some((e) => e.name === 'pronunciation-test-1')) problems.push('test 2 yalnız test 1 sonrası (düzeltme turu)');
  if (estimate !== undefined && spent + estimate > TEST_BUDGET) problems.push(`test bütçesi aşılır: ${spent} + ${estimate} > ${TEST_BUDGET}`);
} else if (!log.some((e) => String(e.name).startsWith('pronunciation-test'))) {
  problems.push('tam anlatımdan önce telaffuz testi ve kullanıcı onayı gerekir');
}
if (existsSync(mp3)) problems.push(`çıktı zaten var (yeni kredi harcamaz): ${mp3}`);
if (estimate !== undefined && remaining !== undefined && estimate > remaining) problems.push(`tahmini ${estimate} > kalan ${remaining}`);

console.log(head);
console.log(`${name}: ${text.length} karakter → tahmini ${estimate ?? '?'} kredi · telaffuz ${mode}${lock ? ` ${lock.name} (${lock.rules} kural)` : ''}`);
console.log(`TTS metni: ${text}`);
for (const p of problems) console.log(`ENGEL: ${p}`);
if (problems.length) process.exit(1);
if (!confirm) process.exit(0);

// with-timestamps: aynı maliyet; karakter hizası altyazının kanonik metinle hizalanmasını sağlar.
const r = await api(`/v1/text-to-speech/${encodeURIComponent(env.voiceId)}/with-timestamps?output_format=mp3_44100_128`, {
  method: 'POST',
  body: JSON.stringify({
    text,
    model_id: MODEL,
    voice_settings: chk.settings,
    ...(lock ? { pronunciation_dictionary_locators: [{ pronunciation_dictionary_id: lock.pronunciation_dictionary_id, version_id: lock.version_id }] } : {}),
  }),
});
const j = (await r.json()) as { audio_base64?: string; alignment?: unknown; normalized_alignment?: unknown };
if (!j.audio_base64) throw new Error('yanıtta audio_base64 yok');
const buf = Buffer.from(j.audio_base64, 'base64');
if (buf.length < 1024) throw new Error(`TTS yanıtı çok küçük: ${buf.length} bayt`);
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(mp3, buf);
writeFileSync(join(OUT_DIR, `${name}.alignment.json`), JSON.stringify({ display, tts_text: text, mode, alignment: j.alignment, normalized_alignment: j.normalized_alignment }, null, 1));
const after = (await voiceCheck(env)).subscription?.character_count;
const entry = {
  name,
  at: new Date().toISOString(),
  model: MODEL,
  multiplier: mul,
  chars: text.length,
  estimate,
  used: after !== undefined && used() !== undefined ? after - used()! : null,
  counter_before: used(),
  counter_after: after,
  header_character_cost: r.headers.get('character-cost'),
  pronunciation: lock ? { mode, name: lock.name, rules: lock.rules } : { mode, source: 'pronunciation/anime-ja-v1.json', source_sha256: srcSha },
  display_sha256: createHash('sha256').update(display).digest('hex'),
  text_sha256: createHash('sha256').update(text).digest('hex'),
  mp3_sha256: createHash('sha256').update(buf).digest('hex'),
  voice_id: mask(env.voiceId),
};
log.push(entry);
writeFileSync(logPath, JSON.stringify(log, null, 2));
console.log(JSON.stringify(entry, null, 2));
