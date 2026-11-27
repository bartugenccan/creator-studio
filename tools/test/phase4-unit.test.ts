/** Faz 4 — ffmpeg gerektirmeyen testler: anlatım farkı, altyazı, QC değerlendirmesi, kare bölme, manifest. */
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { buildCues, srtTime, toSrt } from '../src/captions.ts';
import { rmSync, writeFileSync } from 'node:fs';
import { checkAll, checkRequirement } from '../src/checks.ts';
import { loadEditPlan } from '../src/editplan.ts';
import { attributionBlock, validateManifest } from '../src/manifest.ts';
import { deviations, narrationDiff, spokenText, tokenize } from '../src/narration.ts';
import { type Measurements, evaluate } from '../src/qc.ts';
import { frameSplit } from '../src/render.ts';
import { approveG3, approveG4 } from '../src/ops.ts';
import { stageByNumber } from '../src/stages.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, SCRIPT, WORDS, approvedProduction, row, setStage, writeManifest, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const w = (words: string[]) => words.map((x, i) => ({ w: x, start: i, end: i + 0.5 }));
const kinds = (script: string, spoken: string[]) => deviations(tokenize(script), w(spoken)).map((d) => [d.kind, d.script, d.spoken]);

test('narration-diff: eksik / fazla / tekrar / değişik ayrımı', () => {
  assert.deepEqual(kinds('one two three four', ['one', 'two', 'four']), [['eksik', 'three', '']]);
  assert.deepEqual(kinds('one two three', ['one', 'two', 'banana', 'three']), [['fazla', '', 'banana']]);
  assert.deepEqual(kinds('one two three', ['one', 'two', 'two', 'three']), [['tekrar', '', 'two']]);
  assert.deepEqual(kinds('one two three', ['one', 'too', 'three']), [['değişik', 'two', 'too']]);
  assert.deepEqual(kinds("Don't stop, it's FINE.", ['dont', 'stop', "it's", 'fine']), [['değişik', "don't", 'dont']]);
  assert.deepEqual(kinds('one two', ['one', '—', 'two']), [], 'yalnız noktalama kelime sayılmaz');
});

test('narration-diff: senaryodan konuşma metni (frontmatter, başlık, yönerge yok)', () => {
  const t = tokenize(spokenText(SCRIPT));
  assert.deepEqual(t, ['this', 'is', 'a', 'short', 'test', 'of', 'the', 'narration', 'pipeline', 'today']);
  const d = deviations(t, WORDS);
  assert.deepEqual(d.map((x) => x.kind).sort(), ['eksik', 'tekrar']);
  assert.equal(d.find((x) => x.kind === 'eksik')!.script, 'the');
  assert.deepEqual(tokenize(spokenText('Go.\n[VISUAL: the clip [abc123], silent,\nfull frame]\nStop.')), ['go', 'stop'], 'iç içe köşeli parantezli yönerge');
});

test('captions: SRT zaman biçimi, satır ≤42, ≤2 satır, cümle sonunda bölme', () => {
  assert.equal(srtTime(3661.5), '01:01:01,500');
  assert.equal(srtTime(0.0004), '00:00:00,000');
  const words = [
    ...'This sentence is long enough to need two lines of captions on screen.'.split(' ').map((x, i) => ({ w: x, start: i * 0.3, end: i * 0.3 + 0.25 })),
    { w: 'Next.', start: 4.0, end: 4.4 },
  ];
  const cues = buildCues(words);
  for (const c of cues) {
    assert.ok(c.lines.length <= 2);
    for (const l of c.lines) assert.ok(l.length <= 42, l);
  }
  assert.equal(cues.at(-1)!.lines.join(' '), 'Next.');
  assert.ok(cues.every((c, i) => i === 0 || cues[i - 1]!.end <= c.start));
  assert.match(toSrt(cues), /^1\n00:00:00,000 --> 00:00:0\d,\d{3}\nThis sentence/);
});

