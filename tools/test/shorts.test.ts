/** cs shorts: şema / K2 / iddia denetimi, new iskeleti, stills (sahte süreç çalıştırıcı; Remotion/ffmpeg çalışmaz). */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import type { Exec, MotionDeps } from '../src/motion.ts';
import { checkShort, claimCodes, shortDir, shortsCheck, shortsNew, shortsStills } from '../src/shorts.ts';
import { type Sandbox, sandbox } from './helpers.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const ID = 'beat-explainers-sewing-machine-001';
const REAL = join(import.meta.dirname, '..', '..', 'productions', 'beat-explainers', ID);
const spec = (): Record<string, any> => JSON.parse(readFileSync(join(REAL, 'short.json'), 'utf8'));
const claims = (): string => readFileSync(join(REAL, 'claims.md'), 'utf8');

function install(s: Sandbox, sp: unknown = spec(), c: string | null = claims()): void {
  const d = shortDir(s.cfg, ID);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, 'short.json'), JSON.stringify(sp));
  if (c !== null) writeFileSync(join(d, 'claims.md'), c);
}

test('gerçek dikiş makinesi short.json temiz', () => {
  const r = checkShort(spec(), claims());
  assert.deepEqual(r, { ok: true, schema: [], k2: [], claims: [] });
});

test('claimCodes yalnız İddialar tablosunu okur', () => {
  const md = '## Kaynaklar\n| S1 | x | y |\n\n## İddialar\n| # | a |\n|---|---|\n| C1 | a |\n| C12 | b |\n\n## Notlar\n| C99 | z |\n';
  assert.deepEqual([...claimCodes(md)].sort(), ['C1', 'C12']);
  assert.equal(claimCodes('# başlık yok').size, 0);
});

test('şema hatası: K2 ve iddia denetimi çalışmaz', () => {
  const s = spec();
  delete s.fps;
  const r = checkShort(s, claims());
  assert.equal(r.ok, false);
  assert.ok(r.schema.length > 0);
  assert.deepEqual(r.k2, []);
});

test('K3: 12 alt parçadan az model reddedilir', () => {
  const s = spec();
  s.model.parts = s.model.parts.slice(0, 5);
  assert.ok(checkShort(s, claims()).schema.some((x) => /12/.test(x)));
});

test('K2: yakın çekimi silinen parça hata verir', () => {
  const s = spec();
  const target = s.parts[0].id;
  for (const x of s.shots) if (x.target === target) x.target = s.parts[1].id; // aralıklar aynı kalır, şema geçer
  const r = checkShort(s, claims());
  assert.equal(r.ok, false);
  assert.ok(r.k2.some((x) => x.includes(target)), r.k2.join('\n'));
});

test('iddia: tabloda olmayan kod ve eksik claims.md', () => {
  const r = checkShort(spec(), claims().replace(/^\| C8 \|.*$/m, ''));
  assert.equal(r.ok, false);
  assert.ok(r.claims.some((x) => x.includes('C8')));
  const n = checkShort(spec(), null);
  assert.ok(n.claims[0]!.includes('claims.md yok'));
});

test('shortsCheck diskten okur; kimlik biçimi denetlenir', () => {
  sb = sandbox();
  install(sb);
  assert.equal(shortsCheck(sb.cfg, ID).ok, true);
  assert.throws(() => shortsCheck(sb!.cfg, 'gaming-x-001'), /biçiminde/);
  assert.throws(() => shortsCheck(sb!.cfg, 'beat-explainers-yok-001'), /short.json yok/);
});

test('shorts new: iskelet yazar, üzerine yazmaz', () => {
  sb = sandbox();
  const id = 'beat-explainers-test-thing-001';
  const files = shortsNew(sb.cfg, id, 'Test');
  assert.equal(files.length, 3);
  for (const f of files) assert.ok(existsSync(f));
  const sk = JSON.parse(readFileSync(join(shortDir(sb.cfg, id), 'short.json'), 'utf8'));
  assert.equal(sk.id, id);
  assert.ok(sk.model.views.front && sk.model.views.threeq && sk.model.views.cutaway);
  assert.ok(readFileSync(files[2]!, 'utf8').includes('export const Scene'));
  assert.throws(() => shortsNew(sb!.cfg, id), /Üzerine yazılmaz/);
});

function fake(): { deps: MotionDeps; calls: string[][] } {
  const calls: string[][] = [];
  const exec: Exec = (bin, args) => {
    calls.push([bin, ...args]);
    if (bin === process.execPath) {
      const [, verb, ...rest] = args;
      if (verb === 'bundle') mkdirSync(rest[rest.indexOf('--out-dir') + 1]!, { recursive: true });
      else if (verb === 'still') writeFileSync(rest[2]!, `png ${readFileSync(rest.find((a) => a.startsWith('--props='))!.slice(8), 'utf8')}`);
    } else if (bin === 'ffmpeg') {
      const out = args[args.length - 1]!;
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, 'sheet');
    }
    return { code: 0, stdout: '', stderr: '' };
  };
  return { deps: { exec, remotionCli: 'remotion-cli.js', remotionDir: join(sb!.cfg.repoRoot, 'remotion') }, calls };
}

test('shorts stills: 3 görünüş + hook, --gl=angle, sheet + stills.json', () => {
  sb = sandbox();
  install(sb);
  const f = fake();
  const r = shortsStills(sb.cfg, ID, f.deps);
  assert.deepEqual(r.files.map((x) => x.name), ['front', 'threeq', 'cutaway', 'hook']);
  const stills = f.calls.filter((c) => c[2] === 'still');
  assert.equal(stills.length, 4);
  for (const c of stills) assert.ok(c.includes('--gl=angle') && c.includes('--frame=0'));
  const front = readFileSync(r.files[0]!.file, 'utf8');
  assert.ok(front.includes('"hud":false') && front.includes('"view":{'));
  assert.ok(readFileSync(r.files[3]!.file, 'utf8').includes('"hud":true'));
  assert.ok(existsSync(r.sheet));
  const j = JSON.parse(readFileSync(join(r.dir, 'stills.json'), 'utf8'));
  assert.equal(j.schema, 'short-stills/1');
  assert.equal(j.files.length, 4);
  assert.ok(!existsSync(join(r.dir, 'front.props.json')));
});

test('shorts stills: model.views eksikse durur; MEDIA_DIR yoksa durur', () => {
  sb = sandbox();
  const s = spec();
  delete s.model.views.cutaway;
  install(sb, s);
  assert.throws(() => shortsStills(sb!.cfg, ID, fake().deps), /cutaway/);
  sb.cleanup();
  sb = sandbox({ media: false });
  install(sb);
  assert.throws(() => shortsStills(sb!.cfg, ID, fake().deps), /MEDIA_DIR/);
});
