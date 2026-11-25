import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { boardData, gateStages, parseDecisions, parseGaps, parseTitles, pendingPath, startBoard } from '../src/board.ts';
import { sandbox } from './helpers.ts';

test('board: açık kararlar tablosu türlere ayrılır', () => {
  const md = [
    '## Açık kararlar',
    '| # | Konu | Durum | Ne zaman |',
    '|---|---|---|---|',
    '| 1 | Unlisted | Yetki devri: EP seçti | 2026-11-25 |',
    '| 2 | Logo | **Açık** | Faz 3 |',
    '| 3 | Font | Kullanıcı seçti: F-1 | 2026-11-24 |',
    '| 4 | Diğer | bekliyor | — |',
    '## Sonraki',
    '| 5 | Dışarıda | **Açık** | — |',
  ].join('\n');
  assert.deepEqual(parseDecisions(md).map((d) => [d.n, d.kind]), [[1, 'devir'], [2, 'acik'], [3, 'karar'], [4, 'diger']]);
});

test('board: kanıt boşlukları ve başlık adayları okunur', () => {
  const research = '## Kanıt boşlukları\n- **K2 · CRITICAL** · videolar izlenmedi\n- **M5 · MEDIUM (kapsam)** · ekran dışı yaşam\n- düz satır\n';
  assert.deepEqual(parseGaps(research), [
    { id: 'K2', severity: 'CRITICAL', scope: '', text: 'videolar izlenmedi' },
    { id: 'M5', severity: 'MEDIUM', scope: '(kapsam)', text: 'ekran dışı yaşam' },
  ]);
  const titles = '## Adaylar\n| # | Başlık | a | b | c | d | e | Toplam |\n|---|---|---|---|---|---|---|---|\n| T1 | **Bir** | 1 | 2 | 3 | 4 | 5 | **15** |\n| T2 | İki | 5 | 5 | 5 | 5 | 5 | 25 |\n\nSeçilen çalışma başlığı: T2\n';
  const t = parseTitles(titles);
  assert.equal(t.length, 2);
  assert.deepEqual([t[0]!.title, t[0]!.total, t[0]!.chosen, t[1]!.chosen], ['Bir', 15, false, true]);
  assert.deepEqual(t[1]!.scores, [5, 5, 5, 5, 5]);
});

test('board: kapı aşamaları G1–G5', () => {
  assert.deepEqual(Object.values(gateStages()).sort(), ['G1', 'G2', 'G3', 'G4', 'G5']);
});

test('board: veri boş sandbox\'ta da üretilir, sunucu yazmaz ve yalnız GET kabul eder', async () => {
  const sb = sandbox();
  try {
    mkdirSync(join(sb.cfg.repoRoot, '.cs-local', 'board'), { recursive: true });
    writeFileSync(pendingPath(sb.cfg), JSON.stringify([{ id: 'x', title: 'kart' }]));
    const d = boardData(sb.cfg);
    assert.deepEqual(d.pending, [{ id: 'x', title: 'kart' }]);
    assert.deepEqual(d.productions, []);
    const before = readdirSync(sb.root, { recursive: true }).length;
    const server = startBoard(sb.cfg, 0);
    await new Promise<void>((r) => server.once('listening', () => r()));
    const port = (server.address() as { port: number }).port;
    try {
      const api = await fetch(`http://127.0.0.1:${port}/api/data`);
      assert.equal(api.status, 200);
      assert.equal(((await api.json()) as { pending: unknown[] }).pending.length, 1);
      assert.equal((await fetch(`http://127.0.0.1:${port}/`)).status, 200);
      assert.equal((await fetch(`http://127.0.0.1:${port}/api/data`, { method: 'POST' })).status, 405);
      assert.equal((await fetch(`http://127.0.0.1:${port}/x`)).status, 404);
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
    assert.equal(readdirSync(sb.root, { recursive: true }).length, before);
  } finally {
    sb.cleanup();
  }
});
