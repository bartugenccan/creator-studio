/** cs hooks | packaging | retention | clips: danışma araçları. Hepsi sentetik veriyle; gerçek kanal performansı değildir. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { clipsRun, findClips, openingContext, sentences } from '../src/editorial/clips.ts';
import { formulas, hooksRun, parseCandidates, scoreHook } from '../src/editorial/hooks.ts';
import { PACKAGING_SCHEMA, checkCandidate, packagingRun } from '../src/editorial/packaging.ts';
import { RETENTION_PARAMS, analyzeRetention, parseRetentionCsv, retentionRun, storyboardBeats } from '../src/editorial/retention.ts';
import { WORDS_SCHEMA, type Word } from '../src/editplan.ts';
import { CHANNELS, productionDir } from '../src/paths.ts';
import { loadState, saveState } from '../src/state.ts';
import { hashTree } from '../src/util.ts';
import { CC_ID, type Sandbox, sandbox, startedProduction, write } from './helpers.ts';

const CC = 'cost-culture';
const AI = 'ai-product-building';
let sb: Sandbox | undefined;
afterEach(() => {
  sb?.cleanup();
  sb = undefined;
});

const lines = (): { out: string[]; log: (l: string) => void; text: () => string } => {
  const out: string[] = [];
  return { out, log: (l) => void out.push(l), text: () => out.join('\n') };
};

/** Kelime başına sabit süre; sentetik transkript. */
const timed = (text: string, per = 0.4): Word[] => text.split(/\s+/).map((w, i) => ({ w, start: i * per, end: i * per + per * 0.9 }));
const writeWords = (s: Sandbox, words: Word[]): void =>
  void write(s.cfg, CC, CC_ID, 'words.json', JSON.stringify({ schema: WORDS_SCHEMA, audio: 'audio/raw/take.wav', audio_sha256: 'a'.repeat(64), words }));

const LEDGER = `# Ledger\n\n### C1 — retail\n- label: CONFIRMED\n- sources: S1\n\nUS retail $16,900.\n\n### C2 — guess\n- label: SPECULATION\n- sources: S1\n`;

// ---------- hooks ----------

test('hook formülleri: 21 upstream + 4 repo; kalıplar derlenir, bozuk kaçış karakteri yok, her kanalda uygunluk', () => {
  assert.equal(formulas().filter((f) => f.origin === 'upstream').length, 21);
  assert.equal(formulas().filter((f) => f.origin === 'creator-studio').length, 4);
  for (const f of formulas()) {
    for (const p of f.match) {
      assert.doesNotMatch(p, /[\x00-\x1f]/, `${f.id}: ${JSON.stringify(p)}`);
      new RegExp(p, 'i');
    }
    for (const c of CHANNELS) assert.ok(['core', 'careful', 'avoid'].includes(f.fit[c]), `${f.id} ${c}`);
  }
  const ids = (t: string) => scoreHook(t, { channel: CC, short: true }).formulas.map((x) => x.id);
  assert.ok(ids('This steel Rolex Daytona has two prices.').includes('the-contradiction'));
  assert.ok(ids('Paying for it is the easy part.').includes('the-hidden-mechanism'));
});

test('Cost & Culture: bileşik sayı yok, "you" + kayıp baskısı uyarılır; AI kanalında yardımcı sayı var', () => {
  const cc = (t: string) => scoreHook(t, { channel: CC, short: true });
  // CC-009 onaylı açılışı (upstream: 32/WEAK, "you ekle") ile uydurma kayıp cümlesi (upstream: 55/WORKABLE)
  const approved = cc('This steel Rolex Daytona has two prices.');
  const pressure = cc('You are losing money on every Rolex you never buy, so why wait?');
  assert.deepEqual([approved.signal, pressure.signal], [null, null]);
  assert.match(pressure.flags.join(), /"you" \+ kayıp/);
  assert.match(pressure.flags.join(), /mutlak iddia/);
  assert.doesNotMatch(approved.flags.join(), /baskısı|mutlak|abartılı|kaçınılır/);
  const ai = (t: string) => scoreHook(t, { channel: AI, short: true }).signal!;
  assert.ok(ai('You lose: the agent has a second bug.') > ai('The agent has a second bug.'));
  const o = lines();
  sb = sandbox();
  hooksRun(sb.cfg, { channel: CC, format: 'narrated-short', hooks: ['This watch has two prices.'] }, o.log);
  assert.doesNotMatch(o.text(), /\/100/);
});

