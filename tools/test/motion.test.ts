/** cs motion render: sahte süreç çalıştırıcıyla overlay PNG dizisi ve küçük resim adayları. Remotion/ffmpeg çalışmaz. */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { writeCaptions } from '../src/captions.ts';
import { loadEditPlan } from '../src/editplan.ts';
import { type Exec, type MotionDeps, type ThumbnailJson, motionRenderOverlay, motionRenderThumbnails, sequenceSha } from '../src/motion.ts';
import { buildOverlayProps } from '../src/overlayprops.ts';
import { productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { CC_ID, type Sandbox, sandbox, write } from './helpers.ts';
import { CH, approvedProduction, media, row, setStage, writeManifest, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const OVERLAY = { file: 'motion/overlay/element-%05d.png', composition: 'TestOverlay' };

interface Fake { deps: MotionDeps; calls: string[][] }

/** Remotion: bundle → klasör, render --sequence → `frames` adet element-NNN.png (Remotion'ın dolgusuyla), still → PNG. ffmpeg → son argüman. */
function fake(frames: number | (() => number)): Fake {
  const calls: string[][] = [];
  const exec: Exec = (bin, args) => {
    calls.push([bin, ...args]);
    if (bin === process.execPath) {
      const [, verb, ...rest] = args;
      if (verb === 'bundle') mkdirSync(rest[rest.indexOf('--out-dir') + 1]!, { recursive: true });
      else if (verb === 'render') {
        const out = rest[2]!;
        const n = typeof frames === 'function' ? frames() : frames;
        for (let i = 0; i < n; i++) writeFileSync(join(out, `element-${String(i).padStart(3, '0')}.png`), `frame ${i}`);
      } else if (verb === 'still') writeFileSync(rest[2]!, `png ${rest[1]} ${readFileSync(rest.find((a) => a.startsWith('--props='))!.slice(8), 'utf8')}`);
      return { code: 0, stdout: '', stderr: '' };
    }
    if (bin === 'ffmpeg') {
      const out = args[args.length - 1]!;
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, `ffmpeg ${args.join(' ').length}`);
      return { code: 0, stdout: '', stderr: '' };
    }
    return { code: 1, stdout: '', stderr: `beklenmeyen ${bin}` };
  };
  return { deps: { exec, remotionCli: 'remotion-cli.js', remotionDir: join(sb!.cfg.repoRoot, 'remotion') }, calls };
}

function overlayProduction(overlay: Record<string, unknown> = OVERLAY): void {
  sb = sandbox();
  approvedProduction(sb.cfg, CC_ID);
  writeMediaFile(sb.cfg, CC_ID, 'audio/raw/take1.wav', 'RIFF test');
  writeWords(sb.cfg, CC_ID);
  writePlan(sb.cfg, CC_ID, [{ id: 's1', words: [0, 9], visual: { type: 'color', color: '#000000' } }], { overlay });
  write(sb.cfg, CH, CC_ID, 'overlay-plan.json', JSON.stringify({ elements: [] }));
  setStage(sb.cfg, CC_ID, 15);
  writeCaptions(sb.cfg, loadState(sb.cfg, CC_ID), {});
}

test('motion render: overlay PNG dizisi desene göre adlandırılır, sha256 ve props kaydı yazılır', () => {
  overlayProduction();
  const s = loadState(sb!.cfg, CC_ID);
  const { frames } = buildOverlayProps(sb!.cfg, s);
  const f = fake(frames);
  const r = motionRenderOverlay(sb!.cfg, s, {}, f.deps);
  const dir = media(sb!.cfg, CC_ID, 'motion/overlay');
  const names = readdirSync(dir).sort();
  assert.equal(names.length, frames);
  assert.equal(names[0], 'element-00000.png');
  assert.equal(names.at(-1), `element-${String(frames - 1).padStart(5, '0')}.png`);
  assert.equal(r.composition, 'TestOverlay');
  const rec = JSON.parse(readFileSync(media(sb!.cfg, CC_ID, 'motion/overlay.render.json'), 'utf8'));
  assert.equal(rec.schema, 'motion-render/1');
  assert.equal(rec.frames, frames);
  assert.equal(rec.sequence_sha256, sequenceSha(dir).sha256);
  assert.equal(rec.props_sha256, sha256FileSync(media(sb!.cfg, CC_ID, 'motion/overlay.props.json')));
  // Bundle bir kez; render çağrısı props dosyasını ve PNG dizisi bayraklarını taşır; geçici klasörler temizlenir.
  const verbs = f.calls.map((c) => c[2]);
  assert.deepEqual(verbs, ['bundle', 'render']);
  assert.ok(f.calls[1]!.includes('--sequence') && f.calls[1]!.includes('--image-format=png') && f.calls[1]!.includes('TestOverlay'));
  assert.ok(!readdirSync(media(sb!.cfg, CC_ID, 'motion')).some((n) => n.includes('.cs-tmp-')));
  assert.ok(!existsSync(join(sb!.cfg.repoRoot, 'remotion', 'out', `.cs-bundle-${process.pid}`)));
});

test('motion render: dolu hedef --replace olmadan durur; eksik kare hedefe dokunmaz', () => {
  overlayProduction();
  const s = loadState(sb!.cfg, CC_ID);
  const { frames } = buildOverlayProps(sb!.cfg, s);
  motionRenderOverlay(sb!.cfg, s, {}, fake(frames).deps);
  const dir = media(sb!.cfg, CC_ID, 'motion/overlay');
  const before = sequenceSha(dir).sha256;
  assert.throws(() => motionRenderOverlay(sb!.cfg, s, {}, fake(frames).deps), /dolu; üzerine yazmak için --replace/);
  assert.throws(() => motionRenderOverlay(sb!.cfg, s, { replace: true }, fake(frames - 5).deps), /props \d+ kare istiyor/);
  assert.equal(sequenceSha(dir).sha256, before, 'başarısız render eski diziyi değiştirmez');
  const r = motionRenderOverlay(sb!.cfg, s, { replace: true, concurrency: 4 }, fake(frames).deps);
  assert.equal(r.frames, frames);
});

test('motion render: kompozisyon yoksa ya da kimlik geçersizse durur; --composition edit-plan alanını geçer', () => {
  overlayProduction({ file: OVERLAY.file });
  const s = loadState(sb!.cfg, CC_ID);
  assert.throws(() => motionRenderOverlay(sb!.cfg, s, {}, fake(1).deps), /Kompozisyon belirtilmemiş/);
  const { frames } = buildOverlayProps(sb!.cfg, s);
  const f = fake(frames);
  assert.equal(motionRenderOverlay(sb!.cfg, s, { composition: 'Other' }, f.deps).composition, 'Other');
  writePlan(sb!.cfg, CC_ID, [{ id: 's1', words: [0, 9], visual: { type: 'color', color: '#000000' } }], { overlay: { file: OVERLAY.file, composition: 'bad id;rm' } });
  assert.match(loadEditPlan(productionDir(sb!.cfg, CH, CC_ID)).problems.join('\n'), /composition Remotion kimliği olmalı/);
});

// ---------- küçük resimler ----------

function thumbProduction(rights = 'VERIFIED'): void {
  sb = sandbox();
  approvedProduction(sb.cfg, CC_ID);
  setStage(sb.cfg, CC_ID, 22);
  const bg = writeMediaFile(sb.cfg, CC_ID, 'assets/SCOPE.mp4', 'scope video');
  writeManifest(sb.cfg, CC_ID, [row(CC_ID, {
    asset_id: 'SCOPE', file: `productions/${CH}/${CC_ID}/assets/SCOPE.mp4`, sha256: sha256FileSync(bg), rights_status: rights,
    ...(rights === 'VERIFIED' ? {} : { verified_by: '', verified_at: '' }),
  })]);
}

function writeThumb(tj: ThumbnailJson): string {
  return write(sb!.cfg, CH, CC_ID, 'thumbnail.json', JSON.stringify(tj, null, 2));
}

const BASE: ThumbnailJson = {
  status: 'selected',
  selected: 'A',
  background: { asset_id: 'SCOPE', time_seconds: 6, ffmpeg_filter: 'crop=1371:771:22:184' },
  size: { width: 1280, height: 720 },
};

test('motion render --thumbnails: seçili ve sha kayıtlı aday korunur, yenisi render edilir ve sha/bayt yazılır', () => {
  thumbProduction();
  writeMediaFile(sb!.cfg, CC_ID, 'render/thumbnail/thumbnail-A.jpg', 'selected A');
  const p = writeThumb({
    ...BASE,
    candidates: [
      { variant: 'A', file: 'render/thumbnail/thumbnail-A.jpg', file_sha256: 'aaa' },
      { variant: 'B', file: 'render/thumbnail/thumbnail-B.jpg', file_sha256: 'bbb', composition: 'CCThumbnail' },
      { variant: 'C', composition: 'CCThumbnail', props: { variant: 'C', textSide: 'right' }, file: 'render/thumbnail/thumbnail-C.jpg' },
    ],
  });
  const f = fake(0);
  const r = motionRenderThumbnails(sb!.cfg, loadState(sb!.cfg, CC_ID), f.deps);
  assert.deepEqual(r.rendered, ['C']);
  assert.deepEqual(r.kept.map((k) => k.variant), ['A', 'B']);
  const tj = JSON.parse(readFileSync(p, 'utf8')) as ThumbnailJson;
  const c = tj.candidates!.find((x) => x.variant === 'C')!;
  assert.equal(c.png, 'render/thumbnail/thumbnail-C.png');
  assert.equal(c.file_sha256, sha256FileSync(media(sb!.cfg, CC_ID, c.file)));
  assert.equal(c.png_sha256, sha256FileSync(media(sb!.cfg, CC_ID, c.png!)));
  assert.ok(c.file_bytes! > 0 && c.png_bytes! > 0);
  assert.equal(tj.candidates![0]!.file_sha256, 'aaa', 'seçili aday değişmez');
  assert.equal(readFileSync(media(sb!.cfg, CC_ID, 'render/thumbnail/thumbnail-A.jpg'), 'utf8'), 'selected A');
  // still props'u adaydan alır; arka plan karesi kırpma + ölçek filtresiyle tek kez çıkarılır.
  assert.match(readFileSync(media(sb!.cfg, CC_ID, c.png!), 'utf8'), /CCThumbnail \{"variant":"C","textSide":"right"\}/);
  const ff = f.calls.filter((x) => x[0] === 'ffmpeg');
  assert.equal(ff.length, 2);
  assert.ok(ff[0]!.includes('crop=1371:771:22:184,scale=1280:720:flags=lanczos'));
  assert.deepEqual(f.calls.filter((x) => x[0] === process.execPath).map((x) => x[2]), ['bundle', 'still']);
});

test('motion render --thumbnails: render edilecek aday yoksa hiçbir süreç çalışmaz (pilot dosyası)', () => {
  thumbProduction();
  writeThumb({ ...BASE, candidates: [{ variant: 'A', file: 'render/thumbnail/thumbnail-A.jpg', file_sha256: 'aaa' }, { variant: 'B', file: 'render/thumbnail/thumbnail-B.jpg', file_sha256: 'bbb' }] });
  const f = fake(0);
  const r = motionRenderThumbnails(sb!.cfg, loadState(sb!.cfg, CC_ID), f.deps);
  assert.deepEqual(r.rendered, []);
  assert.equal(f.calls.length, 0);
});

test('motion render --thumbnails: VERIFIED olmayan arka plan, kompozisyonsuz aday ve diskteki sha\'sız dosya reddedilir', () => {
  thumbProduction('PENDING RIGHTS REVIEW');
  const cand = { variant: 'C', composition: 'CCThumbnail', file: 'render/thumbnail/thumbnail-C.jpg' };
  writeThumb({ ...BASE, status: 'candidates', candidates: [cand] });
  const f = fake(0);
  assert.throws(() => motionRenderThumbnails(sb!.cfg, loadState(sb!.cfg, CC_ID), f.deps), /VERIFIED değil/);
  sb!.cleanup();

  thumbProduction();
  writeThumb({ ...BASE, status: 'candidates', candidates: [{ variant: 'C', file: 'render/thumbnail/thumbnail-C.jpg' }] });
  assert.throws(() => motionRenderThumbnails(sb!.cfg, loadState(sb!.cfg, CC_ID), f.deps), /C: composition yok/);

  writeMediaFile(sb!.cfg, CC_ID, 'render/thumbnail/thumbnail-C.jpg', 'elle yapılmış');
  writeThumb({ ...BASE, status: 'candidates', candidates: [cand] });
  assert.throws(() => motionRenderThumbnails(sb!.cfg, loadState(sb!.cfg, CC_ID), f.deps), /zaten var; üzerine yazılmaz/);
  assert.equal(readFileSync(media(sb!.cfg, CC_ID, 'render/thumbnail/thumbnail-C.jpg'), 'utf8'), 'elle yapılmış');

  writeThumb({ ...BASE, status: 'candidates', candidates: [{ ...cand, variant: 'D', file: '../escape.jpg' }] });
  assert.throws(() => motionRenderThumbnails(sb!.cfg, loadState(sb!.cfg, CC_ID), f.deps), /render\/thumbnail\/<ad>\.jpg olmalı/);
  assert.equal(f.calls.length, 0, 'reddedilen durumda hiçbir süreç çalışmaz');
});

test('overlay-props E3-a: burn_captions yoksa altyazı gömülmez; false boş; yalnız açık true gömer; geçersiz değer hata', () => {
  overlayProduction();
  const s = loadState(sb!.cfg, CC_ID);
  const total = JSON.parse(readFileSync(join(productionDir(sb!.cfg, CH, CC_ID), 'captions.json'), 'utf8')).captions.length as number;
  assert.ok(total > 0, 'fikstür altyazı üretmeli');
  const withPlan = (plan: Record<string, unknown>) => {
    write(sb!.cfg, CH, CC_ID, 'overlay-plan.json', JSON.stringify({ elements: [], ...plan }));
    return buildOverlayProps(sb!.cfg, s);
  };
  assert.equal(withPlan({}).props.captions.length, 0, 'anahtar yok → E3-a, gömülü altyazı yok');
  assert.equal(withPlan({ burn_captions: false }).props.captions.length, 0);
  const on = withPlan({ burn_captions: true });
  assert.equal(on.props.captions.length, total, 'açık true → bütün altyazılar');
  assert.equal(on.hiddenCaptions, 0);
  assert.throws(() => withPlan({ burn_captions: 'yes' }), /true\/false/);
});
