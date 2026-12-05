/** Kapı, başlatma, ilerleme ve durum işlemleri. Yalnız EP (ana oturum) çalıştırır. */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { checkAll, gateValid, latestScript, reviewsComplete, scriptVersions } from './checks.ts';
import { type Config, type Channel, CHANNELS, checkMediaDir, evaluationsDir, mediaProductionDir, productionDir, productionRel, requireMediaDir } from './paths.ts';
import { FIRST_PRODUCTION_STAGE, type GateId, INTERIM_REVIEWS, REVIEWS, STAGES, stageByNumber } from './stages.ts';
import { type Session, requireHumanSession } from './publish/human.ts';
import { type ScriptRevision, type State, addEvent, listProductions, loadState, newState, saveState } from './state.ts';
import { loadWords } from './editplan.ts';
import { MANIFEST_FILE, validateManifest } from './manifest.ts';
import { MEASUREMENTS_FILE, type Measurements } from './qc.ts';
import { PREVIEW } from './render.ts';
import { fail, fileExists, nowIso, readJson, sha256FileSync } from './util.ts';
import { type IdeaNote, markInProduction, parseFrontmatter, readIdea, readVerdict, selectIdea } from './vault.ts';
import { ttsText } from './voice.ts';
import { PACKAGE_FILE, g5Files, packageCodeOf, verifyPackage } from './publish/package.ts';

/** evaluations/<channel>/<id>.md ya da en yüksek <id>.vN.md. */
export function latestEvaluation(cfg: Config, channel: Channel, id: string): { rel: string; abs: string } | undefined {
  const dir = evaluationsDir(cfg, channel);
  if (!existsSync(dir)) return undefined;
  const esc = id.replace(/[-]/g, '\\-');
  const re = new RegExp(`^${esc}(?:\\.v(\\d+))?\\.md$`);
  const hits = readdirSync(dir)
    .map((f) => ({ f, m: re.exec(f) }))
    .filter((x) => x.m)
    .map((x) => ({ f: x.f, n: x.m![1] ? Number(x.m![1]) : 1 }))
    .sort((a, b) => a.n - b.n);
  const last = hits.at(-1);
  if (!last) return undefined;
  return { rel: `evaluations/${channel}/${last.f}`, abs: join(dir, last.f) };
}

// ---------------------------------------------------------------- G1

export function approveG1(cfg: Config, id: string, waiver?: string): IdeaNote {
  const note = readIdea(cfg, id);
  const ev = latestEvaluation(cfg, note.fm.channel, id);
  if (!ev) fail(`Değerlendirme raporu yok: evaluations/${note.fm.channel}/${id}.md`);
  const verdict = readVerdict(readFileSync(ev.abs, 'utf8'));
  return selectIdea(cfg, id, verdict, waiver);
}

// ---------------------------------------------------------------- başlatma

export function startProduction(cfg: Config, id: string, opts: { fixture?: boolean } = {}): State {
  const note = readIdea(cfg, id);
  if (note.fm.status !== 'selected') fail(`cs start yalnız 'selected' fikirde çalışır (şu an: ${note.fm.status}). G1 ayrı bir adımdır.`);
  for (const c of CHANNELS) {
    if (existsSync(productionDir(cfg, c, id))) fail(`Prodüksiyon klasörü zaten var: ${productionRel(c, id)}`);
  }
  const media = requireMediaDir(cfg);
  const channel = note.fm.channel;
  const dir = productionDir(cfg, channel, id);
  const s = newState({ id, channel, title: note.fm.title, format: note.fm.format, fixture: opts.fixture ?? false, stage: FIRST_PRODUCTION_STAGE });
  s.gates.G1 = {
    gate: 'G1',
    approved_at: String(note.fm.selected_at ?? ''),
    approved_by: 'user',
    recorded_by: 'EP',
    files: {},
    note: 'vault selected (cs gate approve G1)',
    vault_selected_at: note.fm.selected_at ?? null,
  };
  mkdirSync(dir, { recursive: true });
  try {
    saveState(cfg, s);
    const mdir = mediaProductionDir(media, channel, id);
    for (const sub of ['audio/raw', 'audio/post', 'assets', 'render', 'transcribe', 'qc']) mkdirSync(join(mdir, sub), { recursive: true });
    markInProduction(cfg, id, productionRel(channel, id));
  } catch (e) {
    // Vault güncellenemediyse yeni oluşturulan repo klasörünü geri al; vault tek kaynaktır.
    rmSync(dir, { recursive: true, force: true });
    throw e;
  }
  addEvent(s, 'started', `stage ${FIRST_PRODUCTION_STAGE}`);
  saveState(cfg, s);
  return s;
}

