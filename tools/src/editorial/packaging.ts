/**
 * cs packaging: başlık + kapak tek editoryal vaat olarak denetlenir (salt okunur; yalnız stdout).
 * Uyarlama: youtube-agent-skill `title.py` (MIT, bkz. NOTICE.md). Puan yok, kapı yok; `cs publish` bu komutu okumaz.
 * Kapak yalnız brief'tir; görsel üretimi ayrı adımdır (`cs motion render --thumbnails`, VERIFIED arka plan).
 * Kapak metni zorunlu değildir. Uzunluk / kelime eşikleri ikincil kaynaklı sezgilerdir [web], kural değil.
 *
 * Girdi: productions/<kanal>/<id>/packaging.json (biçim: docs/editorial-signals.md); yoksa title-options.md başlıkları;
 * ya da --title / --thumb.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { latestScript } from '../checks.ts';
import { citedClaims, parseLedger } from '../claims.ts';
import { formatProfile } from '../formats.ts';
import { titleOptions } from '../keywords.ts';
import { type Channel, type Config, isChannel, productionDir } from '../paths.ts';
import { loadState } from '../state.ts';
import { fail, fileExists, readJson } from '../util.ts';
import { contentTerms, digitsIn, sectionBodies, sharedTerms } from './hooks.ts';

export const PACKAGING_FILE = 'packaging.json';
export const PACKAGING_SCHEMA = 'creator-studio/packaging@1';
export const PACKAGE_FORMATS = ['long', 'short', 'reel'] as const;
export type PackageFormat = (typeof PACKAGE_FORMATS)[number];

export interface PackageCandidate {
  id: string;
  /** long/short: YouTube başlığı. reel: kapak/caption'ın ilk satırı. */
  title: string;
  /** boş ya da yok = metinsiz kapak (geçerli seçenek) */
  thumbnail_text?: string;
  /** kapak brief'i: konu, kadraj, kaynak görsel, kontrast */
  visual?: string;
  /** görsel başlığa ne ekliyor */
  relation?: string;
  /** tek cümlelik vaat */
  promise?: string;
  /** vaadi ve rakamları taşıyan iddia kimlikleri */
  claims?: string[];
}

export interface Packaging {
  schema: typeof PACKAGING_SCHEMA;
  format?: PackageFormat;
  candidates: PackageCandidate[];
  selected?: { id: string; reason?: string; by?: string };
}

export interface Finding {
  level: 'UYARI' | 'NOT';
  code: string;
  message: string;
}

const VAGUE = new Set('amazing incredible insane crazy huge massive ultimate best powerful secret revolutionary mindblowing epic perfect complete everything shocking things stuff'.split(' '));
const RISK = /\b(secret|never|always|everyone|nobody|guaranteed|exposed|scam|truth|lie|lied|destroyed|will make you|get rich|free money)\b/gi;
const GENERIC = /^(the )?(truth|secret|story|reason|problem) (about|behind|of|with)\b|\byou won'?t believe\b|\bwhat they don'?t\b|\beverything you need\b/i;

export interface CheckContext {
  channel: Channel;
  format: PackageFormat;
  /** claim-ledger.md metni */
  ledger?: string;
  /** en son senaryo metni */
  script?: string;
}

