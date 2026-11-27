import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { addAsset } from '../src/assets.ts';
import {
  buildCandidates,
  derivedRights,
  footageCut,
  footageIndex,
  footageMatch,
  GRAY_H,
  GRAY_W,
  hudScores,
  indexKey,
  parseDerivedEvidence,
  parseScdet,
  SCOUT_SCHEMA,
  type ScoutFile,
  snap,
  validateScout,
} from '../src/footage.ts';
import { DERIVED_CLIP_METHOD, readManifest } from '../src/manifest.ts';
import { ffprobe, hasFfmpeg } from '../src/media.ts';
import { productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { approvedProduction, CH, media, row, setStage, writeManifest } from './phase4-fixtures.ts';
import { GAMING_ID, sandbox } from './helpers.ts';

const ID = GAMING_ID;

test('parseScdet: pts_time + score → kaynak saniyesi', () => {
  const txt = [
    'frame:0    pts:36864   pts_time:2.4', 'lavfi.scd.mafd=13.199', 'lavfi.scd.score=13.175', 'lavfi.scd.time=2.4',
    'frame:1 pts:2 pts_time:2.5', 'lavfi.scd.mafd=0.4', 'lavfi.scd.score=0.1', // kesme değil: time yok
    'frame:2 pts:3 pts_time:7.5\r', 'lavfi.scd.score=40\r', 'lavfi.scd.time=7.5\r',
  ].join('\n');
  assert.deepEqual(parseScdet(txt, 100), [{ t: 102.4, score: 13.175 }, { t: 107.5, score: 40 }]);
});

test('hudScores: sol alt parlak kutu yüksek, düz kare ~0; boyut uyuşmazlığı hata', () => {
  const size = GRAY_W * GRAY_H;
  const g = new Uint8Array(size * 2).fill(40);
  for (let y = 75; y < 88; y++) for (let x = 4; x < 26; x++) g[size + y * GRAY_W + x] = 230;
  const [clean, hud] = hudScores(g);
  assert.equal(clean, 0);
  assert.ok(hud! > 150, `hud ${hud}`);
  assert.throws(() => hudScores(new Uint8Array(size + 1)), /katı/);
});

test('indexKey: tam kaynak sha12, kısmi aralık sha12_başlangıç-bitiş', () => {
  const sha = 'fb95cdb678fc1f83135bcbe191356ccdd8384776d061c4e868823d9cf15c5672';
  assert.equal(indexKey(sha, 0, null), 'fb95cdb678fc');
  assert.equal(indexKey(sha, 1470, 1950.5), 'fb95cdb678fc_1470-1950p5');
});

const IX = { key: 'k1', start: 100, end: 120, step: 2, frames: 10, hud: [0, 0, 0, 0, 0, 90, 90, 90, 90, 90], cuts: [{ t: 105.5, score: 30 }, { t: 110.4, score: 50 }] };

function scout(over: Partial<ScoutFile> = {}): ScoutFile {
  const seg = (a: number, b: number, hud: boolean) => ({ first_frame: a, last_frame: b, hud_visible: hud, minimap_visible: hud, ui_overlay: null, shot_quality: 4 });
  return {
    schema: SCOUT_SCHEMA,
    index: 'k1',
    sheets_read: ['sheets/sheet-0001.jpg', 'sheets/sheet-0002.jpg'],
    segments: [seg(0, 4, false), seg(5, 9, true)],
    matches: [
      { row: 'Q1', candidates: [{ first_frame: 6, last_frame: 8, score: 9, why: 'hud' }, { first_frame: 1, last_frame: 2, score: 8, why: 'temiz' }] },
      { row: 'Q2', candidates: [{ first_frame: 1, last_frame: 4, score: 7, why: 'örtüşür' }] },
    ],
    ...over,
  };
}

test('validateScout: geçerli çıktı temiz; boşluk, anahtar, aralık ve puan hataları yakalanır', () => {
  assert.deepEqual(validateScout(scout(), IX), []);
  const bad = scout({ index: 'zz', segments: [{ ...scout().segments[0]!, last_frame: 3 }, { ...scout().segments[1]! }] });
  const p = validateScout(bad, IX);
  assert.ok(p.some((x) => /index 'zz'/.test(x)));
  assert.ok(p.some((x) => /f4 bekleniyordu/.test(x)));
  const p2 = validateScout(scout({ matches: [{ row: 'Q1', candidates: [{ first_frame: 0, last_frame: 12, score: 11, why: '' }] }] }), IX);
  assert.ok(p2.some((x) => /kare aralığı geçersiz/.test(x)));
  assert.ok(p2.some((x) => /score 1–10/.test(x)));
  assert.ok(validateScout({ ...scout(), segments: [{ ...scout().segments[0]!, last_frame: 9, shot_quality: 7 }] }, IX).some((x) => /shot_quality/.test(x)));
});

test('buildCandidates: kare → saniye, kesmeye oturtma, HUD cezası ve çakışma', () => {
  const c = buildCandidates(IX, scout());
  const q1 = c.filter((x) => x.row === 'Q1');
  // HUD'lu aday (scout 9) → 9 − 2×1 = 7; temiz aday (8) birinci olur
  assert.equal(q1[0]!.first_frame, 1);
  assert.equal(q1[0]!.score, 8);
  assert.equal(q1[1]!.score, 7);
  // anlamca belirgin üstün HUD'lu aday gömülmez: 10 − 2 = 8 > temiz 5
  assert.equal(buildCandidates(IX, scout({ matches: [{ row: 'Q3', candidates: [{ first_frame: 1, last_frame: 2, score: 5, why: '' }, { first_frame: 6, last_frame: 8, score: 10, why: '' }] }] }))[0]!.first_frame, 6);
  assert.equal(q1[1]!.hud_fraction, 1);
  // f1–f2 → 102..106; çıkış 105.5 kesmesine oturur (±2 sn)
  assert.equal(q1[0]!.in, 102);
  assert.equal(q1[0]!.out, 105.5);
  assert.equal(q1[0]!.snapped_out, true);
  // Q2 f1–f4 → 102..110 → çıkış 110.4'e oturur (giriş 105.5'e 3.5 sn, tolerans dışı); Q1'in ilk adayıyla çakışır
  const q2 = c.find((x) => x.row === 'Q2')!;
  assert.equal(q2.out, 110.4);
  assert.deepEqual(q2.overlaps, ['Q1']);
  assert.equal(snap(50, IX.cuts, 2), null);
});

test('derivedRights: yalnız VERIFIED user_provided kaynak VERIFIED geçirir', () => {
  const user = row(ID, { asset_id: 'S40', source_type: 'user_provided' });
  assert.deepEqual(derivedRights(user), { rights_status: 'VERIFIED', verified_by: 'user', verified_at: '2026-11-25T00:00:00Z' });
  assert.equal(derivedRights(row(ID, { asset_id: 'T', source_type: 'official_media' })).rights_status, 'PENDING RIGHTS REVIEW');
  assert.equal(derivedRights(row(ID, { asset_id: 'P', source_type: 'user_provided', rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' })).rights_status, 'PENDING RIGHTS REVIEW');
  assert.deepEqual(parseDerivedEvidence('parent=S40 parent_sha256=ab in=1.000 out=5.500 fps=30'), { parent: 'S40', in: 1, out: 5.5 });
});

test('readManifest: türetilmiş satır kuralları (kaynak var, aynı tür, hak kaynağınınkini aşmaz)', () => {
  const sb = sandbox();
  try {
    approvedProduction(sb.cfg, ID);
    const d = (over: Record<string, string>) => row(ID, { asset_id: 'D1', acquisition_method: DERIVED_CLIP_METHOD, acquisition_evidence: 'parent=P in=0 out=2', ...over });
    const parentPending = row(ID, { asset_id: 'P', rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' });
    writeManifest(sb.cfg, ID, [parentPending, d({ source_type: 'licensed_stock' })]);
    const p = readManifest(productionDir(sb.cfg, CH, ID))!.problems;
    assert.ok(p.some((x) => /source_type kaynağınınkiyle/.test(x)), p.join('\n'));
    assert.ok(p.some((x) => /VERIFIED değilken/.test(x)), p.join('\n'));
    writeManifest(sb.cfg, ID, [d({ acquisition_evidence: 'parent=YOK' })]);
    assert.ok(readManifest(productionDir(sb.cfg, CH, ID))!.problems.some((x) => /YOK manifestte yok/.test(x)));
    writeManifest(sb.cfg, ID, [d({ acquisition_evidence: 'elle' })]);
    assert.ok(readManifest(productionDir(sb.cfg, CH, ID))!.problems.some((x) => /parent=<asset_id> yok/.test(x)));
    writeManifest(sb.cfg, ID, [row(ID, { asset_id: 'P' }), d({ rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' })]);
    assert.deepEqual(readManifest(productionDir(sb.cfg, CH, ID))!.problems, []);
  } finally {
    sb.cleanup();
  }
});

test('asset add türetilmiş satırın dosyasını değiştirmez', () => {
  const sb = sandbox();
  try {
    approvedProduction(sb.cfg, ID);
    setStage(sb.cfg, ID, 14);
    writeManifest(sb.cfg, ID, [row(ID, { asset_id: 'P' }), row(ID, { asset_id: 'D1', acquisition_method: DERIVED_CLIP_METHOD, acquisition_evidence: 'parent=P', rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' })]);
    const src = join(sb.root, 'incoming', 'd1.mp4');
    mkdirSync(join(sb.root, 'incoming'), { recursive: true });
    writeFileSync(src, 'x');
    assert.throws(
      () => addAsset(sb.cfg, loadState(sb.cfg, ID), { asset: 'D1', from: src, method: 'user-provided', evidence: 'kullanıcı' }),
      /türetilmiş/,
    );
  } finally {
    sb.cleanup();
  }
});

/** 20 sn kaynak: ilk 10 sn koyu, son 10 sn açık + sol altta beyaz "mini harita" kutusu (10. sn'de sahne kesmesi). */
function makeSource(out: string): void {
  mkdirSync(join(out, '..'), { recursive: true });
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y',
    '-f', 'lavfi', '-i', 'color=c=0x202020:s=640x360:r=30:d=10',
    '-f', 'lavfi', '-i', 'color=c=0x606060:s=640x360:r=30:d=10',
    '-filter_complex', '[1]drawbox=x=16:y=300:w=88:h=52:color=white:t=fill[b];[0][b]concat=n=2:v=1:a=0[v]',
    '-map', '[v]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-g', '150', out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
}

test('footage index → match → cut (ffmpeg, sentetik kaynak)', { skip: hasFfmpeg() ? false : 'ffmpeg yok', timeout: 180_000 }, () => {
  const sb = sandbox();
  try {
    approvedProduction(sb.cfg, ID);
    setStage(sb.cfg, ID, 14);
    const src = media(sb.cfg, ID, 'assets/S40.mp4');
    makeSource(src);
    const sha = sha256FileSync(src);
    writeManifest(sb.cfg, ID, [row(ID, { asset_id: 'S40', file: `productions/${CH}/${ID}/assets/S40.mp4`, sha256: sha, source_type: 'user_provided', acquisition_method: 'user-provided', segment_end: '20' })]);

    const { index: ix, dir } = footageIndex(sb.cfg, loadState(sb.cfg, ID), 'S40', { step: 2 });
    assert.equal(ix.key, sha.slice(0, 12));
    assert.equal(ix.frames, 10);
    assert.equal(ix.sheets.length, 2);
    for (const f of ix.sheets) assert.ok(existsSync(join(dir, f)));
    assert.ok(!existsSync(join(dir, 'gray.raw')), 'gri ara dosya silinmeli');
    assert.ok(ix.hud.slice(0, 4).every((h) => h < 20), `temiz: ${ix.hud}`);
    assert.ok(ix.hud.slice(6).every((h) => h > 60), `mini harita: ${ix.hud}`);
    assert.ok(ix.cuts.some((c) => Math.abs(c.t - 10) < 0.2), `kesme: ${JSON.stringify(ix.cuts)}`);
    // ikinci çağrı yeniden kodlamaz
    assert.equal(footageIndex(sb.cfg, loadState(sb.cfg, ID), 'S40', { step: 2 }).reused, true);

    const sc = scout({ index: ix.key, matches: [{ row: 'Q1', candidates: [{ first_frame: 6, last_frame: 8, score: 9, why: 'hud' }, { first_frame: 0, last_frame: 2, score: 8, why: 'temiz' }] }] });
    const scoutPath = join(productionDir(sb.cfg, CH, ID), 'footage', 'scout', `${ix.key}.json`);
    mkdirSync(join(scoutPath, '..'), { recursive: true });
    writeFileSync(scoutPath, JSON.stringify(sc));
    const m = footageMatch(sb.cfg, loadState(sb.cfg, ID), 'S40');
    const top = m.candidates.find((c) => c.rank === 1)!;
    assert.equal(top.first_frame, 0);
    assert.match(readFileSync(m.md, 'utf8'), /## Q1/);

    const r = footageCut(sb.cfg, loadState(sb.cfg, ID), 'S40', { in: 1, out: 5, as: 'Q1A' });
    assert.equal(r.rights_status, 'VERIFIED');
    assert.ok(Math.abs(r.duration - 4) < 0.1, `süre ${r.duration}`);
    const probe = ffprobe(media(sb.cfg, ID, 'assets/Q1A.mp4'));
    const v = probe.streams.find((s) => s.codec_type === 'video')!;
    assert.equal(v.codec_name, 'h264');
    assert.equal(v.pix_fmt, 'yuv420p');
    assert.ok(!probe.streams.some((s) => s.codec_type === 'audio'));
    const man = readManifest(productionDir(sb.cfg, CH, ID))!;
    assert.deepEqual(man.problems, []);
    const d = man.rows.get('Q1A')!;
    assert.equal(d.acquisition_method, DERIVED_CLIP_METHOD);
    assert.equal(d.verified_by, 'user');
    assert.equal(d.segment_start, '0');
    assert.match(d.acquisition_evidence, new RegExp(`parent=S40 parent_sha256=${sha}`));
    assert.ok(loadState(sb.cfg, ID).events.some((e) => e.type === 'footage-cut'));

    // aynı id, onaylı aralık dışı ve türetilmiş kaynaktan kesim reddedilir; çakışma uyarılır
    assert.throws(() => footageCut(sb.cfg, loadState(sb.cfg, ID), 'S40', { in: 1, out: 3, as: 'Q1A' }), /zaten var/);
    assert.throws(() => footageCut(sb.cfg, loadState(sb.cfg, ID), 'S40', { in: 18, out: 25, as: 'Q1B' }), /aralığının/);
    assert.throws(() => footageCut(sb.cfg, loadState(sb.cfg, ID), 'Q1A', { in: 0, out: 1, as: 'Q1C' }), /türetilmiş/);
    assert.deepEqual(footageCut(sb.cfg, loadState(sb.cfg, ID), 'S40', { in: 4, out: 6, as: 'Q1D' }).overlaps, ['Q1A']);
  } finally {
    sb.cleanup();
  }
});
