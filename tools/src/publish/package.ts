/**
 * G5 yayın paketi (plan §2.8): `cs publish --preview` → publish-package.md + paket kodu (paket hash'inin ilk 8 karakteri).
 * Dosya bayt bayt deterministiktir (zaman damgası yok): aynı girdiler aynı dosyayı ve aynı kodu verir, --preview'ı yeniden
 * çalıştırmak G5'i bozmaz. Girdilerden biri değişirse kod değişir ve G5 geçersizdir.
 */
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gateValid } from '../checks.ts';
import { attributionBlock } from '../manifest.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from '../paths.ts';
import { MEASUREMENTS_FILE } from '../qc.ts';
import { FINAL, PREVIEW } from '../render.ts';
import type { State } from '../state.ts';
import { fail, readJson, sha256FileSync, sha256Text } from '../util.ts';
import { parseFrontmatter } from '../vault.ts';
import { METADATA_FILE, type PublishingMetadata, istanbulTime, lastChapterProblems, readMetadata, scheduleProblems, tagsLength, targetLabel } from './metadata.ts';

export const PACKAGE_FILE = 'publish-package.md';
export const PACKAGE_SCHEMA = 'publish-package/1';
export const THUMBNAIL_FILE = 'thumbnail.json';
/** YouTube küçük resim sınırı [resmi, thumbnails.set: "Maximum file size: 2MB"; kabul edilen: image/jpeg, image/png]. */
export const THUMB_MAX_BYTES = 2 * 1024 * 1024;

export interface YtChannel {
  id: string;
  title: string;
  handle: string;
}

export interface PublishPackage {
  schema: typeof PACKAGE_SCHEMA;
  production: string;
  channel: string;
  fixture: boolean;
  video: { file: string; sha256: string; bytes: number };
  g4_preview_sha256: string;
  metadata: { file: string; sha256: string };
  thumbnail: { file: string; sha256: string; bytes: number; width: number; height: number; variant: string };
  captions: { file: string; sha256: string; language: string; name: string };
  youtube_channel: YtChannel;
  target: { privacy: PublishingMetadata['target_privacy']; publish_at: string | null };
}