const good: Omit<Measurements, 'findings' | 'open_critical'> = {
  schema: 'creator-studio/qc-measurements@1',
  production: 'x',
  file: 'render/preview.mp4',
  sha256: 'a'.repeat(64),
  measured_at: '',
  duration: 10,
  expected_duration: 10,
  video: { codec: 'h264', profile: 'High', pix_fmt: 'yuv420p', width: 1920, height: 1080, fps: 30 },
  audio: { codec: 'aac', profile: 'LC', sample_rate: 48000, channels: 2, bit_rate: 384000 },
  faststart: true,
  loudness: { integrated: -14.2, lra: 3, true_peak: -1.6 },
  black: [],
  silence: [],
};
const sev = (f: ReturnType<typeof evaluate>, code: string) => f.filter((x) => x.code === code).map((x) => x.severity);

test('QC değerlendirme: doğru export temiz; siyah, loudness, true peak, faststart yakalanır', () => {
  assert.deepEqual(evaluate(good, []), []);
  const black = { start: 3, end: 3.5, duration: 0.5 };
  assert.deepEqual(sev(evaluate({ ...good, black: [black] }, []), 'black'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, black: [black] }, [{ start: 2.9, end: 4, duration: 1.1 }]), 'black-intended'), ['INFO']);
  assert.deepEqual(sev(evaluate({ ...good, loudness: { integrated: -17, lra: 3, true_peak: -3 } }, []), 'loudness'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, loudness: { integrated: -15.5, lra: 3, true_peak: -3 } }, []), 'loudness'), ['HIGH']);
  // Sınırlar: tam 1 LU geçer, tam 2 LU HIGH, 2'nin üstü CRITICAL; mesaj eşiği ve sapmayı doğru söyler.
  const loud = (i: number) => evaluate({ ...good, loudness: { integrated: i, lra: 3, true_peak: -3 } }, []).filter((x) => x.code === 'loudness');
  assert.deepEqual(loud(-13), []);
  assert.deepEqual(loud(-15).map((x) => x.severity), []);
  assert.deepEqual(loud(-16).map((x) => x.severity), ['HIGH']);
  assert.deepEqual(loud(-16.1).map((x) => x.severity), ['CRITICAL']);
  assert.equal(loud(-15.5)[0]!.message, 'tümleşik loudness -15.5 LUFS, hedeften 1.5 LU uzak (hedef -14 ±1; 1–2 LU sapma HIGH)');
  assert.equal(loud(-17)[0]!.message, "tümleşik loudness -17 LUFS, hedeften 3 LU uzak (hedef -14 ±1; 2 LU'dan fazla sapma CRITICAL)");
  assert.deepEqual(sev(evaluate({ ...good, loudness: { integrated: -14, lra: 3, true_peak: -0.4 } }, []), 'true-peak'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, loudness: { integrated: -Infinity, lra: 0, true_peak: -Infinity } }, []), 'loudness'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, faststart: false }, []), 'faststart'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, video: { ...good.video, fps: 25 } }, []), 'fps'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, audio: null }, []), 'audio-missing'), ['CRITICAL']);
  assert.deepEqual(sev(evaluate({ ...good, silence: [{ start: 1, end: 2.5, duration: 1.5 }] }, []), 'silence'), ['HIGH']);
  assert.deepEqual(sev(evaluate({ ...good, duration: 10.5 }, []), 'duration'), ['HIGH']);
});

test('render: sahne sınırları kareye yuvarlanır, toplam kayma yok', () => {
  const t = [
    { id: 'a', start: 0, end: 1.01, duration: 1.01 },
    { id: 'b', start: 1.01, end: 2.02, duration: 1.01 },
    { id: 'c', start: 2.02, end: 3.03, duration: 1.01 },
  ];
  const f = frameSplit(t, 3.03);
  assert.equal(f.reduce((a, b) => a + b, 0), Math.round(3.03 * 30));
});

