/** cs shorts: şema / K2 / iddia denetimi, new iskeleti, stills (sahte süreç çalıştırıcı; Remotion/ffmpeg çalışmaz). */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import type { Exec, MotionDeps } from '../src/motion.ts';
import { checkShort, claimCodes, detectOnsets, shortDir, shortsAudio, shortsCheck, shortsNew, shortsQc, shortsRender, shortsStills } from '../src/shorts.ts';
import * as tl from '../../remotion/src/shorts/timeline.ts';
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

// ---------- ses / render / qc (sahte süreç çalıştırıcı) ----------

const ebur = (i: number, tp: number): string =>
  `[Parsed_ebur128_0] Summary:\n\n  Integrated loudness:\n    I:         ${i.toFixed(1)} LUFS\n    Threshold: -24.0 LUFS\n\n  Loudness range:\n    LRA:         5.0 LU\n\n  True peak:\n    Peak:       ${tp.toFixed(1)} dBFS\n`;

interface AvOpts {
  base?: number;
  tp?: number;
  probe?: Record<string, unknown>;
  bursts?: boolean;
}

function goodProbe(): Record<string, unknown> {
  return {
    streams: [
      { codec_type: 'video', width: 1080, height: 1920, avg_frame_rate: '30/1' },
      { codec_type: 'audio', sample_rate: '48000' },
    ],
    format: { duration: '41.3' },
  };
}

function pcmWithBursts(on: boolean): Int16Array {
  const s = spec() as any;
  const n = Math.ceil((tl.totalFrames(s) / s.fps) * 48000) + 4800;
  const pcm = new Int16Array(n);
  if (on) for (const e of tl.expandEvents(s)) for (let k = 0; k < 480; k++) pcm[Math.round(e.time * 48000) + k] = 20000;
  return pcm;
}

/** uv → mix.wav + özet; ffmpeg ebur128 → I = base + kazanç; s16le → olay anlarında vuruşlu PCM. */
function fakeAv(o: AvOpts = {}): { deps: MotionDeps; calls: string[][] } {
  const calls: string[][] = [];
  let gain = 0;
  const exec: Exec = (bin, args) => {
    calls.push([bin, ...args]);
    if (bin === 'uv') {
      gain = Number(args[args.indexOf('--gain-db') + 1]);
      const out = args[args.indexOf('--out-dir') + 1]!;
      const files: Record<string, string> = { mix: join(out, 'mix.wav') };
      for (const k of ['kick', 'hats', 'clap', 'bass', 'stab']) files[k] = join(out, `${k}.wav`);
      for (const [k, f] of Object.entries(files)) writeFileSync(f, `wav ${k} ${gain}`);
      return { code: 0, stdout: `log\n${JSON.stringify({ sr: 48000, files })}\n`, stderr: '' };
    }
    if (bin === 'ffprobe') return { code: 0, stdout: JSON.stringify(o.probe ?? goodProbe()), stderr: '' };
    if (bin === process.execPath) {
      const [, verb, ...rest] = args;
      if (verb === 'bundle') mkdirSync(rest[rest.indexOf('--out-dir') + 1]!, { recursive: true });
      else if (verb === 'render') writeFileSync(rest[2]!, 'silent');
      return { code: 0, stdout: '', stderr: '' };
    }
    if (bin === 'ffmpeg') {
      if (args.some((a) => a.startsWith('ebur128'))) return { code: 0, stdout: '', stderr: ebur((o.base ?? -24) + gain, o.tp ?? -2) };
      const out = args[args.length - 1]!;
      mkdirSync(dirname(out), { recursive: true });
      if (out.endsWith('.s16le')) writeFileSync(out, Buffer.from(pcmWithBursts(o.bursts ?? true).buffer));
      else writeFileSync(out, 'x');
    }
    return { code: 0, stdout: '', stderr: '' };
  };
  return { deps: { exec, remotionCli: 'remotion-cli.js', remotionDir: join(sb!.cfg.repoRoot, 'remotion') }, calls };
}

