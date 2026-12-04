// Anime Explained PoC 01 — anlatım sesi (izole deney; prodüksiyon state'i ve kapı kaydı YOK).
// tools/src/voice.ts'in dışa açık parçalarını (voiceEnv, voiceCheck, voiceProblem, checkText, mask) yeniden kullanır;
// `cs voice generate` prodüksiyon state'i + G2 istediği için doğrudan çağrılamaz. İstek gövdesi aynı kalıptır:
// mp3_44100_128, sesin kayıtlı voice_settings'i açıkça gönderilir. Anahtar hiçbir çıktıya yazılmaz.
//
//   node experiments/anime-explained-poc-01/voice.ts check
//   node experiments/anime-explained-poc-01/voice.ts plan <model_id>
//   node experiments/anime-explained-poc-01/voice.ts generate <model_id> --confirm   (tek ücretli çağrı; retry yok)
//
// Kullanıcı onayı (2026-12-04): tek anlatım üretimi, mevcut kredilerle, maliyet önce kontrol edilerek.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkText, mask, voiceCheck, voiceEnv, voiceProblem } from '../../tools/src/voice.ts';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
process.loadEnvFile(join(repo, '.env'));
const OUT_DIR = 'D:/creator-studio/inbox/anime-explained-poc-01/work/audio';

/** Kanon denetiminden geçen anlatım (canon-audit.md § Anlatım). */
export const NARRATION =
  "Why did Ichigo's sword get so much smaller when he revealed his Bankai? " +
  'Tensa Zangetsu condenses its power into a compact form built for speed. ' +
  'Byakuya refused to believe it was a Bankai. ' +
  'Then Ichigo closed the distance in an instant.';

const [cmd, modelId, flag] = process.argv.slice(2);
const env = voiceEnv();
const chk = await voiceCheck(env);
const mul = (id: string) => chk.models.find((m) => m.model_id === id)?.model_rates?.character_cost_multiplier;

if (cmd === 'check') {
  console.log(checkText(env, chk));
  console.log(`anlatım: ${NARRATION.length} karakter · ${NARRATION.split(/\s+/).length} kelime`);
  process.exit(0);
}

if (cmd !== 'plan' && cmd !== 'generate') throw new Error('kullanım: check | plan <model> | generate <model> --confirm');
const model = chk.models.find((m) => m.model_id === modelId);
const problems: string[] = [];
if (!model) problems.push(`model yok: ${modelId}`);
const vp = voiceProblem(env, chk.voice);
if (vp) problems.push(vp);
const m = modelId ? mul(modelId) : undefined;
if (m === undefined) problems.push('kredi çarpanı API yanıtında yok: maliyet doğrulanamadı');
if (!chk.settings) problems.push('voice_settings okunamadı');
const sub = chk.subscription;
const remaining = sub?.character_limit !== undefined && sub?.character_count !== undefined ? sub.character_limit - sub.character_count : undefined;
if (remaining === undefined) problems.push('kalan kredi okunamadı');
const estimate = m === undefined ? undefined : Math.ceil(NARRATION.length * m);
if (estimate !== undefined && remaining !== undefined && estimate > remaining) problems.push(`tahmini ${estimate} > kalan ${remaining}`);
console.log(`ses: "${chk.voice?.name ?? '?'}" · id ${mask(env.voiceId)} · model ${modelId} · çarpan ${m ?? '?'} · ${NARRATION.length} karakter → tahmini ${estimate ?? '?'} kredi · kalan ${remaining ?? '?'}`);
for (const p of problems) console.log(`ENGEL: ${p}`);
if (cmd === 'plan' || problems.length) process.exit(problems.length ? 1 : 0);
if (flag !== '--confirm') throw new Error('ücretli çağrı için --confirm gerekir');

const mp3 = join(OUT_DIR, 'narration-elevenlabs.mp3');
if (existsSync(mp3)) throw new Error(`çıktı zaten var (yeniden üretim yeni kredi harcar): ${mp3}`);
const before = sub!.character_count!;
const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(env.voiceId)}?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { 'xi-api-key': env.key, 'content-type': 'application/json', accept: 'audio/mpeg' },
  body: JSON.stringify({ text: NARRATION, model_id: modelId, voice_settings: chk.settings }),
});
if (!r.ok) {
  const body = (await r.text()).slice(0, 300).split(env.key).join('***');
  throw new Error(`TTS ${r.status}: ${body}`);
}
const buf = Buffer.from(await r.arrayBuffer());
if (buf.length < 1024) throw new Error(`TTS yanıtı çok küçük: ${buf.length} bayt`);
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(mp3, buf);
const after = (await voiceCheck(env)).subscription?.character_count;
const log = {
  at: new Date().toISOString(),
  model: modelId,
  multiplier: m,
  chars: NARRATION.length,
  estimate,
  used: after !== undefined ? after - before : null,
  header_character_cost: r.headers.get('character-cost'),
  text_sha256: createHash('sha256').update(NARRATION).digest('hex'),
  mp3_sha256: createHash('sha256').update(buf).digest('hex'),
  voice_id: mask(env.voiceId),
};
writeFileSync(join(OUT_DIR, 'voice-log.json'), JSON.stringify(log, null, 2));
console.log(JSON.stringify(log, null, 2));
