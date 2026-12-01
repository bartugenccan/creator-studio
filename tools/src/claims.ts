/**
 * cs claims <id>: senaryonun kullandığı iddialar claim-ledger'da destekli mi (salt okunur; yalnız stdout).
 * İyileştirme turu madde 13 (kullanıcı, 2026-11-27): araştırma, senaryonun kullandığı iddialara bağlanır;
 * bitiş ölçütü bu iddiaların hepsinin destekli olması. Tur üst sınırı RESEARCH_ROUND_LIMIT; aşılırsa EP kullanıcıya sorar.
 *
 * Kullanılan iddia = en son script.vN.md'deki `<!-- claims: … -->` satırlarındaki kimlikler (scriptwriting skill'i).
 * Diğer yorumlardaki kimlikler (ör. "C40–C61 anlatımda kullanılmaz") sayılmaz.
 *
 * Boşluk: ledger'da yok · `sources` boş · sources.csv'de olmayan kaynak · etiket SPECULATION ya da tanınmayan etiket.
 * INTERPRETATION + kaynak destekli sayılır, "yorum dili" olarak listelenir (script-doctor ve EP denetler). EP varsayılanı;
 * kullanıcı "emin değilim" dedi (2026-11-27), gerekirse değiştirilir.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { latestScript } from './checks.ts';
import { parseCsv } from './csv.ts';
import type { Config } from './paths.ts';
import { productionDir } from './paths.ts';
import { loadState, type State } from './state.ts';
import { fileExists } from './util.ts';

export const RESEARCH_ROUND_LIMIT = 3;
export const LABELS = ['CONFIRMED', 'STRONGLY SUPPORTED', 'OBSERVED', 'INTERPRETATION', 'SPECULATION'] as const;
const SUPPORTED = new Set(['CONFIRMED', 'STRONGLY SUPPORTED', 'OBSERVED', 'INTERPRETATION']);

export interface LedgerEntry {
  id: string;
  label: string | null;
  sources: string[];
}

const ID = /\bC\d+[a-z]?\b/g;

/** `### C<n> — ad` blokları; `- label:` ve `- sources:` satırları. */
export function parseLedger(text: string): Map<string, LedgerEntry> {
  const out = new Map<string, LedgerEntry>();
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let cur: LedgerEntry | null = null;
  for (const line of lines) {
    const h = /^###\s+(C\d+[a-z]?)\b/.exec(line);
    if (h) {
      cur = { id: h[1]!, label: null, sources: [] };
      out.set(cur.id, cur);
      continue;
    }
    if (/^#{1,3}\s/.test(line)) {
      cur = null;
      continue;
    }
    if (!cur) continue;
    const l = /^\s*-\s*label:\s*(.*)$/.exec(line);
    if (l) cur.label = l[1]!.trim().replace(/\*+/g, '').trim() || null;
    const s = /^\s*-\s*sources:\s*(.*)$/.exec(line);
    if (s) cur.sources = s[1]!.split(/[,;]/).map((x) => x.trim()).filter((x) => /^[A-Z]+\d+[a-z]?$/.test(x));
  }
  return out;
}

/** `<!-- claims: C1, C5a -->` satırlarındaki kimlikler, ilk görülme sırasıyla. Aralık (C3–C7) ledger'daki kimliklere açılır. */
export function citedClaims(script: string, ledger?: Map<string, LedgerEntry>): string[] {
  const seen: string[] = [];
  const add = (id: string) => {
    if (!seen.includes(id)) seen.push(id);
  };
  for (const m of script.matchAll(/<!--\s*claims:\s*([\s\S]*?)-->/g)) {
    const body = m[1]!;
    for (const r of body.matchAll(/\b(C(\d+)[a-z]?)\s*[–-]\s*(C(\d+)[a-z]?)\b/g)) {
      const lo = Number(r[2]);
      const hi = Number(r[4]);
      const inRange = ledger ? [...ledger.keys()].filter((k) => { const n = Number(/\d+/.exec(k)![0]); return n >= lo && n <= hi; }) : [];
      for (const k of inRange.length ? inRange : [r[1]!, r[3]!]) add(k);
    }
    for (const id of body.replace(/\bC\d+[a-z]?\s*[–-]\s*C\d+[a-z]?\b/g, '').match(ID) ?? []) add(id);
  }
  return seen;
}

