import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { DEFAULT_REPO, loadConfig } from '../src/paths.ts';
import { POLICY_REL, codexAgentToml, loadPolicy, logDecision, resolveRoute, rewriteFrontmatter, routeRun, syncNative } from '../src/routing.ts';
import { sandbox } from './helpers.ts';

function withPolicy() {
  const sb = sandbox();
  mkdirSync(join(sb.cfg.repoRoot, 'config'), { recursive: true });
  copyFileSync(join(DEFAULT_REPO, POLICY_REL), join(sb.cfg.repoRoot, POLICY_REL));
  return sb;
}

function prod(root: string, channel: string, id: string, format: string, g2: boolean, fixture = false): void {
  const d = join(root, 'productions', channel, id);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, 'state.json'), JSON.stringify({ id, channel, format, fixture, gates: g2 ? { G2: { gate: 'G2' } } : {} }));
}

test('repodaki native ajan dosyaları politikayla uyumlu (cs route sync --check)', () => {
  const r = syncNative(loadConfig({ ...process.env, CS_REPO_ROOT: DEFAULT_REPO }), loadPolicy(loadConfig({ ...process.env, CS_REPO_ROOT: DEFAULT_REPO })), true);
  assert.deepEqual(r.changed, [], `uyumsuz: ${r.changed.join(', ')} — npm run cs -- route sync`);
});

test('her proje ajanı politikada, her politika ajanının Claude ve Codex tanımı var', () => {
  const cfg = loadConfig({ ...process.env, CS_REPO_ROOT: DEFAULT_REPO });
  const pol = loadPolicy(cfg);
  for (const a of Object.keys(pol.agents)) {
    readFileSync(join(DEFAULT_REPO, '.claude', 'agents', `${a}.md`), 'utf8');
    readFileSync(join(DEFAULT_REPO, '.codex', 'agents', `${a}.toml`), 'utf8');
  }
  for (const f of readdirSync(join(DEFAULT_REPO, '.claude', 'agents')).filter((x) => x.endsWith('.md')))
    assert.ok(pol.agents[f.replace(/\.md$/, '')], `${f} politikada yok (config/model-routing.json agents)`);
});

test('rutin format: routine tier; yeni format: new_format_tier (deterministik tespit)', () => {
  const sb = withPolicy();
  try {
    const pol = loadPolicy(sb.cfg);
    // politikada oturmuş
    let d = resolveRoute(sb.cfg, pol, { agent: 'scriptwriter', channel: 'cost-culture', format: 'narrated-short' });
    assert.equal(d.tier, 2);
    assert.equal(d.model, 'sonnet');
    assert.equal(d.effort, 'medium');
    assert.equal(d.new_format, false);
    // pilotu olmayan format → tier 4
    d = resolveRoute(sb.cfg, pol, { agent: 'scriptwriter', channel: 'ai-product-building', format: 'how-to' });
    assert.equal(d.tier, 4);
    assert.equal(d.model, 'opus');
    assert.equal(d.new_format, true);
    // G2 onaylı (fixture olmayan) prodüksiyon formatı oturmuş sayar; fixture saymaz
    prod(sb.cfg.repoRoot, 'ai-product-building', 'ai-fx-001', 'how-to', true, true);
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'scriptwriter', channel: 'ai-product-building', format: 'how-to' }).tier, 4);
    prod(sb.cfg.repoRoot, 'ai-product-building', 'ai-real-001', 'how-to', true);
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'scriptwriter', channel: 'ai-product-building', format: 'how-to' }).tier, 2);
    // prodüksiyonun kendisi kendi formatını oturtmaz
    prod(sb.cfg.repoRoot, 'ai-product-building', 'ai-new-001', 'build-log', true);
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'scriptwriter', production: 'ai-new-001' }).tier, 4);
    // --new-format zorunlu yüksek tier
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'creative-director', channel: 'cost-culture', format: 'narrated-short', newFormat: true }).tier, 4);
  } finally {
    sb.cleanup();
  }
});

test('uzun video senaryo hattı effort high; Short medium kalır', () => {
  const sb = withPolicy();
  try {
    const pol = loadPolicy(sb.cfg);
    prod(sb.cfg.repoRoot, 'cost-culture', 'cc-long-001', 'long-explainer', true);
    const long = resolveRoute(sb.cfg, pol, { agent: 'script-doctor', channel: 'cost-culture', format: 'long-explainer' });
    assert.equal(long.tier, 2);
    assert.equal(long.effort, 'high');
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'script-doctor', channel: 'cost-culture', format: 'narrated-short' }).effort, 'medium');
    // senaryo hattı dışı ajan etkilenmez
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'video-editor', channel: 'cost-culture', format: 'long-explainer' }).effort, 'medium');
  } finally {
    sb.cleanup();
  }
});

