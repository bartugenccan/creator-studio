/** Madde 14: Gaming kanal format kiti — registry ↔ types ↔ FORMAT_KIT.md kataloğu tutarlı kalır. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const REPO = join(import.meta.dirname, '..', '..');
const read = (...p: string[]): string => readFileSync(join(REPO, ...p), 'utf8');

/** `REGISTRY` nesnesinin anahtarları (`  Kind: { component: ... }`). */
const registryKinds = (src: string): string[] => {
  const body = src.slice(src.indexOf('REGISTRY'));
  return [...body.matchAll(/^\s+(\w+): \{\s*component:/gm)].map((m) => m[1]!);
};
const unionKinds = (src: string): string[] => {
  const m = /export type ElementKind\s*=([^;]+);/.exec(src);
  assert.ok(m, 'ElementKind birleşimi bulunamadı');
  return [...m[1]!.matchAll(/'(\w+)'/g)].map((x) => x[1]!);
};
/** Katalog tablosu satırları: "| `Kind` | …". */
const catalogueKinds = (md: string): string[] => {
  const start = md.indexOf('## Kind kataloğu');
  assert.ok(start >= 0, 'FORMAT_KIT.md: "## Kind kataloğu" bölümü yok');
  const end = md.indexOf('\n## ', start + 1);
  return [...md.slice(start, end < 0 ? undefined : end).matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]!);
};

const kitRegistry = registryKinds(read('remotion', 'src', 'gaming', 'overlay', 'registry.tsx'));

test('kit registry kind\'ları = kit types ElementKind', () => {
  assert.ok(kitRegistry.length >= 15, `registry ayrıştırılamadı: ${kitRegistry.join(',')}`);
  assert.deepEqual([...kitRegistry].sort(), unionKinds(read('remotion', 'src', 'gaming', 'overlay', 'types.ts')).sort());
});

test('FORMAT_KIT.md kataloğu registry ile birebir aynı (yeni kind kataloğa yazılmadan geçmez)', () => {
  const cat = catalogueKinds(read('channels', 'gaming-entertainment', 'FORMAT_KIT.md'));
  assert.deepEqual([...cat].sort(), [...kitRegistry].sort());
  assert.equal(new Set(cat).size, cat.length, 'katalogda tekrar eden satır');
});

test('kit, pilotun tüm kind\'larını kapsar (pilot dosyaları değişmeden kalır)', () => {
  const pilot = registryKinds(read('remotion', 'src', 'productions', 'gaming-gta6-living-world-001', 'registry.tsx'));
  assert.ok(pilot.length > 0);
  for (const k of pilot) assert.ok(kitRegistry.includes(k), k);
});

test('kit kompozisyonları kayıtlı ve Root.tsx içe aktarıyor', () => {
  const comps = read('remotion', 'src', 'gaming', 'compositions.tsx');
  for (const id of ['GamingOverlay', 'GamingOverlayPreview', 'GamingThumbnail', 'GamingThumbnailPreview']) {
    assert.match(comps, new RegExp(`id="${id}"`), id);
  }
  assert.match(read('remotion', 'src', 'Root.tsx'), /<GamingCompositions \/>/);
});
