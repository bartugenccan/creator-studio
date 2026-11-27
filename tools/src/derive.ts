/**
 * cs derive: yayımlanmış bir prodüksiyondan türetilmiş prodüksiyon (açık karar 25 — uzun videodan dikey tanıtım Short'u).
 *
 * Ebeveynin dosyalarına dokunulmaz; gereken her şey kopyalanır ve kopyaların sha256'sı derived.json'a yazılır
 * (kanal kütüphanesindeki "prodüksiyon kendi klasörüne kopya alır" kuralının aynısı). Çapraz prodüksiyon
 * referansı şemaya girmez.
 *
 * Kopyalananlar:
 * - anlatım dilimi: ebeveynin G3'teki ham kaydından (words.json `audio`) kelime sınırlarıyla kesilir → audio/raw/
 * - sıfırdan başlayan words.json dilimi (aynı model/dil; audio_sha256 = dilim)
 * - seçilen manifest satırları ve dosyaları (hak durumu ve verified_by/at aynen; karar 21)
 * - seçilen müzik/SFX dosyaları (audio/music, audio/sfx)
 *
 * Kapılar: G2 ve G3 türetilmiş prodüksiyonda yeniden onaylanmaz; kullanıcının açık isteğiyle
 * `cs gate waive G2|G3 <id>` feragat kaydı yazar (waiveDerivedGate). Kayıt derived.json'a bağlıdır ve
 * gateValid ebeveynin aynı kapısının hâlâ geçerli ve derived.json'daki kayıtla aynı olduğunu da denetler.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { derivedParentProblems, gateValid } from './checks.ts';
import { toCsv } from './csv.ts';
import { WORDS_SCHEMA, type WordsFile, loadWords } from './editplan.ts';
import { MANIFEST_FIELDS, MANIFEST_FILE, readManifest } from './manifest.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { GateId } from './stages.ts';
import { DERIVED_FILE, type DerivedInfo, DERIVED_SCHEMA, type State, addEvent, loadState, newState, saveState, statePath } from './state.ts';
import { fail, nowIso, readJson, sha256FileSync, toPosix, writeJson } from './util.ts';

/** Türetilmiş prodüksiyonun açıldığı aşama: araştırma–asset (4–14) ebeveynden, sıradaki iş motion graphics. */
export const DERIVED_START_STAGE = 15;
export const DERIVED_FORMAT = 'promo-short';
/** Kelime sonundan sonra bırakılan pay (nefes/sönüm); bir sonraki kelimenin başlangıcını geçmez. */
const TAIL_PAD = 0.35;
const NEXT_WORD_GUARD = 0.02;

export interface DeriveOptions {
  suffix: string;
  words: [number, number];
  assets: string[];
  media: string[];
  title?: string;
}

const round3 = (x: number) => Math.round(x * 1000) / 1000;

export function parseWordRange(s: string): [number, number] {
  const m = /^(\d+)-(\d+)$/.exec(s.trim());
  if (!m) fail(`--words <a>-<b> biçiminde olmalı: ${s}`);
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (b < a) fail(`--words: b ≥ a olmalı: ${s}`);
  return [a, b];
}

/** Dilim sınırları: a'nın başı (en fazla 50 ms önce) → b'nin sonu + pay (sonraki kelimeye taşmadan). */
export function sliceBounds(words: { start: number; end: number }[], a: number, b: number, duration?: number): { start: number; end: number } {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b >= words.length || b < a) fail(`Kelime aralığı geçersiz: ${a}-${b} (0–${words.length - 1})`);
  const start = round3(Math.max(0, words[a]!.start - 0.05));
  let end = words[b]!.end + TAIL_PAD;
  const next = words[b + 1];
  if (next) end = Math.min(end, next.start - NEXT_WORD_GUARD);
  if (duration !== undefined) end = Math.min(end, duration);
  end = round3(Math.max(end, words[b]!.end));
  return { start, end };
}

function ffmpeg(args: string[], what: string): void {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  if (r.error) fail(`ffmpeg çalıştırılamadı: ${r.error.message}`);
  if (r.status !== 0) fail(`${what}: ffmpeg hata verdi:\n${r.stderr}`);
}

function copyVerified(from: string, to: string, expect: string | undefined, what: string): string {
  if (!existsSync(from)) fail(`${what}: kaynak dosya yok: ${from}`);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  const h = sha256FileSync(to);
  if (expect !== undefined && h !== expect) fail(`${what}: kopyanın sha256'sı beklenenle eşleşmiyor (${h.slice(0, 12)} ≠ ${expect.slice(0, 12)})`);
  return h;
}

