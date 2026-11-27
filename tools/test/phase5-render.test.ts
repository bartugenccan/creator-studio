/** Faz 5 (pilot montaj) — sahne çerçeveleme, senaryo hizalı altyazı, overlay doğrulaması ve ffmpeg ile bindirme. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import { buildCues, scriptAlignedWords } from '../src/captions.ts';
import { type EditPlan, loadEditPlan, musicTimings, sceneTimings, timeline, timelineSignature, timelineWords } from '../src/editplan.ts';
import { ffmpegOk, hasFfmpeg } from '../src/media.ts';
import { runAudioPost } from '../src/audiopost.ts';
import { cutProblems, snapCuts } from '../src/pauses.ts';
import { DUCK, LETTERBOX_BAR, countSequence, duckFilter, gainExpr, musicChain, narrationChain, renderPreview, sceneFilter } from '../src/render.ts';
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
  assert.ok(!p.includes('zoompan'), 'push alt-piksel perspective ile (zoompan titretir)');
  assert.match(p, /scale=3840:2160:force_original_aspect_ratio=decrease.*perspective=x0='\(W-W\/\(1\+\(0\.1\)\*min\(on\/60\\,1\)\)\)\*0\.5'.*interpolation=cubic:sense=source:eval=frame,scale=1920:1080/);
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

test('edit-plan: müzik ipuçları doğrulanır, zamana çevrilir ve ses zinciri kurulur', () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const dir = `${sb.cfg.repoRoot}/productions/${CH}/${id}`;
  const scenes = [{ id: 's1', words: [0, 9] as [number, number], visual: { type: 'color', color: '#0A0A0A' } }];
  const theme = { id: 'theme', file: 'audio/music/theme.wav', at_word: 9, anchor: 'end' as const, in: 170, gain_db: -2, fade_in_ms: 600, fade_out_ms: 1500 };
  writePlan(sb.cfg, id, scenes, { music: [theme] });
  const ok = loadEditPlan(dir);
  assert.deepEqual(ok.problems, []);
  writePlan(sb.cfg, id, scenes, { music: [{ ...theme, file: '../x.wav' }, { ...theme, file: 'assets/x.wav', gain_db: 9, anchor: 'mid' as never }, { ...theme, at_word: 1.5 }] });
  const pr = loadEditPlan(dir).problems.join('\n');
  for (const re of [/göreli ve düz/, /audio\/music\//, /gain_db/, /anchor/, /at_word tam sayı/, /id tekrarlanıyor/]) assert.match(pr, re);
  const words = Array.from({ length: 10 }, (_, i) => ({ w: `w${i}`, start: i * 0.5, end: i * 0.5 + 0.4 }));
  const mt = musicTimings(ok.plan!, words, 14.9);
  assert.deepEqual(mt.problems, []);
  assert.deepEqual(mt.cues[0], { id: 'theme', file: 'audio/music/theme.wav', start: 4.9, in: 170, duration: 10, gain_db: -2, fade_in: 0.6, fade_out: 1.5 });
  assert.equal(
    musicChain(mt.cues[0]!, 3, 'm0'),
    '[3:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:10,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.6,afade=t=out:st=8.5:d=1.5,volume=-2dB,adelay=4900:all=1[m0]',
  );
  assert.match(musicTimings({ ...ok.plan!, music: [{ ...theme, at_word: 10 }] }, words, 14.9).problems.join(), /words\.json dışında/);
  assert.match(musicTimings({ ...ok.plan!, music: [{ ...theme, duration: 1 }] }, words, 14.9).problems.join(), /fade süreleri/);
});

test('müzik: duck_db doğrulanır, zamana taşınır ve sidechaincompress eşiği kısmadan hesaplanır', () => {
  const words = Array.from({ length: 10 }, (_, i) => ({ w: `w${i}`, start: i * 0.5, end: i * 0.5 + 0.4 }));
  const cue = { id: 'bed', file: 'audio/music/bed.wav', at_seconds: 0, gain_db: -6, duck_db: 18 };
  const mt = musicTimings({ scenes: [], music: [cue] } as unknown as EditPlan, words, 6);
  assert.deepEqual(mt.problems, []);
  assert.equal(mt.cues[0]!.duck_db, 18);
  assert.equal(musicTimings({ scenes: [], music: [{ ...cue, duck_db: undefined }] } as unknown as EditPlan, words, 6).cues[0]!.duck_db, undefined);
  // eşik_dB = −13.6 − 18·20/19 = −32.55 dB → 0.02358
  assert.equal(duckFilter(18), `sidechaincompress=threshold=0.02358:ratio=${DUCK.ratio}:attack=10:release=500:knee=1:detection=rms:link=average`);
  const thr = (d: number) => Number(/threshold=([\d.e-]+)/.exec(duckFilter(d))![1]);
  assert.ok(thr(6) > thr(18) && thr(18) > thr(40) && thr(40) >= 0.000977, 'daha derin kısma = daha düşük eşik, ffmpeg alt sınırı içinde');
});

test('edit-plan: duck_db 6..40 dışı reddedilir', () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const dir = `${sb.cfg.repoRoot}/productions/${CH}/${id}`;
  const scenes = [{ id: 's1', words: [0, 9] as [number, number], visual: { type: 'color', color: '#0A0A0A' } }];
  const bed = { id: 'bed', file: 'audio/music/bed.wav', at_seconds: 0, duck_db: 18 };
  writePlan(sb.cfg, id, scenes, { music: [bed] });
  assert.deepEqual(loadEditPlan(dir).problems, []);
  writePlan(sb.cfg, id, scenes, { music: [{ ...bed, duck_db: 3 }, { ...bed, id: 'b2', duck_db: 41 }, { ...bed, id: 'b3', duck_db: 'yes' }] });
  assert.equal(loadEditPlan(dir).problems.filter((x) => /duck_db 6\.\.40/.test(x)).length, 3);
});

test('sceneFilter: freeze + push tek kareyi push öncesi çoğaltır (hareket kaybolmaz)', () => {
  const f = sceneFilter({ type: 'clip', asset_id: 'a', in: 0, freeze: true, push: [1, 1.1] }, 90);
  assert.ok(f.startsWith('trim=end_frame=1'));
  const pad = f.indexOf('tpad=stop_mode=clone:stop_duration=4.000');
  assert.ok(pad > 0 && pad < f.indexOf('perspective'), 'tpad perspective’ten önce');
  assert.ok(!sceneFilter({ type: 'clip', asset_id: 'a', in: 0, push: [1, 1.1] }, 90).split('perspective')[0]!.includes('tpad'));
});

test('sceneFilter: durağan görsel 2× tuvalde tek kare + sabit zoom perspective; blur geçişi çapraz', () => {
  const s = sceneFilter({ type: 'clip', asset_id: 'a', in: 0, zoom: 1.08 }, 60, { still: true });
  assert.ok(s.startsWith('trim=end_frame=1,scale=3840:2160'), 'tek kare, 2× tuval');
  assert.ok(!s.includes('crop='), 'durağan görselde kırpma yok (tam piksel kadraj)');
  assert.match(s, /perspective=x0='\(W-W\/1\.08\)\*0\.5'.*eval=init,scale=1920:1080/);
  assert.ok(s.indexOf('tpad') > s.indexOf('perspective'), 'sabit kadraj bir kez, sonra çoğaltılır');
  const b = sceneFilter({ type: 'clip', asset_id: 'a', in: 0, zoom: 1.08, blur: 14, blur_in_ms: 1000, blur_out_ms: 500 }, 90, { still: true, tag: 'b3' });
  assert.match(b, /split\[b3n\]\[b3b\];\[b3b\]gblur=sigma=14,format=yuva420p,fade=t=in:s=0:n=30:alpha=1,fade=t=out:s=75:n=15:alpha=1\[b3f\];\[b3n\]\[b3f\]overlay/);
  assert.match(sceneFilter({ type: 'clip', asset_id: 'a', in: 0, blur: 12 }, 30), /gblur=sigma=12,format/);
  assert.throws(() => sceneFilter({ type: 'clip', asset_id: 'a', in: 0, blur: 5, blur_in_ms: 1000, blur_out_ms: 1000 }, 40), /sahneden/);
});

// 10 kelime: i*0.5 → i*0.5+0.4; intro 2 sn; es: 4. kelimeden önce 1.5 sn (kesim 1.9), 7. kelimeden önce 1 sn (kesim 3.4).
const TW = Array.from({ length: 10 }, (_, i) => ({ w: `w${i}`, start: i * 0.5, end: i * 0.5 + 0.4 }));
const TPLAN = { intro_seconds: 2, pauses: [{ before_word: 4, seconds: 1.5 }, { before_word: 7, seconds: 1 }] };

test('zaman çizelgesi: intro + es kaydırması, kesim noktası ve sahne başlangıçları', () => {
  const { tl, problems } = timeline(TPLAN, TW);
  assert.deepEqual(problems, []);
  assert.deepEqual(tl.cuts, [{ before_word: 4, at: 1.9, seconds: 1.5, prev_end: 1.9 }, { before_word: 7, at: 3.4, seconds: 1, prev_end: 3.4 }]);
  assert.equal(tl.start(0), 2);
  assert.equal(tl.end(1.9), 3.9, 'kesimde biten kelime es öncesi kalır');
  assert.equal(tl.start(1.9), 5.4, 'kesimde başlayan an es sonrasıdır');
  assert.equal(tl.start(3.5), 8);
  const w = timelineWords(TPLAN, TW).words;
  assert.deepEqual([w[3]!.end, w[4]!.start, w[6]!.end, w[7]!.start, w[9]!.end], [3.9, 5.5, 6.9, 8, 9.4]);
  // Kelime ve zaman tabanlı kaydırma her kelimede aynı sonucu verir (altyazı zamanla, sahneler indeksle kayar).
  TW.forEach((x, i) => assert.deepEqual([tl.start(x.start), tl.end(x.end)], [w[i]!.start, w[i]!.end]));
  const plan = { ...TPLAN, scenes: [{ id: 'a', words: [0, 3] }, { id: 'b', words: [4, 6] }, { id: 'c', words: [7, 9] }] } as unknown as EditPlan;
  const st = sceneTimings(plan, TW);
  assert.deepEqual(st.problems, []);
  assert.equal(st.total, 9.9);
  assert.deepEqual(st.timings.map((t) => [t.start, t.end]), [[0, 3.9], [3.9, 6.9], [6.9, 9.9]], 'es sahnesi önceki kelimenin bitişinde açılır');
  assert.match(timeline({ pauses: [{ before_word: 10, seconds: 1 }] }, TW).problems.join(), /words\.json dışında/);
  // Es/intro yokken eski davranış: sahne kelime başlangıcında, toplam son kelime + kuyruk.
  const plain = sceneTimings({ scenes: plan.scenes } as EditPlan, TW);
  assert.deepEqual(plain.timings.map((t) => t.start), [0, 2, 3.5]);
  assert.equal(plain.total, 5.4);
});

test('zaman çizelgesi: cut_at kesimi sessizliğe taşır; kelime, altyazı ve sahne aynı kesimi görür', () => {
  // Whisper "w3" bitişini 1.9 veriyor, gerçek konuşma 1.98'e sürüyor; kesim sessizlik ortasında (2.0).
  const plan = { intro_seconds: 2, pauses: [{ before_word: 4, seconds: 1.5, cut_at: 1.95 }, { before_word: 7, seconds: 1 }] };
  const { tl, problems } = timeline(plan, TW);
  assert.deepEqual(problems, []);
  assert.deepEqual(tl.cuts[0], { before_word: 4, at: 1.95, seconds: 1.5, prev_end: 1.9 });
  const w = timelineWords(plan, TW).words;
  assert.equal(w[3]!.end, 3.95, 'es öncesi kelime kesimde biter');
  assert.equal(w[4]!.start, 5.5, 'es sonrası kelime kaymaz (2.0 + 2 + 1.5)');
  TW.forEach((x, i) => assert.deepEqual([tl.start(x.start), tl.end(x.end)], [w[i]!.start, w[i]!.end]));
  const sc = { ...plan, scenes: [{ id: 'a', words: [0, 3] }, { id: 'b', words: [4, 9] }] } as unknown as EditPlan;
  assert.equal(sceneTimings(sc, TW).timings[1]!.start, 3.95, 'es sahnesi kesimde açılır');
  // Narration zinciri kesimi cut_at'ten yapar.
  assert.match(narrationChain(1, tl, '9.900', 'a', false), /atrim=start=0:end=1\.95,.*apad=pad_dur=1\.5/);
  // 1297 kenar durumu: whisper sonraki kelimeyi kesimden önce başlatır → başlangıç kesime çekilir.
  const tight = timelineWords({ pauses: [{ before_word: 4, seconds: 1, cut_at: 2.05 }] }, TW).words;
  assert.deepEqual([tight[3]!.end, tight[4]!.start], [2.05, 3.05]);
  // Aralık dışı ya da sırasız cut_at reddedilir.
  assert.match(timeline({ pauses: [{ before_word: 4, seconds: 1, cut_at: 3 }] }, TW).problems.join(), /cut_at/);
  assert.deepEqual(timelineSignature(plan).pauses[0], { before_word: 4, seconds: 1.5, cut_at: 1.95 });
  assert.deepEqual(timelineSignature({ pauses: [{ before_word: 4, seconds: 1 }] }).pauses[0], { before_word: 4, seconds: 1 });
});

test('es kesimi: en uzun sessizliğin ortası; sessizlik dışı kesim reddedilir', () => {
  const plan = { pauses: [{ before_word: 4, seconds: 1 }] } as unknown as EditPlan;
  const sil = [{ start: 1.0, end: 1.1, duration: 0.1 }, { start: 1.98, end: 2.12, duration: 0.14 }];
  const r = snapCuts(plan, TW, sil);
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.cuts, [{ before_word: 4, cut_at: 2.05, silence: [1.98, 2.12] }]);
  assert.match(cutProblems(plan, TW, sil).join(), /sessizliğin içinde değil/, 'whisper bitişi (1.9) sessizlikte değil');
  assert.deepEqual(cutProblems({ pauses: [{ before_word: 4, seconds: 1, cut_at: 2.05 }] } as unknown as EditPlan, TW, sil), []);
  assert.match(snapCuts(plan, TW, [{ start: 5, end: 6, duration: 1 }]).problems.join(), /yeterli sessizlik yok/);
});

test('müzik: gain_ramps kazancı kelimeye bağlı adımlarla değiştirir', () => {
  const words = Array.from({ length: 10 }, (_, i) => ({ w: `w${i}`, start: i * 0.5, end: i * 0.5 + 0.4 }));
  const cue = { id: 't', file: 'audio/music/t.wav', at_word: 2, in: 0, gain_db: -22, gain_ramps: [{ at_word: 4, gain_db: -14, ms: 1000 }, { at_word: 8, anchor: 'end' as const, gain_db: -2, ms: 500 }] };
  const plan = { scenes: [], music: [cue] } as unknown as EditPlan;
  const mt = musicTimings(plan, words, 6);
  assert.deepEqual(mt.problems, []);
  assert.deepEqual(mt.cues[0]!.ramps, [{ at: 1, dur: 1, gain_db: -14 }, { at: 3.4, dur: 0.5, gain_db: -2 }]);
  assert.equal(gainExpr(-22, [{ at: 1, dur: 1, gain_db: -14 }]), 'if(lt(t\\,1)\\,-22\\,if(lt(t\\,2)\\,-22+(8)*(t-1)/1\\,-14))');
  const chain = musicChain(mt.cues[0]!, 2, 'm0');
  assert.ok(chain.includes(":eval=frame") && chain.startsWith('[2:a]') && !chain.includes('volume=-22dB'));
  assert.match(musicTimings({ ...plan, music: [{ ...cue, gain_ramps: [cue.gain_ramps[1]!, cue.gain_ramps[0]!] }] } as EditPlan, words, 6).problems.join(), /örtüşüyor/);
  assert.match(musicTimings({ ...plan, music: [{ ...cue, gain_ramps: [{ at_word: 0, gain_db: -1, ms: 100 }] }] } as EditPlan, words, 6).problems.join(), /örtüşüyor ya da ipucu başından önce/);
});

test('edit-plan: intro_seconds, pauses ve at_seconds doğrulanır; mutlak müzik çapası', () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const dir = `${sb.cfg.repoRoot}/productions/${CH}/${id}`;
  const scenes = [{ id: 's1', words: [0, 9] as [number, number], visual: { type: 'color', color: '#0A0A0A' } }];
  const intro = { id: 'intro', file: 'audio/music/start.mp3', at_seconds: 0, in: 0, duration: 6.4, gain_db: -6, fade_in_ms: 500, fade_out_ms: 1500 };
  writePlan(sb.cfg, id, scenes, { ...TPLAN, music: [intro] });
  const ok = loadEditPlan(dir);
  assert.deepEqual(ok.problems, []);
  const mt = musicTimings(ok.plan!, TW, 9.9);
  assert.deepEqual(mt.problems, []);
  assert.equal(mt.cues[0]!.start, 0);
  assert.equal(mt.cues[0]!.duration, 6.4);
  // Kelimeye bağlı ipucu yeniden zamanlanmış kelimeyi kullanır.
  const w4 = musicTimings({ ...ok.plan!, music: [{ id: 'b', file: 'audio/music/b.mp3', at_word: 4, in: 0, duration: 1 }] }, TW, 9.9);
  assert.equal(w4.cues[0]!.start, 5.5);
  writePlan(sb.cfg, id, scenes, {
    intro_seconds: 31,
    pauses: [{ before_word: 4, seconds: 0 }, { before_word: 4, seconds: 1 }, { before_word: 0.5, seconds: 1 }],
    music: [{ ...intro, at_word: 1 }, { ...intro, id: 'x', at_seconds: -1, anchor: 'end' }, { ...intro, id: 'y', at_seconds: undefined }],
  });
  const pr = loadEditPlan(dir).problems.join('\n');
  for (const re of [/intro_seconds 0–30/, /seconds 0–10/, /artan sırada/, /1 ya da büyük tam sayı/, /yalnız biri/, /at_seconds 0 ya da pozitif/, /anchor yalnız at_word/]) assert.match(pr, re);
});

test('anlatım zinciri: es yokken tek parça, es varken atrim + apad + concat, başta intro gecikmesi', () => {
  const none = timeline({}, TW).tl;
  assert.equal(narrationChain(2, none, '5.400', 'an', true), '[2:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:5.400,asetpts=PTS-STARTPTS[an]');
  const tl = timeline(TPLAN, TW).tl;
  assert.equal(
    narrationChain(1, tl, '9.900', 'a', false),
    [
      '[1:a]aresample=48000,asplit=3[np0][np1][np2]',
      '[np0]atrim=start=0:end=1.9,asetpts=PTS-STARTPTS,apad=pad_dur=1.5[ns0]',
      '[np1]atrim=start=1.9:end=3.4,asetpts=PTS-STARTPTS,apad=pad_dur=1[ns1]',
      '[np2]atrim=start=3.4,asetpts=PTS-STARTPTS[ns2]',
      '[ns0][ns1][ns2]concat=n=3:v=0:a=1,adelay=2000:all=1,apad,atrim=0:9.900,asetpts=PTS-STARTPTS[a]',
    ].join(';'),
  );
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
  // Remotion tam opak kareleri rgb24 yazar: ilk 6 kare opak yeşil rgb24 (dizi ortasında biçim değişimi).
  fx(['-f', 'lavfi', '-i', 'color=c=0x00FF00:s=1920x1080:rate=30', '-frames:v', '6', '-pix_fmt', 'rgb24', '-start_number', '0', m('motion/overlay/element-%05d.png')]);
  assert.equal(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=pix_fmt', '-of', 'csv=p=0', m('motion/overlay/element-00000.png')]).toString().trim(), 'rgb24');
  writePlan(
    sb.cfg,
    id,
    [
      { id: 's1', words: [0, 2], visual: { type: 'color', color: '#0A0A0A' } },
      { id: 's2', words: [3, 4], visual: { type: 'clip', asset_id: 'clip1', in: 1, zoom: 1.2, anchor: 'left', letterbox: true } },
      { id: 's3', words: [5, 6], visual: { type: 'clip', asset_id: 'clip1', in: 3, push: [1, 1.1], letterbox: true } },
      { id: 's4', words: [7, 9], visual: { type: 'clip', asset_id: 'clip1', in: 2, letterbox: true, freeze: true } },
    ],
    { overlay: { file: 'motion/overlay/element-%05d.png' }, music: [{ id: 'theme', file: 'audio/music/theme.wav', at_word: 8, in: 5, gain_db: -3, fade_in_ms: 100 }] },
  );
  mkdirSync(m('audio/music'), { recursive: true });
  fx(['-f', 'lavfi', '-i', 'sine=frequency=4000:sample_rate=44100:duration=30', '-ac', '2', '-c:a', 'pcm_s16le', m('audio/music/theme.wav')]);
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
  assert.ok(near(pixel(out, 0.1, 960, 540), [0, 255, 0]), 'rgb24 (opak) overlay karesi de bindirilir');
  // Müzik: kelime 8'de (3.4 s) girer; çıkış stereo, girişten sonra 4 kHz bandında RMS belirgin artar.
  assert.equal(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', out]).toString().trim(), '2');
  const rms = (ss: number): number => {
    const log = spawnSync('ffmpeg', ['-v', 'info', '-ss', String(ss), '-t', '0.8', '-i', out, '-vn', '-af', 'highpass=f=2500,highpass=f=2500,highpass=f=2500,astats=measure_overall=RMS_level:measure_perchannel=none', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const hit = /RMS level dB:\s*(-?[\d.]+|-inf)/.exec(log);
    assert.ok(hit, 'astats RMS okunamadı');
    return hit[1] === '-inf' ? -200 : Number(hit[1]);
  };
  const [before, after] = [rms(1.2), rms(4.4)];
  assert.ok(after > before + 20, `müzik girişten sonra duyulur (önce ${before} dB, sonra ${after} dB)`);
});

test('render: duck_db müziği anlatım altında kısar, anlatım bitince geri açar', { skip, timeout: 240_000 }, () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  const m = (rel: string) => media(sb!.cfg, id, rel);
  // Anlatım: 0–3 sn 440 Hz, 3–6 sn sessiz. Müzik: 4 kHz sabit ton, gain 0, duck_db 18.
  fx(['-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=6', '-af', "volume='if(lt(t,3),1,0)':eval=frame,volume=-12dB", '-c:a', 'pcm_s16le', m('audio/raw/take1.wav')]);
  writeWords(sb.cfg, id);
  writePlan(sb.cfg, id, [{ id: 's1', words: [0, 9], visual: { type: 'color', color: '#0A0A0A' } }], {
    music: [{ id: 'bed', file: 'audio/music/bed.wav', at_seconds: 0, in: 0, duck_db: 18 }],
  });
  mkdirSync(m('audio/music'), { recursive: true });
  fx(['-f', 'lavfi', '-i', 'sine=frequency=4000:sample_rate=48000:duration=10', '-af', 'volume=-20dB', '-ac', '2', '-c:a', 'pcm_s16le', m('audio/music/bed.wav')]);
  setStage(sb.cfg, id, 18);
  runAudioPost(sb.cfg, loadState(sb.cfg, id));
  renderPreview(sb.cfg, loadState(sb.cfg, id), { preset: 'veryfast' });
  const out = m('render/preview.mp4');
  const rms = (ss: number, t: number): number => {
    const log = spawnSync('ffmpeg', ['-v', 'info', '-ss', String(ss), '-t', String(t), '-i', out, '-vn', '-af', 'highpass=f=2500,highpass=f=2500,highpass=f=2500,astats=measure_overall=RMS_level:measure_perchannel=none', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const hit = /RMS level dB:\s*(-?[\d.]+|-inf)/.exec(log);
    assert.ok(hit, 'astats RMS okunamadı');
    return hit[1] === '-inf' ? -200 : Number(hit[1]);
  };
  const [under, free] = [rms(1.0, 1.6), rms(4.2, 1.5)];
  const depth = free - under;
  assert.ok(depth >= 16 && depth <= 24, `anlatım altında ~18 dB kısma (sinüs yan zincirde ölçülen 17.8 dB, 2026-11-27) (açık ${free} dB, altında ${under} dB, fark ${depth.toFixed(1)})`);
});
