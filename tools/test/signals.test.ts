/** cs qc signals: ADVISORY görüntü sinyalleri (flash-1f, freeze, frame0-weak). Sentetik girdi + ffmpeg ile üretilen kısa klipler. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { type FrameStats, analyzeFile, evaluateSignals, SIGNAL_THRESHOLDS } from '../src/signals.ts';

const fps = 30;
const th = { ...SIGNAL_THRESHOLDS };
const stats = (d: number[], std0 = 50): FrameStats => {
  const n = d.length;
  const skip = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) skip[i] = Math.abs(d[i]! - d[i + 1]!) * 0.1; // komşular benzer varsayımı
  return { n, fps, mean0: 100, std0, d: Float64Array.from(d), skip };
};

test('flash-1f: tek karelik sıçrama (iki ardışık büyük adım, atlama farkı küçük) yakalanır; sakin içerik yakalanmaz', () => {
  const calm: number[] = Array.from({ length: 60 }, (_, i) => (i === 0 ? 0 : 0.6));
  assert.equal(evaluateSignals(stats(calm), th).advisory.filter((a) => a.code === 'flash-1f').length, 0);
  const spike = calm.slice();
  spike[30] = 40;
  spike[31] = 40;
  const r = evaluateSignals(stats(spike), th);
  assert.deepEqual(r.advisory.filter((a) => a.code === 'flash-1f').map((a) => a.at), [1]); // 30/30 = 1 sn
});

test('kesim (tek büyük adım, sonrası sakin) flash sayılmaz', () => {
  const d: number[] = Array.from({ length: 60 }, (_, i) => (i === 0 ? 0 : 0.6));
  d[30] = 40; // yalnız giriş adımı büyük; çıkış adımı küçük
  assert.equal(evaluateSignals(stats(d), th).advisory.filter((a) => a.code === 'flash-1f').length, 0);
});

test('freeze: ≥3 sn durağan koşu bildirilir, daha kısası bildirilmez; bastırma bağlamı mesaja yazılır', () => {
  const d: number[] = Array.from({ length: 300 }, (_, i) => (i === 0 ? 0 : 1.5));
  for (let i = 60; i < 60 + 2 * fps; i++) d[i] = 0.05; // 2 sn: bildirilmez
  assert.equal(evaluateSignals(stats(d), th).advisory.filter((a) => a.code === 'freeze').length, 0);
  for (let i = 150; i < 150 + 4 * fps; i++) d[i] = 0.05; // 4 sn
  const r = evaluateSignals(stats(d), th, [{ interval: { start: 4.5, end: 9.5, duration: 5 }, why: 'planlı duraklama' }]);
  const f = r.advisory.filter((a) => a.code === 'freeze');
  assert.equal(f.length, 1);
  assert.match(f[0]!.message, /planlı duraklama/);
  assert.match(f[0]!.message, /kasıtlı tutuş mu/);
});

test('frame0-weak: tek tonlu kare 0 işaretlenir, normal kare 0 işaretlenmez', () => {
  const d = Array.from({ length: 10 }, (_, i) => (i === 0 ? 0 : 3));
  assert.equal(evaluateSignals(stats(d, 2), th).advisory.some((a) => a.code === 'frame0-weak'), true);
  assert.equal(evaluateSignals(stats(d, 40), th).advisory.some((a) => a.code === 'frame0-weak'), false);
});

const dir = mkdtempSync(join(tmpdir(), 'cs-signals-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const ff = (args: string[]): void => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
};

test('ffmpeg ile üretilmiş klip: hareket + 1 kare beyaz parlama + 4 sn donma bulunur', async () => {
  // 3 sn hareketli, 1 kare beyaz (kare 45 = 1.5 sn), sonra 4 sn donuk son kare
  const moving = join(dir, 'moving.mp4');
  ff(['-f', 'lavfi', '-i', 'testsrc2=size=320x568:rate=30:duration=3', '-vf', "drawbox=enable='eq(n,45)':x=0:y=0:w=iw:h=ih:color=white:t=fill", '-pix_fmt', 'yuv420p', moving]);
  const still = join(dir, 'still.mp4');
  ff(['-i', moving, '-vf', 'trim=start_frame=89:end_frame=90,loop=loop=119:size=1,setpts=N/30/TB', '-pix_fmt', 'yuv420p', '-r', '30', still]);
  const list = join(dir, 'list.txt');
  const full = join(dir, 'full.mp4');
  ff(['-i', moving, '-i', still, '-filter_complex', '[0:v][1:v]concat=n=2:v=1[v]', '-map', '[v]', '-pix_fmt', 'yuv420p', '-r', '30', full]);
  void list;
  const r = await analyzeFile(full, { fps: 30, width: 320, height: 568 });
  const codes = r.advisory.map((a) => a.code);
  assert.ok(codes.includes('flash-1f'), `flash bulunamadı: ${JSON.stringify(r.advisory)}`);
  assert.ok(codes.includes('freeze'), `freeze bulunamadı: ${JSON.stringify(r.advisory)}`);
  const fl = r.advisory.find((a) => a.code === 'flash-1f')!;
  assert.ok(Math.abs(fl.at! - 1.5) < 0.1, `flash zamanı ${fl.at}`);
  assert.ok(r.not_measured.length >= 3);
});
