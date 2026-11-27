/**
 * cs keywords <id>: YouTube otomatik tamamlama önerilerinden arama sinyali (pilotta elle yapılan iş).
 *
 * Uç nokta `suggestqueries.google.com/complete/search?ds=yt` **resmi bir API değildir**; biçim değişebilir.
 * Bu yüzden ayrıştırma katıdır: yanıt `[sorgu, [öneri…], …]` değilse komut durur, hiçbir şey uydurulmaz.
 * Otomatik tamamlama hacim, sıra ya da CTR vermez; yalnız bir ifadenin öneri olarak çıkıp çıkmadığını gösterir.
 *
 * Akış: tohumlar (vault fikir başlığı + title-options.md adayları + --seed) → sabit genişletme listesi →
 * gün önbelleği `keywords/<İstanbul-tarihi>.json` (her başarılı istekten sonra atomik yazılır; aynı gün kayıtlı
 * sorgu ağa gitmez, yarıda kalan çalıştırma kaldığı yerden sürer) → `keywords/report.md` + `keywords/summary.json`.
 * Yetkilendirme başlığı yok. `publishing-metadata.md` approved ise ona dokunulmaz (sha'sı G5 paketine bağlı).
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Config, productionDir } from './paths.ts';
import type { Transport } from './publish/http.ts';
import { METADATA_FILE, tagsLength } from './publish/metadata.ts';
import { loadState } from './state.ts';
import { fail, nowIso, todayIstanbul, writeFileAtomic, writeJson } from './util.ts';
import { parseFrontmatter, readIdea } from './vault.ts';

export const SUGGEST_URL = 'https://suggestqueries.google.com/complete/search';
export const KEYWORDS_SCHEMA = 'creator-studio/keywords@1';
export const KEYWORDS_SUMMARY_SCHEMA = 'creator-studio/keywords-summary@1';
export const KEYWORDS_DIR = 'keywords';
export const DEFAULTS = { client: 'firefox', ds: 'yt', hl: 'en', gl: 'US', maxSeeds: 8, maxRequests: 250, delayMs: 300 } as const;
export const TAGS_MAX = 500;

/** Genişletme listesi (tek yer): tohum, tohum + a…z, tohum + vs / is it / how, how + tohum → 31 sorgu. */
export function expansions(seed: string): string[] {
  const az = Array.from({ length: 26 }, (_, i) => `${seed} ${String.fromCharCode(97 + i)}`);
  return [seed, ...az, `${seed} vs`, `${seed} is it`, `${seed} how`, `how ${seed}`];
}

const STOP = new Set(
  'a an the is it its are was be been can could we you i me my our your us of to in on at for from and or but not no what if how why when who does do did doesnt dont isnt really vs versus this that these those with than then just so more most about into feel feels showed show shows think prove need needs real'.split(
    ' ',
  ),
);

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/'s\b/g, '')
    .replace(/'/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

const contentWords = (s: string): string[] => normalize(s).split(' ').filter((w) => w && !STOP.has(w));

/** Küme terimi için atlanan dolgu kelimeleri ("vs", "how" gibi arama kalıpları terim sayılır). */
const TERM_SKIP = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'it']);

/** Başlıktan tohum: içerik kelimelerinin 2 ve 3 kelimelik önekleri. */
export function seedsFromTitle(title: string): string[] {
  const w = contentWords(title);
  const out: string[] = [];
  if (w.length >= 2) out.push(w.slice(0, 2).join(' '));
  if (w.length >= 3) out.push(w.slice(0, 3).join(' '));
  return out;
}

export interface Seed {
  q: string;
  source: string;
}

/** title-options.md: `| T1 | **Başlık** | …` satırları. */
export function titleOptions(md: string): { id: string; title: string }[] {
  const out: { id: string; title: string }[] = [];
  for (const line of md.split(/\r?\n/)) {
    const m = /^\|\s*(T\d+)\s*\|\s*([^|]+?)\s*\|/.exec(line);
    if (m) out.push({ id: m[1]!, title: m[2]!.replace(/\*\*/g, '').trim() });
  }
  return out;
}

export function collectSeeds(input: { explicit: string[]; ideaTitle: string | null; titles: { id: string; title: string }[]; max: number }): Seed[] {
  const seen = new Set<string>();
  const out: Seed[] = [];
  const add = (q: string, source: string): void => {
    const n = normalize(q);
    if (!n || seen.has(n) || out.length >= input.max) return;
    seen.add(n);
    out.push({ q: n, source });
  };
  for (const q of input.explicit) add(q, '--seed');
  if (input.ideaTitle) for (const q of seedsFromTitle(input.ideaTitle)) add(q, 'fikir başlığı');
  for (const t of input.titles) for (const q of seedsFromTitle(t.title)) add(q, `title-options ${t.id}`);
  return out;
}