// ---------------------------------------------------------------- G2

/** Onayları arşivler ve yeni sürümü mevcut inceleme akışına geri alır. */
export function reopenScriptReview(cfg: Config, id: string): State {
  const s = loadState(cfg, id);
  if (s.paused) fail(`${id} duraklatılmış.`);
  if (s.stage < 8 || s.stage >= 22 || s.publish_status !== 'not_uploaded' || s.upload_id !== null) {
    fail('Senaryo incelemesi yalnız yayın aşamasından önce, yüklenmemiş prodüksiyonlarda (aşama 8–21) yeniden açılır.');
  }
  const previous = s.gates.G2;
  if (!previous) fail('Senaryo incelemesini yeniden açmak için önceki G2 kaydı gerekir.');

  const dir = productionDir(cfg, s.channel, s.id);
  const versions = scriptVersions(dir);
  const approved = versions.find(({ file }) => Object.hasOwn(previous.files, file));
  if (!approved || !fileExists(join(dir, approved.file)) || readSha(cfg, s, approved.file) !== previous.files[approved.file]) {
    fail('Önceki G2 senaryosu eksik veya onaylanan hash ile eşleşmiyor.');
  }
  const latest = versions.at(-1)!;
  if (latest.n <= approved.n || !fileExists(join(dir, latest.file))) {
    fail(`${approved.file} sürümünden daha yeni bir script.vN.md gerekli.`);
  }

  const revision: ScriptRevision = { at: nowIso(), from_stage: s.stage, minimum_version: latest.n, gates: {} };
  const recording = loadWords(dir).words?.audio_sha256;
  if (recording) revision.recording_sha256 = recording;
  const media = checkMediaDir(cfg);
  if (s.stage >= 18 && !media.ok) fail(`Önceki önizleme doğrulanamadı: ${media.errors.join('; ')}`);
  if (media.ok) {
    const preview = join(mediaProductionDir(media.media!, s.channel, s.id), PREVIEW);
    if (fileExists(preview)) revision.preview_sha256 = sha256FileSync(preview);
  }
  for (const gate of ['G2', 'G3', 'G4', 'G5'] as const) {
    const record = s.gates[gate];
    if (record) revision.gates[gate] = record;
    delete s.gates[gate];
  }
  (s.script_revisions ??= []).push(revision);
  s.stage = 7;
  addEvent(s, 'script-reopen', `${revision.from_stage} → 7 · ${approved.file} → ${latest.file}`);
  saveState(cfg, s);
  return s;
}

export function approveG2(cfg: Config, id: string, by: string, note?: string): State {
  const s = loadState(cfg, id);
  if (s.stage !== 8) fail(`G2 yalnız aşama 8'de (USER SCRIPT APPROVAL) verilir; şu an aşama ${s.stage}.`);
  const r = reviewsComplete(cfg, s);
  if (!r.ok) fail(`G2 verilemez:\n  - ${r.problems.join('\n  - ')}`);
  const synthSha = readSha(cfg, s, 'script-review.md');
  s.gates.G2 = {
    gate: 'G2',
    approved_at: nowIso(),
    approved_by: by,
    recorded_by: 'EP',
    files: { [r.script!]: r.sha!, ...r.reviewHashes, 'script-review.md': synthSha },
    ...(note ? { note } : {}),
  };
  addEvent(s, 'gate', `G2 ${r.script} ${r.sha!.slice(0, 12)}`);
  saveState(cfg, s);
  return s;
}

function readSha(cfg: Config, s: State, rel: string): string {
  return sha256FileSync(join(productionDir(cfg, s.channel, s.id), rel));
}

