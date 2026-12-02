/**
 * G5 onayı ve `--preview` dışındaki `cs publish` yalnız kullanıcının kendi etkileşimli terminalinde çalışır
 * (kullanıcı kararı 2026-12-01, açık karar 30). Denetim araca bağlı değildir, `cs` içindedir. Sınanan: Claude Code ortamı ve
 * borulu (TTY'siz) süreç. Sanal terminalde komut çalıştıran bir araçta geriye yalnız ortam işaretleri kalır.
 * Yeni bir onay kaydı değildir: onay yine G5'tir; bu yalnız G5'i kimin yazabileceğini ve kullanabileceğini daraltır.
 *
 * Kapalı-güvenli: asıl koşul stdin VE stdout'un terminal (TTY) olmasıdır; bilinen ajan ortam değişkenleri ek red nedenidir.
 * Ortam değişkeniyle açma (override) bilerek yoktur.
 *
 * GÜVENLİK SINIRI DEĞİL. Aynı kullanıcıyla çalışan bir süreç sanal terminal açabilir, bu fonksiyonlara kendi oturum
 * bilgisini verebilir, kodu ya da state.json'ı değiştirebilir, `.env`'deki refresh token ile API'yi `cs` olmadan
 * çağırabilir. Gerçek sınır token ve dosya yalıtımıdır: docs/publishing.md § İnsan oturumu ve gerçek sınır.
 */
import { fail } from '../util.ts';

export interface Session {
  env: Record<string, string | undefined>;
  stdinTTY: boolean;
  stdoutTTY: boolean;
}

/**
 * CLAUDECODE, CLAUDE_CODE_ENTRYPOINT, AI_AGENT: Claude Code alt sürecinde görüldü [çalıştırıldı, 2026-12-01].
 * CODEX_*: codex-cli 0.163.0 ikilisinde adları var [diskte]; alt sürece hangilerinin geçtiği [belirsiz].
 */
export const AGENT_MARKERS = [
  'CLAUDECODE',
  'CLAUDE_CODE_ENTRYPOINT',
  'AI_AGENT',
  'CODEX_CI',
  'CODEX_THREAD_ID',
  'CODEX_SESSION_ID',
  'CODEX_SANDBOX',
  'CODEX_SANDBOX_NETWORK_DISABLED',
  'CODEX_PERMISSION_PROFILE',
] as const;

export const currentSession = (): Session => ({ env: process.env, stdinTTY: process.stdin.isTTY === true, stdoutTTY: process.stdout.isTTY === true });

export function sessionProblems(s: Session): string[] {
  const out: string[] = [];
  if (!s.stdinTTY) out.push('stdin terminal değil');
  if (!s.stdoutTTY) out.push('stdout terminal değil');
  const marks = AGENT_MARKERS.filter((m) => s.env[m]);
  if (marks.length) out.push(`ajan oturumu değişkeni: ${marks.join(', ')}`);
  return out;
}

export function requireHumanSession(action: string, s: Session = currentSession()): void {
  const p = sessionProblems(s);
  if (!p.length) return;
  fail(
    `${action} yalnız kullanıcının kendi etkileşimli terminalinde çalışır (PowerShell ya da Windows Terminal). Bu oturum reddedildi:\n  - ${p.join('\n  - ')}\n` +
      'Etkileşimsiz oturumda, `!` önekiyle ya da boru ile çalışmaz. Oturumu sınamak için: npm run cs -- doctor',
  );
}
