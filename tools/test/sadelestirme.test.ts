/** Madde 13: ara taslak paneli, cs claims (iddia ↔ ledger), cs g4-ready (HIGH da kapatır, accepted_high). */
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { afterEach, test } from 'node:test';
import { RESEARCH_ROUND_LIMIT, citedClaims, claimsReport, claimsRun, parseLedger } from '../src/claims.ts';
import { g4Readiness, highKey, unacceptedHigh } from '../src/g4ready.ts';
import { narrationDiff } from '../src/narration.ts';
import { approveG3, reviewInfo } from '../src/ops.ts';
import { INTERIM_REVIEWS, REVIEWS } from '../src/stages.ts';
import { loadState, saveState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox, write } from './helpers.ts';
import { CH, approvedProduction, row, setStage, writeManifest, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

test('INTERIM_REVIEWS: her kanalda tam panelin alt kümesi; Gaming ara taslakta retention-critic + skeptic', () => {
  assert.deepEqual(INTERIM_REVIEWS['gaming-entertainment'], ['retention-critic', 'skeptic']);
  for (const ch of Object.keys(REVIEWS) as (keyof typeof REVIEWS)[]) {
    const full = REVIEWS[ch].map((r) => r.agent);
    assert.ok(INTERIM_REVIEWS[ch].every((a) => full.includes(a)), ch);
  }
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  assert.deepEqual(reviewInfo(sb.cfg, GAMING_ID).interim, ['retention-critic', 'skeptic']);
});

const LEDGER = `# Claim ledger

## A

### C1 — çıkış tarihi
- claim: x
- label: CONFIRMED
- sources: S1, S2

### C2 — yorum
- label: INTERPRETATION
- sources: S1

### C3 — tahmin
- label: SPECULATION
- sources: S2

### C4 — kaynaksız
- label: OBSERVED
- sources:

### C5a — bilinmeyen kaynak
- label: STRONGLY SUPPORTED
- sources: S1, S9

### C6 — aralık içi
- label: OBSERVED
- sources: S2

### C7 — aralık içi
- label: OBSERVED
- sources: S2
`;
const SOURCES = 'source_id,title,url\nS1,One,https://example.test/1\nS2,"Two, quoted",https://example.test/2\n';

test('parseLedger: blok, etiket, kaynak listesi; harf ekli kimlik', () => {
  const l = parseLedger(LEDGER);
  assert.equal(l.size, 7);
  assert.deepEqual(l.get('C1'), { id: 'C1', label: 'CONFIRMED', sources: ['S1', 'S2'] });
  assert.deepEqual(l.get('C4')!.sources, []);
  assert.deepEqual(l.get('C5a')!.sources, ['S1', 'S9']);
});

test('citedClaims: yalnız <!-- claims: --> satırları; aralık ledger kimliklerine açılır; diğer yorumlar sayılmaz', () => {
  const sc = '<!-- Footage rule: C40–C61 are not used. C99 -->\nText.\n<!-- claims: C1, C5a -->\n<!-- claims: C1, C6–C7 -->';
  const ids = citedClaims(sc, parseLedger(LEDGER));
  assert.deepEqual([...ids].sort(), ['C1', 'C5a', 'C6', 'C7']);
  assert.ok(!ids.includes('C40') && !ids.includes('C99'));
});

function claimsProd(script: string): void {
  sb = sandbox();
  approvedProduction(sb.cfg, GAMING_ID);
  write(sb.cfg, CH, GAMING_ID, 'claim-ledger.md', LEDGER);
  write(sb.cfg, CH, GAMING_ID, 'sources.csv', SOURCES);
  write(sb.cfg, CH, GAMING_ID, 'script.v2.md', script);
}

test('claimsReport: destekli iddialar geçer; INTERPRETATION listelenir', () => {
  claimsProd('# S\n\nLine.\n<!-- claims: C1, C2 -->\n');
  const r = claimsReport(sb!.cfg, loadState(sb!.cfg, GAMING_ID));
  assert.equal(r.script, 'script.v2.md');
  assert.deepEqual(r.gaps, []);
  assert.deepEqual(r.interpretation, ['C2']);
  const logs: string[] = [];
  assert.equal(claimsRun(sb!.cfg, GAMING_ID, (l) => logs.push(l)), 0);
  assert.match(logs.join('\n'), /hepsi destekli/);
});

test('claimsReport: ledger\'da yok, SPECULATION, kaynaksız, bilinmeyen kaynak → boşluk, çıkış 1', () => {
  claimsProd('<!-- claims: C3, C4, C5a, C42 -->\n');
  const r = claimsReport(sb!.cfg, loadState(sb!.cfg, GAMING_ID));
  const by = Object.fromEntries(r.gaps.map((g) => [g.id, g.problem]));
  assert.match(by.C3!, /SPECULATION/);
  assert.match(by.C4!, /kaynak yok/);
  assert.match(by.C5a!, /S9/);
  assert.match(by.C42!, /claim-ledger'da yok/);
  assert.equal(claimsRun(sb!.cfg, GAMING_ID, () => {}), 1);
});

test('claimsReport: claims satırı yoksa boşluk; tur sınırı aşılınca kullanıcıya sor', () => {
  claimsProd('# no claims\n');
  const s = loadState(sb!.cfg, GAMING_ID);
  const run = { agent: 'research-agent', snapshot_id: 'x', started_at: '2026-11-25T09:00:00Z', ended_at: '2026-11-25T09:10:00Z', result: 'accepted' as const, changed: [], violations: [] };
  s.runs = Array.from({ length: RESEARCH_ROUND_LIMIT }, () => ({ ...run }));
  saveState(sb!.cfg, s);
  const r = claimsReport(sb!.cfg, loadState(sb!.cfg, GAMING_ID));
  assert.match(r.gaps.map((g) => g.problem).join(' '), /claims: … -->` satırı yok/);
  assert.equal(r.researchRounds, 3);
  assert.equal(r.overLimit, false);
  const logs: string[] = [];
  claimsRun(sb!.cfg, GAMING_ID, (l) => logs.push(l));
  assert.match(logs.join('\n'), /kullanıcıya sor/);
});

test('unacceptedHigh: code ya da code@at ile kabul; MEDIUM sayılmaz', () => {
  const f = [
    { severity: 'HIGH' as const, code: 'loudness', message: 'l' },
    { severity: 'HIGH' as const, code: 'silence', message: 's', at: 12.5 },
    { severity: 'MEDIUM' as const, code: 'audio-bitrate', message: 'm' },
  ];
  assert.equal(highKey(f[1]!), 'silence@12.5');
  assert.deepEqual(unacceptedHigh(f, undefined).map((x) => x.code), ['loudness', 'silence']);
  assert.deepEqual(unacceptedHigh(f, ['loudness']).map((x) => x.code), ['silence']);
  assert.deepEqual(unacceptedHigh(f, ['loudness', 'silence']).map((x) => x.code), ['silence'], 'at varsa kod tek başına yetmez');
  assert.deepEqual(unacceptedHigh(f, ['loudness', 'silence@12.5']), []);
});

/** Aşama 20, G2 + G3 geçerli, VERIFIED manifest, önizleme + ölçüm + kare sayfası + qc-report hepsi eşleşir. */
function g4Prod(findings: unknown[], fmExtra = ''): { id: string; prev: string } {
  sb = sandbox();
  const id = GAMING_ID;
  approvedProduction(sb.cfg, id);
  writeMediaFile(sb.cfg, id, 'audio/raw/take1.wav', 'fake-wav');
  writeWords(sb.cfg, id);
  writeMediaFile(sb.cfg, id, 'graphics/card.png', 'png');
  const clip = writeMediaFile(sb.cfg, id, 'assets/clip1.mp4', 'clip-bytes');
  writePlan(sb.cfg, id);
  narrationDiff(sb.cfg, loadState(sb.cfg, id));
  approveG3(sb.cfg, id, 'user');
  writeManifest(sb.cfg, id, [row(id, { sha256: sha256FileSync(clip) })]);
  setStage(sb.cfg, id, 20);
  const prev = writeMediaFile(sb.cfg, id, 'render/preview.mp4', 'preview');
  const psha = sha256FileSync(prev);
  const meas = writeMediaFile(sb.cfg, id, 'qc/measurements.json', JSON.stringify({ file: 'render/preview.mp4', sha256: psha, open_critical: findings.filter((f) => (f as { severity: string }).severity === 'CRITICAL').length, findings }));
  const sheet = writeMediaFile(sb.cfg, id, 'qc/sheets/sheet-01.jpg', 'jpg');
  writeMediaFile(sb.cfg, id, 'qc/sheets/sheets.json', JSON.stringify({ file: 'render/preview.mp4', sha256: psha, cells: [{}], sheets: [{ file: 'qc/sheets/sheet-01.jpg', sha256: sha256FileSync(sheet) }] }));
  writeFileSync(`${sb.cfg.repoRoot}/productions/${CH}/${id}/qc-report.md`, `---\nrender_sha256: ${psha}\nmeasurements_sha256: ${sha256FileSync(meas)}\nopen_critical: 0\n${fmExtra}---\n`);
  return { id, prev };
}

const HIGH = { severity: 'HIGH', code: 'loudness', message: 'tümleşik loudness -15.5 LUFS (hedef -14 ±1)' };

test('g4Readiness: her şey eşleşir, HIGH yok → hazır', () => {
  const { id } = g4Prod([{ severity: 'MEDIUM', code: 'audio-bitrate', message: 'm' }]);
  const r = g4Readiness(sb!.cfg, loadState(sb!.cfg, id));
  assert.deepEqual(r.problems, []);
  assert.ok(r.ok);
  assert.match(r.notes.join(' '), /MEDIUM\/LOW: 1/);
});

test('g4Readiness: kabul edilmemiş HIGH paketi durdurur; accepted_high ile geçer', () => {
  let { id } = g4Prod([HIGH]);
  let r = g4Readiness(sb!.cfg, loadState(sb!.cfg, id));
  assert.equal(r.ok, false);
  assert.match(r.problems.join('\n'), /HIGH loudness: .*accepted_high'a 'loudness'/);
  sb!.cleanup();
  ({ id } = g4Prod([HIGH], 'accepted_high:\n  - loudness\n'));
  r = g4Readiness(sb!.cfg, loadState(sb!.cfg, id));
  assert.deepEqual(r.problems, []);
  assert.match(r.notes.join(' '), /kabul ettiği HIGH: 1/);
});

test('g4Readiness: kare sayfası eski önizlemeye ait ya da değişmiş → durur; CRITICAL → durur', () => {
  const { id, prev } = g4Prod([]);
  writeFileSync(`${sb!.cfg.mediaDir}/productions/${CH}/${id}/qc/sheets/sheet-01.jpg`, 'changed');
  let r = g4Readiness(sb!.cfg, loadState(sb!.cfg, id));
  assert.match(r.problems.join('\n'), /kare sayfası değişmiş/);
  writeFileSync(prev, 'new preview');
  r = g4Readiness(sb!.cfg, loadState(sb!.cfg, id));
  assert.match(r.problems.join('\n'), /kare sayfaları güncel önizlemeye ait değil/);
  assert.match(r.problems.join('\n'), /QC ölçümü güncel önizlemeye ait değil/);
  sb!.cleanup();
  const c = g4Prod([{ severity: 'CRITICAL', code: 'video-codec', message: 'c' }]);
  r = g4Readiness(sb!.cfg, loadState(sb!.cfg, c.id));
  assert.match(r.problems.join('\n'), /açık CRITICAL: 1/);
});

test('g4Readiness: yanlış aşama ve sheets.json yoksa durur', () => {
  const { id } = g4Prod([]);
  setStage(sb!.cfg, id, 21);
  writeFileSync(`${sb!.cfg.mediaDir}/productions/${CH}/${id}/qc/sheets/sheets.json`, '{}');
  const r = g4Readiness(sb!.cfg, loadState(sb!.cfg, id));
  assert.match(r.problems.join('\n'), /aşama 21/);
  assert.match(r.problems.join('\n'), /kare sayfası listesi boş/);
});