/** Kullanıcının açık isteğiyle: güncel senaryo hash'i için inceleme-hash uyuşmazlığına feragat. */
export function waiveG2(cfg: Config, id: string, reason: string, by: string): State {
  if (!reason.trim()) fail('Feragat için gerekçe gerekir.');
  const s = loadState(cfg, id);
  const r = reviewsComplete(cfg, s);
  if (!r.script) fail('script.vN.md yok.');
  s.waivers.push({ at: nowIso(), gate: 'G2', reason, by, applies_to: { [r.script]: r.sha! } });
  addEvent(s, 'waiver', `G2 ${r.script}: ${reason}`);
  saveState(cfg, s);
  return s;
}

// ---------------------------------------------------------------- G3 / G4

function readFm(abs: string, rel: string): Record<string, unknown> {
  if (!existsSync(abs)) fail(`${rel} yok.`);
  return parseFrontmatter<Record<string, unknown>>(readFileSync(abs, 'utf8')).data;
}

/** G3: kayıt + transkript + anlatım sapmaları, G2'deki senaryoya ve kaydın hash'ine bağlı. */
export function approveG3(cfg: Config, id: string, by: string, note?: string): State {
  const s = loadState(cfg, id);
  if (s.stage !== 13) fail(`G3 yalnız aşama 13'te (TRANSCRIPTION & TIMING) verilir; şu an aşama ${s.stage}.`);
  const g2 = gateValid(cfg, s, 'G2');
  if (!g2.ok) fail(`G3 verilemez; G2 geçerli değil:\n  - ${g2.problems.join('\n  - ')}`);
  const dir = productionDir(cfg, s.channel, s.id);
  const wr = loadWords(dir);
  if (!wr.words) fail(`G3 verilemez:\n  - ${wr.problems.join('\n  - ')}`);
  const rec = join(mediaProductionDir(requireMediaDir(cfg), s.channel, s.id), wr.words.audio);
  if (!existsSync(rec)) fail(`Kayıt yok: ${wr.words.audio}`);
  const recSha = sha256FileSync(rec);
  if (recSha !== wr.words.audio_sha256) fail(`Kayıt words.json'daki sha256 ile eşleşmiyor: ${wr.words.audio}`);
  const script = Object.keys(s.gates.G2!.files).find((f) => /^script\.v\d+\.md$/.test(f))!;
  const wordsSha = sha256FileSync(join(dir, 'words.json'));
  const fm = readFm(join(dir, 'narration-deviations.md'), 'narration-deviations.md');
  const expect: Record<string, string> = {
    script,
    script_sha256: s.gates.G2!.files[script]!,
    words_sha256: wordsSha,
    recording: wr.words.audio,
    recording_sha256: recSha,
  };
  const mism = Object.entries(expect).filter(([k, v]) => String(fm[k] ?? '') !== v).map(([k]) => k);
  if (mism.length) fail(`narration-deviations.md güncel değil (${mism.join(', ')} uyuşmuyor); 'cs narration-diff ${id}' yeniden çalıştırılmalı.`);
  if (!existsSync(join(dir, 'transcript.md'))) fail('transcript.md yok.');
  if (s.script_revisions?.length) {
    const transcript = readFm(join(dir, 'transcript.md'), 'transcript.md');
    if (transcript.words_sha256 !== wordsSha || transcript.recording_sha256 !== recSha || transcript.recording !== wr.words.audio) {
      fail(`transcript.md güncel değil; 'cs narration-diff ${id}' yeniden çalıştırılmalı.`);
    }
    const current = ttsText(readFileSync(join(dir, script), 'utf8'));
    for (const revision of s.script_revisions) {
      const oldG3 = revision.gates.G3;
      const oldRecording = Object.entries(oldG3?.files ?? {}).some(([file, sha]) => file.startsWith('media:') && sha === recSha);
      if (!oldRecording && revision.recording_sha256 !== recSha) continue;
      const oldScript = Object.entries(revision.gates.G2?.files ?? {}).find(([file]) => /^script\.v\d+\.md$/.test(file));
      const oldPath = oldScript && join(dir, oldScript[0]);
      if (!oldScript || !oldPath || !fileExists(oldPath) || sha256FileSync(oldPath) !== oldScript[1] ||
          ttsText(readFileSync(oldPath, 'utf8')) !== current) {
        fail('Önceki senaryonun kaydı güncel anlatıma ait değil. Yeni kayıt ve transkripsiyon gerekli.');
      }
    }
  }
  s.gates.G3 = {
    gate: 'G3',
    approved_at: nowIso(),
    approved_by: by,
    recorded_by: 'EP',
    files: {
      'words.json': wordsSha,
      'transcript.md': readSha(cfg, s, 'transcript.md'),
      'narration-deviations.md': readSha(cfg, s, 'narration-deviations.md'),
      [`media:${wr.words.audio}`]: recSha,
    },
    ...(note ? { note } : {}),
  };
  addEvent(s, 'gate', `G3 ${wr.words.audio} ${recSha.slice(0, 12)} · sapma ${String(fm.deviation_count ?? '?')}`);
  saveState(cfg, s);
  return s;
}

