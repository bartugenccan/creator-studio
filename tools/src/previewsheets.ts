/**
 * cs qc <id> (varsayılan; --no-sheets kapatır): önizlemenin sahne başına kare sayfaları (G4 incelemesi için).
 *
 * Her sahnenin orta karesi (`floor(orta·30)`) tek ffmpeg geçişinde `select` ile seçilir, hücre numarası ve
 * önizleme zamanıyla etiketlenir, 4×4 sayfalara dizilir. Hücre → sahne tablosu `sheets.md`'de, makine okur
 * kayıt `sheets.json`'da; ikisi de önizlemenin sha256'sına bağlıdır. G4'ün hash bağları değişmez: sayfalar
 * kullanıcının ve quality-control ajanının bakış aracıdır, onay girdisi değildir.
 */
import { FORMAT_PROFILES, formatProfile, toFrame } from './formats.ts';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { type EditPlan, type Timing, loadEditPlan, loadWords, sceneTimings } from './editplan.ts';
import { ffmpegOk } from './media.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, toPosix, writeFileAtomic, writeJson } from './util.ts';


/** Windows'ta drawtext için yazı tipi dosyası (fontconfig yoksa gerekli). */
function drawtextFont(): string {
  if (process.platform !== 'win32') return '';
  for (const f of ['consola.ttf', 'arial.ttf']) if (existsSync(`C:/Windows/Fonts/${f}`)) return `fontfile='C\\:/Windows/Fonts/${f}':`;
  return '';
}

export const SHEETS_SCHEMA = 'creator-studio/preview-sheets@1';
export const SHEETS_DIR = 'qc/sheets';
export const SHEET_COLS = 4;
export const SHEET_ROWS = 4;
const CELL_WIDTH = 480;
const FPS = FORMAT_PROFILES['long-16x9'].fps;

export interface SheetCell {
  cell: number;
  scene: string;
  t: number;
  frame: number;
  sheet: string;
  visual: string;
}

export interface SheetsRecord {
  schema: string;
  file: string;
  sha256: string;
  grid: string;
  cells: SheetCell[];
  sheets: { file: string; sha256: string }[];
  created_at: string;
}

const hms = (t: number): string => {
  const s = Math.floor(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.${String(Math.floor((t - s) * 10))}`;
};

function visualLabel(v: EditPlan['scenes'][number]['visual']): string {
  if (v.type === 'clip') return `clip ${String(v.asset_id ?? '?')}`;
  if (v.type === 'own') return `own ${String(v.file ?? '?')}`;
  if (v.type === 'color') return `color ${String(v.color ?? '?')}`;
  return String(v.type);
}

/** Saf: sahne başına orta kare. Kare, video süresini (kare sayısı) aşamaz; aynı kareye düşen sahne tekrar seçilmez. */
export function sheetCells(plan: EditPlan, timings: Timing[], frameCount: number, fps = FPS): SheetCell[] {
  const per = SHEET_COLS * SHEET_ROWS;
  const cells: SheetCell[] = [];
  let last = -1;
  timings.forEach((t, i) => {
    const frame = Math.min(frameCount - 1, Math.floor(((t.start + t.end) / 2) * fps));
    if (frame <= last) return;
    last = frame;
    const cell = cells.length + 1;
    cells.push({ cell, scene: t.id, t: Math.round((frame / fps) * 1000) / 1000, frame, sheet: `sheet-${String(Math.ceil(cell / per)).padStart(2, '0')}.jpg`, visual: visualLabel(plan.scenes[i]!.visual) });
  });
  return cells;
}

export function renderSheetsMd(rec: SheetsRecord): string {
  const out = [
    `# Önizleme kare sayfaları`,
    '',
    `- Dosya: \`${rec.file}\` · sha256 \`${rec.sha256.slice(0, 12)}…\``,
    `- ${rec.cells.length} hücre (sahne başına orta kare), ${rec.sheets.length} sayfa, ızgara ${rec.grid}. Hücre etiketi: \`#hücre zaman\`.`,
    `- Bu sayfalar G4'e bağlı değildir; önizleme değişirse yeniden üretilir.`,
    '',
    '| Hücre | Sayfa | Sahne | Zaman | Görsel |',
    '|---|---|---|---|---|',
    ...rec.cells.map((c) => `| ${c.cell} | ${c.sheet} | ${c.scene} | ${hms(c.t)} | ${c.visual.replace(/\|/g, '\\|')} |`),
    '',
  ];
  return out.join('\n');
}

