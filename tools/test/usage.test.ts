import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { claudeSlug, collectUsage } from '../src/usage.ts';
import { sandbox } from './helpers.ts';

const msg = (id: string, model: string, ts: string, u: Record<string, number>) =>
  JSON.stringify({ type: 'assistant', timestamp: ts, message: { id, model, usage: u } });

test('cs usage: Claude ana oturum + alt ajan, message.id ile tekilleştirir; Codex cwd süzgeci', () => {
  const sb = sandbox();
  try {
    const projects = join(sb.root, 'claude-projects');
    const pd = join(projects, claudeSlug(sb.cfg.repoRoot));
    mkdirSync(join(pd, 'sess1', 'subagents'), { recursive: true });
    const u = { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 };
    // aynı mesaj iki satırda (Claude Code içerik bloğu başına satır yazar) → bir kez sayılır
    writeFileSync(
      join(pd, 'sess1.jsonl'),
      [msg('m1', 'claude-sonnet-5-5', '2026-12-04T10:00:00Z', u), msg('m1', 'claude-sonnet-5-5', '2026-12-04T10:00:00Z', u), msg('m2', 'claude-sonnet-5-5', '2026-12-04T10:01:00Z', u), msg('s', '<synthetic>', '2026-12-04T10:02:00Z', u)].join('\n'),
    );
    writeFileSync(join(pd, 'sess1', 'subagents', 'agent-a1.meta.json'), JSON.stringify({ agentType: 'utility-worker', model: 'claude-haiku-5-5' }));
    writeFileSync(
      join(pd, 'sess1', 'subagents', 'agent-a1.jsonl'),
      [JSON.stringify({ type: 'user', message: { content: 'cc-test-001 dosyalarını sınıflandır' } }), msg('h1', 'claude-haiku-5-5', '2026-12-04T10:00:30Z', u)].join('\n'),
    );
    const sessions = join(sb.root, 'codex-sessions', '2026', '12', '04');
    mkdirSync(sessions, { recursive: true });
    const tok = (ts: string) => JSON.stringify({ timestamp: ts, type: 'token_usage_record', payload: { usage: { input_tokens: 50, cached_input_tokens: 30, cache_write_input_tokens: 0, output_tokens: 7 } } });
    writeFileSync(
      join(sessions, 'rollout-a.jsonl'),
      [JSON.stringify({ type: 'session_meta', payload: { cwd: sb.cfg.repoRoot, source: 'vscode' } }), JSON.stringify({ type: 'turn_context', payload: { model: 'gpt-6.2-sol' } }), tok('2026-12-04T11:00:00Z'), tok('2026-12-04T11:00:10Z')].join('\n'),
    );
    writeFileSync(
      join(sessions, 'rollout-c.jsonl'),
      [JSON.stringify({ type: 'session_meta', payload: { cwd: sb.cfg.repoRoot, source: { subagent: { thread_spawn: { agent_role: 'utility-worker' } } } } }), JSON.stringify({ type: 'turn_context', payload: { model: 'gpt-6-luna' } }), tok('2026-12-04T11:01:00Z')].join('\n'),
    );
    writeFileSync(
      join(sessions, 'rollout-d.jsonl'),
      [JSON.stringify({ type: 'session_meta', payload: { cwd: sb.cfg.repoRoot, source: { subagent: { thread_spawn: { agent_path: '/root/viewer_critic_clean' } } } } }), JSON.stringify({ type: 'turn_context', payload: { model: 'gpt-6.1-sol' } }), tok('2026-12-04T11:02:00Z')].join('\n'),
    );
    writeFileSync(
      join(sessions, 'rollout-b.jsonl'),
      [JSON.stringify({ type: 'session_meta', payload: { cwd: 'C:\\başka\\repo' } }), tok('2026-12-04T11:00:00Z')].join('\n'),
    );

    const r = collectUsage(sb.cfg, { claudeProjectsDir: projects, codexSessionsDir: join(sb.root, 'codex-sessions') });
    const main = r.buckets.find((b) => b.provider === 'claude' && b.agent === 'EP (ana oturum)')!;
    assert.equal(main.calls, 2);
    assert.equal(main.input, 20);
    assert.equal(main.cache_read, 200);
    assert.equal(main.runtime_ms, 60_000);
    const sub = r.buckets.find((b) => b.agent === 'utility-worker')!;
    assert.equal(sub.model, 'claude-haiku-5-5');
    assert.equal(sub.calls, 1);
    const cx = r.buckets.filter((b) => b.provider === 'codex');
    const cxMain = cx.find((b) => b.agent === 'ana oturum')!;
    assert.equal(cx.length, 3, 'başka cwd sayılmaz');
    assert.ok(cx.some((b) => b.agent === 'subagent:viewer_critic_clean'), 'rolsüz spawn agent_path ile etiketlenir');
    assert.ok(cx.some((b) => b.agent === 'utility-worker' && b.model === 'gpt-6-luna'), 'Codex alt ajan rolü etiketlenir');
    assert.equal(cxMain.model, 'gpt-6.2-sol');
    assert.equal(cxMain.input, 40, 'önbellekli input ayrı sayılır');
    assert.equal(cxMain.cache_read, 60);
    assert.ok(!r.buckets.some((b) => b.model === '<synthetic>'));
    assert.ok(r.notes.some((n) => /dolar tutarı hesaplanmaz/.test(n)));

    // --production: yalnız ilgili alt ajan, ana oturum ve Codex hariç
    const p = collectUsage(sb.cfg, { production: 'cc-test-001', claudeProjectsDir: projects, codexSessionsDir: join(sb.root, 'codex-sessions') });
    assert.deepEqual(p.buckets.map((b) => b.agent), ['utility-worker']);
    // --since
    const s = collectUsage(sb.cfg, { since: '2026-12-04T10:00:45Z', claudeProjectsDir: projects, codexSessionsDir: join(sb.root, 'codex-sessions-yok') });
    assert.equal(s.buckets.find((b) => b.agent === 'EP (ana oturum)')!.calls, 1);
    assert.ok(s.notes.some((n) => /Codex kullanımı ölçülmedi/.test(n)));
  } finally {
    sb.cleanup();
  }
});