/** G4: ölçülmüş önizleme (açık CRITICAL yok), güncel QC raporu ve geçerli manifest. */
export function approveG4(cfg: Config, id: string, by: string, note?: string): State {
  const s = loadState(cfg, id);
  if (s.stage !== 20) fail(`G4 yalnız aşama 20'de (USER FINAL APPROVAL) verilir; şu an aşama ${s.stage}.`);
  const problems: string[] = [];
  for (const g of ['G2', 'G3'] as GateId[]) {
    const v = gateValid(cfg, s, g);
    if (!v.ok) problems.push(...v.problems);
  }
  const dir = productionDir(cfg, s.channel, s.id);
  const prodMedia = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const preview = join(prodMedia, PREVIEW);
  const measAbs = join(prodMedia, MEASUREMENTS_FILE);
  if (!existsSync(preview)) fail(`${PREVIEW} yok.`);
  if (!existsSync(measAbs)) fail(`${MEASUREMENTS_FILE} yok; önce 'cs qc ${id}'.`);
  const previewSha = sha256FileSync(preview);
  if (s.script_revisions?.some((r) => r.preview_sha256 === previewSha || r.gates.G4?.files[`media:${PREVIEW}`] === previewSha)) {
    fail('G4 için güncel senaryoyla hazırlanmış yeni bir önizleme gerekli.');
  }
  const meas = readJson<Measurements>(measAbs);
  const measSha = sha256FileSync(measAbs);
  if (meas.sha256 !== previewSha || meas.file !== PREVIEW) problems.push('QC ölçümü güncel önizlemeye ait değil; cs qc yeniden çalışmalı');
  if (meas.open_critical !== 0) problems.push(`QC ölçümünde açık CRITICAL: ${meas.open_critical}`);
  const fm = readFm(join(dir, 'qc-report.md'), 'qc-report.md');
  if (String(fm.render_sha256 ?? '') !== previewSha) problems.push('qc-report.md render_sha256 güncel önizlemeyle eşleşmiyor');
  if (String(fm.measurements_sha256 ?? '') !== measSha) problems.push('qc-report.md measurements_sha256 güncel ölçümle eşleşmiyor');
  if (fm.open_critical !== 0) problems.push(`qc-report.md open_critical: ${String(fm.open_critical)} (0 olmalı)`);
  const m = validateManifest(cfg, s);
  if (!m.ok) problems.push(...m.problems.map((p) => `manifest: ${p}`));
  if (problems.length) fail(`G4 verilemez:\n  - ${problems.join('\n  - ')}`);
  const files: Record<string, string> = {
    [`media:${PREVIEW}`]: previewSha,
    [`media:${MEASUREMENTS_FILE}`]: measSha,
    'qc-report.md': readSha(cfg, s, 'qc-report.md'),
    'edit-plan.json': readSha(cfg, s, 'edit-plan.json'),
  };
  if (existsSync(join(dir, MANIFEST_FILE))) files[MANIFEST_FILE] = readSha(cfg, s, MANIFEST_FILE);
  s.gates.G4 = { gate: 'G4', approved_at: nowIso(), approved_by: by, recorded_by: 'EP', files, ...(note ? { note } : {}) };
  addEvent(s, 'gate', `G4 ${PREVIEW} ${previewSha.slice(0, 12)}`);
  saveState(cfg, s);
  return s;
}

