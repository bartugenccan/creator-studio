/**
 * cs usage: gerçek model kullanımı (salt okunur, ağ yok, model çağırmaz).
 * Kaynaklar (yalnız yerel dosyalar; hiçbir şey uydurulmaz, olmayan alan "ölçülmedi"dir):
 *  - Claude Code: ~/.claude/projects/<repo-slug>/<oturum>.jsonl (ana oturum) ve
 *    <oturum>/subagents/agent-*.jsonl + .meta.json (agentType, model). Aynı mesajın usage'ı
 *    birden çok satırda tekrarlanır; message.id ile tekilleştirilir.
 *  - Codex: ~/.codex/sessions/**\/rollout-*.jsonl — session_meta.cwd bu repo olan oturumlar;
 *    token_usage_record.usage (yanıt başına) ve turn_context.model/effort.
 *  - .cs-local/routing.jsonl (cs route kararları) ve .cs-local/runs.jsonl (audit sonuçları).
 * Abonelik (Claude/ChatGPT planı) kullanımı API faturası değildir; dolar maliyeti hesaplanmaz.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { type Config, localDir } from './paths.ts';

export interface Bucket {
  provider: 'claude' | 'codex';
  agent: string;
  model: string;
  runs: number;
  calls: number;
  input: number;
  output: number;
  cache_read: number;
  cache_write: number;
  /** her çalıştırmanın ilk→son zaman damgası toplamı (duvar saati) */
  runtime_ms: number;
}

export interface UsageOpts {
  since?: string;
  production?: string;
  claudeProjectsDir?: string;
  codexSessionsDir?: string;
}

const MAIN = 'EP (ana oturum)';

function jsonl(path: string): unknown[] {
  const out: unknown[] = [];
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    return out;
  }
  for (const l of text.split('\n'))
    if (l.trim())
      try {
        out.push(JSON.parse(l));
      } catch {
        /* yarım satır */
      }
  return out;
}

/** Claude Code proje klasörü adı: yol ayırıcıları ve ':' '-' olur; büyük/küçük harf duyarsız eşlenir. */
export function claudeSlug(repoRoot: string): string {
  return repoRoot.replace(/[:\\/]/g, '-').toLowerCase();
}

function bucketOf(map: Map<string, Bucket>, provider: Bucket['provider'], agent: string, model: string): Bucket {
  const k = `${provider}|${agent}|${model}`;
  let b = map.get(k);
  if (!b) {
    b = { provider, agent, model, runs: 0, calls: 0, input: 0, output: 0, cache_read: 0, cache_write: 0, runtime_ms: 0 };
    map.set(k, b);
  }
  return b;
}

interface ClaudeLine {
  timestamp?: string;
  message?: { id?: string; model?: string; usage?: Record<string, number>; content?: unknown };
  type?: string;
}

/** Bir Claude transcript'ini model başına tekilleştirilmiş toplam olarak okur. */
function readClaudeTranscript(path: string, sinceMs: number): { perModel: Map<string, Omit<Bucket, 'provider' | 'agent' | 'model' | 'runs' | 'runtime_ms'>>; first: number; last: number; firstPrompt: string } {
  const seen = new Set<string>();
  const perModel = new Map<string, { calls: number; input: number; output: number; cache_read: number; cache_write: number }>();
  let first = Infinity;
  let last = -Infinity;
  let firstPrompt = '';
  for (const raw of jsonl(path)) {
    const j = raw as ClaudeLine;
    if (!firstPrompt && j.type === 'user' && j.message?.content) firstPrompt = JSON.stringify(j.message.content).slice(0, 4000);
    const u = j.message?.usage;
    const ts = j.timestamp ? Date.parse(j.timestamp) : NaN;
    if (!u || !j.message?.model || j.message.model === '<synthetic>') continue;
    if (Number.isFinite(ts) && ts < sinceMs) continue;
    const id = j.message.id ?? `${j.timestamp}`;
    if (seen.has(id)) continue;
    seen.add(id);
    if (Number.isFinite(ts)) {
      first = Math.min(first, ts);
      last = Math.max(last, ts);
    }
    const m = j.message.model;
    const t = perModel.get(m) ?? { calls: 0, input: 0, output: 0, cache_read: 0, cache_write: 0 };
    t.calls++;
    t.input += u.input_tokens ?? 0;
    t.output += u.output_tokens ?? 0;
    t.cache_read += u.cache_read_input_tokens ?? 0;
    t.cache_write += u.cache_creation_input_tokens ?? 0;
    perModel.set(m, t);
  }
  return { perModel, first, last, firstPrompt };
}

