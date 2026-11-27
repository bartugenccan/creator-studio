/** Aşama giriş koşulları ve kapı geçerliliği. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { type Config, checkMediaDir, mediaProductionDir, productionDir } from './paths.ts';
import { ALL_REVIEW_FILES, REVIEWS, type Requirement, type GateId, expandPattern } from './stages.ts';
import { DERIVED_FILE, DERIVED_SCHEMA, type DerivedInfo, type State, loadState } from './state.ts';
import { validateManifest } from './manifest.ts';
import { parseFrontmatter } from './vault.ts';
import { fileExists, globToRegExp, sha256FileSync } from './util.ts';

export interface CheckResult {
  ok: boolean;
  problems: string[];
}

const ok = (): CheckResult => ({ ok: true, problems: [] });
const bad = (...problems: string[]): CheckResult => ({ ok: false, problems });

/** `repo:`/`media:` önekli deseni mutlak yola çevirir. media için MEDIA_DIR denetimi yapılır. */
export function resolveRooted(cfg: Config, s: Pick<State, 'channel' | 'id'>, pattern: string): { abs: string } | { error: string } {
  const p = expandPattern(pattern, s.channel, s.id);
  if (p.startsWith('repo:')) return { abs: join(cfg.repoRoot, p.slice(5)) };
  if (p.startsWith('media:')) {
    const r = checkMediaDir(cfg);
    if (!r.ok) return { error: r.errors.join('; ') };
    return { abs: join(r.media!, p.slice(6)) };
  }
  return { error: `Kök öneki yok: ${pattern}` };
}

function globExists(absPattern: string): boolean {
  const dir = dirname(absPattern);
  if (!existsSync(dir)) return false;
  const name = absPattern.slice(dir.length + 1);
  const re = globToRegExp(name);
  return readdirSync(dir).some((f) => re.test(f));
}

export function scriptVersions(prodDir: string): { file: string; n: number }[] {
  if (!existsSync(prodDir)) return [];
  return readdirSync(prodDir)
    .map((f) => /^script\.v(\d+)\.md$/.exec(f))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ file: m[0], n: Number(m[1]) }))
    .sort((a, b) => a.n - b.n);
}

export function latestScript(prodDir: string): { file: string; n: number } | undefined {
  return scriptVersions(prodDir).at(-1);
}

export function researchNoCritical(prodDir: string): CheckResult {
  const p = join(prodDir, 'research.md');
  if (!fileExists(p)) return bad('research.md yok');
  try {
    const { data } = parseFrontmatter<{ open_critical_gaps?: unknown }>(readFileSync(p, 'utf8'));
    if (data.open_critical_gaps === undefined) return bad('research.md frontmatter: open_critical_gaps alanı yok');
    if (data.open_critical_gaps !== 0) return bad(`research.md: açık CRITICAL boşluk var (${String(data.open_critical_gaps)})`);
    return ok();
  } catch (e) {
    return bad(`research.md okunamadı: ${(e as Error).message}`);
  }
}

interface ReviewFm {
  reviewer?: string;
  script?: string;
  script_sha256?: string;
}

/** G2 öncesi: zorunlu incelemeler + EP sentezi, aynı senaryo hash'i, bağımsızlık. */
export function reviewsComplete(cfg: Config, s: State): CheckResult & { script?: string; sha?: string; reviewHashes?: Record<string, string> } {
  const dir = productionDir(cfg, s.channel, s.id);
  const latest = latestScript(dir);
  if (!latest) return bad('script.vN.md yok');
  const sha = sha256FileSync(join(dir, latest.file));
  const waived = s.waivers.some((w) => w.gate === 'G2' && w.applies_to?.[latest.file] === sha);
  const problems: string[] = [];
  const reviewHashes: Record<string, string> = {};
  for (const r of REVIEWS[s.channel]) {
    const p = join(dir, r.file);
    if (!fileExists(p)) {
      problems.push(`${r.file} yok (${r.agent})`);
      continue;
    }
    const raw = readFileSync(p, 'utf8');
    reviewHashes[r.file] = sha256FileSync(p);
    let fm: ReviewFm;
    try {
      fm = parseFrontmatter<ReviewFm>(raw).data;
    } catch (e) {
      problems.push(`${r.file}: ${(e as Error).message}`);
      continue;
    }
    if (fm.reviewer !== r.agent) problems.push(`${r.file}: reviewer '${String(fm.reviewer)}' ≠ '${r.agent}'`);
    if (fm.script_sha256 !== sha && !waived) {
      problems.push(`${r.file}: script_sha256 güncel senaryoyla (${latest.file}) eşleşmiyor — değişen bölümler yeniden incelenmeli ya da kullanıcı feragati (cs gate waive G2) gerekir`);
    }
    // Bağımsızlık: hiçbir inceleme başka bir inceleme dosyasına ya da sentezine atıf yapmaz.
    for (const other of [...ALL_REVIEW_FILES, 'script-review.md']) {
      if (other !== r.file && raw.includes(other)) problems.push(`${r.file}: başka bir inceleme dosyasına atıf var (${other}) — bağımsızlık ihlali`);
    }
  }
  const synth = join(dir, 'script-review.md');
  if (!fileExists(synth)) problems.push('script-review.md (EP sentezi) yok');
  else {
    try {
      const { data } = parseFrontmatter<{ script_sha256?: string; reviews?: Record<string, string> }>(readFileSync(synth, 'utf8'));
      if (data.script_sha256 !== sha && !waived) problems.push('script-review.md: script_sha256 güncel senaryoyla eşleşmiyor');
      for (const [f, h] of Object.entries(reviewHashes)) {
        if (data.reviews?.[f] !== h) problems.push(`script-review.md: ${f} hash'i sentezdekiyle eşleşmiyor (sentez eski incelemeye dayanıyor)`);
      }
    } catch (e) {
      problems.push(`script-review.md: ${(e as Error).message}`);
    }
  }
  return { ok: problems.length === 0, problems, script: latest.file, sha, reviewHashes };
}

