/**
 * cs board — salt okunur yerel karar panosu (kullanıcı isteği, 2026-11-25).
 * Repo, vault ve .cs-local dosyalarını her istekte yeniden okur; hiçbir dosyaya yazmaz.
 * Onay düğmesi yoktur: kararlar sohbetten gelir, kayıtları EP işler.
 * "Senden beklenenler" kartları: .cs-local/board/pending.json (EP yazar).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHANNELS, type Config, localDir } from './paths.ts';
import { STAGES } from './stages.ts';

const HTML = join(dirname(fileURLToPath(import.meta.url)), '..', 'board', 'index.html');

export type DecisionKind = 'acik' | 'karar' | 'devir' | 'diger';
export interface Decision { n: number; name: string; status: string; when: string; kind: DecisionKind }
export interface Gap { id: string; severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'; scope: string; text: string }
export interface TitleOption { id: string; title: string; scores: number[]; total: number; chosen: boolean }

function read(p: string): string | null {
  try {
    return readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

/** `## <başlık>` ile başlayan bölümün gövdesi (sonraki `## `'a kadar). */
export function section(md: string | null, heading: string): string {
  if (!md) return '';
  const lines = md.split(/\r?\n/);
  const i = lines.findIndex((l) => l.startsWith('## ') && l.slice(3).trim().startsWith(heading));
  if (i < 0) return '';
  const out: string[] = [];
  for (let j = i + 1; j < lines.length && !lines[j]!.startsWith('## '); j++) out.push(lines[j]!);
  return out.join('\n');
}

export function tableRows(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l))
    .map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/\s\|\s/).map((c) => c.trim()));
}

export function frontmatter(md: string | null): Record<string, string> {
  const m = md?.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm: Record<string, string> = {};
  if (!m) return fm;
  for (const l of m[1]!.split(/\r?\n/)) {
    const k = l.match(/^([\w-]+):\s*(.*)$/);
    if (k) fm[k[1]!] = k[2]!.replace(/^["']|["']$/g, '');
  }
  return fm;
}

/** docs/architecture.md → "Açık kararlar" tablosu. */
export function parseDecisions(architectureMd: string | null): Decision[] {
  return tableRows(section(architectureMd, 'Açık kararlar'))
    .filter((r) => /^\d+$/.test(r[0] ?? ''))
    .map(([n, name = '', status = '', when = '']) => {
      let kind: DecisionKind = 'diger';
      if (/\*\*Açık/.test(status)) kind = 'acik';
      else if (/Yetki devri/i.test(status)) kind = 'devir';
      else if (/Karar|Tamam|Kapandı|Kullanıcı (seçti|onayladı)/i.test(status)) kind = 'karar';
      return { n: Number(n), name, status, when, kind };
    });
}

/** research.md → "Kanıt boşlukları" maddeleri (`- **K2 · CRITICAL** · ...`). */
export function parseGaps(researchMd: string | null): Gap[] {
  return section(researchMd, 'Kanıt boşlukları')
    .split(/\r?\n/)
    .map((l) => l.match(/^- \*\*([A-Z]\d+) · (CRITICAL|HIGH|MEDIUM|LOW)([^*]*)\*\* · (.*)$/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => ({ id: m[1]!, severity: m[2] as Gap['severity'], scope: m[3]!.trim(), text: m[4]! }));
}

/** title-options.md → "Adaylar" tablosu + "Seçilen çalışma başlığı: Tn". */
export function parseTitles(titleOptionsMd: string | null): TitleOption[] {
  const chosen = titleOptionsMd?.match(/Seçilen çalışma başlığı: (T\d+)/)?.[1];
  return tableRows(section(titleOptionsMd, 'Adaylar'))
    .filter((r) => /^T\d+$/.test(r[0] ?? '') && r.length >= 8)
    .map((r) => ({
      id: r[0]!,
      title: r[1]!.replace(/\*\*/g, ''),
      scores: r.slice(2, 7).map(Number),
      total: Number(r[7]!.replace(/\*/g, '')),
      chosen: r[0] === chosen,
    }));
}

/** Kapının kullanıcı tarafından verildiği aşama (CLAUDE.md kapı tablosu; stages.ts requires zinciri). */
export function gateStages(): Record<number, string> {
  const map: Record<number, string> = { 3: 'G1', 13: 'G3', 22: 'G5' };
  for (const s of STAGES) for (const o of s.outputs ?? []) if (/^G[2-5]$/.test(o)) map[s.n] = o;
  return map;
}

function productions(cfg: Config): unknown[] {
  const root = join(cfg.repoRoot, 'productions');
  const out: unknown[] = [];
  if (!existsSync(root)) return out;
  for (const ch of readdirSync(root)) {
    const chDir = join(root, ch);
    if (!statSync(chDir).isDirectory()) continue;
    for (const id of readdirSync(chDir)) {
      const dir = join(chDir, id);
      const raw = read(join(dir, 'state.json'));
      if (!raw) continue;
      let s: Record<string, any>;
      try {
        s = JSON.parse(raw);
      } catch {
        continue;
      }
      const research = read(join(dir, 'research.md'));
      const ocg = frontmatter(research).open_critical_gaps;
      out.push({
        id,
        channel: ch,
        title: s.title,
        format: s.format,
        fixture: !!s.fixture,
        stage: s.stage,
        paused: !!s.paused,
        internal_review: ch === 'anime-in-bits' && existsSync(join(dir, 'pilot-review.json')),
        gates: Object.keys(s.gates ?? {}),
        publish_status: s.publish_status,
        open_critical_gaps: ocg != null && ocg !== '' ? Number(ocg) : null,
        gaps: parseGaps(research),
        titles: parseTitles(read(join(dir, 'title-options.md'))),
        runs: (s.runs ?? []).map((r: any) => ({ agent: r.agent, result: r.result, violations: (r.violations ?? []).length })),
        events: (s.events ?? []).slice(-12).reverse(),
      });
    }
  }
  return out;
}

function ideas(cfg: Config): unknown[] {
  if (!existsSync(cfg.ideasDir)) return [];
  return readdirSync(cfg.ideasDir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => {
      const fm = frontmatter(read(join(cfg.ideasDir, f)));
      return { id: fm.id ?? f, title: fm.title, channel: fm.channel, status: fm.status, format: fm.format };
    });
}

export function pendingPath(cfg: Config): string {
  return localDir(cfg, 'board', 'pending.json');
}

function pending(cfg: Config): unknown[] {
  try {
    const v = JSON.parse(read(pendingPath(cfg)) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function boardData(cfg: Config): Record<string, unknown> {
  return {
    generated_at: new Date().toISOString(),
    channels: [...CHANNELS],
    stages: STAGES.map((s) => ({ n: s.n, name: s.name, owner: s.owner })),
    gate_stages: gateStages(),
    pending: pending(cfg),
    decisions: parseDecisions(read(join(cfg.repoRoot, 'docs', 'architecture.md'))),
    productions: productions(cfg),
    ideas: ideas(cfg),
  };
}

/** Yalnız 127.0.0.1'e bağlanır; yalnız GET. */
export function startBoard(cfg: Config, port: number): Server {
  const server = createServer((req, res) => {
    if (req.method !== 'GET') {
      res.writeHead(405).end();
      return;
    }
    if (req.url === '/api/data') {
      try {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(JSON.stringify(boardData(cfg)));
      } catch (e) {
        res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(e));
      }
      return;
    }
    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(read(HTML) ?? 'index.html yok');
      return;
    }
    res.writeHead(404).end();
  });
  server.listen(port, '127.0.0.1');
  return server;
}
