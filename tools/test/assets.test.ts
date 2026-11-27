/** cs asset add — açık karar 4 ve 14 (2026-11-25). */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { ACQUISITION_METHODS, addAsset } from '../src/assets.ts';
import { parseCsv, toCsv } from '../src/csv.ts';
import { readManifest, validateManifest } from '../src/manifest.ts';
import { FORBIDDEN_MEDIA, productionDir } from '../src/paths.ts';
import { loadState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction, media, row, setStage, writeManifest, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => sb?.cleanup());

const PENDING = { file: '', sha256: '', rights_status: 'PENDING RIGHTS REVIEW', verified_by: '', verified_at: '' } as const;
const OK = { method: 'publisher-press-kit', evidence: 'Press kit page, downloaded 2026-11-25, terms allow editorial video use' };

/** Aşama 14'te bir prodüksiyon + PENDING satırı + kullanıcının edindiği dosya (repo, vault ve MEDIA_DIR dışında). */
function setup(): { id: string; src: string } {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  setStage(sb.cfg, id, 14);
  writeManifest(sb.cfg, id, [row(id, { ...PENDING, restrictions: 'no logo crop, "as is"' }), row(id, { ...PENDING, asset_id: 'other' })]);
  const dl = join(sb.root, 'downloads');
  mkdirSync(dl, { recursive: true });
  const src = join(dl, 'Trailer Final.MP4');
  writeFileSync(src, 'clip-bytes');
  return { id, src };
}

const add = (id: string, over: Partial<Parameters<typeof addAsset>[2]> = {}) =>
  addAsset(sb!.cfg, loadState(sb!.cfg, id), { asset: 'clip1', from: '', ...OK, ...over });

test('csv: toCsv ↔ parseCsv gidiş-dönüş (virgül, tırnak, satır sonu)', () => {
  const t = [['a', 'b,c'], ['say "hi"', 'x\ny'], ['', 'plain']];
  assert.deepEqual(parseCsv(toCsv(t)), t);
});

test('asset add: kopyalar, sha256 yazar, yalnız dört alanı değiştirir; rights_status PENDING kalır', () => {
  const { id, src } = setup();
  const before = readManifest(productionDir(sb!.cfg, CH, id))!;
  const r = add(id, { from: src });
  assert.equal(r.file, `productions/${CH}/${id}/assets/clip1.mp4`, 'uzantı küçük harfe iner, ad asset_id olur');
  assert.equal(r.sha256, sha256FileSync(src));
  assert.equal(sha256FileSync(media(sb!.cfg, id, 'assets/clip1.mp4')), r.sha256);
  assert.equal(r.unchanged, false);

  const after = readManifest(productionDir(sb!.cfg, CH, id))!;
  assert.deepEqual(after.problems, []);
  const a = after.rows.get('clip1')!;
  const b = before.rows.get('clip1')!;
  assert.equal(a.rights_status, 'PENDING RIGHTS REVIEW');
  assert.equal(a.verified_by, '');
  assert.equal(a.acquisition_method, 'publisher-press-kit');
  assert.equal(a.acquisition_evidence, OK.evidence);
  const changed = Object.keys(a).filter((k) => a[k as keyof typeof a] !== b[k as keyof typeof b]).sort();
  assert.deepEqual(changed, ['acquisition_evidence', 'acquisition_method', 'file', 'sha256']);
  assert.deepEqual(after.rows.get('other'), before.rows.get('other'), 'diğer satır aynen kalır');
  assert.equal(a.restrictions, 'no logo crop, "as is"', 'tırnaklı hücre korunur');

  const ev = loadState(sb!.cfg, id).events.at(-1)!;
  assert.equal(ev.type, 'asset-add');

  // Aynı içerik ikinci kez: no-op. Farklı içerik: reddedilir, üzerine yazılmaz.
  assert.equal(add(id, { from: src }).unchanged, true);
  const src2 = join(sb!.root, 'downloads', 'other.mp4');
  writeFileSync(src2, 'different-bytes');
  assert.throws(() => add(id, { from: src2 }), /içeriği farklı; üzerine yazılmaz/);
  assert.equal(sha256FileSync(media(sb!.cfg, id, 'assets/clip1.mp4')), r.sha256);
});

test('asset add: dosya eklenince de manifest VERIFIED olmadan geçmez', () => {
  const { id, src } = setup();
  writeMediaFile(sb!.cfg, id, 'audio/raw/take1.wav', 'fake-wav');
  writeWords(sb!.cfg, id);
  writeMediaFile(sb!.cfg, id, 'graphics/card.png', 'png');
  writePlan(sb!.cfg, id);
  add(id, { from: src });
  const v = validateManifest(sb!.cfg, loadState(sb!.cfg, id));
  assert.equal(v.ok, false);
  assert.match(v.problems.join('\n'), /yalnız VERIFIED/);
});