/** JPEG SOF işaretinden genişlik/yükseklik. JPEG değilse null. */
export function jpegSize(buf: Uint8Array): { width: number; height: number } | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  const u16 = (i: number) => (buf[i]! << 8) | buf[i + 1]!;
  let i = 2;
  while (i + 3 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const m = buf[i + 1]!;
    if (m === 0xff) {
      i++;
      continue;
    }
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) {
      i += 2;
      continue;
    }
    if (m === 0xd9 || m === 0xda) return null;
    const len = u16(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (i + 8 >= buf.length) return null;
      return { height: u16(i + 5), width: u16(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

/** Dosyanın ilk n baytı (büyük dosyayı belleğe almadan). */
function head(abs: string, n: number): Uint8Array {
  const fd = openSync(abs, 'r');
  try {
    const b = new Uint8Array(n);
    const got = readSync(fd, b, 0, n, 0);
    return b.subarray(0, got);
  } finally {
    closeSync(fd);
  }
}

export function packageHash(pkg: PublishPackage): string {
  return sha256Text(JSON.stringify(pkg));
}

export const codeOf = (sha: string): string => sha.slice(0, 8);

interface ThumbJson {
  status?: string;
  selected?: string;
  size?: { width?: number; height?: number };
  candidates?: { variant: string; file: string; file_sha256: string }[];
}

/**
 * Paketi yerel dosyalardan kurar. Kanal bilgisi dışarıdan gelir: --preview'da channels.list mine=true ile canlı okunur;
 * G5 ve yükleme öncesi yeniden doğrulamada paketteki kayıtlı değer kullanılır (yükleme ayrıca canlı kanalı karşılaştırır).
 */
export function assemblePackage(cfg: Config, s: State, yt: YtChannel, now = new Date()): { pkg?: PublishPackage; meta?: PublishingMetadata; problems: string[] } {
  const problems: string[] = [];
  const dir = productionDir(cfg, s.channel, s.id);
  const media = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);

  // Video: final.mp4 = geçerli G4'ün önizlemesi.
  const g4 = gateValid(cfg, s, 'G4');
  if (!g4.ok) problems.push(...g4.problems);
  const g4Sha = s.gates.G4?.files[`media:${PREVIEW}`] ?? '';
  const finalAbs = join(media, FINAL);
  let videoSha = '';
  let videoBytes = 0;
  if (!existsSync(finalAbs)) problems.push(`${FINAL} yok; önce cs export-final`);
  else {
    videoSha = sha256FileSync(finalAbs);
    videoBytes = statSync(finalAbs).size;
    if (videoSha !== g4Sha) problems.push(`${FINAL} sha256 G4 önizlemesiyle eşleşmiyor`);
  }

  // Metadata.
  const metaAbs = join(dir, METADATA_FILE);
  const { meta, problems: mp } = readMetadata(metaAbs);
  problems.push(...mp.map((p) => `${METADATA_FILE}: ${p}`));
  problems.push(...scheduleProblems(meta.publish_at, now));

  // Son bölüm: video süresi G4'e bağlı ölçümden (yalnız okunur; cs qc yeniden çalıştırılmaz).
  const measAbs = join(media, MEASUREMENTS_FILE);
  if (existsSync(measAbs)) problems.push(...lastChapterProblems(meta.description, readJson<{ duration?: number }>(measAbs).duration).map((p) => `${METADATA_FILE}: ${p}`));

  // Atıf: cs manifest attribution bloğu açıklamada birebir olmalı (plan §2.9).
  const att = attributionBlock(cfg, s);
  if (!att.ok) problems.push(...att.problems.map((p) => `atıf: ${p}`));
  else if (att.text && !meta.description.includes(att.text)) problems.push('atıf: cs manifest attribution bloğu açıklamada birebir yok');

  // Küçük resim: thumbnail.json'da seçili aday.
  const tAbs = join(dir, THUMBNAIL_FILE);
  let thumb: PublishPackage['thumbnail'] = { file: '', sha256: '', bytes: 0, width: 0, height: 0, variant: '' };
  if (!existsSync(tAbs)) problems.push(`${THUMBNAIL_FILE} yok`);
  else {
    const tj = readJson<ThumbJson>(tAbs);
    const cand = tj.candidates?.find((c) => c.variant === tj.selected);
    if (tj.status !== 'selected' || !cand) problems.push(`${THUMBNAIL_FILE}: seçili aday yok (status: ${tj.status ?? '?'})`);
    else {
      const abs = join(media, cand.file);
      if (!existsSync(abs)) problems.push(`küçük resim yok: ${cand.file}`);
      else {
        const sha = sha256FileSync(abs);
        const bytes = statSync(abs).size;
        const dim = jpegSize(head(abs, 65536));
        thumb = { file: `media:${cand.file}`, sha256: sha, bytes, width: dim?.width ?? 0, height: dim?.height ?? 0, variant: cand.variant };
        if (sha !== cand.file_sha256) problems.push(`küçük resim sha256 ${THUMBNAIL_FILE} kaydıyla eşleşmiyor (${cand.file})`);
        if (bytes > THUMB_MAX_BYTES) problems.push(`küçük resim ${bytes} bayt (≤2 MB)`);
        if (!dim) problems.push(`küçük resim JPEG değil ya da boyutu okunamadı: ${cand.file}`);
        else {
          if (dim.width < 640) problems.push(`küçük resim genişliği ${dim.width} (≥640)`);
          if (tj.size && (dim.width !== tj.size.width || dim.height !== tj.size.height)) problems.push(`küçük resim ${dim.width}×${dim.height}; ${THUMBNAIL_FILE} ${tj.size.width}×${tj.size.height} diyor`);
        }
      }
    }
  }

  // Altyazı.
  const capAbs = join(dir, meta.captions.file || '_');
  let capSha = '';
  if (!meta.captions.file || !existsSync(capAbs)) problems.push(`altyazı dosyası yok: ${meta.captions.file || '?'}`);
  else capSha = sha256FileSync(capAbs);

  if (!yt.id || !yt.handle) problems.push('hedef YouTube kanalı doğrulanmadı');
  if (problems.length) return { meta, problems };
  const pkg: PublishPackage = {
    schema: PACKAGE_SCHEMA,
    production: s.id,
    channel: s.channel,
    fixture: s.fixture,
    video: { file: `media:${FINAL}`, sha256: videoSha, bytes: videoBytes },
    g4_preview_sha256: g4Sha,
    metadata: { file: METADATA_FILE, sha256: sha256FileSync(metaAbs) },
    thumbnail: thumb,
    captions: { file: meta.captions.file, sha256: capSha, language: meta.captions.language, name: meta.captions.name },
    youtube_channel: { id: yt.id, title: yt.title, handle: yt.handle },
    target: { privacy: meta.target_privacy, publish_at: meta.publish_at },
  };
  return { pkg, meta, problems };
}

function mb(n: number): string {
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function renderPackageMd(pkg: PublishPackage, meta: PublishingMetadata): string {
  const sha = packageHash(pkg);
  const code = codeOf(sha);
  const t = targetLabel(meta);
  const yn = (b: boolean) => (b ? 'evet' : 'hayır');
  return [
    '---',
    `schema: ${PACKAGE_SCHEMA}`,
    `production: ${pkg.production}`,
    `package_code: "${code}"`,
    `package_sha256: ${sha}`,
    '---',
    '',
    `# Yayın paketi · ${pkg.production}`,
    '',
    `Bu dosyayı \`cs publish ${pkg.production} --preview\` üretir; elle değiştirilmez. Paket kodu yalnız bu içeriğe karşılık gelir: aşağıdaki dosyalardan biri değişirse kod da değişir ve G5 geçersiz olur.`,
    '',
    `**Paket kodu: \`${code}\`**`,
    '',
    'G5\'i ve ardından yüklemeyi yalnız kullanıcı çalıştırır, kendi etkileşimli terminalinde (ajan üzerinden ya da `!` önekiyle çalışmaz):',
    '',
    `    npm run cs -- gate approve G5 ${code}`,
    `    npm run cs -- publish ${pkg.production}`,
    '',
    'G5 geçerliyse `cs publish` başka onay sormadan şunları yapar: private yükler → durumu doğrular → küçük resim, altyazı ve metadata\'yı uygular ve geri okur → G5\'i yeniden doğrular → hedef görünürlük private değilse yayına alır → doğrular.',
    '',
    '## Video',
    `- dosya: \`MEDIA_DIR/productions/${pkg.channel}/${pkg.production}/${pkg.video.file.slice(6)}\``,
    `- sha256: \`${pkg.video.sha256}\``,
    `- boyut: ${pkg.video.bytes} bayt (${mb(pkg.video.bytes)})`,
    `- G4 önizlemesiyle aynı: ${yn(pkg.video.sha256 === pkg.g4_preview_sha256)}`,
    '',
    '## Hedef kanal',
    `- ${pkg.youtube_channel.title} · \`${pkg.youtube_channel.id}\` · ${pkg.youtube_channel.handle}`,
    '- OAuth token\'ının kanalı `channels.list mine=true` ile okundu ve kanal yapılandırmasındaki handle ile eşleşti. Yükleme öncesi yeniden okunur; farklıysa durur.',
    '',
    '## Görünürlük',
    '- yükleme: her zaman `private`',
    `- hedef: ${t.label}`,
    `- yayın zamanı: ${pkg.target.publish_at ? `${istanbulTime(pkg.target.publish_at)} · API'ye ${pkg.target.publish_at}` : '—'}`,
    `- yayına alma sonrası publish_status: \`${t.status}\``,
    ...(pkg.fixture ? ['- FIXTURE prodüksiyon: yayına alma adımı kapalı'] : []),
    '',
    '## Metadata',
    `- dosya: \`${pkg.metadata.file}\` · sha256 \`${pkg.metadata.sha256}\``,
    `- başlık (${[...meta.title].length} karakter): ${meta.title}`,
    `- kategori: ${meta.category_id} · dil: ${meta.default_language} · ses dili: ${meta.default_audio_language}`,
    `- çocuklara özel: ${yn(meta.self_declared_made_for_kids)} · sentetik içerik bildirimi: ${yn(meta.contains_synthetic_media)} · lisans: ${meta.license} · yerleştirme: ${yn(meta.embeddable)}`,
    `- etiketler (${meta.tags.length}, toplam ${tagsLength(meta.tags)} karakter): ${meta.tags.join(', ')}`,
    `- açıklama: ${Buffer.byteLength(meta.description, 'utf8')} bayt`,
    '',
    '```text',
    meta.description,
    '```',
    '',
    '## Küçük resim',
    `- \`${pkg.thumbnail.file.slice(6)}\` (aday ${pkg.thumbnail.variant}) · ${pkg.thumbnail.width}×${pkg.thumbnail.height} · ${pkg.thumbnail.bytes} bayt · sha256 \`${pkg.thumbnail.sha256}\``,
    '',
    '## Altyazı',
    `- \`${pkg.captions.file}\` · ${pkg.captions.language} · ${pkg.captions.name} · sha256 \`${pkg.captions.sha256}\``,
    '',
    '## Paket (makine okunur)',
    'Paket hash\'i bu JSON metninin sha256\'sıdır.',
    '',
    '```json',
    JSON.stringify(pkg),
    '```',
    '',
  ].join('\n');
}

/** publish-package.md → kayıtlı paket; JSON'un hash'i frontmatter'daki değerle tutmalı. */
export function readPackageFile(abs: string): { code: string; sha: string; pkg: PublishPackage } {
  if (!existsSync(abs)) fail(`${PACKAGE_FILE} yok; önce cs publish <id> --preview`);
  const raw = readFileSync(abs, 'utf8');
  const { data, body } = parseFrontmatter<{ package_code?: string; package_sha256?: string }>(raw);
  const m = /## Paket \(makine okunur\)[\s\S]*?```json\n(.*)\n```/.exec(body);
  if (!m) fail(`${PACKAGE_FILE}: makine okunur paket bloğu yok`);
  const json = m[1]!;
  const sha = sha256Text(json);
  if (sha !== data.package_sha256 || codeOf(sha) !== String(data.package_code ?? '')) fail(`${PACKAGE_FILE} elle değiştirilmiş ya da bozuk (hash tutmuyor); cs publish --preview yeniden`);
  return { code: codeOf(sha), sha, pkg: JSON.parse(json) as PublishPackage };
}

export function packageCodeOf(abs: string): string | null {
  try {
    return parseFrontmatter<{ package_code?: string }>(readFileSync(abs, 'utf8')).data.package_code ?? null;
  } catch {
    return null;
  }
}

/**
 * Kayıtlı paketi canlı dosyalardan yeniden kurar ve karşılaştırır (G5 kaydı ve yükleme öncesi).
 * Kanal ağdan okunmaz; paketteki kayıtlı kanal kullanılır.
 */
export function verifyPackage(cfg: Config, s: State, now = new Date()): { pkg: PublishPackage; meta: PublishingMetadata; code: string; sha: string } {
  const stored = readPackageFile(join(productionDir(cfg, s.channel, s.id), PACKAGE_FILE));
  if (stored.pkg.production !== s.id) fail(`${PACKAGE_FILE} başka bir prodüksiyona ait: ${stored.pkg.production}`);
  const live = assemblePackage(cfg, s, stored.pkg.youtube_channel, now);
  if (!live.pkg) fail(`Yayın paketi geçerli değil:\n  - ${live.problems.join('\n  - ')}`);
  const sha = packageHash(live.pkg);
  if (sha !== stored.sha) fail(`Yayın paketi güncel değil (dosyalar ${PACKAGE_FILE} üretildikten sonra değişti). cs publish ${s.id} --preview yeniden çalışmalı; yeni kod için yeni G5 gerekir.`);
  return { pkg: live.pkg, meta: live.meta!, code: stored.code, sha };
}

/** G5 kaydının bağladığı dosyalar (gateValid bunların hash'ini denetler). Kanal ve görünürlük paket + metadata içindedir. */
export function g5Files(cfg: Config, s: State, pkg: PublishPackage): Record<string, string> {
  const dir = productionDir(cfg, s.channel, s.id);
  return {
    [PACKAGE_FILE]: sha256FileSync(join(dir, PACKAGE_FILE)),
    [pkg.metadata.file]: pkg.metadata.sha256,
    [pkg.captions.file]: pkg.captions.sha256,
    [pkg.video.file]: pkg.video.sha256,
    [pkg.thumbnail.file]: pkg.thumbnail.sha256,
  };
}