function installEngine(s: Sandbox): void {
  const p = join(s.cfg.repoRoot, 'tools', 'shorts');
  mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'beatengine.py'), '# engine');
  writeFileSync(join(p, 'uv.lock'), '# lock');
}

test('cues: x2 öncesi riser; drop öncesi riser + yarım vuruş sessizlik + vuruş karesinde impact', () => {
  const s = spec() as any;
  const cs = tl.cues(s);
  const drop = s.sections.find((x: any) => x.kind === 'drop');
  const x2s = s.sections.filter((x: any) => x.kind === 'x2');
  assert.equal(cs.filter((c) => c.kind === 'riser').length, x2s.length + 1);
  for (const x of x2s) assert.ok(cs.some((c) => c.kind === 'riser' && c.from === x.from - 2 && c.to === x.from));
  assert.ok(cs.some((c) => c.kind === 'riser' && c.section === drop.id && c.to === drop.from - 0.5));
  assert.deepEqual(cs.find((c) => c.kind === 'silence'), { kind: 'silence', section: drop.id, from: drop.from - 0.5, to: drop.from });
  assert.deepEqual(cs.find((c) => c.kind === 'impact'), { kind: 'impact', section: drop.id, from: drop.from, to: drop.from });
});

test('audioTimeline: şema, olay sayısı, saniye = kare zamanı', () => {
  const s = spec() as any;
  const a = tl.audioTimeline(s);
  assert.equal(a.schema, 'short-events/1');
  assert.equal(a.events.length, tl.expandEvents(s).length);
  assert.equal(a.duration, tl.totalFrames(s) / s.fps);
  for (const e of a.events) assert.ok(Math.abs(e.time * s.fps - e.frame) <= 0.5, `${e.part} ${e.time} ${e.frame}`);
  for (const c of a.cues) assert.ok(c.fromSec <= c.toSec);
  const sil = a.cues.find((c) => c.kind === 'silence')!;
  const inSil = tl.expandEvents(s).filter((e) => e.beat >= sil.from && e.beat < sil.to);
  assert.ok(inSil.length > 0, 'gerçek konuda sessizliğe düşen olay var');
  assert.ok(inSil.every((e) => !e.sounded), 'sessizlikteki olay çalmaz');
});

test('shorts audio: kazanç döngüsü −14 LUFS hedefine oturur, audio.json yazılır', () => {
  sb = sandbox();
  install(sb);
  installEngine(sb);
  const f = fakeAv({ base: -24 });
  const r = shortsAudio(sb.cfg, ID, f.deps);
  assert.equal(r.rounds, 2);
  assert.equal(r.gain_db, 10);
  const uv = f.calls.filter((c) => c[0] === 'uv');
  assert.deepEqual(uv.map((c) => c[c.indexOf('--gain-db') + 1]), ['0.00', '10.00']);
  assert.ok(uv[0]!.includes('--frozen'));
  const j = JSON.parse(readFileSync(join(r.dir, 'audio.json'), 'utf8'));
  assert.equal(j.schema, 'short-audio/1');
  assert.match(j.events_sha256, /^[0-9a-f]{64}$/);
  assert.match(j.files.mix.sha256, /^[0-9a-f]{64}$/);
  assert.equal(j.engine.files, undefined);
  assert.equal(JSON.parse(readFileSync(join(r.dir, 'events.json'), 'utf8')).schema, 'short-events/1');
});

test('shorts audio: gerçek tepe −1 dBTP üstündeyse durur', () => {
  sb = sandbox();
  install(sb);
  installEngine(sb);
  assert.throws(() => shortsAudio(sb!.cfg, ID, fakeAv({ base: -14, tp: -0.5 }).deps), /gerçek tepe/);
});

