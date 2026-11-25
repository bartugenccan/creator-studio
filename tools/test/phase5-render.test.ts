/** Faz 5 (pilot montaj) — sahne çerçeveleme, senaryo hizalı altyazı, overlay doğrulaması ve ffmpeg ile bindirme. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import { buildCues, scriptAlignedWords } from '../src/captions.ts';
import { loadEditPlan } from '../src/editplan.ts';
import { ffmpegOk, hasFfmpeg } from '../src/media.ts';
import { runAudioPost } from '../src/audiopost.ts';
import { LETTERBOX_BAR, countSequence, renderPreview, sceneFilter } from '../src/render.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction, media, row, setStage, writeManifest, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

test('sceneFilter: sabit zoom, push, letterbox, freeze', () => {
  assert.equal(LETTERBOX_BAR, 138);
  const plain = sceneFilter({ type: 'clip', asset_id: 'a', in: 0 }, 30);
  assert.ok(!plain.includes('crop') && !plain.includes('drawbox') && plain.includes('stop_duration=0.2') && plain.endsWith('trim=end_frame=30,setpts=PTS-STARTPTS'));
  const z = sceneFilter({ type: 'clip', asset_id: 'a', in: 0, zoom: 1.25, anchor: 'left', letterbox: true }, 30);
  assert.match(z, /crop=1920\/1\.25:1080\/1\.25:\(iw-ow\)\*0:\(ih-oh\)\*0\.5,scale=1920:1080/);
  assert.equal((z.match(/drawbox/g) ?? []).length, 2);
  assert.ok(z.indexOf('drawbox') > z.indexOf('crop'), 'letterbox zoom sonrası çizilir (çubuklar kırpılmaz)');
  const p = sceneFilter({ type: 'clip', asset_id: 'a', in: 0, push: [1, 1.1] }, 61);
  assert.match(p, /zoompan=z='1\+\(0\.1\d*\)\*min\(on\/60\\,1\)'/);
  assert.match(sceneFilter({ type: 'clip', asset_id: 'a', in: 0, blur: 12, letterbox: true }, 30), /gblur=sigma=12,format=yuv420p,drawbox/);
  const f = sceneFilter({ type: 'clip', asset_id: 'a', in: 0, freeze: true }, 90);
  assert.match(f, /stop_duration=4\.000/);
});

test('edit-plan: çerçeveleme ve overlay alanları doğrulanır', () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const dir = `${sb.cfg.repoRoot}/productions/${CH}/${id}`;
  writePlan(sb.cfg, id, [{ id: 's1', words: [0, 9], visual: { type: 'clip', asset_id: 'clip1', in: 0, zoom: 1.2, anchor: 'left', letterbox: true } }], { overlay: { file: 'motion/overlay/element-%05d.png' } });
  assert.deepEqual(loadEditPlan(dir).problems, []);
  writePlan(sb.cfg, id, [{ id: 's1', words: [0, 9], visual: { type: 'clip', asset_id: 'clip1', in: 0, zoom: 1.2, push: [1, 1.1], anchor: 'middle' as never, freeze: 'yes' as never } }], { overlay: { file: '../x.png' } });
  const pr = loadEditPlan(dir).problems.join('\n');
  for (const re of [/zoom ve push/, /anchor geçersiz/, /freeze true\/false/, /overlay/]) assert.match(pr, re);
});

test('altyazı: senaryo metni kayıt zamanlarına hizalanır; sıfır süreli altyazı uzatılır', () => {
  const words = [
    { w: 'the', start: 0, end: 0.2 },
    { w: 'heinz', start: 0.25, end: 0.6 },
    { w: 'ripped', start: 0.65, end: 1.0 },
    { w: 'feel', start: 2.0, end: 2.0 },
  ];
  const out = scriptAlignedWords("---\ntitle: x\n---\n\nThe Hynd's riffed. Feel.", words);
  assert.deepEqual(out.map((x) => x.w), ['The', "Hynd's", 'riffed.', 'Feel.']);
  assert.equal(out[1]!.start, 0.25);
  assert.equal(out[2]!.end, 1.0);
  const cues = buildCues(out);
  assert.equal(cues.at(-1)!.lines[0], 'Feel.');
  assert.ok(cues.at(-1)!.end - cues.at(-1)!.start >= 0.8 - 1e-9, 'kısa altyazı en az 0.8 sn');
});

const skip = hasFfmpeg() ? false : 'ffmpeg yok';
const fx = (args: string[]): void => void ffmpegOk(['-nostats', '-y', ...args], 'fikstür');
/** Önizlemenin t anındaki (x,y) pikselinin RGB değeri. */
function pixel(file: string, t: number, x: number, y: number): [number, number, number] {
  const buf = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', `format=rgb24,crop=1:1:${x}:${y}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  return [buf[0]!, buf[1]!, buf[2]!];
}

