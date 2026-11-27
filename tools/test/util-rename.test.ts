import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renameWithRetry } from '../src/util.ts';

const err = (code: string) => Object.assign(new Error(code), { code });

test('renameWithRetry: geçici EPERM sonrası başarır', () => {
  let n = 0;
  renameWithRetry('a', 'b', () => {
    n++;
    if (n < 3) throw err('EPERM');
  });
  assert.equal(n, 3);
});

test('renameWithRetry: kalıcı EPERM son denemede fırlatılır', () => {
  let n = 0;
  assert.throws(() => renameWithRetry('a', 'b', () => { n++; throw err('EPERM'); }, 3), /EPERM/);
  assert.equal(n, 3);
});

test('renameWithRetry: başka hata hemen fırlatılır', () => {
  let n = 0;
  assert.throws(() => renameWithRetry('a', 'b', () => { n++; throw err('ENOENT'); }), /ENOENT/);
  assert.equal(n, 1);
});
