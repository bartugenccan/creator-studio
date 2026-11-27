/**
 * cs asset add (açık karar 4 ve 14, 2026-11-25).
 *
 * Kullanıcının kendisinin edindiği bir dosyayı var olan bir manifest satırına bağlar: dosyayı bu
 * prodüksiyonun MEDIA_DIR assets/ klasörüne kopyalar, sha256'yı hesaplar, satırın file / sha256 /
 * acquisition_method / acquisition_evidence alanlarını doldurur. İndirme yapmaz. Claude ve cs YouTube'dan
 * indirmez (YouTube ToS [resmi]). Tek istisna `user-downloaded-youtube-cc`: kullanıcının kendisinin
 * indirdiği, yükleyicinin serbest kullanım lisansı verdiği kayıt (kullanıcı kararı, 2026-11-25; açık
 * karar 19). Kanıtta video URL'si ve lisans metni zorunlu.
 *
 * Hak durumu:
 * - Kullanıcının verdiği dosya (`user-provided`, `own-capture`; açık karar 18 ve 21): satır yoksa cs onu
 *   kendisi açar (gameplay-researcher kaynak/hak değerlendirmesi yazmaz). `user_provided` satır
 *   `VERIFIED`, `verified_by=user` olur; satır satır sorulmaz.
 * - Diğer her yöntem: rights_status'a dokunulmaz. VERIFIED'a geçiş ayrıdır ve kullanıcının o satır için
 *   açık onayını ister.
 */
import { constants, copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, isAbsolute, join } from 'node:path';
import { parseCsv, toCsv } from './csv.ts';
import { DERIVED_CLIP_METHOD, MANIFEST_FIELDS, MANIFEST_FILE, type ManifestRow, OWN_CAPTURE_METHOD, readManifest } from './manifest.ts';
import { type Config, FORBIDDEN_MEDIA, isForbidden, isWithinOrEqual, mediaProductionDir, productionDir, realpathLoose, requireMediaDir } from './paths.ts';
import { addEvent, saveState, type State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, writeFileAtomic } from './util.ts';

/** İzinli edinme yolları. Hepsi dosyanın hak sahibinden ya da lisans veren kaynaktan doğrudan geldiğini anlatır. */
export const ACQUISITION_METHODS = [
  'publisher-press-kit', // yayıncının resmi medya / basın kiti sayfasından, sayfanın koşullarına uygun indirme
  'uploader-original', // video sahibinin (yükleyenin) doğrudan gönderdiği özgün dosya + yazılı teyit
  'rights-holder-provided', // hak sahibinin yazılı izinle verdiği dosya
  'stock-license-download', // lisanslı stok sitesinden, lisans alındıktan sonra indirme
  // Kullanıcı kararı 2026-11-25 (açık karar 19): yükleyicinin CC / "free to use" lisansı verdiği YouTube
  // kaydını kullanıcı kendisi indirir. Claude ve cs indirmez. Kanıt: video URL'si + lisans metni.
  'user-downloaded-youtube-cc',
  // Açık karar 21 (2026-11-25): kullanıcının hazırlayıp verdiği dosya; hak sorumluluğu kullanıcıda.
  // Claude ve cs yine indirmez. Kanıt: kullanıcının dosyayı nereden aldığına dair kısa not.
  'user-provided',
  // Açık karar 18 (2026-11-25): kullanıcının kendi oynadığı oyunun kaydı (OBS, docs/setup-windows.md § OBS).
  // Yayıncının video politikası yine geçerlidir; hak durumu kuralı user-provided ile aynıdır (açık karar 21).
  // Kanıt: `oyun: <ad, platform>` + `kayıt: <tarih, araç>`.
  OWN_CAPTURE_METHOD,
] as const;
export type AcquisitionMethod = (typeof ACQUISITION_METHODS)[number];

/** Kullanıcının verdiği dosya (açık karar 18 ve 21): satırı cs açar, `user_provided` satır VERIFIED (verified_by=user) olur. */
export const USER_METHODS: readonly string[] = ['user-provided', OWN_CAPTURE_METHOD];

const ASSET_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const EXT_RE = /^\.[a-z0-9]{1,5}$/;

export interface AssetAddOptions {
  asset: string;
  from: string;
  method: string;
  evidence: string;
  /** Yeni satırın source_title'ı (yalnız user-provided / own-capture satırı cs açarken); varsayılan kaynak dosya adı. */
  title?: string;
}