function addInto(b: Bucket, t: { calls: number; input: number; output: number; cache_read: number; cache_write: number }, runtime: number): void {
  b.runs++;
  b.calls += t.calls;
  b.input += t.input;
  b.output += t.output;
  b.cache_read += t.cache_read;
  b.cache_write += t.cache_write;
  b.runtime_ms += runtime;
}

export function collectClaude(cfg: Config, opts: UsageOpts, map: Map<string, Bucket>, notes: string[]): void {
  const root = opts.claudeProjectsDir ?? join(homedir(), '.claude', 'projects');
  if (!existsSync(root)) {
    notes.push(`Claude transcript klasörü yok (${root}): Claude kullanımı ölçülmedi.`);
    return;
  }
  const slug = claudeSlug(cfg.repoRoot);
  const dirs = readdirSync(root).filter((d) => d.toLowerCase() === slug);
  if (!dirs.length) {
    notes.push('Bu repo için Claude transcript klasörü bulunamadı: Claude kullanımı ölçülmedi.');
    return;
  }
  const sinceMs = opts.since ? Date.parse(opts.since) : -Infinity;
  for (const d of dirs) {
    const pd = join(root, d);
    for (const name of readdirSync(pd)) {
      const p = join(pd, name);
      if (name.endsWith('.jsonl') && !opts.production) {
        const r = readClaudeTranscript(p, sinceMs);
        for (const [model, t] of r.perModel) addInto(bucketOf(map, 'claude', MAIN, model), t, r.last > r.first ? r.last - r.first : 0);
      }
      const sd = join(pd, name, 'subagents');
      if (!existsSync(sd) || !statSync(sd).isDirectory()) continue;
      for (const f of readdirSync(sd)) {
        if (!f.endsWith('.jsonl')) continue;
        let agent = 'bilinmeyen';
        const metaP = join(sd, f.replace(/\.jsonl$/, '.meta.json'));
        if (existsSync(metaP))
          try {
            agent = (JSON.parse(readFileSync(metaP, 'utf8')) as { agentType?: string }).agentType ?? agent;
          } catch {
            /* meta bozuk */
          }
        const r = readClaudeTranscript(join(sd, f), sinceMs);
        if (opts.production && !r.firstPrompt.includes(opts.production)) continue;
        for (const [model, t] of r.perModel) addInto(bucketOf(map, 'claude', agent, model), t, r.last > r.first ? r.last - r.first : 0);
      }
    }
  }
  if (opts.production) notes.push(`--production: yalnız ilk isteminde "${opts.production}" geçen alt ajan çalıştırmaları sayıldı; ana oturum (EP) prodüksiyona bölünemez, dahil edilmedi.`);
}

function walk(dir: string, out: string[]): void {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (n.startsWith('rollout-') && n.endsWith('.jsonl')) out.push(p);
  }
}

interface CodexLine {
  timestamp?: string;
  type?: string;
  payload?: { cwd?: string; source?: unknown; model?: string; usage?: Record<string, number> };
}

function codexAgent(source: unknown): string {
  if (source && typeof source === 'object' && 'subagent' in source) {
    const s = (source as { subagent: unknown }).subagent;
    if (typeof s === 'string') return `subagent:${s}`;
    if (s && typeof s === 'object') {
      const spawn = (s as { thread_spawn?: { agent_role?: string; agent_path?: string } }).thread_spawn;
      if (spawn?.agent_role) return spawn.agent_role;
      if (spawn?.agent_path) return `subagent:${spawn.agent_path.split('/').pop()}`;
      const v = Object.values(s)[0];
      return `subagent:${typeof v === 'string' ? v : JSON.stringify(v).slice(0, 60)}`;
    }
  }
  return 'ana oturum';
}

