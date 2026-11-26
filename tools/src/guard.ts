/**
 * PreToolUse önleyici katmanı (plan §2.3). Faz 2 testi (a) alt ajan çağrılarında hook girdisinde
 * `agent_type` alanının geldiğini gösterdi; ana oturumda (EP) bu alan yoktur.
 *
 * Kapsam: yalnız dosya yazma araçları (Write, Edit, MultiEdit, NotebookEdit). Bash ile yapılan
 * yazmaları bu katman görmez; onları yalnız cs snapshot / cs audit tespit eder.
 */
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { type Snapshot } from './audit.ts';
import { type Config, checkMediaDir, isForbidden, isWithinOrEqual, localDir, realpathLoose } from './paths.ts';
import { AGENT_WRITES, agentPatterns } from './stages.ts';
import { globToRegExp, readJson, toPosix } from './util.ts';

export const GUARDED_TOOLS = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'];

export interface HookInput {
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  agent_type?: string;
  agent_id?: string;
}

export interface GuardDecision {
  allow: boolean;
  reason: string;
}

const allow = (reason: string): GuardDecision => ({ allow: true, reason });
const deny = (reason: string): GuardDecision => ({ allow: false, reason });

function targetPath(input: HookInput): string | undefined {
  const t = input.tool_input ?? {};
  const p = t.file_path ?? t.notebook_path;
  return typeof p === 'string' && p.trim() ? p : undefined;
}

/** Mutlak yolu audit'in kök önekli biçimine çevirir; izlenen köklerin dışındaysa null. */
export function rootedPath(cfg: Config, abs: string): string | null {
  const real = realpathLoose(abs);
  const roots: [string, string][] = [
    [realpathLoose(cfg.ideasDir), 'vault:icerik/fikirler/'],
    [realpathLoose(cfg.repoRoot), 'repo:'],
  ];
  const m = checkMediaDir(cfg);
  if (m.ok) roots.unshift([m.media!, 'media:']);
  for (const [root, prefix] of roots) {
    if (isWithinOrEqual(real, root)) return prefix + toPosix(relative(root, real));
  }
  return null;
}

export function currentSnapshot(cfg: Config): Snapshot | null {
  const p = join(localDir(cfg, 'snapshots'), 'current.json');
  return existsSync(p) ? readJson<Snapshot>(p) : null;
}

export const COMMAND_TOOLS = ['Bash', 'PowerShell'];

/** Tırnak/kaçış karakterlerini atıp boşlukları sadeleştirir: `"gate"  'approve'` → `gate approve`. */
export function normalizeCommand(cmd: string): string {
  return cmd.replace(/["'`^\\]/g, ' ').replace(/\s+/g, ' ').trim();
}

const G5_RE = /\bgate approve g5\b/i;
const CS_RE = /(tools\/src\/cli\.ts|tools src cli\.ts|\bnpm(\.cmd)? run cs\b|\bcs (gate|start|advance|snapshot|audit|idea|publish|youtube|analytics)\b)/i;

/**
 * Komut katmanı. settings.json kuralları büyük-küçük harfe ve biçime duyarlıdır (Faz 2 testi b);
 * bu katman G5'i her biçimde reddeder. Alt ajanlar hiçbir cs komutu çalıştıramaz (durumu yalnız EP değiştirir).
 * Garanti değildir: komut başka bir betiğin içinden çağrılırsa görülmez.
 */
export function guardCommand(input: HookInput): GuardDecision {
  const raw = input.tool_input?.command;
  if (typeof raw !== 'string') return allow('komut yok');
  const cmd = normalizeCommand(raw.replace(/\\/g, '/'));
  if (G5_RE.test(cmd) || G5_RE.test(normalizeCommand(raw))) return deny('cs gate approve G5 yalnız kullanıcı tarafından, kendi terminalinde ya da ! önekiyle çalıştırılır.');
  if (input.agent_type && CS_RE.test(cmd)) return deny(`${input.agent_type}: cs komutlarını yalnız EP (ana oturum) çalıştırır.`);
  return allow('komut katmanı: engel yok');
}

export function guard(cfg: Config, input: HookInput): GuardDecision {
  if (COMMAND_TOOLS.includes(input.tool_name ?? '')) return guardCommand(input);
  return guardWrite(cfg, input);
}

export function guardWrite(cfg: Config, input: HookInput): GuardDecision {
  const tool = input.tool_name ?? '';
  if (!GUARDED_TOOLS.includes(tool)) return allow(`${tool || '?'} bu katmanın kapsamında değil`);
  const file = targetPath(input);
  if (file && isForbidden(file)) return deny('D:\\creator-studio-media ve altına erişilmez.');

  const agent = input.agent_type;
  if (!agent) return allow('ana oturum (EP)');
  if (!file) return deny(`${agent}: hedef dosya yolu okunamadı`);

  let rooted: string | null;
  try {
    rooted = rootedPath(cfg, file);
  } catch (e) {
    return deny(`${agent}: yol çözülemedi: ${(e as Error).message}`);
  }

  if (!AGENT_WRITES[agent]) {
    // Proje ajanı olmayan (yerleşik ya da eklenti) alt ajanlar izlenen köklere yazamaz.
    return rooted === null ? allow(`${agent}: izlenen köklerin dışı`) : deny(`${agent} proje ajanı değil; ${rooted} yazamaz. Yazma işi EP'ye ya da ilgili proje ajanına aittir.`);
  }

  const snap = currentSnapshot(cfg);
  if (!snap) return deny(`${agent}: önce EP cs snapshot çalıştırmalı (.cs-local/snapshots/current.json yok).`);
  if (snap.agent !== agent) return deny(`${agent}: açık anlık görüntü ${snap.agent} için alınmış.`);
  if (rooted === null) return deny(`${agent}: ${file} izlenen köklerin dışında; proje ajanları yalnız kendi çıktı yollarına yazar.`);

  const patterns = agentPatterns(agent, snap.target.channel, snap.target.id);
  if (patterns.map(globToRegExp).some((re) => re.test(rooted))) return allow(`${agent}: ${rooted} izinli`);
  return deny(`${agent}: ${rooted} bu ajanın çıktı yollarında değil. İzinli: ${patterns.join(', ')}`);
}