test('render: letterbox + zoom + freeze + saydam PNG overlay', { skip, timeout: 240_000 }, () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const m = (rel: string) => media(sb!.cfg, id, rel);
  fx(['-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=6', '-af', 'volume=-24dB', '-c:a', 'pcm_s16le', m('audio/raw/take1.wav')]);
  writeWords(sb.cfg, id);
  fx(['-f', 'lavfi', '-i', 'testsrc2=size=1280x720:rate=30:duration=10', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', m('assets/clip1.mp4')]);
  writeManifest(sb.cfg, id, [row(id, { sha256: sha256FileSync(m('assets/clip1.mp4')) })]);
  // Overlay: 200 kare, sol üst 100×100 kırmızı kare, gerisi tam saydam.
  mkdirSync(m('motion/overlay'), { recursive: true });
  fx(['-f', 'lavfi', '-i', 'color=c=red@0.0:s=1920x1080:rate=30:duration=1,format=rgba,drawbox=x=0:y=300:w=100:h=100:color=red@1:t=fill:replace=1', '-frames:v', '200', '-start_number', '0', m('motion/overlay/element-%05d.png')]);
  assert.equal(countSequence(m('motion/overlay/element-%05d.png')), 30, 'lavfi süresi 1 sn → 30 kare');
  fx(['-f', 'lavfi', '-i', 'color=c=red@0.0:s=1920x1080:rate=30:duration=7,format=rgba,drawbox=x=0:y=300:w=100:h=100:color=red@1:t=fill:replace=1', '-start_number', '0', m('motion/overlay/element-%05d.png')]);
  writePlan(
    sb.cfg,
    id,
    [
      { id: 's1', words: [0, 2], visual: { type: 'color', color: '#0A0A0A' } },
      { id: 's2', words: [3, 4], visual: { type: 'clip', asset_id: 'clip1', in: 1, zoom: 1.2, anchor: 'left', letterbox: true } },
      { id: 's3', words: [5, 6], visual: { type: 'clip', asset_id: 'clip1', in: 3, push: [1, 1.1], letterbox: true } },
      { id: 's4', words: [7, 9], visual: { type: 'clip', asset_id: 'clip1', in: 2, letterbox: true, freeze: true } },
    ],
    { overlay: { file: 'motion/overlay/element-%05d.png' } },
  );
  setStage(sb.cfg, id, 18);
  runAudioPost(sb.cfg, loadState(sb.cfg, id));
  // chunkScenes: 3 → iki parça (3 + 1 sahne); parça sınırında kare kaybı olmamalı.
  const r = renderPreview(sb.cfg, loadState(sb.cfg, id), { preset: 'veryfast', chunkScenes: 3 });
  assert.equal(r.frames, 180);
  assert.equal(r.overlay?.frames, 210);
  const out = m('render/preview.mp4');
  assert.equal(Number(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', out]).toString().trim()), 180, 'parçalı render toplam kare sayısı');
  const near = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]!) <= 24);
  assert.ok(near(pixel(out, 1.5, 960, 60), [0, 0, 0]), 'zoom sahnesinde letterbox çubuğu siyah');
  assert.ok(near(pixel(out, 2.3, 960, 1060), [0, 0, 0]), 'push sahnesinde letterbox');
  assert.ok(near(pixel(out, 5, 960, 1060), [0, 0, 0]), 'freeze sahnesinde de letterbox');
  // Kayıplı kodlamada aynı kare bayt bayt aynı çıkmaz: 64×36 gri küçültmede ortalama mutlak fark.
  const thumb = (t: number): Buffer => execFileSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', out, '-frames:v', '1', '-vf', 'scale=320:180,format=gray', '-f', 'rawvideo', '-']);
  const diff = (a: number, b: number): number => {
    const [x, y] = [thumb(a), thumb(b)];
    let d = 0;
    for (let i = 0; i < x.length; i++) d += Math.abs(x[i]! - y[i]!);
    return d / x.length;
  };
  assert.ok(diff(3.0, 5.5) < 1, `freeze: kare sahne boyunca değişmez (${diff(3.0, 5.5)})`);
  assert.ok(diff(1.2, 1.9) > 3 * diff(3.0, 5.5) + 0.5, `normal sahne hareketli (${diff(1.2, 1.9)})`);
  assert.ok(near(pixel(out, 3, 50, 350), [255, 0, 0]), 'overlay kırmızı kare bindirildi');
  assert.ok(near(pixel(out, 0.3, 960, 540), [10, 10, 10]), 'renk sahnesi overlay saydam yerde korunur');
});
