/**
 * cs snapshot / cs audit — alt ajan çalıştırmalarında yazma sınırı denetimi.
 * Bu mekanizma ihlali sonradan TESPİT EDER, önlemez (CLAUDE.md → EP).
 * İzlenen kökler: repo (gürültü klasörleri hariç), vault fikir klasörü, prodüksiyonun medya klasörü.
 * Bu köklerin dışındaki yazmalar görülmez; docs/architecture.md bunu not eder.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { parseCsvObjects } from './csv.ts';
import { type Channel, type Config, checkMediaDir, localDir, mediaProductionDir, productionDir } from './paths.ts';
import { AGENT_WRITES, agentPatterns } from './stages.ts';
import { type RunRecord, addEvent, findProduction, loadState, saveState } from './state.ts';
import { fail, globToRegExp, hashTree, nowIso, readJson, writeJson } from './util.ts';
import { readIdea } from './vault.ts';

const REPO_EXCLUDE = [
  'node_modules', '.git', '.cs-local/snapshots', '.cs-local/runs.jsonl', 'dist', 'build', 'out', 'remotion/out', '.venv',
];

export function repoExcluded(rel: string): boolean {
  const low = rel.toLowerCase();
  if (low.split('/').some((seg) => seg === '__pycache__' || seg === 'node_modules' || seg === '.venv')) return true;
  return REPO_EXCLUDE.some((x) => low === x || low.startsWith(x + '/'));
}

export interface Target {
  kind: 'production' | 'idea';
  id: string;
  channel: Channel;
}

export interface Snapshot {
  snapshot_id: string;
  agent: string;
  target: Target;
  started_at: string;
  /** kök önekli yol → sha256 */
  files: Record<string, string>;
  media_root: string | null;
  manifest: Record<string, string> | null;
  /** `git status --porcelain=v1 --untracked-files=all` (kayıt amaçlı; karşılaştırma hash'lerle yapılır). */
  git_status: string | null;
}

function gitStatus(repoRoot: string): string | null {
  if (!existsSync(join(repoRoot, '.git'))) return null;
  const r = spawnSync('git', ['status', '--porcelain=v1', '--untracked-files=all'], { cwd: repoRoot, encoding: 'utf8', timeout: 30000 });
  return r.status === 0 ? r.stdout : null;
}

const MANIFEST = 'asset-manifest.csv';

function snapshotDir(cfg: Config): string {
  return localDir(cfg, 'snapshots');
}

function currentPath(cfg: Config): string {
  return join(snapshotDir(cfg), 'current.json');
}

/** asset_id → rights_status|satır json (VERIFIED/PENDING tespiti için). */
function manifestRows(cfg: Config, t: Target): Record<string, string> | null {
  if (t.kind !== 'production') return null;
  const p = join(productionDir(cfg, t.channel, t.id), MANIFEST);
  if (!existsSync(p)) return null;
  const out: Record<string, string> = {};
  for (const row of parseCsvObjects(readFileSync(p, 'utf8'))) {
    const key = row.asset_id?.trim();
    if (key) out[key] = JSON.stringify(row);
  }
  return out;
}

function collect(cfg: Config, t: Target): { files: Record<string, string>; mediaRoot: string | null } {
  const files: Record<string, string> = {};
  for (const [rel, h] of Object.entries(hashTree(cfg.repoRoot, repoExcluded))) files[`repo:${rel}`] = h;
  for (const [rel, h] of Object.entries(hashTree(cfg.ideasDir))) files[`vault:icerik/fikirler/${rel}`] = h;
  let mediaRoot: string | null = null;
  if (t.kind === 'production') {
    const r = checkMediaDir(cfg);
    if (r.ok) {
      mediaRoot = r.media!;
      const prefix = `productions/${t.channel}/${t.id}`;
      for (const [rel, h] of Object.entries(hashTree(mediaProductionDir(r.media!, t.channel, t.id)))) files[`media:${prefix}/${rel}`] = h;
    }
  }
  return { files, mediaRoot };
}

export function resolveTarget(cfg: Config, opts: { production?: string; idea?: string }): Target {
  if (!!opts.production === !!opts.idea) fail('Tam olarak biri gerekir: --production <id> ya da --idea <id>.');
  if (opts.production) {
    const { channel } = findProduction(cfg, opts.production);
    return { kind: 'production', id: opts.production, channel };
  }
  const note = readIdea(cfg, opts.idea!);
  return { kind: 'idea', id: opts.idea!, channel: note.fm.channel };
}

