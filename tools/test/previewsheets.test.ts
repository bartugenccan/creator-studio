/** cs qc --sheets: sahne başına orta kare, hücre → sahne tablosu, önizleme sha256 bağı. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import type { EditPlan, Scene, Word } from '../src/editplan.ts';
import { ffmpegOk, ffprobe, hasFfmpeg } from '../src/media.ts';
import { type SheetsRecord, previewSheets, sheetCells } from '../src/previewsheets.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { approvedProduction, media, setStage, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const plan = (n: number): EditPlan => ({ scenes: Array.from({ length: n }, (_, i) => ({ id: `s${i + 1}`, words: [i, i], visual: { type: 'color', color: '#000000' } })) }) as unknown as EditPlan;

test('sheetCells: orta kare, son kareye sınırlama, aynı kareye düşen sahne atlanır, 16 hücrede sayfa değişir', () => {
  const timings = [
    { id: 'a', start: 0, end: 2, duration: 2 },
    { id: 'b', start: 2, end: 2.01, duration: 0.01 },
    { id: 'c', start: 2.01, end: 2.02, duration: 0.01 },
    { id: 'd', start: 2.02, end: 9, duration: 6.98 },
  ];
  const cells = sheetCells(plan(4), timings, 150);
  assert.deepEqual(cells.map((c) => [c.scene, c.frame]), [['a', 30], ['b', 60], ['d', 149]], 'c b ile aynı kareye düşer; d son kareye sınırlanır');
  assert.equal(cells[1]!.t, 2);
  assert.equal(cells[0]!.visual, 'color #000000');
  const many = sheetCells(plan(17), Array.from({ length: 17 }, (_, i) => ({ id: `s${i}`, start: i, end: i + 1, duration: 1 })), 17 * 30);
  assert.equal(many[15]!.sheet, 'sheet-01.jpg');
  assert.equal(many[16]!.sheet, 'sheet-02.jpg');
});

test('previewSheets: 20 sahne → 2 sayfa (4×4), sheets.json önizleme sha256\'sına bağlı, sheets.md tablo', { skip: hasFfmpeg() ? false : 'ffmpeg yok', timeout: 120_000 }, () => {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  setStage(sb.cfg, GAMING_ID, 19);
  writeMediaFile(sb.cfg, GAMING_ID, 'audio/raw/take1.wav', 'RIFF test');
  const words: Word[] = Array.from({ length: 20 }, (_, i) => ({ w: `w${i}`, start: i * 0.3, end: i * 0.3 + 0.25 }));
  writeWords(sb.cfg, GAMING_ID, 'audio/raw/take1.wav', words);
  const scenes: Scene[] = words.map((_, i) => ({ id: `s${i + 1}`, words: [i, i], visual: { type: 'color', color: '#101010' } }));
  writePlan(sb.cfg, GAMING_ID, scenes);
  const total = 19 * 0.3 + 0.25 + 0.5;
  const preview = media(sb.cfg, GAMING_ID, 'render/preview.mp4');
  writeMediaFile(sb.cfg, GAMING_ID, 'render/preview.mp4', '');
  ffmpegOk(['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `testsrc=size=640x360:rate=30:duration=${total}`, '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', preview], 'test önizleme');

  const r = previewSheets(sb.cfg, { channel: 'gaming-entertainment', id: GAMING_ID });
  assert.equal(r.record.cells.length, 20);
  assert.equal(r.record.sheets.length, 2);
  assert.deepEqual(readdirSync(r.dir).filter((f) => f.endsWith('.jpg')).sort(), ['sheet-01.jpg', 'sheet-02.jpg']);
  const rec = JSON.parse(readFileSync(media(sb.cfg, GAMING_ID, 'qc/sheets/sheets.json'), 'utf8')) as SheetsRecord;
  assert.equal(rec.sha256, sha256FileSync(preview));
  assert.equal(rec.sheets[0]!.sha256, sha256FileSync(media(sb.cfg, GAMING_ID, 'qc/sheets/sheet-01.jpg')));
  const p = ffprobe(media(sb.cfg, GAMING_ID, 'qc/sheets/sheet-01.jpg')).streams[0]!;
  assert.equal(p.width, 4 * 480 + 3 * 4, '4 sütun × 480 + hücreler arası dolgu');
  const md = readFileSync(media(sb.cfg, GAMING_ID, 'qc/sheets/sheets.md'), 'utf8');
  assert.match(md, /\| 17 \| sheet-02\.jpg \| s17 \| 0:04\.9 \| color #101010 \|/);
  assert.match(md, /G4'e bağlı değildir/);
});