// ------------------------------------------------------------ manifest (dosya + hash; ffmpeg gerekmez)

function manifestSetup(): { id: string } {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  writeMediaFile(sb.cfg, id, 'audio/raw/take1.wav', 'fake-wav');
  writeWords(sb.cfg, id);
  writeMediaFile(sb.cfg, id, 'graphics/card.png', 'png');
  writeMediaFile(sb.cfg, id, 'assets/clip1.mp4', 'clip-bytes');
  writePlan(sb.cfg, id);
  return { id };
}

function clipSha(id: string): string {
  return sha256FileSync(`${sb!.cfg.mediaDir}/productions/${CH}/${id}/assets/clip1.mp4`);
}

test('manifest: VERIFIED + doğru hash + kesit içinde → geçer; atıf yalnız kullanılan VERIFIED satırdan', () => {
  const { id } = manifestSetup();
  writeManifest(sb!.cfg, id, [
    row(id, { sha256: clipSha(id) }),
    row(id, { asset_id: 'unused', rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '', attribution_text: 'SHOULD NOT APPEAR' }),
  ]);
  const s = loadState(sb!.cfg, id);
  const v = validateManifest(sb!.cfg, s);
  assert.deepEqual(v.problems, []);
  assert.equal(v.used.length, 1);
  const a = attributionBlock(sb!.cfg, s);
  assert.ok(a.ok);
  assert.equal(a.text, 'Footage credits:\n- Test footage courtesy of Test Publisher');
});