export function takeSnapshot(cfg: Config, agent: string, target: Target): Snapshot {
  if (!AGENT_WRITES[agent]) fail(`Bilinmeyen ajan: ${agent}. Bilinenler: ${Object.keys(AGENT_WRITES).join(', ')}`);
  if (target.kind === 'idea' && agent !== 'idea-evaluator') fail(`--idea yalnız idea-evaluator için; ${agent} --production ister.`);
  if (target.kind === 'production' && agent === 'idea-evaluator') fail('idea-evaluator --idea <id> ister.');
  if (existsSync(currentPath(cfg))) fail('Denetlenmemiş bir anlık görüntü var (.cs-local/snapshots/current.json). Önce cs audit çalıştırın.');
  const { files, mediaRoot } = collect(cfg, target);
  const snap: Snapshot = {
    snapshot_id: `${nowIso().replace(/[:.]/g, '-')}-${randomBytes(3).toString('hex')}`,
    agent,
    target,
    started_at: nowIso(),
    files,
    media_root: mediaRoot,
    manifest: manifestRows(cfg, target),
    git_status: gitStatus(cfg.repoRoot),
  };
  mkdirSync(snapshotDir(cfg), { recursive: true });
  writeJson(currentPath(cfg), snap);
  return snap;
}

export interface AuditResult {
  snapshot_id: string;
  agent: string;
  changed: string[];
  violations: string[];
}

export function diffFiles(before: Record<string, string>, after: Record<string, string>): string[] {
  const changed = new Set<string>();
  for (const [k, h] of Object.entries(after)) if (before[k] !== h) changed.add(k);
  for (const k of Object.keys(before)) if (!(k in after)) changed.add(k);
  return [...changed].sort();
}

export function manifestViolations(before: Record<string, string> | null, after: Record<string, string> | null): string[] {
  const v: string[] = [];
  const b = before ?? {};
  const a = after ?? {};
  const status = (json: string | undefined) => (json ? String((JSON.parse(json) as Record<string, string>).rights_status ?? '').trim().toUpperCase() : '');
  for (const [id, row] of Object.entries(a)) {
    if (status(row) === 'VERIFIED' && b[id] !== row) v.push(`${MANIFEST}: ${id} satırı alt ajan tarafından VERIFIED yazıldı ya da VERIFIED satır değiştirildi`);
  }
  for (const [id, row] of Object.entries(b)) {
    if (status(row) === 'PENDING RIGHTS REVIEW' && !(id in a)) v.push(`${MANIFEST}: PENDING RIGHTS REVIEW satırı silindi: ${id}`);
    if (status(row) === 'VERIFIED' && !(id in a)) v.push(`${MANIFEST}: VERIFIED satır silindi: ${id}`);
  }
  return v;
}

export function runAudit(cfg: Config): AuditResult {
  if (!existsSync(currentPath(cfg))) fail('Anlık görüntü yok. Ajan çalıştırmasından önce cs snapshot gerekir.');
  const snap = readJson<Snapshot>(currentPath(cfg));
  const t = snap.target;
  const { files } = collect(cfg, t);
  const changed = diffFiles(snap.files, files);
  const allowed = agentPatterns(snap.agent, t.channel, t.id).map(globToRegExp);
  const violations: string[] = [];
  for (const c of changed) if (!allowed.some((re) => re.test(c))) violations.push(`izin dışı değişiklik: ${c}`);
  if (snap.media_root === null && t.kind === 'production' && checkMediaDir(cfg).ok) {
    violations.push('anlık görüntüde medya kökü yoktu; medya değişiklikleri karşılaştırılamadı');
  }
  violations.push(...manifestViolations(snap.manifest, manifestRows(cfg, t)));

  const rec: RunRecord = {
    agent: snap.agent,
    snapshot_id: snap.snapshot_id,
    started_at: snap.started_at,
    ended_at: nowIso(),
    result: violations.length ? 'rejected' : 'accepted',
    changed,
    violations,
  };
  let recorded = false;
  if (t.kind === 'production') {
    try {
      const s = loadState(cfg, t.id);
      s.runs.push(rec);
      addEvent(s, 'audit', `${snap.agent}: ${rec.result} (${changed.length} değişiklik, ${violations.length} ihlal)`);
      saveState(cfg, s);
      recorded = true;
    } catch (e) {
      // state.json bozulmuş olabilir (ajan yazmış olabilir): kaydı yine de düş, üzerine yazma.
      violations.push(`state.json okunamadı, kayıt runs.jsonl'e düşüldü: ${(e as Error).message}`);
      rec.result = 'rejected';
    }
  }
  if (!recorded) {
    mkdirSync(localDir(cfg), { recursive: true });
    appendFileSync(localDir(cfg, 'runs.jsonl'), JSON.stringify({ target: t, ...rec }) + '\n');
  }
  const archive = join(snapshotDir(cfg), 'archive');
  mkdirSync(archive, { recursive: true });
  renameSync(currentPath(cfg), join(archive, `${snap.snapshot_id}.json`));
  return { snapshot_id: snap.snapshot_id, agent: snap.agent, changed, violations };
}
