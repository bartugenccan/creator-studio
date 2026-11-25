import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Config, checkMediaDir, isForbidden, isWithinOrEqual, realpathLoose } from '../src/paths.ts';

const base = (media: string | undefined): Config => ({
  repoRoot: 'C:\\Users\\x\\repo',
  vaultDir: 'C:\\Users\\x\\vault',
  ideasDir: 'C:\\Users\\x\\vault\\icerik\\fikirler',
  mediaDir: media,
});
const identity = (p: string) => p;

test('MEDIA_DIR tanımsızsa durur', () => {
  const r = checkMediaDir(base(undefined), identity);
  assert.equal(r.ok, false);
  assert.match(r.errors[0]!, /tanımsız/);
});

test('yasak yol realpath çağrılmadan reddedilir', () => {
  let calls = 0;
  const spy = (p: string) => {
    calls++;
    return p;
  };
  for (const m of ['D:\\creator-studio-media', 'D:\\creator-studio-media\\x', 'd:\\CREATOR-STUDIO-MEDIA\\sub']) {
    const r = checkMediaDir(base(m), spy);
    assert.equal(r.ok, false, m);
    assert.match(r.errors.join(' '), /yasak/);
  }
  assert.equal(calls, 0);
  assert.throws(() => realpathLoose('D:\\creator-studio-media\\a', spy), /Yasak yol/);
  assert.equal(calls, 0);
});

test('bileşen bazında karşılaştırma: önek eşleşmesi içerme sayılmaz', () => {
  assert.equal(isForbidden('D:\\creator-studio-media2'), false);
  assert.equal(isForbidden('D:\\creator-studio'), false);
  assert.equal(isWithinOrEqual('C:\\Users\\x\\repo2', 'C:\\Users\\x\\repo'), false);
  assert.equal(isWithinOrEqual('C:\\Users\\x\\repo\\a', 'C:\\Users\\x\\repo'), true);
});

test('repo/vault ilişkileri', { skip: process.platform !== 'win32' }, () => {
  const cases: [string, RegExp][] = [
    ['C:\\Users\\x\\repo', /repo ile aynı/],
    ['C:\\Users\\x\\REPO\\media', /repo içinde/],
    ['C:\\Users\\x', /Repo MEDIA_DIR içinde/],
    ['C:\\Users\\x\\vault\\m', /vault içinde/],
  ];
  for (const [m, re] of cases) {
    const r = checkMediaDir(base(m), identity);
    assert.equal(r.ok, false, m);
    assert.match(r.errors.join(' '), re, m);
  }
  assert.equal(checkMediaDir(base('D:\\creator-studio'), identity).ok, true);
});

test('göreli MEDIA_DIR reddedilir', () => {
  const r = checkMediaDir(base('media'), identity);
  assert.equal(r.ok, false);
  assert.match(r.errors.join(' '), /mutlak/);
});