export interface ClaimGap {
  id: string;
  problem: string;
}

export interface ClaimsReport {
  script: string | null;
  cited: string[];
  gaps: ClaimGap[];
  interpretation: string[];
  researchRounds: number;
  limit: number;
  overLimit: boolean;
}

export function claimsReport(cfg: Config, s: State): ClaimsReport {
  const dir = productionDir(cfg, s.channel, s.id);
  const researchRounds = s.runs.filter((r) => r.agent === 'research-agent').length;
  const base = { researchRounds, limit: RESEARCH_ROUND_LIMIT, overLimit: researchRounds > RESEARCH_ROUND_LIMIT };
  const sc = latestScript(dir);
  if (!sc) return { script: null, cited: [], gaps: [{ id: '-', problem: 'script.vN.md yok' }], interpretation: [], ...base };
  const gaps: ClaimGap[] = [];
  const ledgerPath = join(dir, 'claim-ledger.md');
  const ledger = fileExists(ledgerPath) ? parseLedger(readFileSync(ledgerPath, 'utf8')) : new Map<string, LedgerEntry>();
  if (!fileExists(ledgerPath)) gaps.push({ id: '-', problem: 'claim-ledger.md yok' });
  const srcPath = join(dir, 'sources.csv');
  const known = new Set<string>();
  if (fileExists(srcPath)) {
    const rows = parseCsv(readFileSync(srcPath, 'utf8'));
    const col = rows[0]?.indexOf('source_id') ?? -1;
    if (col < 0) gaps.push({ id: '-', problem: 'sources.csv: source_id sütunu yok' });
    else for (const r of rows.slice(1)) if (r[col]?.trim()) known.add(r[col]!.trim());
  } else gaps.push({ id: '-', problem: 'sources.csv yok' });

  const cited = citedClaims(readFileSync(join(dir, sc.file), 'utf8'), ledger);
  if (!cited.length) gaps.push({ id: '-', problem: `${sc.file}: \`<!-- claims: … -->\` satırı yok` });
  const interpretation: string[] = [];
  for (const id of cited) {
    const e = ledger.get(id);
    if (!e) {
      gaps.push({ id, problem: "claim-ledger'da yok" });
      continue;
    }
    if (!e.label) gaps.push({ id, problem: 'etiket yok' });
    else if (e.label === 'SPECULATION') gaps.push({ id, problem: 'SPECULATION: olgu olarak kullanılamaz (yalnız "olabilir" diliyle; ya destek bulunur ya senaryodan çıkar)' });
    else if (!SUPPORTED.has(e.label)) gaps.push({ id, problem: `tanınmayan etiket: ${e.label}` });
    if (!e.sources.length) gaps.push({ id, problem: 'kaynak yok' });
    const unknown = e.sources.filter((x) => known.size && !known.has(x));
    if (unknown.length) gaps.push({ id, problem: `sources.csv'de olmayan kaynak: ${unknown.join(', ')}` });
    if (e.label === 'INTERPRETATION' && e.sources.length) interpretation.push(id);
  }
  return { script: sc.file, cited, gaps, interpretation, ...base };
}

export function claimsRun(cfg: Config, id: string, log: (l: string) => void): number {
  const s = loadState(cfg, id);
  const r = claimsReport(cfg, s);
  log(`senaryo: ${r.script ?? '—'} · kullanılan iddia: ${r.cited.length} · boşluk: ${r.gaps.length}`);
  for (const g of r.gaps) log(`  BOŞLUK ${g.id}: ${g.problem}`);
  if (r.interpretation.length) log(`yorum dili (INTERPRETATION, kaynaklı; script-doctor ve EP denetler): ${r.interpretation.join(', ')}`);
  log(`araştırma turu: ${r.researchRounds} / ${r.limit}${r.overLimit ? ' — sınır aşıldı' : ''}`);
  if (r.gaps.length && r.researchRounds >= r.limit) log('→ boşluk var ve tur sınırına ulaşıldı: yeni araştırma turundan önce kullanıcıya sor (iddiayı çıkar / yumuşat / bir tur daha).');
  else if (r.gaps.length) log('→ boşluk var: hedefli araştırma turu (yalnız bu iddialar) ya da senaryodan çıkarma.');
  else log('→ senaryonun kullandığı iddiaların hepsi destekli.');
  return r.gaps.length ? 1 : 0;
}
