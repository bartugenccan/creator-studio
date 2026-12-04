/**
 * cs route: görev bazlı model yönlendirme (tier-0, model çağırmaz).
 * Tek kaynak config/model-routing.json; .claude/agents/*.md frontmatter'ı ve .codex/agents/*.toml
 * `cs route sync` ile buradan üretilir, `--check` ile denetlenir.
 * Kararlar .cs-local/routing.jsonl'e eklenir (gitignore); eskalasyon tavanı oradan sayılır.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { formatProfile } from './formats.ts';
import { type Channel, type Config, CHANNELS, localDir } from './paths.ts';
import { CsError, fail, nowIso, readJson, writeFileAtomic } from './util.ts';

export const POLICY_REL = 'config/model-routing.json';
export const ROUTING_LOG = 'routing.jsonl';
export const PROVIDERS = ['claude', 'codex'] as const;
export type Provider = (typeof PROVIDERS)[number];
export type Tier = 1 | 2 | 3 | 4;
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

interface TierModel {
  model: string;
  effort: string;
}
interface AgentPolicy {
  routine_tier: Tier;
  new_format_tier: Tier;
  effort?: string;
}
export interface Policy {
  schema: string;
  providers: Record<Provider, { tiers: Record<string, TierModel> }>;
  established_formats: Record<string, string[] | string>;
  escalation: { max_escalations_per_agent_per_production: number };
  long_video_effort?: { agents: string[]; effort: string };
  agents: Record<string, AgentPolicy>;
}

export function loadPolicy(cfg: Config): Policy {
  const p = join(cfg.repoRoot, POLICY_REL);
  if (!existsSync(p)) fail(`${POLICY_REL} yok`);
  const pol = readJson<Policy>(p);
  if (pol.schema !== 'cs-model-routing/1') fail(`${POLICY_REL}: bilinmeyen şema ${pol.schema}`);
  for (const prov of PROVIDERS)
    for (const t of ['1', '2', '3', '4']) if (!pol.providers?.[prov]?.tiers?.[t]?.model) fail(`${POLICY_REL}: ${prov} tier ${t} modeli tanımsız`);
  for (const [name, a] of Object.entries(pol.agents)) {
    for (const t of [a.routine_tier, a.new_format_tier]) if (![1, 2, 3, 4].includes(t)) fail(`${POLICY_REL}: ${name} geçersiz tier ${t}`);
    if (a.new_format_tier < a.routine_tier) fail(`${POLICY_REL}: ${name} new_format_tier routine_tier'dan düşük olamaz`);
  }
  return pol;
}

export interface FormatStatus {
  established: boolean;
  evidence: string;
}

/**
 * Bir kanal+format çifti "oturmuş" mu? (deterministik)
 * Oturmuş: politikadaki established_formats listesinde, ya da (fixture olmayan, kendisi dışındaki)
 * bir prodüksiyonda G2 onaylı. Aksi hâlde ilk video / yeni format sayılır.
 */
export function formatStatus(cfg: Config, pol: Policy, channel: string, format: string, excludeId?: string): FormatStatus {
  const listed = pol.established_formats[channel];
  if (Array.isArray(listed) && listed.includes(format)) return { established: true, evidence: `${POLICY_REL} established_formats` };
  const dir = join(cfg.repoRoot, 'productions', channel);
  if (existsSync(dir)) {
    for (const id of readdirSync(dir).sort()) {
      if (id === excludeId) continue;
      const sp = join(dir, id, 'state.json');
      if (!existsSync(sp)) continue;
      let s: { format?: string; fixture?: boolean; gates?: Record<string, unknown> };
      try {
        s = JSON.parse(readFileSync(sp, 'utf8'));
      } catch {
        continue;
      }
      if (!s.fixture && s.format === format && s.gates?.G2) return { established: true, evidence: `productions/${channel}/${id} G2 onaylı` };
    }
  }
  return { established: false, evidence: `${channel}/${format} için onaylı pilot yok` };
}

export interface RouteInput {
  agent: string;
  provider?: Provider;
  production?: string;
  channel?: string;
  format?: string;
  newFormat?: boolean;
  escalate?: string;
}

export interface RouteDecision {
  at: string;
  agent: string;
  provider: Provider;
  tier: Tier;
  model: string;
  effort: string;
  reason: string;
  production: string | null;
  channel: string | null;
  format: string | null;
  new_format: boolean;
  escalation: number;
  /** tavan aşıldı: yükseltilmedi, EP durup kullanıcıya bildirir */
  blocked: boolean;
}

function readLog(cfg: Config): RouteDecision[] {
  const p = localDir(cfg, ROUTING_LOG);
  if (!existsSync(p)) return [];
  const out: RouteDecision[] = [];
  for (const l of readFileSync(p, 'utf8').split('\n'))
    if (l.trim())
      try {
        out.push(JSON.parse(l));
      } catch {
        /* bozuk satır yok sayılır */
      }
  return out;
}