test('süre bandı formata göre; uyarılar: mutlak iddia, defterde olmayan rakam, markada kaçınılan kalıp', () => {
  const long = 'Rolex sells a watch for one price and the market pays a very different one every single day.';
  assert.ok(scoreHook(long, { channel: CC, short: false }).properties.brevity > scoreHook(long, { channel: CC, short: true }).properties.brevity);
  const r = scoreHook('You will never get this $99,000 watch.', { channel: CC, short: true, ledger: LEDGER });
  assert.match(r.flags.join('\n'), /mutlak iddia \(never\)/);
  assert.match(r.flags.join('\n'), /bulunamayan rakam: 99000/);
  assert.doesNotMatch(scoreHook('It costs $16,900.', { channel: CC, short: true, ledger: LEDGER }).flags.join(), /rakam:/);
  assert.match(scoreHook('If you buy watches, watch this.', { channel: CC, short: true }).flags.join(), /kaçınılır/);
});

test('hooks: adaylar story-analysis.md bölümünden; kazanan/bant yazılmaz; hiçbir dosya değişmez', () => {
  assert.deepEqual(parseCandidates('## Hook adayları (3)\n- H1 · the-question · "Why two prices?"\n- Seçim: H1 · en açık · karar: scriptwriter\n## Diğer\n- H9 "x"\n'), {
    candidates: [{ id: 'H1', text: 'Why two prices?' }],
    selection: 'Seçim: H1 · en açık · karar: scriptwriter',
  });
  sb = sandbox();
  startedProduction(sb.cfg, CC_ID, CC);
  write(sb.cfg, CC, CC_ID, 'story-analysis.md', '# A\n\n## Hook adayları\n- H1 · x · "This watch has two prices."\n- H2 · y · "Why does one watch cost two amounts?"\n');
  write(sb.cfg, CC, CC_ID, 'script.v1.md', '---\nversion: 1\n---\n## 1. Hook\nThis watch has two prices.\n<!-- claims: C1 -->\n[VISUAL: x]\n## 2. Payoff\nThe second price is access to the watch.\n');
  const before = hashTree(sb.root);
  const o = lines();
  assert.equal(hooksRun(sb.cfg, { id: CC_ID }, o.log), 0);
  assert.match(o.text(), /H1 {2}"This watch has two prices\."/);
  assert.match(o.text(), /script\.v1\.md açılışı/);
  assert.match(o.text(), /açılış ↔ son bölüm: .*watch/);
  assert.doesNotMatch(o.text(), /winner|kazanan: |STRONG|WEAK/);
  assert.deepEqual(hashTree(sb.root), before);
  assert.throws(() => hooksRun(sb!.cfg, { hooks: ['x'] }, o.log), /Kanal gerekli/);
});

// ---------- packaging ----------

test('packaging: metinsiz kapak geçerli; tekrar, bağırma, desteksiz vaat ve rakam uyarılır', () => {
  const ctx = { channel: CC, format: 'short', ledger: LEDGER, script: '## 1\nRetail is $16,900 for the watch.\n<!-- claims: C1 -->\n' } as const;
  const good = checkCandidate({ id: 'T1', title: 'The $16,900 Watch', visual: 'v', relation: 'r', promise: 'p', claims: ['C1'] }, ctx);
  assert.deepEqual(good.filter((f) => f.level === 'UYARI'), []);
  assert.ok(good.some((f) => f.code === 'thumb-text' && f.level === 'NOT'));
  const bad = checkCandidate({ id: 'T2', title: 'The SECRET $40,000 Watch', thumbnail_text: 'SECRET WATCH', claims: ['C2', 'C7'] }, ctx);
  const codes = bad.filter((f) => f.level === 'UYARI').map((f) => f.code);
  for (const c of ['shouting', 'vague', 'clickbait', 'duplicate', 'unsupported-number', 'claim']) assert.ok(codes.includes(c), c);
  // uzun video eşikleri Short'a uygulanmaz
  const t = 'A Very Long Title About The Price Of One Steel Watch In Today Market';
  assert.ok(checkCandidate({ id: 'a', title: t }, { channel: AI, format: 'long' }).some((f) => f.code === 'length'));
  assert.ok(!checkCandidate({ id: 'a', title: t }, { channel: AI, format: 'short' }).some((f) => f.code === 'length'));
});