export interface QueryParams {
  client: string;
  ds: string;
  hl: string;
  gl: string;
}

export interface QueryRecord {
  q: string;
  seed: string;
  params: QueryParams;
  fetched_at: string;
  status: number;
  raw: string;
  suggestions: string[];
}

export interface KeywordsCache {
  schema: string;
  date: string;
  endpoint: string;
  queries: Record<string, QueryRecord>;
}

/** Katı ayrıştırma: dizi; [0] metin; [1] metin dizisi. Aksi halde null. */
export function parseSuggest(text: string): { q: string; suggestions: string[] } | null {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(v) || v.length < 2 || typeof v[0] !== 'string' || !Array.isArray(v[1])) return null;
  if (!v[1].every((x: unknown) => typeof x === 'string')) return null;
  return { q: v[0], suggestions: v[1] as string[] };
}

export function suggestUrl(q: string, p: QueryParams): string {
  return `${SUGGEST_URL}?${new URLSearchParams({ client: p.client, ds: p.ds, hl: p.hl, gl: p.gl, q }).toString()}`;
}

export interface Cluster {
  seed: string;
  term: string;
  /** `<tohum> <terim>` */
  phrase: string;
  /** o terimi taşıyan farklı öneri sayısı */
  count: number;
  examples: string[];
}

/** Tohumdan sonraki ilk kelimeye (dolgu kelimeleri atlanır; "vs" terimdir) göre kümeler; sıklık = farklı öneri sayısı. */
export function clusters(seeds: Seed[], records: QueryRecord[]): Cluster[] {
  const out: Cluster[] = [];
  for (const s of seeds) {
    const sugg = new Set<string>();
    for (const r of records) if (r.seed === s.q) for (const x of r.suggestions) sugg.add(normalize(x));
    const by = new Map<string, Set<string>>();
    for (const x of sugg) {
      if (!x.startsWith(`${s.q} `)) continue;
      const term = normalize(x.slice(s.q.length + 1)).split(' ').find((w) => w && !TERM_SKIP.has(w));
      if (!term) continue;
      if (!by.has(term)) by.set(term, new Set());
      by.get(term)!.add(x);
    }
    for (const [term, set] of by) out.push({ seed: s.q, term, phrase: `${s.q} ${term}`, count: set.size, examples: [...set].sort().slice(0, 5) });
  }
  return out.sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));
}

/** Kelime dizisi içeriyor mu (normalize edilmiş, tam kelime). */
export function containsPhrase(text: string, phrase: string): boolean {
  return ` ${normalize(text)} `.includes(` ${normalize(phrase)} `);
}

/** Etiket önerisi: sıklığa göre açgözlü; toplam tagsLength ≤ 500; `< > ,` içeren yok. */
export function suggestTags(seeds: Seed[], cl: Cluster[], max = TAGS_MAX): string[] {
  const cand: { tag: string; n: number }[] = [];
  const seen = new Set<string>();
  const push = (tag: string, n: number): void => {
    if (seen.has(tag) || /[<>,]/.test(tag)) return;
    seen.add(tag);
    cand.push({ tag, n });
  };
  for (const c of cl) if (c.count >= 2) push(c.phrase, c.count);
  for (const s of seeds) push(s.q, cl.filter((c) => c.seed === s.q).reduce((n, c) => n + c.count, 0));
  cand.sort((a, b) => b.n - a.n || a.tag.length - b.tag.length || a.tag.localeCompare(b.tag));
  const out: string[] = [];
  for (const c of cand) if (tagsLength([...out, c.tag]) <= max) out.push(c.tag);
  return out;
}

export interface KeywordsSummary {
  schema: string;
  production: string;
  date: string;
  params: QueryParams;
  seeds: Seed[];
  /** hedeflenen terimler: en sık küme ifadeleri (10. madde analitikle karşılaştırır) */
  targeted_terms: string[];
  suggested_tags: string[];
  tags_length: number;
  queries: number;
}

export interface KeywordsOptions {
  seeds?: string[];
  maxSeeds?: number;
  maxRequests?: number;
  hl?: string;
  gl?: string;
}

export interface KeywordsDeps {
  transport: Transport;
  log: (l: string) => void;
  now?: () => Date;
  sleep?: (ms: number) => Promise<void>;
  delayMs?: number;
}

const defaultSleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const SECTION_PREFIX = '## Önerilen etiketler (cs keywords';