/** `rel` prodüksiyon medya klasörüne göre (varsayılan render/preview.mp4). */
export function previewSheets(cfg: Config, s: Pick<State, 'channel' | 'id'> & Partial<Pick<State, 'format'>>, rel = 'render/preview.mp4', frameCount?: number): { record: SheetsRecord; dir: string } {
  const relPosix = toPosix(rel);
  if (!relPosix.startsWith('render/') || relPosix.includes('..')) fail(`Kare sayfası yalnız render/ altındaki dosyadan üretilir: ${rel}`);
  const prodMedia = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const file = join(prodMedia, relPosix);
  if (!fileExists(file)) fail(`Önizleme yok: ${relPosix}`);
  const dir = productionDir(cfg, s.channel, s.id);
  const ep = loadEditPlan(dir);
  if (!ep.plan) fail(`edit-plan.json geçersiz:\n- ${ep.problems.join('\n- ')}`);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const t = sceneTimings(ep.plan, wr.words.words);
  if (t.problems.length) fail(`Sahne zamanlaması geçersiz:\n- ${t.problems.join('\n- ')}`);
  const sha256 = sha256FileSync(file);
  const fps = formatProfile(s.channel, s.format).fps;
  const cells = sheetCells(ep.plan, t.timings, frameCount ?? toFrame(t.total, fps), fps);
  if (!cells.length) fail('Seçilecek kare yok.');

  const out = join(prodMedia, SHEETS_DIR);
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) if (/^sheet-\d{2}\.jpg$/.test(f)) rmSync(join(out, f), { force: true });
  const select = cells.map((c) => `eq(n\\,${c.frame})`).join('+');
  const vf = [
    `select='${select}'`,
    `scale=${CELL_WIDTH}:-2`,
    `drawtext=${drawtextFont()}text='#%{eif\\:n+1\\:d} %{pts\\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.7:boxborderw=4`,
    `tile=${SHEET_COLS}x${SHEET_ROWS}:padding=4:color=0x202020`,
  ].join(',');
  ffmpegOk(['-loglevel', 'error', '-y', '-i', file, '-an', '-sn', '-vf', vf, '-fps_mode', 'passthrough', '-q:v', '4', '-start_number', '1', join(out, 'sheet-%02d.jpg')], 'önizleme kare sayfaları');
  const names = readdirSync(out).filter((f) => /^sheet-\d{2}\.jpg$/.test(f)).sort();
  const want = Math.ceil(cells.length / (SHEET_COLS * SHEET_ROWS));
  if (names.length !== want) fail(`sayfa sayısı ${names.length}, beklenen ${want} (hücre ${cells.length}); önizleme edit-plan'dan kısa olabilir.`);
  const record: SheetsRecord = {
    schema: SHEETS_SCHEMA,
    file: relPosix,
    sha256,
    grid: `${SHEET_COLS}x${SHEET_ROWS}`,
    cells,
    sheets: names.map((f) => ({ file: `${SHEETS_DIR}/${f}`, sha256: sha256FileSync(join(out, f)) })),
    created_at: nowIso(),
  };
  writeJson(join(out, 'sheets.json'), record);
  writeFileAtomic(join(out, 'sheets.md'), renderSheetsMd(record));
  return { record, dir: out };
}