test('eskalasyon bir tier yükseltir, tavan dolunca engeller (sonsuz döngü yok)', () => {
  const sb = withPolicy();
  try {
    const pol = loadPolicy(sb.cfg);
    prod(sb.cfg.repoRoot, 'cost-culture', 'cc-x-001', 'narrated-short', false);
    const e1 = resolveRoute(sb.cfg, pol, { agent: 'motion-graphics', production: 'cc-x-001', escalate: 'typecheck aynı hata 2x' });
    assert.equal(e1.tier, 3);
    assert.equal(e1.escalation, 1);
    assert.equal(e1.blocked, false);
    logDecision(sb.cfg, e1);
    const e2 = resolveRoute(sb.cfg, pol, { agent: 'motion-graphics', production: 'cc-x-001', escalate: 'yine' });
    assert.equal(e2.blocked, true);
    assert.equal(e2.tier, 2, 'tavan sonrası yükseltilmez');
    // başka prodüksiyon ayrı sayılır
    prod(sb.cfg.repoRoot, 'cost-culture', 'cc-y-001', 'narrated-short', false);
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'motion-graphics', production: 'cc-y-001', escalate: 'x' }).blocked, false);
    // CLI: engellenen karar çıkış 3
    const lines: string[] = [];
    assert.equal(routeRun(sb.cfg, 'motion-graphics', { production: 'cc-x-001', escalate: 'üçüncü' }, (l) => lines.push(l)), 3);
    assert.match(lines.join('\n'), /ENGELLENDİ/);
  } finally {
    sb.cleanup();
  }
});

test('codex sağlayıcısı aynı tier ile kendi modelini seçer', () => {
  const sb = withPolicy();
  try {
    const pol = loadPolicy(sb.cfg);
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'utility-worker', provider: 'codex' }).model, 'gpt-6-luna');
    assert.equal(resolveRoute(sb.cfg, pol, { agent: 'scriptwriter', provider: 'codex', channel: 'ai-product-building', format: 'how-to' }).model, 'gpt-6-astra');
    assert.throws(() => resolveRoute(sb.cfg, pol, { agent: 'nope' }), /Politikada ajan yok/);
  } finally {
    sb.cleanup();
  }
});

test('rewriteFrontmatter yalnız model/effort satırlarına dokunur (CRLF korunur)', () => {
  const md = '---\r\nname: x\r\ntools: Read\r\ndisallowedTools: advisor\r\nmodel: inherit\r\n---\r\n\r\nGövde model: inherit\r\n';
  const out = rewriteFrontmatter(md, 'sonnet', 'medium');
  assert.equal(out, '---\r\nname: x\r\ntools: Read\r\ndisallowedTools: advisor\r\nmodel: sonnet\r\neffort: medium\r\n---\r\n\r\nGövde model: inherit\r\n');
  assert.equal(rewriteFrontmatter(out, 'sonnet', 'medium'), out, 'idempotent');
});

test('codex ajan TOML: üretilen dosya ve tırnak kaçışı', () => {
  const sb = withPolicy();
  try {
    const t = codexAgentToml(loadPolicy(sb.cfg), 'scriptwriter', 'açıklama "tırnak"');
    assert.match(t, /^name = "scriptwriter"$/m);
    assert.match(t, /^description = "açıklama \\"tırnak\\""$/m);
    assert.match(t, /^model = "gpt-6.1-sol"$/m);
    assert.match(t, /^model_reasoning_effort = "medium"$/m);
  } finally {
    sb.cleanup();
  }
});

test('route --dry-run karar günlüğüne yazmaz', () => {
  const sb = withPolicy();
  try {
    prod(sb.cfg.repoRoot, 'cost-culture', 'cc-d-001', 'narrated-short', false);
    const quiet = () => undefined;
    assert.equal(routeRun(sb.cfg, 'motion-graphics', { production: 'cc-d-001', escalate: 'x', 'dry-run': true }, quiet), 0);
    assert.equal(existsSync(join(sb.cfg.repoRoot, '.cs-local', 'routing.jsonl')), false);
    assert.equal(routeRun(sb.cfg, 'motion-graphics', { production: 'cc-d-001', escalate: 'x' }, quiet), 0);
    assert.equal(existsSync(join(sb.cfg.repoRoot, '.cs-local', 'routing.jsonl')), true);
  } finally {
    sb.cleanup();
  }
});