test('shorts render: --gl=angle --muted, mux, render.json; eski/bozuk ses durdurur', () => {
  sb = sandbox();
  install(sb);
  installEngine(sb);
  assert.throws(() => shortsRender(sb!.cfg, ID, {}, fakeAv().deps), /audio\.json yok/);
  const a = shortsAudio(sb.cfg, ID, fakeAv().deps);
  const f = fakeAv();
  const r = shortsRender(sb.cfg, ID, { concurrency: 4 }, f.deps);
  const render = f.calls.find((c) => c[2] === 'render')!;
  for (const x of ['--gl=angle', '--muted', '--codec=h264', '--concurrency=4']) assert.ok(render.includes(x), x);
  assert.ok(existsSync(r.file));
  assert.equal(r.frames, tl.totalFrames(spec() as any));
  assert.equal(JSON.parse(readFileSync(join(dirname(r.file), 'render', 'render.json'), 'utf8')).schema, 'short-render/1');
  writeFileSync(a.mix, 'tampered');
  assert.throws(() => shortsRender(sb!.cfg, ID, {}, fakeAv().deps), /mix\.wav/);
  shortsAudio(sb.cfg, ID, fakeAv().deps);
  const aj = join(a.dir, 'audio.json');
  const j = JSON.parse(readFileSync(aj, 'utf8'));
  j.events_sha256 = '0'.repeat(64);
  writeFileSync(aj, JSON.stringify(j));
  assert.throws(() => shortsRender(sb!.cfg, ID, {}, fakeAv().deps), /eski/);
});

test('detectOnsets: vuruş karesinde 0 sapma; sessiz olay bulunamaz; geç vuruş sapma verir', () => {
  const sr = 48000;
  const pcm = new Int16Array(sr * 3);
  for (let k = 0; k < 480; k++) pcm[sr + k] = 15000;
  const rows = detectOnsets(pcm, sr, 30, [
    { time: 1.0, frame: 30, part: 'a', instrument: 'kick', section: 's' },
    { time: 2.0, frame: 60, part: 'b', instrument: 'clap', section: 's' },
  ]);
  assert.equal(rows[0]!.delta_frames, 0);
  assert.equal(rows[1]!.onset_frame, null);
  const late = new Int16Array(sr * 2);
  for (let k = 0; k < 480; k++) late[sr + 2400 + k] = 15000; // +50 ms
  const r2 = detectOnsets(late, sr, 30, [{ time: 1.0, frame: 30, part: 'a', instrument: 'kick', section: 's' }]);
  assert.ok(r2[0]!.delta_frames! >= 1);
});

function rendered(): void {
  install(sb!);
  installEngine(sb!);
  shortsAudio(sb!.cfg, ID, fakeAv().deps);
  shortsRender(sb!.cfg, ID, {}, fakeAv().deps);
}

test('shorts qc: temiz render geçer, qc.json + kare sayfası, çözülen PCM silinir', () => {
  sb = sandbox();
  rendered();
  const f = fakeAv({ base: -14 });
  const r = shortsQc(sb.cfg, ID, f.deps);
  assert.deepEqual(r.problems, []);
  assert.equal(r.ok, true);
  assert.ok(r.onsets.checked > 0 && r.onsets.within === r.onsets.checked);
  const tile = f.calls.find((c) => c.some((a) => a.includes('tile=')))!;
  assert.ok(tile.some((a) => a.startsWith('select=eq(n\\,')));
  assert.equal(JSON.parse(readFileSync(r.report, 'utf8')).schema, 'short-qc/1');
  assert.ok(!existsSync(join(dirname(r.report), 'decoded.s16le')));
});

test('shorts qc: eşikler — çözünürlük, fps, süre, örnekleme, loudness, tepe, onset', () => {
  sb = sandbox();
  rendered();
  const probe = {
    streams: [
      { codec_type: 'video', width: 720, height: 1280, avg_frame_rate: '25/1' },
      { codec_type: 'audio', sample_rate: '44100' },
    ],
    format: { duration: '61' },
  };
  const r = shortsQc(sb.cfg, ID, fakeAv({ base: -20, tp: -0.2, probe, bursts: false }).deps);
  assert.equal(r.ok, false);
  for (const re of [/çözünürlük/, /kare hızı/, /süre/, /örnekleme/, /ses yüksekliği/, /gerçek tepe/, /onset/]) assert.ok(r.problems.some((p) => re.test(p)), String(re));
});
