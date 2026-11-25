/**
 * PreToolUse hook girişi: stdin'den hook JSON'unu okur, guard kararını Claude Code'a döndürür.
 * Hata durumunda alt ajan (ya da kimliği okunamayan) çağrılar için kapalı başarısız olur (deny).
 * Ana oturum (EP) için hata, uyarıyla serbest bırakılır; yoksa bozuk bir .env tüm araçları kilitler.
 * İstisna: G5 komutu, hata olsa da her durumda reddedilir.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type HookInput, guard, guardCommand } from './guard.ts';
import { DEFAULT_REPO, loadConfig } from './paths.ts';

function respond(allow: boolean, reason: string): never {
  if (!allow) {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `creator-studio guard: ${reason}` },
      }),
    );
  }
  process.exit(0); // izin verilirse karar yok: normal izin akışı devam eder
}

let input: HookInput | undefined;
try {
  input = JSON.parse(readFileSync(0, 'utf8')) as HookInput;
  const env = join(process.env.CS_REPO_ROOT || DEFAULT_REPO, '.env');
  if (existsSync(env)) process.loadEnvFile(env);
  const d = guard(loadConfig(), input);
  respond(d.allow, d.reason);
} catch (e) {
  const msg = `hook hatası: ${(e as Error).message}`;
  if (input && typeof input === 'object' && !input.agent_type) {
    const c = guardCommand(input);
    if (!c.allow) respond(false, c.reason);
    process.stderr.write(`creator-studio guard uyarı (EP serbest bırakıldı): ${msg}\n`);
    respond(true, msg);
  }
  respond(false, `${msg}; kapalı başarısız`);
}
