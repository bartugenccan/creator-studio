/** cs chapters ve açıklama bölüm denetimi. Pilot regresyonu gerçek pilot dosyalarını yalnız okur. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { CHAPTERS_FILE, cardChapters, chapterLines, chapterStamp, chaptersRun, findPhrase, headingChapters, scriptSections, upsertChapterSection } from '../src/chapters.ts';
import type { Word } from '../src/editplan.ts';
import { productionDir } from '../src/paths.ts';
import { chapterProblems, lastChapterProblems } from '../src/publish/metadata.ts';
import { loadState, saveState } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { GAMING_ID, type Sandbox, sandbox } from './helpers.ts';
import { CH, approvedProduction, writeMediaFile, writePlan, writeWords } from './phase4-fixtures.ts';

let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

const PILOT = join(import.meta.dirname, '..', '..', 'productions', 'gaming-entertainment', 'gaming-gta6-living-world-001');
const pj = <T>(f: string): T => JSON.parse(readFileSync(join(PILOT, f), 'utf8')) as T;

test('pilot regresyonu: RetroTitleCard + zaman çizelgesi → açıklamadaki 8 satır', { skip: !existsSync(join(PILOT, 'overlay-plan.json')) }, () => {
  const plan = pj<{ intro_seconds: number; pauses: { before_word: number; seconds: number; cut_at?: number }[] }>('edit-plan.json');
  const words = pj<{ words: Word[] }>('words.json').words;
  const elements = pj<{ elements: unknown[] }>('overlay-plan.json').elements as Parameters<typeof cardChapters>[2];
  const { lines, introDropped } = chapterLines(cardChapters(plan, words, elements), 'Intro');
  const want = ['0:00 Intro', '0:38 Welcome to Vice City', '1:38 Who Lives When You Look Away?', '2:21 Jason and Lucia, Off-Screen', '3:53 The Cast Rockstar Built', '5:29 From Red Dead to Vice City', '7:17 Open 24 Hours', '8:34 Built to Feel Alive'];
  assert.deepEqual(lines, want);
  assert.equal(introDropped, false);
  // onaylı açıklamada aynı satırlar var ve kurallara uyuyor
  const md = readFileSync(join(PILOT, 'publishing-metadata.md'), 'utf8');
  for (const l of want) assert.ok(md.includes(`\n${l}`), l);
  assert.deepEqual(chapterProblems(want.join('\n'), 636.43), []);
});

test('chapterStamp: aşağı yuvarlama ve saat biçimi', () => {
  assert.equal(chapterStamp(0), '0:00');
  assert.equal(chapterStamp(38.999), '0:38');
  assert.equal(chapterStamp(59.9999999), '1:00'); // kayan nokta payı (1e-6) içinde
  assert.equal(chapterStamp(98.61), '1:38');
  assert.equal(chapterStamp(600), '10:00');
  assert.equal(chapterStamp(3599.9), '59:59');
  assert.equal(chapterStamp(3600), '1:00:00');
  assert.equal(chapterStamp(3725.5), '1:02:05');
  assert.throws(() => chapterStamp(-1), /geçersiz/);
});

test('chapterProblems: kurallar yalnız damga varsa; her ihlal ayrı', () => {
  assert.deepEqual(chapterProblems('Plain description.\nNo stamps here: 12 items.'), []);
  assert.deepEqual(chapterProblems('Intro text\n\n0:00 Intro\n0:15 One\n1:00 Two\n\nSources: …'), []);
  assert.match(chapterProblems('0:05 Intro\n0:20 A\n0:40 B').join(), /0:00 olmalı/);
  assert.match(chapterProblems('0:00 Intro\n0:20 A').join(), /en az 3/);
  assert.match(chapterProblems('0:00 Intro\n0:40 A\n0:30 B').join(), /artan sırada/);
  assert.match(chapterProblems('0:00 Intro\n0:09 A\n0:40 B').join(), /bölüm 9 sn/);
  assert.match(chapterProblems('0:00 Intro\n0:75 A\n1:40 B').join(), /okunamadı/);
  assert.deepEqual(chapterProblems('0:00 Intro\n0:20 A\n1:00:00 B'), []);
  // son bölüm yalnız süre biliniyorsa
  assert.deepEqual(lastChapterProblems('0:00 A\n0:20 B\n0:40 C'), []);
  assert.deepEqual(lastChapterProblems('0:00 A\n0:20 B\n0:40 C', 50.9), []);
  assert.match(lastChapterProblems('0:00 A\n0:20 B\n0:40 C', 49.5).join(), /son bölüm 9 sn/);
  assert.match(chapterProblems('0:00 A\n0:20 B\n0:40 C', 45).join(), /son bölüm/);
});

test('senaryo başlıkları: gövde ilk kelimeleri, yorum ve notlar atlanır; sayı okunuşu farkı tolere', () => {
  const md = `---\ntitle: t\n---\n\n<!-- top\ncomment -->\n## 1. Cold open\n<!-- claims: C1 -->\n[VISUAL: x]\nRight after the game came out, one player posted.\n\n## 2. Context\n[SFX: s]\nThe game launched on November 19th, 2026 everywhere.\n`;
  const secs = scriptSections(md);
  assert.deepEqual(secs, [
    { title: 'Cold open', words: ['right', 'after', 'the', 'game', 'came', 'out'] },
    { title: 'Context', words: ['the', 'game', 'launched', 'on', 'november', '19'] },
  ]);
  const spoken = ['right', 'after', 'the', 'game', 'came', 'out', 'the', 'game', 'launched', 'on', 'november', 'nineteen', 'twenty'];
  assert.equal(findPhrase(spoken, secs[1]!.words, 1), 6);
  assert.equal(findPhrase(spoken, ['launched', 'yesterday', 'in', 'paris'], 0), -1);
});

const WORDS: Word[] = [];
for (let i = 0; i < 40; i++) WORDS.push({ w: i === 0 ? 'Hello' : i === 20 ? 'Second' : `w${i}.`, start: i * 1.5, end: i * 1.5 + 1 });

test('headingChapters: eşleşme ve eşleşmeme hatası', () => {
  const plan = { intro_seconds: 6, pauses: [{ before_word: 20, seconds: 2 }] };
  const pts = headingChapters(plan, WORDS, [
    { title: 'Open', words: ['hello', 'w1', 'w2'] },
    { title: 'Part two', words: ['second', 'w21', 'w22'] },
  ]);
  // intro 6 + word0 start 0; ikinci: 6 + 30 + es 2
  assert.deepEqual(pts.map((p) => p.seconds), [6, 38]);
  const { lines, introDropped } = chapterLines(pts, 'Intro');
  assert.deepEqual(lines, ['0:00 Open', '0:38 Part two']);
  assert.equal(introDropped, true);
  assert.throws(() => headingChapters(plan, WORDS, [{ title: 'Missing', words: ['nothing', 'like', 'this'] }]), /Missing.*bulunamadı/);
});

test('upsertChapterSection: yalnız öneri bölümü değişir', () => {
  const raw = '---\nstatus: draft\n---\n\n## Description\n\n```text\nX\n```\n\n## Notlar\n- a\n';
  const once = upsertChapterSection(raw, ['0:00 Intro', '0:20 A', '0:40 B']);
  assert.ok(once.startsWith(raw.trimEnd()));
  assert.match(once, /## Önerilen bölümler \(cs chapters\)[\s\S]*0:20 A/);
  const twice = upsertChapterSection(once, ['0:00 Intro', '0:30 C', '0:50 D']);
  assert.equal((twice.match(/## Önerilen bölümler/g) ?? []).length, 1);
  assert.ok(!twice.includes('0:20 A') && twice.includes('0:30 C'));
  assert.ok(twice.includes('## Notlar\n- a'));
});

function setup(status: string, overlay?: unknown[]): string {
  approvedProduction(sb!.cfg, GAMING_ID);
  writeMediaFile(sb!.cfg, GAMING_ID, 'audio/raw/take1.wav', 'tone');
  writeWords(sb!.cfg, GAMING_ID, 'audio/raw/take1.wav', WORDS);
  writePlan(sb!.cfg, GAMING_ID, [{ id: 's1', words: [0, 39], visual: { type: 'color', color: '#000000' } }], { intro_seconds: 6, pauses: [{ before_word: 20, seconds: 2 }, { before_word: 30, seconds: 2 }] });
  const dir = productionDir(sb!.cfg, CH, GAMING_ID);
  if (overlay) writeFileSync(join(dir, 'overlay-plan.json'), JSON.stringify({ elements: overlay }));
  writeFileSync(join(dir, 'publishing-metadata.md'), `---\nstatus: ${status}\n---\n\n## Description\n\n\`\`\`text\nHi\n\`\`\`\n`);
  return dir;
}

test('chaptersRun: kartlardan; draft metadata\'ya öneri bölümü, approved\'a dokunulmaz', () => {
  sb = sandbox();
  const cards = [
    { id: 'SEC1', kind: 'RetroTitleCard', from: 20, leadIn: 'pause', data: { title: 'Second Act' } },
    { id: 'SEC2', kind: 'RetroTitleCard', from: 30, leadIn: 'pause', data: { title: 'Third Act' } },
    { id: 'X', kind: 'InfoCard', from: 5, data: { title: 'not a chapter' } },
  ];
  const dir = setup('draft', cards);
  const logs: string[] = [];
  assert.equal(chaptersRun(sb.cfg, GAMING_ID, {}, (l) => logs.push(l)), 0);
  // SEC1: önceki kelime (19) bitişi = es başlangıcı: 6 + 19*1.5+1 = 35.5; SEC2: 6 + 29*1.5+1 + 2 = 52.5
  assert.deepEqual(logs.slice(0, 3), ['0:00 Intro', '0:35 Second Act', '0:52 Third Act']);
  assert.match(readFileSync(join(dir, CHAPTERS_FILE), 'utf8'), /SEC1/);
  const meta = readFileSync(join(dir, 'publishing-metadata.md'), 'utf8');
  assert.match(meta, /## Önerilen bölümler \(cs chapters\)[\s\S]*0:35 Second Act/);
  assert.match(meta, /```text\nHi\n```/);

  sb.cleanup();
  sb = sandbox();
  const dir2 = setup('approved', cards);
  const before = sha256FileSync(join(dir2, 'publishing-metadata.md'));
  const logs2: string[] = [];
  assert.equal(chaptersRun(sb.cfg, GAMING_ID, { introLabel: 'Cold open' }, (l) => logs2.push(l)), 0);
  assert.equal(logs2[0], '0:00 Cold open');
  assert.equal(sha256FileSync(join(dir2, 'publishing-metadata.md')), before);
  assert.ok(logs2.some((l) => /approved; dokunulmadı/.test(l)));
});

test('chaptersRun: kart yoksa onaylı senaryo başlıkları; eşleşmezse hata', () => {
  sb = sandbox();
  const dir = setup('draft');
  const script = '---\ntitle: t\n---\n\n## Open\nHello w1 w2 w3.\n\n## Middle\nSecond w21 w22.\n\n## End\nw30 w31 w32 w33.\n';
  writeFileSync(join(dir, 'script.v1.md'), script);
  const s = loadState(sb.cfg, GAMING_ID);
  s.gates.G2!.files = { 'script.v1.md': sha256FileSync(join(dir, 'script.v1.md')) };
  saveState(sb.cfg, s);
  const logs: string[] = [];
  assert.equal(chaptersRun(sb.cfg, GAMING_ID, {}, (l) => logs.push(l)), 0);
  // Open 6 sn'de (<10) → 0:00; Middle 6+30+2=38; End 6+45+4=55
  assert.deepEqual(logs.slice(0, 3), ['0:00 Open', '0:38 Middle', '0:55 End']);

  writeFileSync(join(dir, 'script.v1.md'), script.replace('Second w21 w22.', 'Nothing matches here.'));
  assert.throws(() => chaptersRun(sb!.cfg, GAMING_ID, {}, () => {}), /Middle.*bulunamadı/);
});