test('asset add: yöntem, kanıt ve asset_id denetimi; YouTube indirme yöntem değildir', () => {
  const { id, src } = setup();
  assert.ok(!ACQUISITION_METHODS.some((m) => /yt-dlp|rip/i.test(m)));
  assert.deepEqual(ACQUISITION_METHODS.filter((m) => /youtube/i.test(m)), ['user-downloaded-youtube-cc']);
  assert.throws(() => add(id, { from: src, method: 'youtube-download' }), /geçersiz.*user-downloaded-youtube-cc/s);
  // İstisna yöntemi: kanıtta video URL'si ve lisans metni zorunlu.
  const yt = 'user-downloaded-youtube-cc';
  assert.throws(() => add(id, { from: src, method: yt, evidence: 'lisans: free to use' }), /video URL/);
  assert.throws(() => add(id, { from: src, method: yt, evidence: 'https://www.youtube.com/watch?v=ez-k5ZhOpx4' }), /lisans metni/);
  const ytEvidence = 'https://www.youtube.com/watch?v=ez-k5ZhOpx4 · lisans: uploader "free to use", sohbette 2026-11-25';
  const r = add(id, { from: src, method: yt, evidence: ytEvidence });
  const row = readManifest(productionDir(sb!.cfg, CH, id))!.rows.get('clip1')!;
  assert.equal(row.acquisition_method, yt);
  assert.equal(row.rights_status, 'PENDING RIGHTS REVIEW', 'istisna yöntemi de hak durumunu değiştirmez');
  assert.equal(r.sha256, sha256FileSync(src));
  assert.throws(() => add(id, { from: src, evidence: '   ' }), /--evidence zorunlu/);
  assert.throws(() => add(id, { from: src, asset: '../x' }), /asset_id geçersiz/);
  assert.throws(() => add(id, { from: src, asset: 'missing' }), /manifest'te yok/);
});

test('asset add: own-capture (açık karar 18) oyun + kayıt kanıtı ve user_provided kaynak türü ister', () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  setStage(sb.cfg, id, 14);
  writeManifest(sb.cfg, id, [row(id, { ...PENDING, asset_id: 'cap1', source_type: 'user_provided' }), row(id, { ...PENDING, asset_id: 'cap2' })]);
  const dl = join(sb.root, 'captures');
  mkdirSync(dl, { recursive: true });
  const src = join(dl, '2026-12-01 20-15-03.mp4');
  writeFileSync(src, 'capture-bytes');
  const m = 'own-capture';
  assert.ok((ACQUISITION_METHODS as readonly string[]).includes(m));
  const cap = (asset: string, evidence: string) => addAsset(sb!.cfg, loadState(sb!.cfg, id), { asset, from: src, method: m, evidence });
  assert.throws(() => cap('cap1', 'kayıt: 2026-12-01, OBS'), /oyunu ve platformu/);
  assert.throws(() => cap('cap1', 'oyun: Example Game, PC'), /kayıt tarihini/);
  const ev = 'oyun: Example Game, PC · kayıt: 2026-12-01, OBS (H.264 1080p30 CFR)';
  assert.throws(() => cap('cap2', ev), /user_provided olmalı/);
  const r = cap('cap1', ev);
  const rows = readManifest(productionDir(sb.cfg, CH, id))!.rows;
  assert.equal(rows.get('cap1')!.acquisition_method, m);
  assert.equal(rows.get('cap1')!.rights_status, 'VERIFIED', 'own-capture user_provided satırı açık karar 21 ile VERIFIED olur');
  assert.equal(rows.get('cap1')!.verified_by, 'user');
  assert.equal(r.sha256, sha256FileSync(src));
  assert.equal(r.created, false);
  // Elle yazılmış tutarsız satır manifest denetiminden geçmez.
  writeManifest(sb.cfg, id, [row(id, { ...PENDING, asset_id: 'cap3', acquisition_method: m })]);
  assert.match(readManifest(productionDir(sb.cfg, CH, id))!.problems.join('\n'), /own-capture.*user_provided/);
});