/** Paket koduna sahip prodüksiyonu bulur (publish-package.md frontmatter'ı). */
export function findByPackageCode(cfg: Config, code: string): { channel: Channel; id: string } {
  if (!/^[0-9a-f]{8}$/.test(code)) fail(`Paket kodu 8 haneli onaltılık olmalı: ${code}`);
  const hits = listProductions(cfg).filter((p) => packageCodeOf(join(productionDir(cfg, p.channel, p.id), PACKAGE_FILE)) === code);
  if (hits.length === 0) fail(`Bu paket koduyla bir ${PACKAGE_FILE} yok: ${code}. Kod güncel değilse cs publish <id> --preview yeniden çalışır.`);
  if (hits.length > 1) fail(`Paket kodu birden çok prodüksiyonda: ${hits.map((h) => h.id).join(', ')}`);
  return hits[0]!;
}

/**
 * G5 (yalnız kullanıcı): yayın paketini canlı dosyalardan yeniden kurar; kod ve hash kayıtlı paketle aynıysa
 * paketin bağladığı dosyaların hash'lerini kaydeder. Kanal kimliği ve hedef görünürlük paket + metadata hash'inin içindedir.
 */
export function approveG5(cfg: Config, code: string, opts: { id?: string; note?: string; now?: Date; session?: Session } = {}): State {
  // Her şeyden önce: model-agnostik insan oturumu denetimi (açık karar 30). session yalnız testler içindir.
  requireHumanSession('cs gate approve G5', opts.session);
  const found = findByPackageCode(cfg, code);
  if (opts.id && opts.id !== found.id) fail(`Paket kodu ${code} ${found.id} prodüksiyonuna ait, ${opts.id} değil.`);
  const s = loadState(cfg, found.id);
  if (s.stage !== 22) fail(`G5 yalnız aşama 22'de (PUBLISHING) verilir; şu an aşama ${s.stage}.`);
  const v = verifyPackage(cfg, s, opts.now);
  if (v.code !== code) fail(`Paket kodu değişti (${code} → ${v.code}).`);
  s.gates.G5 = {
    gate: 'G5',
    approved_at: nowIso(),
    approved_by: 'user',
    recorded_by: 'user',
    files: g5Files(cfg, s, v.pkg),
    note: `paket ${code} · ${v.sha}${opts.note ? ` · ${opts.note}` : ''}`,
  };
  addEvent(s, 'gate', `G5 paket ${code} · hedef ${v.pkg.target.privacy}${v.pkg.target.publish_at ? ` ${v.pkg.target.publish_at}` : ''}`);
  saveState(cfg, s);
  return s;
}

export function approveGate(cfg: Config, gate: GateId, id: string, opts: { by?: string; note?: string; waiver?: string }): string {
  switch (gate) {
    case 'G1': {
      const n = approveG1(cfg, id, opts.waiver);
      return `G1 kaydedildi: ${id} → selected (${n.fm.selected_at}). Üretim ayrıca 'cs start ${id}' ile başlar.`;
    }
    case 'G2': {
      const s = approveG2(cfg, id, opts.by ?? 'user', opts.note);
      return `G2 kaydedildi: ${Object.keys(s.gates.G2!.files)[0]}`;
    }
    case 'G3': {
      const s = approveG3(cfg, id, opts.by ?? 'user', opts.note);
      return `G3 kaydedildi: ${Object.keys(s.gates.G3!.files).join(', ')}`;
    }
    case 'G4': {
      const s = approveG4(cfg, id, opts.by ?? 'user', opts.note);
      return `G4 kaydedildi: önizleme ${s.gates.G4!.files[`media:${PREVIEW}`]!.slice(0, 12)}`;
    }
    case 'G5': {
      // id = paket kodu (cs gate approve G5 <paket-kodu>).
      const s = approveG5(cfg, id, { ...(opts.note ? { note: opts.note } : {}) });
      return `G5 kaydedildi: ${s.id} · ${s.gates.G5!.note}. Sonraki adım: npm run cs -- publish ${s.id}`;
    }
  }
}

