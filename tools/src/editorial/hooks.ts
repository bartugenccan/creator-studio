/**
 * cs hooks: açılış cümlesi adayları için YARDIMCI sinyal (salt okunur; yalnız stdout).
 * Uyarlama: youtube-agent-skill `hookscore.py` (MIT, bkz. NOTICE.md).
 *
 * Bu bir performans tahmini değildir, kapı değildir ve kazanan seçmez: sözcük kalıplarını sayar; fikri, kanıtı ve
 * görseli göremez. Seçim görevli modelindir ve gerekçesi prodüksiyon dosyasına yazılır.
 *
 * Upstream'den farklar: ağırlıklar kanala göre (Cost & Culture'da "you" ve kayıp kelimeleri sinyale girmez), süre
 * bandı formata göre, yazıyla yazılmış sayılar sayılır, "en zayıf halka" cezası, STRONG/WEAK bandı ve "winner" yok.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { latestScript } from '../checks.ts';
import { formatProfile } from '../formats.ts';
import { type Channel, type Config, isChannel, productionDir } from '../paths.ts';
import { loadState } from '../state.ts';
import { fail, fileExists } from '../util.ts';

export type Fit = 'core' | 'careful' | 'avoid';
export interface Formula {
  id: string;
  name: string;
  origin: 'upstream' | 'creator-studio';
  shape: string;
  fails_when: string;
  fit: Record<Channel, Fit>;
  match: string[];
}

/** Gecikmeli yüklenir: bozuk bir veri dosyası diğer `cs` komutlarını (kapı, yayın) etkilemez. */
let cache: Formula[] | undefined;
export function formulas(): Formula[] {
  cache ??= (JSON.parse(readFileSync(new URL('./hook-formulas.json', import.meta.url), 'utf8')) as { formulas: Formula[] }).formulas;
  return cache;
}

export type Property = 'concreteness' | 'tension' | 'brevity' | 'stakes' | 'address';
export const PROPERTIES: Property[] = ['concreteness', 'tension', 'brevity', 'stakes', 'address'];
const LABEL: Record<Property, string> = { concreteness: 'somutluk', tension: 'merak/çelişki', brevity: 'söylenebilirlik', stakes: 'risk/bedel', address: 'doğrudan hitap' };

export interface Profile {
  /** false = bileşik sayı üretilmez; yalnız özellikler ve uyarılar. */
  composite: boolean;
  /** 0 = ikincil özellik, yalnız bilgi. */
  weights: Record<Property, number>;
  lens: string[];
}

export const PROFILES: Record<Channel, Profile> = {
  'cost-culture': {
    // Sözcük sayımı bu markada soru / "you" cümlelerini sakin bir çelişkinin üstüne koyuyor (CC-009 denemesi): sayı yok.
    composite: false,
    weights: { concreteness: 0.35, tension: 0.4, brevity: 0.25, stakes: 0, address: 0 },
    lens: [
      'Premium editoryal ton: sakin, kesin; bağırma ve abartı yok.',
      'Merak ekonomik bir çelişkiden ya da beklenmedik bir olgudan doğuyor mu?',
      'İddia claim-ledger ile destekli mi; yorum yorum diliyle mi?',
      'Anlatı gerilimi payoff\'a kadar sürüyor mu?',
    ],
  },
  'ai-product-building': {
    composite: true,
    weights: { concreteness: 0.35, tension: 0.2, brevity: 0.2, stakes: 0.15, address: 0.1 },
    lens: [
      'Gerçek bir teknik problem ya da uygulama var mı?',
      'Ölçülebilir bir sonuç gösterilecek mi (kendi ölçümün)?',
      'İzleyici ne öğrenecek; beklenmeyen teknik çıkarım ne?',
      'Gösterilmeyen sonuç ya da abartılı AI iddiası yok.',
    ],
  },
  'anime-in-bits': {
    composite: false,
    weights: { concreteness: 0.4, tension: 0.3, brevity: 0.3, stakes: 0, address: 0 },
    lens: [
      'Name the character and the ability early enough for a new viewer.',
      'Build curiosity from a canonical contrast or mechanic.',
      'Use a specific episode moment to pay off the explanation.',
    ],
  },
};