test('packaging komutu: packaging.json ve title-options.md; publishing-metadata dahil hiçbir dosya değişmez', () => {
  sb = sandbox();
  startedProduction(sb.cfg, CC_ID, CC);
  write(sb.cfg, CC, CC_ID, 'publishing-metadata.md', '---\nstatus: approved\ntitle: x\n---\n');
  write(sb.cfg, CC, CC_ID, 'title-options.md', '| T1 | **Two Prices** | not |\n');
  const o = lines();
  let before = hashTree(sb.root);
  assert.equal(packagingRun(sb.cfg, { id: CC_ID }, o.log), 0);
  assert.match(o.text(), /title-options\.md/);
  assert.deepEqual(hashTree(sb.root), before);
  write(sb.cfg, CC, CC_ID, 'packaging.json', JSON.stringify({ schema: PACKAGING_SCHEMA, candidates: [{ id: 'T1', title: 'Two Prices' }], selected: { id: 'T9' } }));
  before = hashTree(sb.root);
  const o2 = lines();
  assert.equal(packagingRun(sb.cfg, { id: CC_ID }, o2.log), 0);
  assert.match(o2.text(), /seçilen T9 adaylar arasında yok/);
  assert.match(o2.text(), /reason ve by zorunlu/);
  assert.deepEqual(hashTree(sb.root), before);
});

test('packaging: senaryonun frontmatter başlığı, H1 ve ekran notu anlatım sayılmaz', () => {
  const script = '---\ntitle: "The Waitlist Trick"\n---\n\n# The Waitlist Trick\n\n## 1. Hook\nThis watch has two prices.\n\n[SCREEN: "waitlist trick"]\n';
  const f = checkCandidate({ id: 'T1', title: 'The Waitlist Trick' }, { channel: CC, format: 'short', script });
  assert.match(f.find((x) => x.code === 'story')!.message, /waitlist, trick/);
});

// ---------- retention ----------

/** SENTETİK eğri: 600 sn; hızlı açılış, 200. sn'de ani düşüş, 300–420 arası hızlanan kademeli kayıp. */
const synthetic = (): string => {
  const rows = ['# SYNTHETIC test fixture', 'Video position (seconds),Absolute audience retention (%)'];
  let y = 100;
  for (let t = 0; t <= 600; t += 5) {
    if (t > 0) y -= t <= 30 ? 3 : t === 200 ? 9 : t > 300 && t <= 420 ? 0.5 : 0.1;
    rows.push(`${t},${y.toFixed(2)}`);
  }
  return rows.join('\n');
};

test('retention CSV: eksen tahmin edilmez; saat biçimi, yüzde ekseni ve 0–1 değerler', () => {
  const plain = Array.from({ length: 10 }, (_, i) => `${i * 10},${100 - i}`).join('\n');
  assert.throws(() => parseRetentionCsv(`x,y\n${plain}`), /ekseni belirsiz/);
  assert.equal(parseRetentionCsv(`x,y\n${plain}`, { axis: 'seconds' }).samples.at(-1)!.t, 90);
  assert.throws(() => parseRetentionCsv(`Video position (%),Retention\n${plain}`), /--duration/);
  const p = parseRetentionCsv(`Video position (%),Absolute audience retention (%),Relative\n${Array.from({ length: 11 }, (_, i) => `${i * 10},${100 - i},0.5`).join('\n')}`, { duration: 40 });
  assert.equal(p.samples.at(-1)!.t, 40);
  assert.equal(p.samples[0]!.watch, 1);
  const c = parseRetentionCsv(`Time,Audience retention\n${Array.from({ length: 8 }, (_, i) => `0:0${i},${(1 - i / 20).toFixed(2)}`).join('\n')}`);
  assert.equal(c.samples[7]!.t, 7);
  assert.equal(c.samples[0]!.watch, 1);
  assert.equal(c.synthetic, false);
  assert.throws(() => parseRetentionCsv('x,y\n1,2'), /En az 8/);
});

