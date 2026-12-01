// Cost & Culture yerleşim ve yazı tipi ölçümü (P2b). Her kompozisyonun BÜTÜN karelerini `ccProbe: true` ile
// render eder, tarayıcı günlüğünü toplar ve şunları denetler:
//   - yazı tipleri render başında gerçekten yüklendi ([cc-fonts] ok; yoksa render zaten iptal olur)
//   - her blok örneğinde [data-cc-tok] öğelerinin yerleşim kutusu, font ailesi ve stili bütün karelerde aynı
// Kullanım (remotion/ içinden):  node scripts/cc-layout-probe.mjs <publicDir> <rapor.json> [--props <props.json>] <CompId...>
// `[cc-probe2]` satırları (C.3-8, 2026-11-30) ek olarak token başına yazı boyu, renk, opaklık, metin ve taşma bilgisini
// taşır; rapor `tokens[]` (ilk yerleşim + ilk görünür kare) ve `meta` (surface, onMedia) alanlarıyla genişler.
// `cs qc visual` bu raporu okur (tools/src/visualqc.ts). Eski alanlar ve çıkış kodu kuralı değişmedi.
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const argv = process.argv.slice(2);
const pi = argv.indexOf('--props');
const extraProps = pi >= 0 ? JSON.parse(readFileSync(argv[pi + 1], 'utf8')) : {};
if (pi >= 0) argv.splice(pi, 2);
const [publicDir, reportPath, ...comps] = argv;
if (!publicDir || !reportPath || comps.length === 0) {
  console.error('kullanım: node scripts/cc-layout-probe.mjs <publicDir> <rapor.json> <CompId...>');
  process.exit(2);
}

const work = mkdtempSync(path.join(tmpdir(), 'cc-probe-'));
const serveUrl = await bundle({ entryPoint: path.resolve('src/cost-culture/index.ts'), publicDir, outDir: path.join(work, 'bundle') });
const report = {};
let failed = false;

for (const id of comps) {
  const inputProps = { ...extraProps, ccProbe: true };
  const composition = await selectComposition({ serveUrl, id, inputProps });
  const logs = [];
  await renderMedia({
    serveUrl,
    composition,
    inputProps,
    codec: 'h264',
    scale: 0.25,
    concurrency: 4,
    outputLocation: path.join(work, `${id}.mp4`),
    onBrowserLog: (l) => logs.push(l.text),
    logLevel: 'error',
  });

  const fontsOk = logs.some((t) => t.includes('[cc-fonts] ok'));
  const groups = new Map();
  const detail = new Map();
  for (const t of logs) {
    const d = t.match(/^\[cc-probe2\] (\d+) (\S+) (\S+) (\{.*\})$/);
    if (d) {
      const [, frame, block, key, json] = d;
      const name = `${block} ${key}`;
      const j = JSON.parse(json);
      const fr = Number(frame);
      const g = detail.get(name) ?? { meta: j.m, tokens: [] };
      j.t.forEach((tk, i) => {
        const cur = g.tokens[i];
        const visible = tk.o > 0.01;
        if (!cur) g.tokens[i] = { box: tk.b, size: tk.s, color: tk.c, bg: tk.g ?? null, text: tk.x, overflow: tk.v, firstVisible: visible ? fr : null };
        else {
          if (tk.v) cur.overflow = true;
          if (visible && (cur.firstVisible === null || fr < cur.firstVisible)) cur.firstVisible = fr;
        }
      });
      detail.set(name, g);
      continue;
    }
    const m = t.match(/\[cc-probe\] (\d+) (\S+) (\S+) (.*) \| (.*)$/);
    if (!m) continue;
    const [, frame, block, key, sig, fam] = m;
    const name = `${block} ${key}`;
    const g = groups.get(name) ?? { frames: new Set(), variants: new Map() };
    g.frames.add(Number(frame));
    const v = `${sig} | ${fam}`;
    if (!g.variants.has(v)) g.variants.set(v, Number(frame));
    groups.set(name, g);
  }
  const blocks = [...groups].map(([name, g]) => {
    const [sig = '', fam = ''] = [...g.variants.keys()][0].split(' | ');
    return {
      block: name,
      frames: g.frames.size,
      first: Math.min(...g.frames),
      last: Math.max(...g.frames),
      tokens: sig.split(';').filter(Boolean).length,
      families: [...new Set(fam.split(';').filter(Boolean))],
      layoutVariants: g.variants.size,
      ...(detail.has(name) ? { meta: detail.get(name).meta, tokensDetail: detail.get(name).tokens } : {}),
      ...(g.variants.size > 1 ? { changes: [...g.variants].slice(0, 3).map(([v, f]) => ({ firstFrame: f, signature: v })) } : {}),
    };
  });
  const shifted = blocks.filter((b) => b.layoutVariants > 1);
  const empty = blocks.filter((b) => b.tokens === 0);
  if (!fontsOk || shifted.length || empty.length || blocks.length === 0) failed = true;
  report[id] = { durationInFrames: composition.durationInFrames, fontsOk, blockInstances: blocks.length, shifted: shifted.length, blocks };
  console.log(`${id}: yazı tipleri ${fontsOk ? 'ok' : 'YOK'} · ${blocks.length} blok örneği · yerleşimi değişen ${shifted.length}${empty.length ? ` · ölçülemeyen ${empty.length}` : ''}`);
  for (const b of shifted) console.log(`  KAYMA ${b.block}: ${b.layoutVariants} farklı yerleşim`);
}

writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
rmSync(work, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