test('asset add: kullanıcının verdiği dosya (açık karar 21) satırı açar ve VERIFIED verified_by=user yazar', () => {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  setStage(sb.cfg, id, 14);
  const dl = join(sb.root, 'from-user');
  mkdirSync(dl, { recursive: true });
  const src = join(dl, 'random-npc-interaction.mp4');
  writeFileSync(src, 'user-bytes');
  const ev = 'kullanıcı verdi, 2026-11-27';
  const up = (asset: string, from = src, title?: string) =>
    addAsset(sb!.cfg, loadState(sb!.cfg, id), { asset, from, method: 'user-provided', evidence: ev, title });

  // Manifest yokken: dosya oluşur, satır açılır. Diğer yöntem manifest yokken yine durur.
  assert.throws(() => addAsset(sb!.cfg, loadState(sb!.cfg, id), { asset: 'x', from: src, ...OK }), /gameplay-researcher.*user-provided \| own-capture/);
  const r = up('N1');
  assert.equal(r.created, true);
  assert.equal(r.rights_status, 'VERIFIED');
  const m1 = readManifest(productionDir(sb.cfg, CH, id))!;
  assert.deepEqual(m1.problems, []);
  const n1 = m1.rows.get('N1')!;
  assert.equal(n1.source_type, 'user_provided');
  assert.equal(n1.source_title, 'random-npc-interaction.mp4');
  assert.equal(n1.acquisition_method, 'user-provided');
  assert.equal(n1.acquisition_evidence, ev);
  assert.equal(n1.verified_by, 'user');
  assert.match(n1.verified_at, /^\d{4}-\d{2}-\d{2}T/);
  assert.equal(n1.reviewer_note, 'açık karar 21');
  assert.equal(n1.sha256, sha256FileSync(src));
  assert.match(loadState(sb.cfg, id).events.at(-1)!.detail!, /satır açıldı; VERIFIED, verified_by=user/);

  // Var olan manifeste ikinci satır eklenir; ilk satır değişmez. --title source_title'a yazılır.
  const src2 = join(dl, 'scope.mp4');
  writeFileSync(src2, 'scope-bytes');
  up('SCOPE', src2, 'Scope zoom clip');
  const m2 = readManifest(productionDir(sb.cfg, CH, id))!;
  assert.deepEqual(m2.problems, []);
  assert.deepEqual(m2.rows.get('N1'), n1);
  assert.equal(m2.rows.get('SCOPE')!.source_title, 'Scope zoom clip');
  assert.equal(m2.rows.get('SCOPE')!.rights_status, 'VERIFIED');

  // VERIFIED satırın dosyası değiştirilemez (yeni dosya yeni satır).
  assert.throws(() => up('N1', src2), /VERIFIED; onaylı satırın dosyası değiştirilemez/);

  // gameplay-researcher'ın yazdığı user_provided PENDING satır da VERIFIED olur; başka kaynak türü PENDING kalır.
  writeManifest(sb.cfg, id, [row(id, { ...PENDING, asset_id: 'u1', source_type: 'user_provided', reviewer_note: 'HUD aralığı riskli' }), row(id, { ...PENDING, asset_id: 'o1' })]);
  assert.equal(up('u1').rights_status, 'VERIFIED');
  assert.equal(up('o1', src2).rights_status, 'PENDING RIGHTS REVIEW');
  const m3 = readManifest(productionDir(sb.cfg, CH, id))!;
  assert.equal(m3.rows.get('u1')!.reviewer_note, 'HUD aralığı riskli', 'var olan not korunur');
  assert.equal(m3.rows.get('o1')!.verified_by, '');
});

test('asset add: yasak, göreli, repo içi, vault içi ve assets/ içi kaynak reddedilir', () => {
  const { id } = setup();
  assert.throws(() => add(id, { from: `${FORBIDDEN_MEDIA}\\clip.mp4` }), /yasak yolda/);
  assert.throws(() => add(id, { from: 'downloads/clip.mp4' }), /mutlak yol/);
  const inRepo = join(sb!.cfg.repoRoot, 'clip.mp4');
  writeFileSync(inRepo, 'x');
  assert.throws(() => add(id, { from: inRepo }), /repo içinde/);
  const inVault = join(sb!.cfg.vaultDir, 'clip.mp4');
  writeFileSync(inVault, 'x');
  assert.throws(() => add(id, { from: inVault }), /vault içinde/);
  const inAssets = writeMediaFile(sb!.cfg, id, 'assets/raw.mp4', 'x');
  assert.throws(() => add(id, { from: inAssets }), /assets\/ klasöründe/);
  assert.throws(() => add(id, { from: join(sb!.root, 'nope.mp4') }), /Kaynak dosya yok/);
});

test('asset add: REJECTED ve VERIFIED satıra dosya bağlanmaz; MEDIA_DIR yoksa durur', () => {
  const { id, src } = setup();
  writeManifest(sb!.cfg, id, [row(id, { ...PENDING, rights_status: 'REJECTED' }), row(id, { asset_id: 'ok1', sha256: 'abc' })]);
  const csv = readFileSync(join(productionDir(sb!.cfg, CH, id), 'asset-manifest.csv'), 'utf8');
  assert.throws(() => add(id, { from: src }), /REJECTED/);
  assert.throws(() => add(id, { from: src, asset: 'ok1' }), /VERIFIED; onaylı satırın dosyası değiştirilemez/);
  assert.equal(readFileSync(join(productionDir(sb!.cfg, CH, id), 'asset-manifest.csv'), 'utf8'), csv, 'manifest değişmedi');

  sb!.cfg.mediaDir = undefined;
  assert.throws(() => add(id, { from: src, asset: 'ok1' }), /MEDIA_DIR/);
});