export function deriveProduction(cfg: Config, parentId: string, opts: DeriveOptions): State {
  if (!/^[a-z0-9][a-z0-9-]{0,30}$/.test(opts.suffix)) fail(`--suffix küçük harf/rakam/tire olmalı: ${opts.suffix}`);
  const parent = loadState(cfg, parentId);
  if (parent.parent) fail('Türetilmiş prodüksiyondan yeniden türetme yapılmaz; özgün prodüksiyonu kullanın.');
  if (parent.fixture) fail('FIXTURE prodüksiyondan türetme yapılmaz.');
  const problems: string[] = [];
  for (const g of ['G2', 'G3', 'G4', 'G5'] as GateId[]) if (!parent.gates[g]) problems.push(`ebeveynde ${g} kaydı yok`);
  for (const g of ['G2', 'G3'] as GateId[]) {
    if (!parent.gates[g]) continue;
    const v = gateValid(cfg, parent, g);
    if (!v.ok) problems.push(...v.problems.map((p) => `ebeveyn ${p}`));
  }
  if (problems.length) fail(`Türetme yapılamaz:\n  - ${problems.join('\n  - ')}`);

  const id = `${parentId}-${opts.suffix}`;
  if (existsSync(statePath(cfg, parent.channel, id))) fail(`Prodüksiyon zaten var: ${id}`);
  const pDir = productionDir(cfg, parent.channel, parentId);
  const dir = productionDir(cfg, parent.channel, id);
  const media = requireMediaDir(cfg);
  const pMedia = mediaProductionDir(media, parent.channel, parentId);
  const mdir = mediaProductionDir(media, parent.channel, id);

  // --- anlatım dilimi: ebeveynin G3'te onaylanan ham kaydı
  const pw = loadWords(pDir);
  if (!pw.words) fail(`Ebeveyn words.json geçersiz:\n  - ${pw.problems.join('\n  - ')}`);
  const g3Rec = parent.gates.G3!.files[`media:${pw.words.audio}`];
  if (!g3Rec || g3Rec !== pw.words.audio_sha256) fail(`Ebeveyn words.json kaydı (${pw.words.audio}) G3'te onaylanan kayıtla eşleşmiyor.`);
  const srcAbs = join(pMedia, pw.words.audio);
  if (!existsSync(srcAbs) || sha256FileSync(srcAbs) !== g3Rec) fail(`Ebeveyn ham kaydı yok ya da değişmiş: ${pw.words.audio}`);
  const [a, b] = opts.words;
  const cut = sliceBounds(pw.words.words, a, b);

  // Medya yolları doğrulanır (yazmadan önce): asset satırları ve müzik/SFX
  const pm = readManifest(pDir);
  if (opts.assets.length && !pm) fail(`Ebeveynde ${MANIFEST_FILE} yok.`);
  const rows = opts.assets.map((aid) => {
    const row = pm!.rows.get(aid);
    if (!row) fail(`Ebeveyn manifestinde yok: ${aid}`);
    const pPrefix = `productions/${parent.channel}/${parentId}/assets/`;
    const rel = toPosix(row.file);
    if (!rel.startsWith(pPrefix) || rel.includes('..')) fail(`${aid}: dosya ebeveynin assets/ klasöründe değil: ${row.file}`);
    return { row, rel, name: rel.slice(pPrefix.length) };
  });
  for (const m of opts.media) {
    if (!/^audio\/(music|sfx)\/[^/\\]+$/.test(m) || m.includes('..')) fail(`--media yalnız audio/music/<dosya> ya da audio/sfx/<dosya> olabilir: ${m}`);
  }

  for (const sub of ['audio/raw', 'audio/post', 'audio/music', 'audio/sfx', 'assets', 'render', 'transcribe', 'qc']) mkdirSync(join(mdir, sub), { recursive: true });
  mkdirSync(dir, { recursive: true });

  const sliceRel = `audio/raw/narration-w${a}-${b}.wav`;
  const sliceAbs = join(mdir, sliceRel);
  ffmpeg(
    ['-i', srcAbs, '-af', `atrim=start=${cut.start}:end=${cut.end},asetpts=PTS-STARTPTS`, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'pcm_s24le', sliceAbs],
    'anlatım dilimi',
  );
  const sliceSha = sha256FileSync(sliceAbs);

  const slice = pw.words.words.slice(a, b + 1).map((w) => ({
    ...w,
    start: round3(Math.max(0, w.start - cut.start)),
    end: round3(Math.max(0, w.end - cut.start)),
  }));
  const words: WordsFile = {
    schema: WORDS_SCHEMA,
    audio: sliceRel,
    audio_sha256: sliceSha,
    ...(pw.words.model ? { model: pw.words.model } : {}),
    ...(pw.words.language ? { language: pw.words.language } : {}),
    words: slice,
  };
  writeJson(join(dir, 'words.json'), words);
  const wordsSha = sha256FileSync(join(dir, 'words.json'));

  // --- asset'ler: satır aynen, yalnız dosya yolu bu prodüksiyona
  const assets: DerivedInfo['assets'] = [];
  const outRows: string[][] = [MANIFEST_FIELDS.slice()];
  for (const { row, rel, name } of rows) {
    const newRel = `productions/${parent.channel}/${id}/assets/${name}`;
    const h = copyVerified(join(media, rel), join(media, newRel), row.sha256, row.asset_id);
    const note = [row.reviewer_note, `türetildi: ${parentId} (açık karar 25)`].filter(Boolean).join('; ');
    outRows.push(MANIFEST_FIELDS.map((f) => (f === 'file' ? newRel : f === 'reviewer_note' ? note : row[f])));
    assets.push({ asset_id: row.asset_id, file: newRel, sha256: h });
  }
  if (rows.length) writeFileSync(join(dir, MANIFEST_FILE), toCsv(outRows));

  // --- müzik/SFX
  const mediaFiles: Record<string, string> = {};
  for (const m of opts.media) mediaFiles[m] = copyVerified(join(pMedia, m), join(mdir, m), undefined, m);

  const info: DerivedInfo = {
    schema: DERIVED_SCHEMA,
    created_at: nowIso(),
    parent: { id: parentId, channel: parent.channel },
    parent_gates: {
      G2: parent.gates.G2!.files,
      G3: parent.gates.G3!.files,
      G4_at: parent.gates.G4!.approved_at,
      G5_at: parent.gates.G5!.approved_at,
    },
    words: { from: a, to: b, cut_start: cut.start, cut_end: cut.end, text: slice.map((w) => w.w).join(' ') },
    narration: { source: pw.words.audio, source_sha256: g3Rec, file: sliceRel, sha256: sliceSha },
    words_sha256: wordsSha,
    assets,
    media: mediaFiles,
  };
  writeJson(join(dir, DERIVED_FILE), info);

  const s = newState({ id, channel: parent.channel, title: opts.title ?? `${parent.title} — Short`, format: DERIVED_FORMAT, stage: DERIVED_START_STAGE });
  s.parent = { id: parentId, channel: parent.channel };
  addEvent(s, 'derived', `${parentId} kelime ${a}–${b} (${cut.start}–${cut.end} sn); aşama 4–14 ebeveynden; G2/G3 feragati kullanıcının açık isteğiyle (cs gate waive)`);
  saveState(cfg, s);
  return s;
}