test('retention analizi: açılış, ani düşüş, kademeli aralık; Short eşikleri ayrı', () => {
  const s = parseRetentionCsv(synthetic()).samples;
  const a = analyzeRetention(s, 600, RETENTION_PARAMS.long);
  assert.ok(Math.abs(a.opening.lost - 0.18) < 0.005, String(a.opening.lost));
  assert.equal(a.cliffs.length, 1);
  assert.ok(a.cliffs[0]!.from <= 195 + 1e-6 && a.cliffs[0]!.to >= 200 - 1e-6);
  assert.ok(a.slides.some((x) => x.from >= 270 && x.to <= 450), JSON.stringify(a.slides));
  const short = Array.from({ length: 41 }, (_, t) => ({ t, watch: 1.2 - t * 0.005 - (t >= 20 ? 0.12 : 0) }));
  const b = analyzeRetention(short, 40, RETENTION_PARAMS.short);
  assert.equal(b.opening.seconds, 3);
  assert.equal(b.cliffs.length, 1);
  // düz eğri: uydurma bulgu yok
  const flat = analyzeRetention(Array.from({ length: 21 }, (_, i) => ({ t: i * 30, watch: 1 - i * 0.01 })), 600, RETENTION_PARAMS.long);
  assert.deepEqual([flat.cliffs, flat.slides], [[], []]);
});

test('retention: birkaç adıma yayılan düşüş birleşince yakalanır; yavaş damlama ani düşüş sayılmaz', () => {
  const curve = (end: number, step: number, loss: (t: number) => number) => {
    let watch = 1;
    return Array.from({ length: end / step + 1 }, (_, i) => {
      if (i) watch -= loss(i * step);
      return { t: i * step, watch };
    });
  };
  // 200–210 arası üç adımda 4,5 puan (hiçbir adım tek başına 3 puan değil)
  const long = analyzeRetention(curve(600, 5, (t) => (t >= 200 && t <= 210 ? 0.015 : 0.001)), 600, RETENTION_PARAMS.long);
  assert.equal(long.cliffs.length, 1);
  assert.ok(Math.abs(long.cliffs[0]!.lost - 0.045) < 1e-6, String(long.cliffs[0]!.lost));
  // Short: 3 saniyede 9 puan
  const short = analyzeRetention(curve(40, 1, (t) => (t >= 20 && t <= 22 ? 0.03 : 0.005)), 40, RETENTION_PARAMS.short);
  assert.equal(short.cliffs.length, 1);
  assert.deepEqual([short.cliffs[0]!.from, short.cliffs[0]!.to], [19, 22]);
  const drip = analyzeRetention(curve(600, 5, (t) => (t > 400 ? 0.002 : 0)), 600, RETENTION_PARAMS.long);
  assert.deepEqual(drip.cliffs, []);
  // 10 sn süren hızlı kayıp ani düşüş değil, hızlanan kademeli kayıptır
  const long10 = analyzeRetention(curve(45, 1, (t) => (t >= 30 && t <= 39 ? 0.016 : 0.005)), 45, RETENTION_PARAMS.short);
  assert.deepEqual(long10.cliffs, []);
  // pencereler sabit ızgaradadır: bildirilen aralık düşüşle örtüşür, sınırları birebir olmayabilir
  assert.ok(long10.slides.some((x) => x.from < 39 && x.to > 33), JSON.stringify(long10.slides));
});

test('retention komutu: transkript + storyboard eşlemesi, SENTETİK etiketi, state değişmez, productions\'a yazmaz', () => {
  sb = sandbox();
  startedProduction(sb.cfg, CC_ID, CC);
  const words = timed(Array.from({ length: 1500 }, (_, i) => (i === 0 ? 'Opening' : i === 480 ? 'Sponsor' : i === 481 ? 'break' : i === 482 ? 'starts' : `w${i}`)).join(' '));
  writeWords(sb, words);
  const sbMd = '## S01 · Hook\n| Anlatım | "Opening w1 w2 w3" |\n| Görüntü | plate |\n\n## S02 · Sponsor\n| Anlatım | "Sponsor break starts w483" |\n| Görüntü | static card |\n';
  write(sb.cfg, CC, CC_ID, 'storyboard.md', sbMd);
  assert.deepEqual(storyboardBeats(sbMd, words, 600).beats.map((x) => [x.id, Math.round(x.start)]), [['S01', 0], ['S02', 192]]);
  const csv = join(sb.root, 'syn.csv');
  writeFileSync(csv, synthetic());
  const before = hashTree(productionDir(sb.cfg, CC, CC_ID));
  const o = lines();
  assert.equal(retentionRun(sb.cfg, CC_ID, { csv, duration: '600' }, o.log), 0);
  assert.match(o.text(), /SENTETİK VERİ/);
  assert.match(o.text(), /S02 — Görüntü: static card/);
  assert.match(o.text(), /Sponsor break/);
  assert.match(o.text(), /nedeni bu veriden bilinemez/);
  assert.throws(() => retentionRun(sb!.cfg, CC_ID, { csv, duration: '600', out: join(productionDir(sb!.cfg, CC, CC_ID), 'analytics', 'x.md') }, o.log), /Sentetik/);
  const out = join(sb.root, 'report.md');
  retentionRun(sb.cfg, CC_ID, { csv, duration: '600', out }, o.log);
  assert.match(readFileSync(out, 'utf8'), /Tutma analizi/);
  assert.throws(() => retentionRun(sb!.cfg, CC_ID, { csv, duration: '600', out }, o.log), /zaten var/);
  assert.deepEqual(hashTree(productionDir(sb.cfg, CC, CC_ID)), before);
});