/** `## Önerilen etiketler (cs keywords …)` bölümünü yazar/yeniler; diğer bölümler ve frontmatter aynen kalır. */
export function upsertTagSection(raw: string, date: string, tags: string[]): string {
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const section = [`${SECTION_PREFIX}, ${date})`, '', 'Öneri; frontmatter `tags` değişmedi. Kaynak: `keywords/report.md`.', '', '```text', tags.join(', '), '```', ''].join(nl);
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith(SECTION_PREFIX));
  if (start === -1) return `${raw.replace(/(\r?\n)*$/, '')}${nl}${nl}${section}`;
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end === -1) end = lines.length;
  const before = lines.slice(0, start).join(nl);
  const after = lines.slice(end).join(nl);
  return `${before}${nl}${section}${after ? `${nl}${after}` : ''}`;
}

function renderReport(x: { id: string; date: string; params: QueryParams; seeds: Seed[]; cl: Cluster[]; titles: { id: string; title: string }[]; tags: string[]; targeted: string[]; queries: number; empty: string[]; metaNote: string }): string {
  const top = x.cl.slice(0, 15);
  const out = [
    `# Arama sinyali — ${x.id}`,
    '',
    `- Kaynak: YouTube otomatik tamamlama, \`${SUGGEST_URL}\` (resmi API değil). Parametreler: client=${x.params.client}, ds=${x.params.ds}, hl=${x.params.hl}, gl=${x.params.gl}. Tarih (İstanbul): ${x.date}. Sorgu: ${x.queries}.`,
    `- Ham yanıtlar: \`${KEYWORDS_DIR}/${x.date}.json\` [çalıştırıldı].`,
    '',
    '## Ölçülen / ölçülmeyen',
    '- **Ölçülen:** bir ifadenin otomatik tamamlama önerisi olarak çıkıp çıkmadığı; küme sıklığı = o terimi taşıyan farklı öneri sayısı.',
    '- **Ölçülmeyen:** arama hacmi, sıra, tıklama oranı, izlenme. Bunlar için tahmin yazılmaz. Başlıkların "Arama uyumu" puanını EP verir; bu rapor yalnız kanıttır.',
    '',
    '## Tohumlar',
    '| Tohum | Kaynak |',
    '|---|---|',
    ...x.seeds.map((s) => `| \`${s.q}\` | ${s.source} |`),
    '',
  ];
  if (x.empty.length) out.push(`Öneri çıkmayan sorgular (tohum düzeyinde): ${x.empty.map((q) => `\`${q}\``).join(', ')}.`, '');
  out.push('## Terim kümeleri', '| İfade | Sıklık | Örnek öneriler |', '|---|---|---|');
  for (const c of x.cl) out.push(`| \`${c.phrase}\` | ${c.count} | ${c.examples.join(' · ')} |`);
  if (!x.cl.length) out.push('| — | 0 | öneri yok |');
  out.push('', '## Başlık adayı × önerilen terim (ilk 15 küme)', '| # | Başlık | Eşleşen ifadeler |', '|---|---|---|');
  for (const t of x.titles) {
    const m = top.filter((c) => containsPhrase(t.title, c.phrase)).map((c) => `\`${c.phrase}\` (${c.count})`);
    out.push(`| ${t.id} | ${t.title} | ${m.length ? m.join(' · ') : '—'} |`);
  }
  if (!x.titles.length) out.push('| — | title-options.md yok | — |');
  out.push(
    '',
    '## Etiket önerisi',
    `Toplam ${tagsLength(x.tags)} / ${TAGS_MAX} karakter (YouTube hesabı: virgüller + boşluklu etiketlerin tırnakları).`,
    '',
    '```text',
    x.tags.join(', '),
    '```',
    '',
    `Hedeflenen terimler (summary.json): ${x.targeted.map((t) => `\`${t}\``).join(', ') || '—'}.`,
    '',
    `## publishing-metadata.md`,
    x.metaNote,
    '',
  );
  return out.join('\n');
}

