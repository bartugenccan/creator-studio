import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_REPO } from '../src/paths.ts';
import { repoExcluded } from '../src/audit.ts';

test('snapshot/audit Remotion bağımlılıklarını ve render çıktısını hash\'lemez', () => {
  for (const p of ['remotion/node_modules/remotion/package.json', 'remotion/node_modules/.remotion/chrome-headless-shell/x', 'remotion/out/blank.mp4']) {
    assert.equal(repoExcluded(p), true, p);
  }
  assert.equal(repoExcluded('remotion/src/Root.tsx'), false);
});

const RM = join(DEFAULT_REPO, 'remotion');

test('remotion/ içinde .env dosyası yok (Remotion bunları bundle\'a alır)', () => {
  for (const f of ['.env', '.env.local']) assert.equal(existsSync(join(RM, f)), false, `remotion/${f} olmamalı`);
});

test('remotion ve @remotion/* paketleri aynı, tam sabitlenmiş sürümde', () => {
  const pkg = JSON.parse(readFileSync(join(RM, 'package.json'), 'utf8')) as Record<string, Record<string, string> | undefined>;
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  const rem = Object.entries(all).filter(([n]) => n === 'remotion' || n.startsWith('@remotion/'));
  assert.ok(rem.length >= 2, 'remotion paketleri bulunamadı');
  const versions = new Set(rem.map(([, v]) => v));
  assert.equal(versions.size, 1, `sürümler farklı: ${JSON.stringify(Object.fromEntries(rem))}`);
  const [v] = [...versions];
  assert.match(v!, /^\d+\.\d+\.\d+$/, `tam sabit sürüm değil: ${v}`);
});

test('video sözleşmesi docs/edit-plan.md ile aynı (1920×1080, 30 fps)', () => {
  const src = readFileSync(join(RM, 'src', 'shared', 'video.ts'), 'utf8');
  assert.match(src, /width:\s*1920/);
  assert.match(src, /height:\s*1080/);
  assert.match(src, /fps:\s*30/);
});

test('gaming token dosyası brand-tokens.json\'ı içe aktarır (değer kopyası yok)', () => {
  const src = readFileSync(join(RM, 'src', 'gaming', 'tokens.ts'), 'utf8');
  assert.match(src, /channels\/gaming-entertainment\/brand-tokens\.json/);
  assert.doesNotMatch(src, /#[0-9A-Fa-f]{6}/, 'tokens.ts içinde sabit renk olmamalı');
});