test('retention: cs analytics anlık görüntüsü de girdi olur', () => {
  sb = sandbox();
  startedProduction(sb.cfg, CC_ID, CC);
  const snap = join(sb.root, '2026-12-01.json');
  writeFileSync(snap, JSON.stringify({ schema: 'creator-studio/analytics@1', video_duration_s: 100, retention: Array.from({ length: 11 }, (_, i) => ({ ratio: i / 10, watch: 1 - i * 0.04, relative: null })) }));
  const o = lines();
  assert.equal(retentionRun(sb.cfg, CC_ID, { csv: snap }, o.log), 0);
  assert.doesNotMatch(o.text(), /SENTETİK/);
  assert.match(o.text(), /transkript eşlemesi yok/);
});

// ---------- clips ----------

const LONG = [
  // bağımsız + dönüşlü (≈24 sn)
  'Cinemas sell tickets to fill the room every single night of the week.',
  'Most people assume the ticket is where the theater earns its money.',
  'But the studio takes a large share of that ticket during opening weeks.',
  'The snack counter belongs to the theater alone.',
  'So the cheap bucket of corn carries the whole building on its back.',
  // dolgu: dönüşsüz
  'The lobby is wide and the carpet is red and the lights are warm and soft.',
  'The staff wear black shirts and the doors open early in the evening for guests.',
].join(' ');

test('clips: dönüşlü, cümleyle biten aralık; bağlama dayalı açılış TÜREV; zorla aday üretilmez', () => {
  const clips = findClips(sentences(timed(LONG)), 20, 55);
  assert.ok(clips.length >= 1);
  assert.ok(clips[0]!.first.startsWith('Cinemas sell'));
  assert.deepEqual(clips[0]!.context, []);
  assert.ok(clips[0]!.end - clips[0]!.start >= 20 && clips[0]!.last.endsWith('.'));
  for (let i = 1; i < clips.length; i++) assert.ok(clips[i]!.start >= clips[i - 1]!.end);
  const dep = findClips(sentences(timed('But that is why it works for them in the end every time we look. However the other number tells a very different story about the same place and its owners over many long years of trading in town. It never changes.')), 10, 55);
  assert.ok(dep.length && dep[0]!.context.length, JSON.stringify(dep));
  assert.deepEqual(findClips(sentences(timed('Short one. Another short one.')), 20, 55), []);
  assert.ok(openingContext('The first is around seventeen thousand dollars.').length);
  assert.deepEqual(openingContext('Cinemas sell tickets to fill the room.'), []);
});

test('clips komutu: yalnız uzun video; rapor TÜREV/KLİP ve boş karar alanları; prodüksiyon değişmez', () => {
  sb = sandbox();
  startedProduction(sb.cfg, CC_ID, CC);
  writeWords(sb, timed(LONG));
  const before = hashTree(productionDir(sb.cfg, CC, CC_ID));
  const o = lines();
  assert.equal(clipsRun(sb.cfg, CC_ID, {}, o.log), 0);
  assert.match(o.text(), /KLİP adayı/);
  assert.match(o.text(), /yeni açılış cümlesi/);
  assert.match(o.text(), /9:16 kadraj/);
  assert.deepEqual(hashTree(productionDir(sb.cfg, CC, CC_ID)), before);
  const out = join(sb.root, 'clips.md');
  clipsRun(sb.cfg, CC_ID, { out }, o.log);
  assert.ok(existsSync(out));
  const s = loadState(sb.cfg, CC_ID);
  s.format = 'narrated-short';
  saveState(sb.cfg, s);
  assert.throws(() => clipsRun(sb!.cfg, CC_ID, {}, o.log), /zaten dikey Short/);
});