// ---------------------------------------------------------------- ilerleme ve durum

export function advance(cfg: Config, id: string): State {
  const s = loadState(cfg, id);
  if (s.paused) fail(`${id} duraklatılmış.`);
  if (s.stage >= 23) fail('Son aşamada.');
  const next = stageByNumber(s.stage + 1);
  const r = checkAll(cfg, s, next.requires);
  if (!r.ok) fail(`Aşama ${next.n} (${next.name}) giriş koşulları sağlanmıyor:\n  - ${r.problems.join('\n  - ')}`);
  const from = s.stage;
  s.stage = next.n;
  addEvent(s, 'advance', `${from} → ${next.n} ${next.key}`);
  saveState(cfg, s);
  return s;
}

export function statusText(cfg: Config, id: string): string {
  const s = loadState(cfg, id);
  const cur = stageByNumber(s.stage);
  const lines = [
    `${s.id} · ${s.channel} · ${s.title}`,
    `aşama ${cur.n}/23 ${cur.name} (sahip: ${cur.owner})${s.paused ? ' · DURAKLATILMIŞ' : ''}${s.fixture ? ' · FIXTURE' : ''}`,
    `publish_status: ${s.publish_status}`,
    'kapılar:',
  ];
  for (const g of ['G1', 'G2', 'G3', 'G4', 'G5'] as GateId[]) {
    if (!s.gates[g]) {
      lines.push(`  ${g}: —`);
      continue;
    }
    const v = gateValid(cfg, s, g);
    lines.push(`  ${g}: ${v.ok ? 'geçerli' : 'GEÇERSİZ'} (${s.gates[g]!.approved_at})${v.ok ? '' : '\n    - ' + v.problems.join('\n    - ')}`);
  }
  if (s.stage < 23) {
    const next = STAGES[s.stage]!;
    const r = checkAll(cfg, s, next.requires);
    lines.push(`sonraki: ${next.n} ${next.name} — ${r.ok ? 'koşullar sağlanıyor' : 'eksik:'}`);
    for (const p of r.problems) lines.push(`  - ${p}`);
  }
  const last = s.runs.at(-1);
  if (last) lines.push(`son ajan çalıştırması: ${last.agent} · ${last.result} · ${last.violations.length} ihlal`);
  return lines.join('\n');
}

/**
 * EP yardımcısı: güncel senaryo + sha256 (incelemecilere istemde verilir) ve mevcut inceleme
 * dosyalarının hash'leri (script-review.md frontmatter'ındaki `reviews` haritası). Hiçbir şey yazmaz.
 */
export function reviewInfo(cfg: Config, id: string): { script?: string; sha?: string; interim: string[]; reviews: { file: string; agent: string; role: string; sha: string | null }[] } {
  const s = loadState(cfg, id);
  const dir = productionDir(cfg, s.channel, s.id);
  const latest = latestScript(dir);
  return {
    ...(latest ? { script: latest.file, sha: sha256FileSync(join(dir, latest.file)) } : {}),
    interim: INTERIM_REVIEWS[s.channel],
    reviews: REVIEWS[s.channel].map((r) => {
      const p = join(dir, r.file);
      return { ...r, sha: existsSync(p) ? sha256FileSync(p) : null };
    }),
  };
}

export function gateCheckText(cfg: Config, id: string): { ok: boolean; text: string } {
  const s = loadState(cfg, id);
  const out: string[] = [];
  let ok = true;
  for (const g of Object.keys(s.gates) as GateId[]) {
    const v = gateValid(cfg, s, g);
    if (!v.ok) ok = false;
    out.push(`${g}: ${v.ok ? 'geçerli' : 'GEÇERSİZ'}${v.problems.map((p) => `\n  - ${p}`).join('')}`);
  }
  if (!out.length) out.push('kayıtlı kapı yok');
  return { ok, text: out.join('\n') };
}