/** Kapı kaydı var mı ve onaylanan dosyaların hash'i hâlâ aynı mı. */
export function gateValid(cfg: Config, s: State, gate: GateId): CheckResult {
  const rec = s.gates[gate];
  if (!rec) return bad(`${gate} kaydı yok`);
  const problems: string[] = [];
  const dir = productionDir(cfg, s.channel, s.id);
  for (const [rel, h] of Object.entries(rec.files)) {
    let abs: string;
    if (rel.startsWith('media:')) {
      const r = checkMediaDir(cfg);
      if (!r.ok) {
        problems.push(`${gate}: ${r.errors.join('; ')}`);
        continue;
      }
      abs = join(mediaProductionDir(r.media!, s.channel, s.id), rel.slice(6));
    } else abs = join(dir, rel);
    if (!fileExists(abs)) problems.push(`${gate}: onaylanan dosya yok: ${rel}`);
    else if (sha256FileSync(abs) !== h) problems.push(`${gate}: onaylanan dosya değişti: ${rel}`);
  }
  // Türetilmiş prodüksiyon (açık karar 25): feragat kaydı ebeveynin aynı kapısına dayanır.
  if (s.parent && rec.waiver) problems.push(...derivedParentProblems(cfg, s, gate));
  if (gate === 'G2') {
    const latest = latestScript(dir);
    if (latest && !(latest.file in rec.files)) problems.push(`G2: daha yeni senaryo var (${latest.file}); yeniden onay gerekir`);
  }
  return { ok: problems.length === 0, problems };
}

export function checkRequirement(cfg: Config, s: State, req: Requirement): CheckResult {
  const dir = productionDir(cfg, s.channel, s.id);
  switch (req.kind) {
    case 'gate':
      return gateValid(cfg, s, req.gate);
    case 'files': {
      if (req.channels && !req.channels.includes(s.channel)) return ok();
      const problems: string[] = [];
      for (const p of req.paths) {
        const r = resolveRooted(cfg, s, p);
        if ('error' in r) problems.push(r.error);
        else if (!fileExists(r.abs)) problems.push(`yok: ${expandPattern(p, s.channel, s.id)}`);
      }
      return { ok: problems.length === 0, problems };
    }
    case 'glob': {
      const r = resolveRooted(cfg, s, req.pattern);
      if ('error' in r) return bad(r.error);
      return globExists(r.abs) ? ok() : bad(`eşleşen dosya yok: ${expandPattern(req.pattern, s.channel, s.id)}`);
    }
    case 'research-no-critical':
      return researchNoCritical(dir);
    case 'reviews-complete': {
      const r = reviewsComplete(cfg, s);
      return { ok: r.ok, problems: r.problems };
    }
    case 'manifest-valid': {
      const v = validateManifest(cfg, s);
      return { ok: v.ok, problems: v.problems.map((p) => `manifest: ${p}`) };
    }
    case 'publish-status':
      return s.publish_status === req.value ? ok() : bad(`publish_status = ${s.publish_status} (gereken: ${req.value})`);
  }
}

export function checkAll(cfg: Config, s: State, reqs: Requirement[]): CheckResult {
  const problems = reqs.flatMap((r) => checkRequirement(cfg, s, r).problems);
  return { ok: problems.length === 0, problems };
}

/** Ebeveynin kapısı hâlâ geçerli ve derived.json'daki kayıtla aynı mı. gateValid de kullanır. */
export function derivedParentProblems(cfg: Config, s: State, gate: GateId, info?: DerivedInfo): string[] {
  if (!s.parent) return [];
  if (gate !== 'G2' && gate !== 'G3') return [];
  const problems: string[] = [];
  let d = info;
  if (!d) {
    const abs = join(productionDir(cfg, s.channel, s.id), DERIVED_FILE);
    if (!existsSync(abs)) return [`${gate}: ${DERIVED_FILE} yok`];
    try {
      d = JSON.parse(readFileSync(abs, 'utf8')) as DerivedInfo;
    } catch (e) {
      return [`${gate}: ${DERIVED_FILE} okunamadı: ${(e as Error).message}`];
    }
  }
  if (d.schema !== DERIVED_SCHEMA) problems.push(`${gate}: ${DERIVED_FILE} şeması tanınmıyor`);
  if (d.parent?.id !== s.parent.id) problems.push(`${gate}: ${DERIVED_FILE} ebeveyni state.json'dakiyle aynı değil`);
  let parent: State;
  try {
    parent = loadState(cfg, s.parent.id);
  } catch (e) {
    return [...problems, `${gate}: ebeveyn okunamadı: ${(e as Error).message}`];
  }
  const v = gateValid(cfg, parent, gate);
  if (!v.ok) problems.push(...v.problems.map((p) => `ebeveyn ${p}`));
  const now = parent.gates[gate]?.files;
  const rec = d.parent_gates?.[gate];
  if (!now || !rec || JSON.stringify(sortKeys(now)) !== JSON.stringify(sortKeys(rec))) problems.push(`${gate}: ebeveynin ${gate} kaydı türetmeden sonra değişti`);
  return problems;
}

function sortKeys(o: Record<string, string>): [string, string][] {
  return Object.entries(o).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0));
}