export function collectCodex(cfg: Config, opts: UsageOpts, map: Map<string, Bucket>, notes: string[]): void {
  const root = opts.codexSessionsDir ?? join(homedir(), '.codex', 'sessions');
  if (!existsSync(root)) {
    notes.push(`Codex oturum klasörü yok (${root}): Codex kullanımı ölçülmedi.`);
    return;
  }
  if (opts.production) {
    notes.push('--production: Codex oturumları prodüksiyona bölünemez, dahil edilmedi.');
    return;
  }
  const files: string[] = [];
  walk(root, files);
  const sinceMs = opts.since ? Date.parse(opts.since) : -Infinity;
  const repo = cfg.repoRoot.toLowerCase().replace(/\//g, '\\');
  for (const f of files) {
    if (statSync(f).mtimeMs < sinceMs) continue;
    const lines = jsonl(f) as CodexLine[];
    const meta = lines.find((l) => l.type === 'session_meta')?.payload;
    if (!meta?.cwd || meta.cwd.toLowerCase().replace(/\//g, '\\') !== repo) continue;
    const agent = codexAgent(meta.source);
    let model = 'bilinmeyen';
    let first = Infinity;
    let last = -Infinity;
    const per = new Map<string, { calls: number; input: number; output: number; cache_read: number; cache_write: number }>();
    for (const l of lines) {
      if (l.type === 'turn_context' && l.payload?.model) model = l.payload.model;
      if (l.type !== 'token_usage_record' || !l.payload?.usage) continue;
      const ts = l.timestamp ? Date.parse(l.timestamp) : NaN;
      if (Number.isFinite(ts)) {
        if (ts < sinceMs) continue;
        first = Math.min(first, ts);
        last = Math.max(last, ts);
      }
      const u = l.payload.usage;
      const t = per.get(model) ?? { calls: 0, input: 0, output: 0, cache_read: 0, cache_write: 0 };
      t.calls++;
      // OpenAI: input_tokens önbellekli kısmı içerir; tekrar saymamak için ayrılır.
      t.input += (u.input_tokens ?? 0) - (u.cached_input_tokens ?? 0);
      t.cache_read += u.cached_input_tokens ?? 0;
      t.cache_write += u.cache_write_input_tokens ?? 0;
      t.output += u.output_tokens ?? 0;
      per.set(model, t);
    }
    for (const [m, t] of per) addInto(bucketOf(map, 'codex', agent, m), t, last > first ? last - first : 0);
  }
}

export interface RoutingSummary {
  decisions: number;
  escalations: number;
  blocked: number;
  byTier: Record<string, number>;
}

export function routingSummary(cfg: Config, since?: string): RoutingSummary | null {
  const p = localDir(cfg, 'routing.jsonl');
  if (!existsSync(p)) return null;
  const sinceMs = since ? Date.parse(since) : -Infinity;
  const s: RoutingSummary = { decisions: 0, escalations: 0, blocked: 0, byTier: {} };
  for (const raw of jsonl(p)) {
    const d = raw as { at?: string; tier?: number; escalation?: number; blocked?: boolean };
    if (d.at && Date.parse(d.at) < sinceMs) continue;
    s.decisions++;
    if ((d.escalation ?? 0) > 0) s.escalations++;
    if (d.blocked) s.blocked++;
    s.byTier[String(d.tier)] = (s.byTier[String(d.tier)] ?? 0) + 1;
  }
  return s;
}

export interface UsageReport {
  buckets: Bucket[];
  routing: RoutingSummary | null;
  notes: string[];
}

export function collectUsage(cfg: Config, opts: UsageOpts = {}): UsageReport {
  const map = new Map<string, Bucket>();
  const notes: string[] = [];
  collectClaude(cfg, opts, map, notes);
  collectCodex(cfg, opts, map, notes);
  const buckets = [...map.values()].sort((a, b) => b.input + b.cache_read + b.cache_write + b.output - (a.input + a.cache_read + a.cache_write + a.output));
  notes.push('Maliyet: abonelik kullanımı API faturası değildir; dolar tutarı hesaplanmaz. Plan limitlerine etkisi bu araçla ölçülemez.');
  notes.push('Kalite kapısı sonucu: audit/G-kapıları state.json ve `cs timing` içindedir; token kayıtlarıyla otomatik eşleşmez.');
  return { buckets, routing: routingSummary(cfg, opts.since), notes };
}

const n = (x: number): string => (x >= 1e6 ? `${(x / 1e6).toFixed(1)}M` : x >= 1e3 ? `${(x / 1e3).toFixed(1)}k` : String(x));

export function usageRun(cfg: Config, o: { since?: string; production?: string; json?: boolean }, log: (l: string) => void): number {
  const r = collectUsage(cfg, { since: o.since, production: o.production });
  if (o.json) {
    log(JSON.stringify(r, null, 2));
    return 0;
  }
  if (!r.buckets.length) log('Ölçülmüş kullanım yok.');
  else {
    log('sağlayıcı | ajan | model | çalıştırma | çağrı | input | output | cache okuma | cache yazma | süre');
    for (const b of r.buckets)
      log(`${b.provider} | ${b.agent} | ${b.model} | ${b.runs} | ${b.calls} | ${n(b.input)} | ${n(b.output)} | ${n(b.cache_read)} | ${n(b.cache_write)} | ${Math.round(b.runtime_ms / 60000)} dk`);
  }
  if (r.routing) log(`cs route: ${r.routing.decisions} karar, ${r.routing.escalations} eskalasyon, ${r.routing.blocked} engellenen; tier dağılımı ${JSON.stringify(r.routing.byTier)}`);
  else log('cs route kaydı yok (.cs-local/routing.jsonl).');
  for (const x of r.notes) log(`not: ${x}`);
  return 0;
}
