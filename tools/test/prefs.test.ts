/** cs prefs: kapsam ayrımı, kaynak koruması, model önerisi/performans varsayılan dışı. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { loadConfig } from '../src/paths.ts';
import { PREFS_FILE, PREFS_SCHEMA, type PrefsFile, resolvePrefs, validatePrefs } from '../src/prefs.ts';

const real = (): PrefsFile => JSON.parse(readFileSync(join(loadConfig().repoRoot, PREFS_FILE), 'utf8'));
const ids = (r: { applied: { id: string }[] }): string[] => r.applied.map((e) => e.id);

test('gerçek dosya şemaya uyar', () => {
  assert.deepEqual(validatePrefs(real()), []);
});

test('C&C geri bildirimi cost-culture bağlamında yüklenir, AI kanalında yüklenmez', () => {
  const f = real();
  assert.ok(ids(resolvePrefs(f, { channel: 'cost-culture' })).includes('cc-not-instagram-post'));
  const ai = resolvePrefs(f, { channel: 'ai-product-building' });
  assert.ok(!ids(ai).includes('cc-not-instagram-post'));
  assert.ok(!ids(ai).includes('cc-real-material-first'));
  assert.ok(ids(ai).includes('ai-no-cc-visual-language'));
  assert.ok(ai.skipped.some((s) => s.id === 'cc-not-instagram-post' && /kapsam dışı/.test(s.reason)));
});

test('geri bildirim 2D animasyon yasağına dönüşmez: anlamına gelmeyen alanı taşır, global kapsamda yok', () => {
  const f = real();
  const e = f.entries.find((x) => x.id === 'cc-not-instagram-post');
  assert.ok(e?.not_implied && /yasak DEĞİLDİR/.test(e.not_implied));
  assert.equal(e?.scope.level, 'channel');
  assert.deepEqual(ids(resolvePrefs(f, {})).sort(), ['global-stillness-not-defect', 'narration-first-music-serves-narration']); // kanalsız bağlamda yalnız global
});

test('global kapsam her kanal/formatta yüklenir; kanal kapsamı yalnız kendi kanalında', () => {
  const f = real();
  for (const ctx of [{ channel: 'cost-culture', format: 'narrated-short' }, { channel: 'cost-culture', format: 'long-16x9' }, { channel: 'ai-product-building' }]) {
    assert.ok(ids(resolvePrefs(f, ctx)).includes('narration-first-music-serves-narration'), JSON.stringify(ctx));
  }
  assert.ok(ids(resolvePrefs(f, { channel: 'cost-culture' })).includes('cc-no-launch-film-rules'));
  assert.ok(!ids(resolvePrefs(f, { channel: 'ai-product-building' })).includes('cc-no-launch-film-rules'));
});

test('model önerisi ve performans türü varsayılan olarak yüklenmez, bayrakla görünür', () => {
  const f = real();
  const d = resolvePrefs(f, { channel: 'cost-culture', production: 'cc-rolex-waitlist-001' });
  assert.ok(!ids(d).includes('cc009-v2-no-real-footage-observation'));
  assert.ok(!ids(d).includes('packaging-example-performance'));
  assert.ok(d.skipped.some((s) => s.id === 'cc009-v2-no-real-footage-observation' && /model önerisi/.test(s.reason)));
  assert.ok(d.skipped.some((s) => s.id === 'packaging-example-performance' && /performans/.test(s.reason)));
  const all = resolvePrefs(f, { channel: 'cost-culture', production: 'cc-rolex-waitlist-001' }, { includeSuggestions: true, includePerformance: true });
  assert.ok(ids(all).includes('cc009-v2-no-real-footage-observation'));
  assert.ok(ids(all).includes('packaging-example-performance'));
});

test('dar kapsam önce sıralanır (production > format > channel > global)', () => {
  const f = real();
  const r = resolvePrefs(f, { channel: 'cost-culture', format: 'narrated-short', production: 'cc-rolex-waitlist-001' }, { includeSuggestions: true });
  const levels = r.applied.map((e) => e.scope.level);
  const rank = { production: 0, format: 1, channel: 2, global: 3 } as const;
  assert.deepEqual(levels, [...levels].sort((a, b) => rank[a] - rank[b]));
});

test('kaynak koruması: model kaynağı kullanıcı durumunu alamaz, kullanıcı satırı alıntısız olamaz', () => {
  const bad: PrefsFile = {
    schema: PREFS_SCHEMA,
    entries: [
      { id: 'a', statement: 's', status: 'user-approved', kind: 'aesthetic', scope: { level: 'global' }, source: { type: 'model', date: '2026-12-02' } },
      { id: 'b', statement: 's', status: 'user-feedback', kind: 'aesthetic', scope: { level: 'global' }, source: { type: 'user', date: '2026-12-02' } },
      { id: 'c', statement: 's', status: 'model-suggestion', kind: 'aesthetic', scope: { level: 'channel' }, source: { type: 'user', date: '2026-12-02', quote: 'x' } },
    ],
  };
  const errs = validatePrefs(bad).join('\n');
  assert.match(errs, /a: kullanıcı durumu yalnız kullanıcı kaynağıyla/);
  assert.match(errs, /b: kullanıcı kaynaklı satırda source\.quote/);
  assert.match(errs, /c: channel kapsamı için scope\.channel/);
  assert.match(errs, /c: model-suggestion kaynağı model olmalı/);
});
