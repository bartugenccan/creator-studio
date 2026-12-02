/** cs doctor — ortam denetimi. Hiçbir şey kurmaz, hiçbir şey yazmaz. */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { type Config, checkMediaDir } from './paths.ts';
import { currentSession, sessionProblems } from './publish/human.ts';

export interface DoctorLine {
  name: string;
  ok: boolean;
  detail: string;
  required: boolean;
}

function version(cmd: string, args: string[]): string | null {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: false, timeout: 15000 });
  if (r.error || r.status !== 0) return null;
  return (r.stdout || r.stderr).split(/\r?\n/)[0]!.trim();
}

export function doctor(cfg: Config): DoctorLine[] {
  const lines: DoctorLine[] = [];
  const major = Number(process.versions.node.split('.')[0]);
  lines.push({ name: 'node', ok: major >= 24, detail: `v${process.versions.node} (≥24 gerekir: .ts doğrudan çalışır)`, required: true });
  const m = checkMediaDir(cfg);
  lines.push({ name: 'MEDIA_DIR', ok: m.ok, detail: m.ok ? `${m.media}${existsSync(m.media!) ? '' : ' (henüz yok; ilk cs start oluşturur)'}` : m.errors.join('; '), required: true });
  lines.push({ name: 'vault', ok: existsSync(cfg.vaultDir), detail: cfg.vaultDir, required: true });
  lines.push({ name: 'fikir klasörü', ok: existsSync(cfg.ideasDir), detail: cfg.ideasDir, required: true });
  lines.push({ name: 'repo', ok: existsSync(cfg.repoRoot), detail: cfg.repoRoot, required: true });
  for (const [name, cmd, args, required] of [
    ['git', 'git', ['--version'], true],
    ['ffmpeg', 'ffmpeg', ['-version'], false],
    ['ffprobe', 'ffprobe', ['-version'], false],
    ['uv', 'uv', ['--version'], false],
  ] as const) {
    const v = version(cmd, [...args]);
    lines.push({ name, ok: v !== null, detail: v ?? 'bulunamadı', required });
  }
  const venv = join(cfg.repoRoot, 'tools', 'transcribe', '.venv');
  lines.push({ name: 'faster-whisper venv', ok: existsSync(venv), detail: existsSync(venv) ? venv : 'yok (uv sync --frozen --project tools/transcribe)', required: false });
  const human = sessionProblems(currentSession());
  lines.push({ name: 'insan oturumu', ok: !human.length, detail: human.length ? `G5 ve cs publish bu oturumda reddedilir (${human.join('; ')})` : 'G5 ve cs publish bu oturumda çalışabilir', required: false });
  return lines;
}