export function resolveRoute(cfg: Config, pol: Policy, input: RouteInput): RouteDecision {
  const ap = pol.agents[input.agent];
  if (!ap) fail(`Politikada ajan yok: ${input.agent} (bilinenler: ${Object.keys(pol.agents).join(', ')})`);
  const provider = input.provider ?? 'claude';
  if (!PROVIDERS.includes(provider)) fail(`Bilinmeyen sağlayıcı: ${provider}`);
  let channel = input.channel ?? null;
  let format = input.format ?? null;
  if (input.production) {
    let found = false;
    for (const c of CHANNELS) {
      const sp = join(cfg.repoRoot, 'productions', c, input.production, 'state.json');
      if (existsSync(sp)) {
        const s = readJson<{ channel: string; format: string }>(sp);
        channel = s.channel;
        format = s.format;
        found = true;
        break;
      }
    }
    if (!found) fail(`Prodüksiyon bulunamadı: ${input.production}`);
  }
  const reasons: string[] = [];
  let newFormat = !!input.newFormat;
  if (newFormat) reasons.push('--new-format (yeni kanal/format/marka kararı: zorunlu yüksek tier)');
  else if (channel && format) {
    const fs = formatStatus(cfg, pol, channel, format, input.production);
    newFormat = !fs.established;
    reasons.push(fs.established ? `rutin: ${fs.evidence}` : `ilk video / yeni format: ${fs.evidence}`);
  } else reasons.push('kanal/format verilmedi: rutin tier');
  let tier: Tier = newFormat ? ap.new_format_tier : ap.routine_tier;

  const prior = readLog(cfg).filter((d) => d.agent === input.agent && d.production === (input.production ?? null) && d.escalation > 0 && !d.blocked).length;
  let escalation = 0;
  let blocked = false;
  if (input.escalate) {
    const cap = pol.escalation.max_escalations_per_agent_per_production;
    if (prior >= cap) {
      blocked = true;
      reasons.push(`eskalasyon tavanı (${cap}) dolu: yükseltilmedi, kullanıcıya bildir — ${input.escalate}`);
    } else if (tier >= 4) {
      reasons.push(`zaten en yüksek tier: ${input.escalate}`);
    } else {
      tier = (tier + 1) as Tier;
      escalation = prior + 1;
      reasons.push(`eskalasyon ${escalation}/${cap}: ${input.escalate}`);
    }
  }
  const tm = pol.providers[provider].tiers[String(tier)]!;
  let effort = tier === ap.routine_tier && !newFormat && ap.effort ? ap.effort : tm.effort;
  // Uzun video (16:9) senaryo hattı: rutin tier'da daha yüksek çaba (produce § Short senaryo döngüsü: medium yalnız Short içindir).
  const lv = pol.long_video_effort;
  if (lv && channel && format && lv.agents.includes(input.agent) && (CHANNELS as readonly string[]).includes(channel) && formatProfile(channel as Channel, format).key === 'long-16x9' && EFFORTS.indexOf(lv.effort) > EFFORTS.indexOf(effort)) {
    effort = lv.effort;
    reasons.push(`uzun video: effort ${lv.effort}`);
  }
  return {
    at: nowIso(),
    agent: input.agent,
    provider,
    tier,
    model: tm.model,
    effort,
    reason: reasons.join('; '),
    production: input.production ?? null,
    channel,
    format,
    new_format: newFormat,
    escalation,
    blocked,
  };
}

export function logDecision(cfg: Config, d: RouteDecision): void {
  const p = localDir(cfg, ROUTING_LOG);
  mkdirSync(dirname(p), { recursive: true });
  appendFileSync(p, `${JSON.stringify(d)}\n`);
}

// ---------------------------------------------------------------- sync

/** Rutin (oturmuş format) yapılandırması: native ajan dosyalarına yazılan varsayılan. */
export function routineModel(pol: Policy, agent: string, provider: Provider): TierModel {
  const ap = pol.agents[agent]!;
  const tm = pol.providers[provider].tiers[String(ap.routine_tier)]!;
  return { model: tm.model, effort: ap.effort ?? tm.effort };
}

/** Frontmatter'daki model/effort satırlarını politikaya göre yeniden yazar (diğer satırlara dokunmaz). */
export function rewriteFrontmatter(md: string, model: string, effort: string): string {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md);
  if (!m) throw new CsError('frontmatter yok');
  const nl = md.includes('\r\n') ? '\r\n' : '\n';
  const lines = m[1]!.split(/\r?\n/).filter((l) => !/^(model|effort):/.test(l));
  // tools/disallowedTools satırlarının ardına; yoksa sona
  let pos = lines.length;
  for (let i = lines.length - 1; i >= 0; i--)
    if (/^(tools|disallowedTools):/.test(lines[i]!)) {
      pos = i + 1;
      break;
    }
  lines.splice(pos, 0, `model: ${model}`, `effort: ${effort}`);
  return `---${nl}${lines.join(nl)}${nl}---${md.slice(m[0].length)}`;
}

function frontmatterValue(md: string, key: string): string | null {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md);
  if (!m) return null;
  const l = m[1]!.split(/\r?\n/).find((x) => x.startsWith(`${key}:`));
  return l ? l.slice(key.length + 1).trim() : null;
}