export function checkCandidate(c: PackageCandidate, ctx: CheckContext): Finding[] {
  const out: Finding[] = [];
  const add = (level: Finding['level'], code: string, message: string): void => void out.push({ level, code, message });
  const title = c.title?.trim() ?? '';
  if (!title) return [{ level: 'UYARI', code: 'title', message: 'başlık boş' }];
  const thumb = c.thumbnail_text?.trim() ?? '';
  const len = [...title].length;

  if (ctx.format !== 'reel' && len > 100) add('UYARI', 'length', `${len} karakter; YouTube sınırı 100 [resmi]`);
  else if (ctx.format === 'long' && len > 60) add('NOT', 'length', `${len} karakter; masaüstü aramada ~60'ta kesilebilir [web]`);
  if (len > 40) {
    const head = [...title].slice(0, 40).join('').replace(/\s+\S*$/, '');
    add('NOT', 'mobile', `dar ekranda yaklaşık "${head}…" görünebilir [web]; konu kesilmeden kalıyor mu?`);
  }
  const caps = title.split(/\s+/).filter((w) => w.replace(/[^A-Za-z]/g, '').length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w));
  const capLimit = ctx.channel === 'cost-culture' ? 0 : 2;
  if (caps.length > capLimit) add('UYARI', 'shouting', `büyük harfli kelime: ${caps.join(' ')}${capLimit ? '' : ' (premium editoryal tonda yok; marka/kısaltma ise yok say)'}`);

  const all = `${title} ${thumb}`;
  const vague = [...new Set(all.toLowerCase().match(/[a-z']+/g)?.filter((w) => VAGUE.has(w)) ?? [])];
  if (vague.length) add('UYARI', 'vague', `belirsiz/jenerik kelime: ${vague.join(', ')}`);
  if (GENERIC.test(title)) add('UYARI', 'generic', 'jenerik kalıp: başlık bu videoya özgü değil');
  const risk = [...new Set((all.match(RISK) ?? []).map((x) => x.toLowerCase()))];
  if (risk.length) add('UYARI', 'clickbait', `yanıltıcı çıkarım riski (${risk.join(', ')}): videodaki kanıt bunu karşılıyor mu?`);
  const hasName = title.split(/\s+/).slice(1).some((w) => /^[A-Z][a-z]/.test(w));
  const titleCaseOnly = title.split(/\s+/).every((w) => !/^[a-z]{4,}/.test(w));
  if (!digitsIn(title).length && (!hasName || titleCaseOnly)) add('NOT', 'concrete', 'rakam yok; belirgin bir ad/nesne taşıdığını gözle kontrol et');

  if (thumb) {
    const shared = sharedTerms(thumb, title);
    const sharedNumbers = digitsIn(thumb).filter((d) => digitsIn(title).includes(d));
    const dup = [...new Set([...shared, ...sharedNumbers])];
    if (dup.length) add('UYARI', 'duplicate', `kapak metni başlığı tekrarlıyor: ${dup.join(', ')}`);
    const n = thumb.split(/\s+/).length;
    if (n > 4) add('NOT', 'thumb-length', `kapakta ${n} kelime; küçük boyutta okunuyor mu? [web: kısa metin sezgisi, kural değil]`);
  } else add('NOT', 'thumb-text', 'metinsiz kapak (geçerli); görsel tek başına konuyu taşımalı');

  if (!c.visual?.trim()) add('NOT', 'visual', 'kapak brief\'i yok (konu, kadraj, kaynak görsel, kontrast)');
  if (!c.relation?.trim()) add('NOT', 'relation', 'görselin başlığa ne eklediği yazılmamış');
  if (!c.promise?.trim()) add('NOT', 'promise', 'tek cümlelik vaat yazılmamış');

  if (ctx.ledger !== undefined) {
    const known = new Set(digitsIn(ctx.ledger));
    const missing = digitsIn(all).filter((d) => !known.has(d));
    if (missing.length) add('UYARI', 'unsupported-number', `claim-ledger'da aynen bulunamayan rakam: ${missing.join(', ')}`);
    const ledger = parseLedger(ctx.ledger);
    if (!c.claims?.length) add('NOT', 'claims', 'vaadi taşıyan iddia kimliği yazılmamış');
    for (const id of c.claims ?? []) {
      const e = ledger.get(id);
      if (!e) add('UYARI', 'claim', `${id} claim-ledger'da yok`);
      else if (!e.label || e.label === 'SPECULATION' || !e.sources.length) add('UYARI', 'claim', `${id} desteksiz (etiket ${e.label ?? '—'}, kaynak ${e.sources.length})`);
      else if (e.label === 'INTERPRETATION') add('NOT', 'claim', `${id} yorum (INTERPRETATION): başlık kesinlik iddia etmemeli`);
      if (ctx.script !== undefined && e && !citedClaims(ctx.script, ledger).includes(id)) add('UYARI', 'claim-unused', `${id} senaryoda kullanılmıyor: video bu vaadi karşılamayabilir`);
    }
  }
  // Yalnız anlatım: frontmatter başlığı, H1 ve [SCREEN] / [VISUAL] notları "senaryoda geçiyor" sayılmaz.
  const narration = ctx.script === undefined ? '' : sectionBodies(ctx.script).join(' ');
  if (narration) {
    const spoken = new Set(contentTerms(narration));
    const absent = contentTerms(title).filter((w) => !spoken.has(w) && !/\d/.test(w));
    if (absent.length) add('NOT', 'story', `başlıkta olup anlatımda geçmeyen sözcük: ${absent.join(', ')}; vaat hikâyede var mı?`);
  }
  if (ctx.format === 'short') add('NOT', 'format', 'Short: akışta izleyici çoğu kez ilk kareyi görür [belirsiz]; ilk kare kapak gibi okunmalı');
  if (ctx.format === 'reel') add('NOT', 'format', 'Reel kapağı: profil ızgarası kırpar [belirsiz]; konu ve metin ortada kalsın');
  return out;
}

export interface PackagingOptions {
  id?: string;
  title?: string;
  thumb?: string;
  file?: string;
  channel?: string;
  format?: string;
}

export function packagingRun(cfg: Config, opts: PackagingOptions, log: (l: string) => void): number {
  let channel = opts.channel;
  let dir: string | null = null;
  let ideaFormat: string | undefined;
  if (opts.id) {
    const s = loadState(cfg, opts.id);
    channel ??= s.channel;
    ideaFormat = s.format;
    dir = productionDir(cfg, s.channel, s.id);
  }
  if (!channel || !isChannel(channel)) fail('Kanal gerekli: <id> ya da --channel (geçerli kanal).');

  let pack: Packaging | null = null;
  let candidates: PackageCandidate[] = [];
  let source = '--title';
  if (opts.title) candidates = [{ id: 'T1', title: opts.title, ...(opts.thumb ? { thumbnail_text: opts.thumb } : {}) }];
  else {
    const jsonPath = opts.file ?? (dir ? join(dir, PACKAGING_FILE) : undefined);
    const options = dir ? join(dir, 'title-options.md') : undefined;
    if (jsonPath && fileExists(jsonPath)) {
      pack = readJson<Packaging>(jsonPath);
      if (pack.schema !== PACKAGING_SCHEMA || !Array.isArray(pack.candidates)) fail(`${jsonPath}: schema '${PACKAGING_SCHEMA}' ve candidates[] gerekli.`);
      candidates = pack.candidates;
      source = PACKAGING_FILE;
    } else if (opts.file) fail(`Dosya yok: ${opts.file}`);
    else if (options && existsSync(options)) {
      candidates = titleOptions(readFileSync(options, 'utf8'));
      source = 'title-options.md (yalnız başlık; kapak brief\'i yok)';
    }
  }
  if (!candidates.length) fail(`Aday yok: --title, ${PACKAGING_FILE} ya da title-options.md gerekli.`);

  const wanted = opts.format ?? pack?.format ?? (formatProfile(channel, ideaFormat).key === 'short-9x16' ? 'short' : 'long');
  if (!(PACKAGE_FORMATS as readonly string[]).includes(wanted)) fail(`--format ${PACKAGE_FORMATS.join(' | ')} olmalı: ${wanted}`);
  const ctx: CheckContext = { channel, format: wanted as PackageFormat };
  if (dir) {
    const lp = join(dir, 'claim-ledger.md');
    if (fileExists(lp)) ctx.ledger = readFileSync(lp, 'utf8');
    const sc = latestScript(dir);
    if (sc) ctx.script = readFileSync(join(dir, sc.file), 'utf8');
  }

  log(`kanal: ${channel} · format: ${ctx.format} · kaynak: ${source} · danışma niteliğinde (puan ve kapı yok)`);
  for (const c of candidates) {
    const f = checkCandidate(c, ctx);
    log('');
    log(`${c.id}  "${c.title}"${c.thumbnail_text ? `  | kapak: "${c.thumbnail_text}"` : ''}  (${[...(c.title ?? '')].length} karakter)`);
    for (const x of f) log(`  ${x.level.padEnd(5)} ${x.code.padEnd(18)} ${x.message}`);
  }
  log('');
  log('OKU: başlık ve görsel aynı vaadi farklı yoldan mı veriyor? Video bu vaadi gerçekten karşılıyor mu?');
  const sel = pack?.selected;
  if (!sel) log('Seçim kaydı yok: görevli model selected {id, reason, by} yazar. Yayın onayı yalnız G5\'tir.');
  else {
    log(`kayıtlı seçim: ${sel.id} · ${sel.reason ?? 'gerekçe yok'} · karar: ${sel.by ?? 'belirtilmemiş'}`);
    if (!candidates.some((c) => c.id === sel.id)) log(`UYARI seçilen ${sel.id} adaylar arasında yok`);
    if (!sel.reason || !sel.by) log('UYARI seçim kaydında reason ve by zorunlu');
  }
  return 0;
}
