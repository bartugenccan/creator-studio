/** cs keywords — sahte transport; ağ yok. Sınanan: tohum, genişletme, önbellek/sürdürme, katı ayrıştırma, etiket sınırı, metadata koruması. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { type KeywordsCache, type KeywordsSummary, SUGGEST_URL, collectSeeds, containsPhrase, expansions, keywordsRun, normalize, parseSuggest, seedsFromTitle, suggestTags, titleOptions, upsertTagSection } from '../src/keywords.ts';
import { productionDir } from '../src/paths.ts';
import type { HttpRequest, HttpResponse } from '../src/publish/http.ts';
import { tagsLength } from '../src/publish/metadata.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

const ID = GAMING_ID;
const NOW = new Date('2026-11-27T10:00:00Z');
const TITLES = '| # | Başlık | Arama |\n|---|---|---|\n| T1 | **GTA 6 Trailer vs Reality: Is Leonida Really Alive?** | 5 |\n| T2 | GTA 6\'s NPCs Feel Alive. Can We Prove It? | 4 |\n';

function prod(meta?: string): string {
  approvedProduction(sb!.cfg, ID);
  const dir = productionDir(sb!.cfg, CH, ID);
  writeFileSync(join(dir, 'title-options.md'), TITLES);
  if (meta) writeFileSync(join(dir, 'publishing-metadata.md'), meta);
  return dir;
}

/** Sahte öneri uç noktası: "gta 6 npc…" ve "gta 6 trailer…" sorgularına sabit öneriler. */
function fakeSuggest(opts: { failAt?: number; status?: number; body?: string } = {}) {
  const calls: HttpRequest[] = [];
  const transport = async (req: HttpRequest): Promise<HttpResponse> => {
    calls.push(req);
    if (opts.failAt !== undefined && calls.length === opts.failAt) return { status: opts.status ?? 200, headers: {}, text: opts.body ?? '{"oops":1}' };
    const q = new URL(req.url).searchParams.get('q')!;
    const s: string[] = [];
    if (q.startsWith('gta 6 npcs')) s.push('gta 6 npcs interactions', 'gta 6 npcs ai', 'gta 6 npcs memory');
    if (q.startsWith('gta 6 trailer')) s.push('gta 6 trailer vs gameplay', 'gta 6 trailer vs reality', 'gta 6 trailer reaction');
    if (q === 'gta 6 a') s.push('gta 6 ai npcs', 'gta 6 ai');
    return { status: 200, headers: { 'content-type': 'text/javascript' }, text: JSON.stringify([q, s, [], { 'google:suggestsubtypes': [] }]) };
  };
  return { transport, calls };
}

const deps = (t: ReturnType<typeof fakeSuggest>['transport'], logs: string[] = []) => ({ transport: t, log: (l: string) => logs.push(l), now: () => NOW, sleep: async () => {} });

test('tohum türetme, genişletme ve katı ayrıştırma', () => {
  assert.equal(normalize("GTA 6's NPCs — Feel Alive?"), 'gta 6 npcs feel alive');
  assert.deepEqual(seedsFromTitle("GTA 6's NPCs Feel Alive. Can We Prove It?"), ['gta 6', 'gta 6 npcs']);
  assert.deepEqual(seedsFromTitle('GTA 6 Trailer vs Reality'), ['gta 6', 'gta 6 trailer']);
  const t = titleOptions(TITLES);
  assert.deepEqual(t.map((x) => x.id), ['T1', 'T2']);
  assert.equal(t[0]!.title, 'GTA 6 Trailer vs Reality: Is Leonida Really Alive?');
  const seeds = collectSeeds({ explicit: ['Leonida Map'], ideaTitle: 'What If GTA 6 World', titles: t, max: 8 });
  assert.deepEqual(seeds, [
    { q: 'leonida map', source: '--seed' },
    { q: 'gta 6', source: 'fikir başlığı' },
    { q: 'gta 6 world', source: 'fikir başlığı' },
    { q: 'gta 6 trailer', source: 'title-options T1' },
    { q: 'gta 6 npcs', source: 'title-options T2' },
  ]);
  assert.equal(collectSeeds({ explicit: [], ideaTitle: null, titles: t, max: 2 }).length, 2);
  const e = expansions('x');
  assert.equal(e.length, 31);
  assert.deepEqual([e[0], e[1], e[26], e.at(-1)], ['x', 'x a', 'x z', 'how x']);
  assert.deepEqual(parseSuggest('["q",["a","b"],[]]'), { q: 'q', suggestions: ['a', 'b'] });
  for (const bad of ['{"q":1}', '["q"]', '[1,["a"]]', '["q",[1]]', 'window.google.ac.h(["q",[]])', '']) assert.equal(parseSuggest(bad), null, bad);
  assert.ok(containsPhrase("GTA 6's NPCs Feel Alive", 'gta 6 npcs'));
  assert.ok(!containsPhrase('GTA 6 NPC', 'gta 6 npcs'));
});