const tomlStr = (s: string): string => JSON.stringify(s);

export function codexAgentToml(pol: Policy, agent: string, description: string): string {
  const { model, effort } = routineModel(pol, agent, 'codex');
  const instr = [
    `Rolün .claude/agents/${agent}.md dosyasında tanımlıdır; önce onu oku ve oradaki kurallara, okuma listesine ve yazma sınırına uy.`,
    'Oradaki Claude Code araç adları (Read, Write, Agent, advisor) Codex karşılıklarına denk gelir; advisor ve alt ajan çağırma.',
    'Proje kuralları: CLAUDE.md ve AGENTS.md. Yalnız EP\'nin verdiği yolları oku; repo geneli tarama yapma. EP\'ye kısa, yapılandırılmış özet dön.',
  ].join('\n');
  return [
    `# Üretildi: cs route sync — elle düzenlemeyin; kaynak ${POLICY_REL}`,
    `name = ${tomlStr(agent)}`,
    `description = ${tomlStr(description)}`,
    `model = ${tomlStr(model)}`,
    `model_reasoning_effort = ${tomlStr(effort)}`,
    `developer_instructions = """`,
    instr,
    `"""`,
    '',
  ].join('\n');
}

export interface SyncResult {
  changed: string[];
  ok: string[];
}

/** check=true: dosya yazmaz, farklı olanları döner. */
export function syncNative(cfg: Config, pol: Policy, check: boolean): SyncResult {
  const res: SyncResult = { changed: [], ok: [] };
  for (const agent of Object.keys(pol.agents).sort()) {
    const mdRel = `.claude/agents/${agent}.md`;
    const mdPath = join(cfg.repoRoot, mdRel);
    if (!existsSync(mdPath)) fail(`${mdRel} yok (politikadaki her ajanın Claude tanımı olmalı)`);
    const md = readFileSync(mdPath, 'utf8');
    const c = routineModel(pol, agent, 'claude');
    if (frontmatterValue(md, 'model') === c.model && frontmatterValue(md, 'effort') === c.effort) res.ok.push(mdRel);
    else {
      res.changed.push(mdRel);
      if (!check) writeFileAtomic(mdPath, rewriteFrontmatter(md, c.model, c.effort));
    }
    const desc = frontmatterValue(md, 'description') ?? agent;
    const tomlRel = `.codex/agents/${agent}.toml`;
    const tomlPath = join(cfg.repoRoot, tomlRel);
    const want = codexAgentToml(pol, agent, desc);
    const have = existsSync(tomlPath) ? readFileSync(tomlPath, 'utf8').replace(/\r\n/g, '\n') : null;
    if (have === want) res.ok.push(tomlRel);
    else {
      res.changed.push(tomlRel);
      if (!check) {
        mkdirSync(dirname(tomlPath), { recursive: true });
        writeFileAtomic(tomlPath, want);
      }
    }
  }
  return res;
}

// ---------------------------------------------------------------- CLI

export function routeRun(
  cfg: Config,
  sub: string | undefined,
  o: { production?: string; channel?: string; format?: string; 'new-format'?: boolean; escalate?: string; provider?: string; json?: boolean; check?: boolean; 'dry-run'?: boolean },
  log: (l: string) => void,
): number {
  const pol = loadPolicy(cfg);
  if (sub === 'sync') {
    const r = syncNative(cfg, pol, !!o.check);
    for (const f of r.changed) log(`${o.check ? 'UYUMSUZ' : 'yazıldı'}  ${f}`);
    log(`${r.ok.length} dosya politikayla uyumlu, ${r.changed.length} ${o.check ? 'uyumsuz' : 'güncellendi'}.`);
    return o.check && r.changed.length ? 1 : 0;
  }
  if (sub === 'table') {
    for (const prov of PROVIDERS) {
      log(`# ${prov}`);
      for (const [a, ap] of Object.entries(pol.agents)) {
        const r = routineModel(pol, a, prov);
        const n = pol.providers[prov].tiers[String(ap.new_format_tier)]!;
        log(`${a.padEnd(18)} rutin t${ap.routine_tier} ${r.model}/${r.effort}   yeni format t${ap.new_format_tier} ${n.model}/${n.effort}`);
      }
    }
    return 0;
  }
  if (!sub) fail('Kullanım: route <ajan> [--production <id> | --channel <k> --format <f>] [--new-format] [--escalate "<neden>"] [--provider claude|codex] [--json] [--dry-run] | route sync [--check] | route table');
  const d = resolveRoute(cfg, pol, {
    agent: sub,
    provider: o.provider as Provider | undefined,
    production: o.production,
    channel: o.channel,
    format: o.format,
    newFormat: o['new-format'],
    escalate: o.escalate,
  });
  if (!o['dry-run']) logDecision(cfg, d);
  if (o.json) log(JSON.stringify(d));
  else {
    log(`${d.agent} → tier ${d.tier} · ${d.provider} ${d.model} · effort ${d.effort}${d.blocked ? ' · ESKALASYON ENGELLENDİ' : ''}`);
    log(`gerekçe: ${d.reason}`);
  }
  return d.blocked ? 3 : 0;
}
