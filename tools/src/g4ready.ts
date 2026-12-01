/**
 * cs g4-ready <id>: G4 paketi kullanıcıya gitmeden önceki teknik denetim (salt okunur; yalnız stdout).
 * İyileştirme turu madde 13 (kullanıcı, 2026-11-27): QC ve kare sayfası (madde 7) G4 paketinden önce çalışır;
 * teknik bulgu varsa paket kullanıcıya gitmez. Kullanıcı kararı: HIGH da kapatır.
 *
 * HIGH istisnası: qc-report.md frontmatter'ında `accepted_high` listesi (`code` ya da `code@at`). Bu listeyi
 * yalnız EP, kullanıcının o bulgu için açık kabulüyle yazar (ör. pilotta loudness −15.5 LUFS).
 *
 * `cs gate approve G4` bu komuta bağlı değildir ve değişmedi (CRITICAL kapısı, sha bağları aynı); bu denetim
 * yalnız EP'nin "paketi göster" ölçütüdür.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gateValid } from './checks.ts';
import { validateManifest } from './manifest.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { SHEETS_DIR, type SheetsRecord } from './previewsheets.ts';
import { type Finding, MEASUREMENTS_FILE, type Measurements } from './qc.ts';
import { PREVIEW } from './render.ts';
import { loadState, type State } from './state.ts';
import { readJson, sha256FileSync } from './util.ts';
import { needsVisualQc, VISUAL_FILE, type VisualRecord, visualGate } from './visualqc.ts';
import { parseFrontmatter } from './vault.ts';

export const SHEETS_JSON = `${SHEETS_DIR}/sheets.json`;

/** `code` ya da `code@at` (at saniye, ölçümdeki değerle aynı yazım). */
export function highKey(f: Pick<Finding, 'code' | 'at'>): string {
  return f.at === undefined ? f.code : `${f.code}@${f.at}`;
}

export function unacceptedHigh(findings: Finding[], accepted: unknown): Finding[] {
  const acc = new Set(Array.isArray(accepted) ? accepted.map((x) => String(x).trim()) : []);
  return findings.filter((f) => f.severity === 'HIGH' && !acc.has(highKey(f)));
}

export interface G4Readiness {
  ok: boolean;
  problems: string[];
  notes: string[];
  previewSha?: string;
  measurementsSha?: string;
}