test('etiket önerisi ≤500 ve < > , içermez', () => {
  const seeds = [{ q: 'gta 6', source: 't' }];
  const cl = Array.from({ length: 80 }, (_, i) => ({ seed: 'gta 6', term: `term${i}`, phrase: `gta 6 term number ${i}`, count: 100 - i, examples: [] }));
  cl.push({ seed: 'gta 6', term: 'bad', phrase: 'gta 6 <bad>', count: 1000, examples: [] }, { seed: 'gta 6', term: 'c', phrase: 'gta 6 a, b', count: 999, examples: [] });
  const tags = suggestTags(seeds, cl);
  assert.ok(tagsLength(tags) <= 500, String(tagsLength(tags)));
  assert.ok(tags.length > 10);
  assert.ok(!tags.some((t) => /[<>,]/.test(t)));
  assert.equal(tags[0], 'gta 6', 'tohumun sıklığı kümelerinin toplamı');
  assert.equal(tags[1], 'gta 6 term number 0');
});

test('keywords: tam akış — kümeler, başlık eşleşmesi, summary, yetki başlığı yok; aynı gün ikinci çalıştırma ağa gitmez', async () => {
  sb = sandbox();
  const dir = prod();
  const f = fakeSuggest();
  assert.equal(await keywordsRun(sb.cfg, ID, {}, deps(f.transport)), 0);
  // tohumlar: fikir başlığı "Test <id>" (2) + title-options'tan gta 6, gta 6 trailer, gta 6 npcs
  const sum = JSON.parse(readFileSync(join(dir, 'keywords', 'summary.json'), 'utf8')) as KeywordsSummary;
  assert.equal(f.calls.length, sum.queries);
  assert.equal(sum.queries, sum.seeds.length * 31);
  assert.deepEqual(sum.seeds.map((x) => x.q).slice(2), ['gta 6', 'gta 6 trailer', 'gta 6 npcs']);
  for (const c of f.calls) {
    const u = new URL(c.url);
    assert.equal(`${u.origin}${u.pathname}`, SUGGEST_URL);
    assert.equal(u.searchParams.get('ds'), 'yt');
    assert.equal(u.searchParams.get('hl'), 'en');
    assert.equal(u.searchParams.get('gl'), 'US');
    assert.equal(u.searchParams.get('client'), 'firefox');
    assert.ok(!Object.keys(c.headers ?? {}).some((h) => h.toLowerCase() === 'authorization'));
  }
  assert.ok(sum.targeted_terms.includes('gta 6 trailer vs'), sum.targeted_terms.join('|'));
  assert.ok(sum.targeted_terms.includes('gta 6 ai'), 'gta 6 a → gta 6 ai, gta 6 ai npcs');
  assert.ok(!sum.targeted_terms.includes('gta 6 npcs ai'), 'tek önerili küme hedeflenmez (sıklık < 2)');
  assert.ok(sum.tags_length <= 500);
  const cache = JSON.parse(readFileSync(join(dir, 'keywords', '2026-11-27.json'), 'utf8')) as KeywordsCache;
  const rec = Object.values(cache.queries).find((r) => r.q === 'gta 6 trailer vs')!;
  assert.deepEqual(rec.params, { client: 'firefox', ds: 'yt', hl: 'en', gl: 'US' });
  assert.equal(rec.status, 200);
  assert.ok(rec.raw.startsWith('["gta 6 trailer vs"'));
  const md = readFileSync(join(dir, 'keywords', 'report.md'), 'utf8');
  assert.match(md, /\| `gta 6 trailer vs` \| 2 \| gta 6 trailer vs gameplay · gta 6 trailer vs reality \|/);
  assert.match(md, /\| T1 \| GTA 6 Trailer vs Reality: Is Leonida Really Alive\? \| `gta 6 trailer vs` \(2\)/);
  assert.match(md, /\| `gta 6 npcs ai` \| 1 \| gta 6 npcs ai \|/);
  assert.match(md, /Ölçülmeyen:\*\* arama hacmi/);
  assert.match(md, /publishing-metadata\.md yok/);

  const f2 = fakeSuggest();
  assert.equal(await keywordsRun(sb.cfg, ID, {}, deps(f2.transport)), 0);
  assert.equal(f2.calls.length, 0, 'aynı gün kayıtlı sorgular ağa gitmez');
});

