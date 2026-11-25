/** Test sandbox'ı: geçici repo + vault + medya kökü. Gerçek vault'a asla dokunulmaz. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type Channel, type Config, productionDir } from '../src/paths.ts';
import { approveG1, startProduction } from '../src/ops.ts';
import { type State } from '../src/state.ts';
import { sha256FileSync } from '../src/util.ts';
import { createIdea, recordEvaluation, type Verdict } from '../src/vault.ts';

export interface Sandbox {
  root: string;
  cfg: Config;
  cleanup(): void;
}

export function sandbox(opts: { media?: boolean } = {}): Sandbox {
  const root = mkdtempSync(join(tmpdir(), 'cs-test-'));
  const repoRoot = join(root, 'repo');
  const vaultDir = join(root, 'vault');
  mkdirSync(repoRoot, { recursive: true });
  mkdirSync(join(vaultDir, 'icerik', 'fikirler'), { recursive: true });
  const cfg: Config = {
    repoRoot,
    vaultDir,
    ideasDir: join(vaultDir, 'icerik', 'fikirler'),
    mediaDir: opts.media === false ? undefined : join(root, 'media'),
  };
  return { root, cfg, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

export const GAMING_ID = 'gaming-test-story-001';
export const AI_ID = 'ai-test-howto-001';

export function evaluatedIdea(cfg: Config, id: string, channel: Channel, verdict: Verdict = 'ACCEPT'): void {
  createIdea(cfg, { id, title: `Test ${id}`, channel, format: channel === 'gaming-entertainment' ? 'cinematic-entertainment-essay' : 'how-to', date: '2026-11-25' });
  const dir = join(cfg.repoRoot, 'evaluations', channel);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.md`), `---\nidea: ${id}\nverdict: ${verdict}\n---\n\n# Değerlendirme\n`);
  recordEvaluation(cfg, id, verdict, `evaluations/${channel}/${id}.md`, '2026-11-25');
}

/** inbox → evaluated → selected (G1) → cs start. Aşama 4'te prodüksiyon döner. */
export function startedProduction(cfg: Config, id: string, channel: Channel): State {
  evaluatedIdea(cfg, id, channel);
  approveG1(cfg, id);
  return startProduction(cfg, id);
}

export function write(cfg: Config, channel: Channel, id: string, rel: string, content: string): string {
  const p = join(productionDir(cfg, channel, id), rel);
  mkdirSync(join(p, '..'), { recursive: true });
  writeFileSync(p, content);
  return p;
}

export function writeReview(cfg: Config, channel: Channel, id: string, file: string, reviewer: string, scriptPath: string, extra = ''): void {
  write(cfg, channel, id, file, `---\nreviewer: ${reviewer}\nscript: script.v1.md\nscript_sha256: ${sha256FileSync(scriptPath)}\n---\n\n# Review\n${extra}\n`);
}