export interface AssetAddResult {
  asset_id: string;
  file: string;
  sha256: string;
  /** Hedef dosya aynı içerikle zaten vardı; kopyalanmadı. */
  unchanged: boolean;
  /** Satırı bu komut açtı (user-provided / own-capture). */
  created: boolean;
  rights_status: string;
}

export function addAsset(cfg: Config, s: State, opts: AssetAddOptions): AssetAddResult {
  const { asset, method } = opts;
  const evidence = opts.evidence.trim();
  if (!ASSET_ID_RE.test(asset)) fail(`asset_id geçersiz: '${asset}'`);
  if (!(ACQUISITION_METHODS as readonly string[]).includes(method)) {
    fail(`--method '${method}' geçersiz (${ACQUISITION_METHODS.join(' | ')}). YouTube'dan indirme yalnız user-downloaded-youtube-cc ile, kullanıcının indirdiği lisanslı kayıt için kabul edilir.`);
  }
  if (!evidence) fail('--evidence zorunlu: edinme kanıtı (ör. yazılı teyidin tarihi ve yeri, lisans numarası, basın kiti sayfası).');
  if (method === 'user-downloaded-youtube-cc') {
    if (!/https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{11}/.test(evidence)) {
      fail("user-downloaded-youtube-cc: --evidence YouTube video URL'si içermeli (https://www.youtube.com/watch?v=...).");
    }
    if (!/(lisans|license)\s*:/i.test(evidence)) {
      fail('user-downloaded-youtube-cc: --evidence yükleyicinin lisans metnini ya da yerini içermeli ("lisans: ...").');
    }
  }

  if (method === OWN_CAPTURE_METHOD) {
    if (!/(oyun|game)\s*:/i.test(evidence)) fail('own-capture: --evidence oyunu ve platformu içermeli ("oyun: <ad, platform>").');
    if (!/(kayıt|kayit|recorded)\s*:/i.test(evidence)) fail('own-capture: --evidence kayıt tarihini ve aracını içermeli ("kayıt: <tarih, araç>").');
  }

  // Kaynak: önce sözcüksel, sonra gerçek yol denetimi. Yasak yol fs'e dokunulmadan reddedilir.
  if (!isAbsolute(opts.from)) fail(`--from mutlak yol olmalı: ${opts.from}`);
  if (isForbidden(opts.from)) fail(`Kaynak yasak yolda: ${FORBIDDEN_MEDIA} ve altı kullanılamaz.`);
  const media = requireMediaDir(cfg);
  const src = realpathLoose(opts.from);
  if (isForbidden(src)) fail(`Kaynağın gerçek yolu yasak yolda: ${src}`);
  if (!fileExists(src) || !statSync(src).isFile()) fail(`Kaynak dosya yok: ${opts.from}`);
  if (isWithinOrEqual(src, realpathLoose(cfg.repoRoot))) fail('Kaynak repo içinde olamaz (medya repoya girmez).');
  if (isWithinOrEqual(src, realpathLoose(cfg.vaultDir))) fail('Kaynak vault içinde olamaz.');

  const userMethod = USER_METHODS.includes(method);
  const noRow = `satırı önce gameplay-researcher PENDING RIGHTS REVIEW olarak yazmalı (kullanıcının verdiği dosyada --method ${USER_METHODS.join(' | ')} satırı kendisi açar)`;
  const prodDir = productionDir(cfg, s.channel, s.id);
  const m = readManifest(prodDir);
  if (!m && !userMethod) fail(`${MANIFEST_FILE} yok; ${noRow}.`);
  if (m?.problems.length) fail(`${MANIFEST_FILE} geçersiz:\n  - ${m.problems.join('\n  - ')}`);
  const existing = m?.rows.get(asset);
  if (!existing && !userMethod) fail(`${asset} manifest'te yok; ${noRow}.`);
  const created = !existing;
  const row: ManifestRow = existing ?? {
    ...(Object.fromEntries(MANIFEST_FIELDS.map((f) => [f, ''])) as ManifestRow),
    asset_id: asset,
    source_type: 'user_provided',
    source_title: (opts.title ?? '').trim() || basename(opts.from),
    rights_status: 'PENDING RIGHTS REVIEW',
  };
  if (row.rights_status === 'REJECTED') fail(`${asset} REJECTED; dosya eklenmez.`);
  if (row.acquisition_method === DERIVED_CLIP_METHOD) fail(`${asset} cs footage cut ile türetilmiş; dosyası değiştirilmez (yeni kesim yeni satır).`);
  if (method === OWN_CAPTURE_METHOD && row.source_type !== 'user_provided') {
    fail(`own-capture: ${asset} satırının source_type'ı user_provided olmalı (şu an '${row.source_type}'; açık karar 18 ve 21).`);
  }
  if (row.rights_status === 'VERIFIED') {
    fail(`${asset} VERIFIED; onaylı satırın dosyası değiştirilemez. Yeni dosya yeni bir satır ve yeni onay ister.`);
  }

  const ext = extname(src).toLowerCase();
  if (!EXT_RE.test(ext)) fail(`Dosya uzantısı tanınmıyor: '${ext}'`);
  const assetsDir = join(mediaProductionDir(media, s.channel, s.id), 'assets');
  if (isWithinOrEqual(src, assetsDir)) fail('Kaynak zaten bu prodüksiyonun assets/ klasöründe; edinilen özgün dosyayı gösterin.');
  const dest = join(assetsDir, `${asset}${ext}`);
  const rel = `productions/${s.channel}/${s.id}/assets/${asset}${ext}`;
  const srcSha = sha256FileSync(src);

  let unchanged = false;
  if (fileExists(dest)) {
    if (sha256FileSync(dest) !== srcSha) fail(`${rel} zaten var ve içeriği farklı; üzerine yazılmaz.`);
    unchanged = true;
  } else {
    mkdirSync(assetsDir, { recursive: true });
    copyFileSync(src, dest, constants.COPYFILE_EXCL);
  }
  const destSha = sha256FileSync(dest);
  if (destSha !== srcSha) fail(`Kopya doğrulanamadı (sha256 farklı): ${rel}`);

  // Manifest: yalnız bu satırın edinme alanları (açık karar 21'de hak alanları da) değişir; başlık sırası ve
  // diğer hücreler korunur. Satır yoksa (user-provided / own-capture) sona eklenir.
  const set: Record<string, string> = { file: rel, sha256: destSha, acquisition_method: method, acquisition_evidence: evidence };
  const verify = userMethod && row.source_type === 'user_provided';
  if (verify) {
    Object.assign(set, { rights_status: 'VERIFIED', verified_by: 'user', verified_at: nowIso() });
    if (!row.reviewer_note) set.reviewer_note = 'açık karar 21';
  }
  const p = join(prodDir, MANIFEST_FILE);
  const table = m ? parseCsv(readFileSync(p, 'utf8')) : [[...MANIFEST_FIELDS] as string[]];
  const header = table[0]!.map((h) => h.trim());
  if (created) {
    const full: Record<string, string> = { ...row, ...set };
    table.push(header.map((h) => full[h] ?? ''));
  } else {
    let hit = 0;
    for (const r of table.slice(1)) {
      if ((r[header.indexOf('asset_id')] ?? '').trim() !== asset) continue;
      hit++;
      while (r.length < header.length) r.push('');
      for (const [f, v] of Object.entries(set)) r[header.indexOf(f)] = v;
    }
    if (hit !== 1) fail(`${asset} için ${hit} satır bulundu (1 olmalı).`);
  }
  writeFileAtomic(p, toCsv(table));

  const want = verify ? 'VERIFIED' : row.rights_status;
  const after = readManifest(prodDir);
  const a = after?.rows.get(asset);
  if (!after || after.problems.length || !a || a.sha256 !== destSha || a.file !== rel || a.rights_status !== want) {
    fail(`${MANIFEST_FILE} yazıldıktan sonra doğrulanamadı.`);
  }
  const note = [created ? 'satır açıldı' : '', verify ? 'VERIFIED, verified_by=user, açık karar 21' : '', unchanged ? 'dosya zaten vardı' : ''].filter(Boolean).join('; ');
  addEvent(s, 'asset-add', `${asset} ← ${method} · ${rel} · sha256 ${destSha.slice(0, 12)}${note ? ` (${note})` : ''}`);
  saveState(cfg, s);
  return { asset_id: asset, file: rel, sha256: destSha, unchanged, created, rights_status: want };
}