test('keywords: yarıda kesilen çalıştırma kaldığı yerden sürer; bozuk biçim ve HTTP 500 rapor yazdırmaz', async () => {
  sb = sandbox();
  const dir = prod();
  const bad = fakeSuggest({ failAt: 1, status: 500 });
  await assert.rejects(keywordsRun(sb.cfg, ID, { seeds: ['gta 6 npcs'], maxSeeds: 1 }, deps(bad.transport)), /HTTP 500/);
  assert.ok(!existsSync(join(dir, 'keywords')), 'ilk istekte hata: hiçbir şey yazılmaz');

  const mid = fakeSuggest({ failAt: 11 });
  await assert.rejects(keywordsRun(sb.cfg, ID, { seeds: ['gta 6 npcs'], maxSeeds: 1 }, deps(mid.transport)), /beklenen biçimde değil/);
  assert.deepEqual(readdirSync(join(dir, 'keywords')), ['2026-11-27.json'], 'yalnız önbellek; rapor ve summary yok');
  const cache = JSON.parse(readFileSync(join(dir, 'keywords', '2026-11-27.json'), 'utf8')) as KeywordsCache;
  assert.equal(Object.keys(cache.queries).length, 10);

  const resume = fakeSuggest();
  assert.equal(await keywordsRun(sb.cfg, ID, { seeds: ['gta 6 npcs'], maxSeeds: 1 }, deps(resume.transport)), 0);
  assert.equal(resume.calls.length, 21, '31 − önbellekteki 10');
  assert.ok(existsSync(join(dir, 'keywords', 'report.md')));
});

test('keywords: --max-requests aşılırsa ağa gitmeden durur', async () => {
  sb = sandbox();
  prod();
  const f = fakeSuggest();
  await assert.rejects(keywordsRun(sb.cfg, ID, { seeds: ['a b', 'c d'], maxSeeds: 2, maxRequests: 40 }, deps(f.transport)), /62 istek gerekiyor, --max-requests 40/);
  assert.equal(f.calls.length, 0);
});

const META = (status: string) => `---\nschema: publishing-metadata/1\nstatus: ${status}\ntags:\n  - keep me\n---\n# Meta\n\n## Description\n\n\`\`\`text\nHello\n\`\`\`\n\n## Notlar\n- not\n`;

test('keywords: approved metadata\'ya dokunulmaz; draft\'ta yalnız öneri bölümü yazılır/yenilenir', async () => {
  sb = sandbox();
  const dir = prod(META('approved'));
  const before = readFileSync(join(dir, 'publishing-metadata.md'), 'utf8');
  await keywordsRun(sb.cfg, ID, { seeds: ['gta 6 npcs'], maxSeeds: 1 }, deps(fakeSuggest().transport));
  assert.equal(readFileSync(join(dir, 'publishing-metadata.md'), 'utf8'), before);
  assert.match(readFileSync(join(dir, 'keywords', 'report.md'), 'utf8'), /approved; dokunulmadı/);

  writeFileSync(join(dir, 'publishing-metadata.md'), META('draft'));
  await keywordsRun(sb.cfg, ID, { seeds: ['gta 6 npcs'], maxSeeds: 1 }, deps(fakeSuggest().transport));
  const after = readFileSync(join(dir, 'publishing-metadata.md'), 'utf8');
  assert.ok(after.startsWith(META('draft').replace(/\n$/, '')), 'frontmatter, Description ve Notlar aynen');
  assert.match(after, /## Önerilen etiketler \(cs keywords, 2026-11-27\)\n[\s\S]*```text\n.*gta 6 npcs.*\n```/);
  // ikinci çalıştırma bölümü çoğaltmaz
  const again = upsertTagSection(after, '2026-11-28', ['x']);
  assert.equal(again.match(/## Önerilen etiketler/g)!.length, 1);
  assert.match(again, /cs keywords, 2026-11-28\)/);
  const mid = upsertTagSection('# a\n\n## Önerilen etiketler (cs keywords, 2026-01-01)\n\nold\n\n## Son\n- z\n', '2026-11-28', ['y']);
  assert.match(mid, /```text\ny\n```\n\n## Son\n- z\n$/);
  assert.ok(!mid.includes('old'));
});