export function g4Readiness(cfg: Config, s: State): G4Readiness {
  const problems: string[] = [];
  const notes: string[] = [];
  if (s.stage !== 19 && s.stage !== 20) problems.push(`aşama ${s.stage}; G4 denetimi aşama 19–20'de`);
  for (const g of ['G2', 'G3'] as const) {
    const v = gateValid(cfg, s, g);
    if (!v.ok) problems.push(...v.problems.map((p) => `${g}: ${p}`));
  }
  const dir = productionDir(cfg, s.channel, s.id);
  const media = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const preview = join(media, PREVIEW);
  if (!existsSync(preview)) return { ok: false, problems: [...problems, `${PREVIEW} yok; önce 'cs render'`], notes };
  const previewSha = sha256FileSync(preview);

  const measAbs = join(media, MEASUREMENTS_FILE);
  let meas: Measurements | undefined;
  let measurementsSha: string | undefined;
  if (!existsSync(measAbs)) problems.push(`${MEASUREMENTS_FILE} yok; önce 'cs qc ${s.id}'`);
  else {
    meas = readJson<Measurements>(measAbs);
    measurementsSha = sha256FileSync(measAbs);
    if (meas.sha256 !== previewSha || meas.file !== PREVIEW) problems.push('QC ölçümü güncel önizlemeye ait değil; cs qc yeniden çalışmalı');
    if (meas.open_critical !== 0) problems.push(`açık CRITICAL: ${meas.open_critical}`);
  }

  const shAbs = join(media, SHEETS_JSON);
  if (!existsSync(shAbs)) problems.push(`${SHEETS_JSON} yok; 'cs qc ${s.id}' kare sayfalarını da üretir`);
  else {
    const sh = readJson<SheetsRecord>(shAbs);
    if (sh.sha256 !== previewSha || sh.file !== PREVIEW) problems.push('kare sayfaları güncel önizlemeye ait değil; cs qc yeniden çalışmalı');
    for (const p of sh.sheets ?? []) {
      const abs = join(media, p.file);
      if (!existsSync(abs)) problems.push(`kare sayfası yok: ${p.file}`);
      else if (sha256FileSync(abs) !== p.sha256) problems.push(`kare sayfası değişmiş: ${p.file}`);
    }
    if (!sh.sheets?.length) problems.push('kare sayfası listesi boş');
    else notes.push(`kare sayfaları: ${sh.sheets.length} sayfa, ${sh.cells?.length ?? 0} hücre (EP okur; örtüşme / boş kare / yanlış görsel)`);
  }

  const qcr = join(dir, 'qc-report.md');
  let fm: Record<string, unknown> = {};
  if (!existsSync(qcr)) problems.push('qc-report.md yok; quality-control ajanı');
  else {
    fm = parseFrontmatter<Record<string, unknown>>(readFileSync(qcr, 'utf8')).data;
    if (String(fm.render_sha256 ?? '') !== previewSha) problems.push('qc-report.md render_sha256 güncel önizlemeyle eşleşmiyor');
    if (measurementsSha && String(fm.measurements_sha256 ?? '') !== measurementsSha) problems.push(`qc-report.md measurements_sha256 güncel ölçümle eşleşmiyor (olmalı: ${measurementsSha})`);
    if (fm.open_critical !== 0) problems.push(`qc-report.md open_critical: ${String(fm.open_critical)} (0 olmalı)`);
  }

  if (meas) {
    for (const f of unacceptedHigh(meas.findings, fm.accepted_high)) problems.push(`HIGH ${highKey(f)}: ${f.message} — düzelt ya da kullanıcı kabul ederse qc-report.md accepted_high'a '${highKey(f)}'`);
    const acc = meas.findings.filter((f) => f.severity === 'HIGH').length - unacceptedHigh(meas.findings, fm.accepted_high).length;
    if (acc) notes.push(`kullanıcının kabul ettiği HIGH: ${acc}`);
    const med = meas.findings.filter((f) => f.severity === 'MEDIUM' || f.severity === 'LOW').length;
    if (med) notes.push(`MEDIUM/LOW: ${med} (paketi durdurmaz; pakette listelenir)`);
  }

  // C&C anlatımlı Short: görsel QC + hareket niyeti (C.3-8/9) zorunlu; ADVISORY yalnız not.
  if (needsVisualQc(s)) {
    const vAbs = join(media, VISUAL_FILE);
    const v = visualGate(existsSync(vAbs) ? readJson<VisualRecord>(vAbs) : null, previewSha, fm.accepted_high);
    problems.push(...v.problems);
    notes.push(...v.notes);
  }

  const m = validateManifest(cfg, s);
  if (!m.ok) problems.push(...m.problems.map((p) => `manifest: ${p}`));
  return { ok: problems.length === 0, problems, notes, previewSha, measurementsSha };
}

export function g4ReadyRun(cfg: Config, id: string, log: (l: string) => void): number {
  const s = loadState(cfg, id);
  const r = g4Readiness(cfg, s);
  if (r.previewSha) log(`önizleme ${PREVIEW} ${r.previewSha.slice(0, 12)}${r.measurementsSha ? ` · ölçüm ${r.measurementsSha.slice(0, 12)}` : ''}`);
  for (const n of r.notes) log(`  · ${n}`);
  for (const p of r.problems) log(`  ✗ ${p}`);
  log(r.ok ? '→ G4 paketi kullanıcıya gösterilebilir.' : `→ G4 paketi gösterilmez (${r.problems.length} sorun).`);
  return r.ok ? 0 : 1;
}