export async function keywordsRun(cfg: Config, id: string, opts: KeywordsOptions, deps: KeywordsDeps): Promise<number> {
  const s = loadState(cfg, id);
  const dir = productionDir(cfg, s.channel, id);
  const now = deps.now?.() ?? new Date();
  const date = todayIstanbul(now);
  const params: QueryParams = { client: DEFAULTS.client, ds: DEFAULTS.ds, hl: opts.hl ?? DEFAULTS.hl, gl: opts.gl ?? DEFAULTS.gl };
  const maxSeeds = opts.maxSeeds ?? DEFAULTS.maxSeeds;
  const maxRequests = opts.maxRequests ?? DEFAULTS.maxRequests;
  if (!Number.isInteger(maxSeeds) || maxSeeds < 1) fail(`--max-seeds geçersiz: ${maxSeeds}`);
  if (!Number.isInteger(maxRequests) || maxRequests < 1) fail(`--max-requests geçersiz: ${maxRequests}`);

  let ideaTitle: string | null = null;
  try {
    ideaTitle = readIdea(cfg, id).fm.title ?? null;
  } catch {
    ideaTitle = s.title || null;
  }
  const toPath = join(dir, 'title-options.md');
  const titles = existsSync(toPath) ? titleOptions(readFileSync(toPath, 'utf8')) : [];
  const seeds = collectSeeds({ explicit: opts.seeds ?? [], ideaTitle, titles, max: maxSeeds });
  if (!seeds.length) fail('Tohum yok: fikir başlığı, title-options.md ya da --seed gerekli.');

  const kdir = join(dir, KEYWORDS_DIR);
  const cachePath = join(kdir, `${date}.json`);
  const cache: KeywordsCache = existsSync(cachePath)
    ? (JSON.parse(readFileSync(cachePath, 'utf8')) as KeywordsCache)
    : { schema: KEYWORDS_SCHEMA, date, endpoint: SUGGEST_URL, queries: {} };
  const key = (q: string): string => `${params.hl}|${params.gl}|${q}`;
  const plan = seeds.flatMap((sd) => expansions(sd.q).map((q) => ({ q, seed: sd.q })));
  const todo = plan.filter((p) => !cache.queries[key(p.q)]);
  if (todo.length > maxRequests) fail(`${todo.length} istek gerekiyor, --max-requests ${maxRequests}. Sorgular kırpılmaz: tohum sayısını azalt (--max-seeds) ya da sınırı yükselt.`);
  deps.log(`tohum ${seeds.length}, sorgu ${plan.length} (önbellekte ${plan.length - todo.length}, ağa ${todo.length})`);

  const sleep = deps.sleep ?? defaultSleep;
  const delay = deps.delayMs ?? DEFAULTS.delayMs;
  for (const [i, p] of todo.entries()) {
    if (i > 0) await sleep(delay);
    const res = await deps.transport({ method: 'GET', url: suggestUrl(p.q, params), headers: { Accept: 'application/json' } });
    if (res.status !== 200) fail(`öneri uç noktası HTTP ${res.status} (sorgu "${p.q}"). Uç nokta resmi değil; biçim ya da erişim değişmiş olabilir. Rapor yazılmadı.`);
    const parsed = parseSuggest(res.text);
    if (!parsed) fail(`öneri yanıtı beklenen biçimde değil (sorgu "${p.q}"): [sorgu, [öneri…]] bekleniyordu. Uç nokta resmi değil, biçim değişmiş olabilir. Rapor yazılmadı.`);
    cache.queries[key(p.q)] = { q: p.q, seed: p.seed, params, fetched_at: nowIso(deps.now?.() ?? new Date()), status: res.status, raw: res.text, suggestions: parsed.suggestions };
    mkdirSync(kdir, { recursive: true });
    writeJson(cachePath, cache);
  }

  const records = plan.map((p) => cache.queries[key(p.q)]!);
  const cl = clusters(seeds, records);
  const tags = suggestTags(seeds, cl);
  const targeted = cl
    .filter((c) => c.count >= 2)
    .slice(0, 15)
    .map((c) => c.phrase);
  const empty = seeds.filter((sd) => !(cache.queries[key(sd.q)]?.suggestions.length)).map((sd) => sd.q);

  let metaNote: string;
  const metaPath = join(dir, METADATA_FILE);
  if (!existsSync(metaPath)) metaNote = `${METADATA_FILE} yok; öneri yalnız bu raporda.`;
  else {
    const raw = readFileSync(metaPath, 'utf8');
    const status = parseFrontmatter<Record<string, unknown>>(raw).data.status;
    if (status === 'approved') {
      metaNote = `${METADATA_FILE} approved; dokunulmadı (sha256'sı G5 paketine bağlı). Öneri yalnız bu raporda.`;
      deps.log(`${METADATA_FILE} approved; dokunulmadı.`);
    } else {
      writeFileAtomic(metaPath, upsertTagSection(raw, date, tags));
      metaNote = `${METADATA_FILE} (${String(status ?? 'durum yok')}): "Önerilen etiketler" bölümü yazıldı; frontmatter \`tags\` ve Description değişmedi.`;
      deps.log(`${METADATA_FILE}: önerilen etiketler bölümü yazıldı.`);
    }
  }

  mkdirSync(kdir, { recursive: true });
  const summary: KeywordsSummary = { schema: KEYWORDS_SUMMARY_SCHEMA, production: id, date, params, seeds, targeted_terms: targeted, suggested_tags: tags, tags_length: tagsLength(tags), queries: plan.length };
  writeJson(join(kdir, 'summary.json'), summary);
  writeFileAtomic(join(kdir, 'report.md'), renderReport({ id, date, params, seeds, cl, titles, tags, targeted, queries: plan.length, empty, metaNote }));
  deps.log(`küme ${cl.length}, etiket ${tags.length} (${tagsLength(tags)}/${TAGS_MAX}) → ${KEYWORDS_DIR}/report.md`);
  return 0;
}