/**
 * Türetilmiş prodüksiyonda G2/G3 feragati (kullanıcının açık isteğiyle). Kayıt bir kapı kaydıdır (`waiver` alanı dolu);
 * derived.json'a (G3'te ayrıca words.json ve anlatım dilimine) bağlanır. Ebeveynin aynı kapısı geçerli olmalı.
 */
export function waiveDerivedGate(cfg: Config, id: string, gate: GateId, reason: string, by: string): State {
  if (!reason.trim()) fail('Feragat için gerekçe gerekir.');
  if (gate !== 'G2' && gate !== 'G3') fail('Türetilmiş prodüksiyonda yalnız G2 ve G3 feragat edilir.');
  const s = loadState(cfg, id);
  if (!s.parent) fail(`${gate} feragati yalnız türetilmiş (cs derive) prodüksiyonda; ${id} türetilmiş değil.`);
  if (s.gates[gate]) fail(`${gate} kaydı zaten var.`);
  if (gate === 'G3' && !s.gates.G2) fail('Önce G2 feragati gerekir.');
  const dir = productionDir(cfg, s.channel, s.id);
  const infoAbs = join(dir, DERIVED_FILE);
  if (!existsSync(infoAbs)) fail(`${DERIVED_FILE} yok.`);
  const info = readJson<DerivedInfo>(infoAbs);
  const problems = derivedParentProblems(cfg, s, gate, info);
  const files: Record<string, string> = { [DERIVED_FILE]: sha256FileSync(infoAbs) };
  if (gate === 'G3') {
    const wr = loadWords(dir);
    if (!wr.words) problems.push(...wr.problems);
    else {
      const wordsSha = sha256FileSync(join(dir, 'words.json'));
      if (wordsSha !== info.words_sha256) problems.push('words.json derived.json\'daki sha256 ile eşleşmiyor');
      if (wr.words.audio !== info.narration.file || wr.words.audio_sha256 !== info.narration.sha256) problems.push('words.json anlatım dilimini göstermiyor');
      const sliceAbs = join(mediaProductionDir(requireMediaDir(cfg), s.channel, s.id), info.narration.file);
      if (!existsSync(sliceAbs)) problems.push(`anlatım dilimi yok: ${info.narration.file}`);
      else if (sha256FileSync(sliceAbs) !== info.narration.sha256) problems.push(`anlatım dilimi değişmiş: ${info.narration.file}`);
      files['words.json'] = wordsSha;
      files[`media:${info.narration.file}`] = info.narration.sha256;
    }
  }
  if (problems.length) fail(`${gate} feragati yazılamaz:\n  - ${problems.join('\n  - ')}`);
  const at = nowIso();
  s.gates[gate] = { gate, approved_at: at, approved_by: by, recorded_by: 'EP', files, waiver: reason };
  s.waivers.push({ at, gate, reason, by, applies_to: files });
  addEvent(s, 'waiver', `${gate} türetilmiş (${s.parent.id}): ${reason}`);
  saveState(cfg, s);
  return s;
}