test('manifest: PENDING, REJECTED, verified_by eksik, hash uyuşmazlığı, kesit dışı → geçmez', () => {
  const { id } = manifestSetup();
  const s = () => loadState(sb!.cfg, id);
  const cases: [Partial<Parameters<typeof row>[1]>, RegExp][] = [
    [{ rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' }, /yalnız VERIFIED/],
    [{ rights_status: 'REJECTED', verified_by: '', verified_at: '' }, /REJECTED/],
    [{ verified_by: '' }, /verified_by/],
    [{ sha256: 'b'.repeat(64) }, /sha256'sı manifest'tekiyle eşleşmiyor/],
    [{ segment_end: '3' }, /onaylı 0–3 sn dışına taşıyor/],
    [{ segment_start: '', segment_end: '' }, /segment_start\/segment_end eksik/],
    [{ file: `productions/${CH}/${id}/../../x.mp4` }, /assets\/ altında değil/],
  ];
  for (const [over, re] of cases) {
    writeManifest(sb!.cfg, id, [row(id, { sha256: clipSha(id), ...over })]);
    const v = validateManifest(sb!.cfg, s());
    assert.equal(v.ok, false, JSON.stringify(over));
    assert.match(v.problems.join('\n'), re, JSON.stringify(over));
    assert.equal(attributionBlock(sb!.cfg, s()).ok, false);
  }
});

test('manifest: CC lisansında boş atıf metni atıf üretimini durdurur', () => {
  const { id } = manifestSetup();
  writeManifest(sb!.cfg, id, [row(id, { sha256: clipSha(id), source_type: 'youtube_cc', license_type: 'CC BY 4.0', attribution_text: '' })]);
  const a = attributionBlock(sb!.cfg, loadState(sb!.cfg, id));
  assert.equal(a.ok, false);
  assert.match(a.problems.join(' '), /atıf gerektiriyor/);
});

test('manifest: user_provided (açık karar 21) geçer; VERIFIED için verified_by=user zorunlu', () => {
  const { id } = manifestSetup();
  const ok = { sha256: clipSha(id), source_type: 'user_provided', license_type: 'user responsibility (karar 21)' };
  writeManifest(sb!.cfg, id, [row(id, ok)]);
  assert.equal(validateManifest(sb!.cfg, loadState(sb!.cfg, id)).ok, true);
  writeManifest(sb!.cfg, id, [row(id, { ...ok, verified_by: 'EP' })]);
  const v = validateManifest(sb!.cfg, loadState(sb!.cfg, id));
  assert.equal(v.ok, false);
  assert.match(v.problems.join('\n'), /verified_by=user/);
});

test('edit-plan: assets/ dosyası own olarak kullanılamaz; bilinmeyen tür dış klip sayılır', () => {
  const { id } = manifestSetup();
  writePlan(sb!.cfg, id, [
    { id: 's1', words: [0, 4], visual: { type: 'own', file: 'assets/clip1.mp4' } },
    { id: 's2', words: [5, 9], visual: { type: 'gameplay' } },
  ]);
  const p = loadEditPlan(`${sb!.cfg.repoRoot}/productions/${CH}/${id}`);
  assert.equal(p.plan, undefined);
  assert.match(p.problems.join('\n'), /own\.file yalnız motion\/ ya da graphics\//);
  assert.match(p.problems.join('\n'), /bilinmeyen görsel türü 'gameplay'/);
  assert.match(p.problems.join('\n'), /asset_id olmadan/);
});

test('manifest-valid koşulu: edit-plan yoksa ve manifest yoksa geçmez', () => {
  const { id } = manifestSetup();
  const s = loadState(sb!.cfg, id);
  const r = checkRequirement(sb!.cfg, s, { kind: 'manifest-valid' });
  assert.equal(r.ok, false, 'dış klip var, manifest yok');
  assert.match(r.problems.join(' '), /asset-manifest\.csv yok/);
});

test('açık karar 10: aşama 16 edit-plan olmadan girilir; aşama 18 PENDING klipte, G4 de ayrıca reddeder', () => {
  const { id } = manifestSetup();
  narrationDiff(sb!.cfg, loadState(sb!.cfg, id));
  approveG3(sb!.cfg, id, 'user');
  rmSync(`${sb!.cfg.repoRoot}/productions/${CH}/${id}/edit-plan.json`);
  const s = loadState(sb!.cfg, id);
  assert.deepEqual(stageByNumber(16).requires.map((r) => r.kind), ['gate']);
  assert.deepEqual(checkAll(sb!.cfg, s, stageByNumber(16).requires).problems, []);
  writePlan(sb!.cfg, id);
  writeManifest(sb!.cfg, id, [row(id, { sha256: clipSha(id), rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' })]);
  writeMediaFile(sb!.cfg, id, 'audio/post/narration.wav', 'post');
  const r18 = checkAll(sb!.cfg, s, stageByNumber(18).requires);
  assert.equal(r18.ok, false);
  assert.match(r18.problems.join('\n'), /yalnız VERIFIED/);
  assert.ok(stageByNumber(20).requires.some((r) => r.kind === 'manifest-valid'));
  setStage(sb!.cfg, id, 20);
  // G4'ün manifestten bağımsız tüm koşulları sağlanır; tek eksik VERIFIED olmayan klip kalır.
  const prev = writeMediaFile(sb!.cfg, id, 'render/preview.mp4', 'preview');
  const meas = writeMediaFile(sb!.cfg, id, 'qc/measurements.json', JSON.stringify({ file: 'render/preview.mp4', sha256: sha256FileSync(prev), open_critical: 0 }));
  writeFileSync(`${sb!.cfg.repoRoot}/productions/${CH}/${id}/qc-report.md`, `---\nrender_sha256: ${sha256FileSync(prev)}\nmeasurements_sha256: ${sha256FileSync(meas)}\nopen_critical: 0\n---\n`);
  assert.throws(() => approveG4(sb!.cfg, id, 'user'), (e: Error) => {
    const lines = e.message.split('\n').slice(1).map((l) => l.trim());
    assert.ok(lines.length > 0 && lines.every((l) => l.startsWith('- manifest: ')), e.message);
    return /yalnız VERIFIED/.test(e.message);
  });
});