const VAGUE = new Set('amazing incredible insane crazy huge massive ultimate best powerful secret revolutionary mindblowing unbelievable epic perfect shocking'.split(' '));
const FILLER = new Set('basically actually literally just really very guys hey welcome subscribe'.split(' '));
const NUMBER_WORD = /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|half|double|twice|triple|percent|dozen)\b/gi;
const DIGITS = /\d[\d,.]*/g;
const TENSION = /\b(why|how|what|which|until|before|but|yet|except|only|instead|still|despite|although|whether|nobody|reason|not|isn't|aren't|doesn't|don't|can't|won't)\b/gi;
const CONTRAST: [RegExp, RegExp][] = [
  [/\beasy\b/i, /\bhard\b/i],
  [/\bcheap(er)?\b/i, /\bexpensive\b/i],
  [/\bfree\b/i, /\b(pay|paid|cost|money)\b/i],
  [/\bfirst\b/i, /\bsecond\b/i],
];
const STAKE = /\b(lose|lost|losing|wasting|waste|quit|fail|fails|failed|broke|breaks|cost|costs|risk|stop|never|slow|expensive)\b/gi;
const YOU = /\b(you|your|you're|yourself)\b/gi;
const ABSOLUTE = /\b(never|always|nobody|everyone|no one|secret|guaranteed|every single|exposed|scam)\b/gi;
const FILLER_OPENER = /^\s*(hey|hi|hello|welcome|so[, ]|today|in this video|guys|what'?s up)\b/i;

const clamp = (n: number): number => Math.max(0, Math.min(100, Math.round(n)));
const count = (t: string, re: RegExp): number => (t.match(re) ?? []).length;
export const wordList = (t: string): string[] => t.toLowerCase().replace(/’/g, "'").match(/[a-z0-9$%][a-z0-9'$%,.]*/g)?.map((w) => w.replace(/[.,]+$/, '')) ?? [];
export const firstSentence = (t: string): string => /^[\s\S]*?[.?!](?=\s|$)/.exec(t.trim())?.[0] ?? t.trim();

/** Cümle başında olmayan büyük harfli kelimeler (adlandırılmış şeyler). */
function named(t: string): number {
  const out = new Set<string>();
  for (const s of t.split(/(?<=[.?!])\s+/))
    for (const w of s.split(/\s+/).slice(1)) if (/^[A-Z][\w'-]+/.test(w) && !/^I('|$)/.test(w)) out.add(w.replace(/\W+$/, ''));
  return out.size;
}

export interface HookScore {
  text: string;
  words: number;
  seconds: number;
  properties: Record<Property, number>;
  /** Kanal ağırlıklı ortalama, 0–100; profil bileşik sayı vermiyorsa null. Yardımcı sinyal; performans tahmini değil. */
  signal: number | null;
  formulas: { id: string; name: string; fit: Fit }[];
  flags: string[];
}

export interface ScoreContext {
  channel: Channel;
  short: boolean;
  /** claim-ledger.md metni; rakam kontrolü için. */
  ledger?: string;
}

export const digitsIn = (t: string): string[] => (t.match(DIGITS) ?? []).map((d) => d.replace(/,/g, '').replace(/\.+$/, ''));

export function scoreHook(text: string, ctx: ScoreContext): HookScore {
  const t = text.trim().replace(/’/g, "'");
  if (!t) fail('Boş hook.');
  const w = wordList(t);
  const n = w.length;
  const numbers = count(t, NUMBER_WORD) + digitsIn(t).length;
  const vague = w.filter((x) => VAGUE.has(x));
  const filler = w.filter((x) => FILLER.has(x)).length;
  const opening = wordList(firstSentence(t)).length;

  const concreteness = clamp(34 + Math.min(40, numbers * 18) + Math.min(24, named(t) * 8) - vague.length * 16 - filler * 5);
  const contrast = CONTRAST.filter(([a, b]) => a.test(t) && b.test(t)).length;
  const tension = clamp(24 + (count(t, TENSION) + contrast) * 17 + (t.endsWith('?') ? 18 : 0) - (/\b(because|which means|so that)\b/i.test(t) ? 18 : 0));
  // Short: ilk cümle ~5 sn içinde bitmeli (≤14 kelime). Uzun: upstream'in 9–24 kelime bandı.
  const brevity = ctx.short
    ? clamp(opening <= 14 ? (opening >= 4 ? 100 : 70) : 100 - (opening - 14) * 8)
    : clamp(n >= 9 && n <= 24 ? 100 : n < 9 ? Math.max(30, 100 - (9 - n) * 11) : Math.max(10, 100 - (n - 24) * 7));
  const you = count(t, YOU);
  const stakes = clamp(22 + count(t, STAKE) * 26 + (numbers ? 14 : 0));
  const address = clamp(26 + you * 20 + (new RegExp(YOU.source, 'i').test(t.split(/\s+/).slice(0, 6).join(' ')) ? 30 : 0));
  const properties: Record<Property, number> = { concreteness, tension, brevity, stakes, address };

  const { weights, composite } = PROFILES[ctx.channel];
  const signal = composite ? clamp(PROPERTIES.reduce((s, p) => s + properties[p] * weights[p], 0) / PROPERTIES.reduce((s, p) => s + weights[p], 0)) : null;

  const matched = formulas().map((f) => ({ f, hits: f.match.filter((p) => new RegExp(p, 'i').test(t)).length }))
    .filter((x) => x.hits)
    .sort((a, b) => b.hits - a.hits)
    .map(({ f }) => ({ id: f.id, name: f.name, fit: f.fit[ctx.channel] }));

  const flags: string[] = [];
  if (vague.length) flags.push(`abartılı/belirsiz kelime: ${[...new Set(vague)].join(', ')}`);
  const abs = [...new Set((t.match(ABSOLUTE) ?? []).map((x) => x.toLowerCase()))];
  if (abs.length) flags.push(`mutlak iddia (${abs.join(', ')}): kanıtı yoksa yanıltıcı`);
  if (ctx.channel === 'cost-culture' && you && new RegExp(STAKE.source, 'i').test(t)) flags.push('"you" + kayıp/risk baskısı: Cost & Culture tonuna uymayabilir');
  if (FILLER_OPENER.test(t)) flags.push('boş giriş (selam / "bu videoda"): ilk kelime hikâyeye girmeli');
  if (ctx.short && opening > 14) flags.push(`Short ilk cümlesi uzun: ${opening} kelime`);
  if (ctx.ledger !== undefined) {
    const known = new Set(digitsIn(ctx.ledger));
    const missing = digitsIn(t).filter((d) => !known.has(d));
    if (missing.length) flags.push(`claim-ledger'da aynen bulunamayan rakam: ${missing.join(', ')}`);
  }
  if (count(t, NUMBER_WORD)) flags.push("yazıyla sayı: claim-ledger'daki değerle elle karşılaştır");
  for (const f of matched.filter((x) => x.fit === 'avoid')) flags.push(`"${f.name}" kalıbı bu markada kaçınılır`);

  return { text: t, words: n, seconds: Math.round((n / 150) * 600) / 10, properties, signal, formulas: matched, flags };
}

// ---------- açılış ↔ başlık ↔ payoff ----------

const STOP = new Set('the a an of for to in on and or is are was were be with your you my i this that these those it its how what why when who not but so than then there here their they we our one has have had can will just only more most very from into about as at by do does did if'.split(' '));
export const contentTerms = (t: string): string[] => [...new Set(wordList(t).map((w) => w.replace(/'s$/, '')).filter((w) => w.length > 2 && !STOP.has(w)))];
export const sharedTerms = (a: string, b: string): string[] => {
  const bs = new Set(contentTerms(b));
  return contentTerms(a).filter((x) => bs.has(x));
};

/** Sözcük örtüşmesi yalnız ipucu: sayıların yazılışı ve eş anlamlılar yakalanmaz. Geçti/kaldı vermez. */
export function promiseNotes(title: string, opening: string, ending: string | null): string[] {
  const show = (x: string[]): string => (x.length ? x.join(', ') : 'ortak sözcük yok');
  const out = [`başlık ↔ açılış: ${show(sharedTerms(title, opening))}`];
  if (ending !== null) out.push(`açılış ↔ son bölüm: ${show(sharedTerms(opening, ending))}`);
  out.push('OKU: açılış başlığın vaadini doğruluyor mu? Son bölüm açılışta açılan soruyu açıkça kapatıyor mu?');
  return out;
}

// ---------- adaylar ve komut ----------

// `\b` kullanılmaz: "ı" ASCII kelime karakteri değildir.
export const HOOK_SECTION = /^##\s+Hook adayları(\s|$|\()/i;

export interface Candidates {
  candidates: { id: string; text: string }[];
  selection: string | null;
}

/**
 * story-analysis.md `## Hook adayları` bölümü:
 *   - H1 · the-contradiction · "This steel Rolex Daytona has two prices."
 *   - Seçim: H1 · <gerekçe> · karar: scriptwriter
 */
export function parseCandidates(md: string): Candidates {
  const out: Candidates = { candidates: [], selection: null };
  let inside = false;
  for (const line of md.split(/\r?\n/)) {
    if (/^##\s/.test(line)) {
      inside = HOOK_SECTION.test(line);
      continue;
    }
    if (!inside) continue;
    const sel = /^\s*-\s*(seçim\s*:.*)$/i.exec(line);
    if (sel) {
      out.selection = sel[1]!.trim();
      continue;
    }
    const m = /^\s*-\s*(H\d+)\b.*?["“](.+)["”]\s*$/.exec(line);
    if (m) out.candidates.push({ id: m[1]!, text: m[2]!.trim() });
  }
  return out;
}

export interface HooksOptions {
  id?: string;
  hooks?: string[];
  file?: string;
  channel?: string;
  format?: string;
  title?: string;
}

export function hooksRun(cfg: Config, opts: HooksOptions, log: (l: string) => void): number {
  let channel = opts.channel;
  let format = opts.format;
  let title = opts.title;
  let dir: string | null = null;
  if (opts.id) {
    const s = loadState(cfg, opts.id);
    channel ??= s.channel;
    format ??= s.format;
    title ??= s.title;
    dir = productionDir(cfg, s.channel, s.id);
  }
  if (!channel || !isChannel(channel)) fail(`Kanal gerekli: <id> ya da --channel (geçerli kanal).`);
  const short = formatProfile(channel, format).key === 'short-9x16';

  let selection: string | null = null;
  let items: { id: string; text: string }[] = (opts.hooks ?? []).map((text, i) => ({ id: `H${i + 1}`, text }));
  if (opts.file) {
    if (!existsSync(opts.file)) fail(`Dosya yok: ${opts.file}`);
    const raw = readFileSync(opts.file, 'utf8');
    const parsed = parseCandidates(raw);
    selection = parsed.selection;
    const plain = raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    items = [...items, ...(parsed.candidates.length ? parsed.candidates : plain.map((text, i) => ({ id: `H${items.length + i + 1}`, text })))];
  } else if (!items.length && dir) {
    const sa = join(dir, 'story-analysis.md');
    if (fileExists(sa)) ({ candidates: items, selection } = parseCandidates(readFileSync(sa, 'utf8')));
  }

  let ledger: string | undefined;
  let ending: string | null = null;
  let opening: string | null = null;
  if (dir) {
    const lp = join(dir, 'claim-ledger.md');
    if (fileExists(lp)) ledger = readFileSync(lp, 'utf8');
    const sc = latestScript(dir);
    if (sc) {
      const md = readFileSync(join(dir, sc.file), 'utf8');
      const bodies = sectionBodies(md);
      if (bodies.length) {
        opening = bodies[0]!;
        ending = bodies.at(-1)!;
        items = [...items, { id: `${sc.file} açılışı`, text: firstSentence(opening) }];
      }
    }
  }
  if (!items.length) fail('Aday yok: --hook, --file ya da story-analysis.md "## Hook adayları" bölümü gerekli.');

  log(`kanal: ${channel} · ${short ? 'Short' : 'uzun video'} · yardımcı sinyal (performans tahmini ya da kapı DEĞİL; sıralama yok, giriş sırası)`);
  if (!PROFILES[channel].composite) log('bileşik sayı yok: sözcük sayımı bu markada adayları sıralayamaz; uyarılara ve marka merceğine bak.');
  const weighted = PROPERTIES.filter((p) => PROFILES[channel as Channel].weights[p] > 0);
  for (const it of items) {
    const r = scoreHook(it.text, { channel, short, ...(ledger === undefined ? {} : { ledger }) });
    log('');
    log(`${it.id}  "${r.text}"`);
    log(`  ${r.signal === null ? '' : `sinyal ${r.signal}/100 · `}${r.words} kelime · ~${r.seconds} sn`);
    log(`  ${weighted.map((p) => `${LABEL[p]} ${r.properties[p]}`).join(' · ')}`);
    const info = PROPERTIES.filter((p) => !weighted.includes(p));
    if (info.length) log(`  (ikincil, markada ölçüt değil: ${info.map((p) => `${LABEL[p]} ${r.properties[p]}`).join(' · ')})`);
    log(`  kalıp: ${r.formulas.length ? r.formulas.map((f) => `${f.name} [${f.fit}]`).join(', ') : 'regex eşleşmedi (tek başına sorun değil)'}`);
    for (const f of r.flags) log(`  ! ${f}`);
    if (title) log(`  başlıkla ortak sözcük: ${sharedTerms(title, r.text).join(', ') || 'yok'}`);
  }
  log('');
  if (title && opening) for (const n of promiseNotes(title, opening, ending)) log(n);
  log('Kanal merceği (okuyarak değerlendir):');
  for (const l of PROFILES[channel].lens) log(`  - ${l}`);
  log(selection ? `kayıtlı ${selection}` : 'Seçim kaydı yok: görevli model seçer ve "- Seçim: H<n> · <gerekçe> · karar: <model/rol>" yazar (kullanıcı onayı değildir).');
  return 0;
}

/** `##` bölümlerinin anlatım gövdesi (yorumlar ve [VISUAL] / [SCREEN] notları atılır). */
export function sectionBodies(md: string): string[] {
  const body = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\[[\s\S]*?\]\s*$/gm, '');
  return body
    .split(/^##\s+.*$/m)
    .slice(1)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}
