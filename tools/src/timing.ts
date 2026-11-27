/**
 * cs timing <id>: state.json olaylarından aşama ve kapı süreleri (salt okunur; yalnız timing.md yazar).
 * Kaynaklar: `events` (started, advance "N → M key", gate "Gx …") ve `runs` (ajan çalıştırmaları, snapshot → audit).
 * Duvar saati süresi, kullanıcının ya da EP'nin gerçekten çalıştığı süre değildir; aradaki gece ve beklemeler dahildir.
 */
import { join } from 'node:path';
import type { Config } from './paths.ts';
import { productionDir } from './paths.ts';
import { REVIEWS, STAGES, type GateId } from './stages.ts';
import { loadState, type State } from './state.ts';
import { writeFileAtomic } from './util.ts';

export const TIMING_FILE = 'timing.md';
/** Kapının "hazır" sayıldığı an: onaylandığı kullanıcı aşamasına giriş. */
export const GATE_READY_STAGE: Partial<Record<GateId, number>> = { G2: 8, G3: 13, G4: 20, G5: 22 };

export function duration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '?';
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} sn`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} sa ${m % 60} dk`;
  return `${Math.floor(h / 24)} g ${h % 24} sa`;
}

const t = (iso: string): number => new Date(iso).getTime();
const local = (iso: string): string =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

export interface StageSpan {
  n: number;
  key: string;
  enteredAt: string | null;
  /** sonraki aşamaya giriş; aşama sürüyorsa null */
  leftAt: string | null;
  runs: { agent: string; result: string; ms: number }[];
}

/** Aşama girişleri: `started` (stage N) ve `advance` (N → M). Aynı aşamaya ikinci giriş sonrakini ezmez; ilk giriş sayılır. */
export function stageSpans(s: State): StageSpan[] {
  const entered = new Map<number, string>();
  for (const e of s.events) {
    let n: number | null = null;
    if (e.type === 'started') n = Number(/stage (\d+)/.exec(e.detail ?? '')?.[1] ?? NaN);
    else if (e.type === 'advance') n = Number(/→\s*(\d+)/.exec(e.detail ?? '')?.[1] ?? NaN);
    if (n !== null && Number.isInteger(n) && !entered.has(n)) entered.set(n, e.at);
  }
  const order = [...entered.entries()].sort((a, b) => t(a[1]) - t(b[1]));
  return STAGES.map((st) => {
    const at = entered.get(st.n) ?? null;
    const lo = at ? t(at) : NaN;
    // çıkış: zamanca sonraki ilk başka aşama girişi (aynı milisaniyede daha büyük aşama da sayılır)
    const leftAt = at ? (order.find(([n, x]) => n !== st.n && (t(x) > lo || (t(x) === lo && n > st.n)))?.[1] ?? null) : null;
    const hi = leftAt ? t(leftAt) : Infinity;
    const runs = at
      ? s.runs.filter((r) => t(r.started_at) >= lo && t(r.started_at) < hi).map((r) => ({ agent: r.agent, result: r.result, ms: t(r.ended_at) - t(r.started_at) }))
      : [];
    return { n: st.n, key: st.key, enteredAt: at, leftAt: at && st.n === s.stage ? null : leftAt, runs };
  });
}

export interface GateWait {
  gate: GateId;
  readyAt: string | null;
  approvedAt: string;
  detail: string;
  /** aynı kapının önceki onayı varsa (yeniden onay) */
  repeat: boolean;
}

export function gateWaits(s: State, spans: StageSpan[]): GateWait[] {
  const seen = new Set<string>();
  return s.events
    .filter((e) => e.type === 'gate')
    .map((e) => {
      const gate = (e.detail ?? '').split(' ')[0] as GateId;
      const n = GATE_READY_STAGE[gate];
      const repeat = seen.has(gate);
      seen.add(gate);
      return { gate, readyAt: n ? (spans.find((x) => x.n === n)?.enteredAt ?? null) : null, approvedAt: e.at, detail: e.detail ?? '', repeat };
    });
}

const cell = (x: string): string => x.replace(/\|/g, '\\|');

export function renderTiming(s: State): string {
  const spans = stageSpans(s);
  const critics = new Set(REVIEWS[s.channel].map((r) => r.agent));
  const L: string[] = [
    '---',
    `production: ${s.id}`,
    'source: state.json (events, runs)',
    `last_event: ${s.events.at(-1)?.at ?? '-'}`,
    '---',
    '',
    `# Süre raporu — ${s.title}`,
    '',
    'Duvar saati (aşamaya giriş → sonraki aşamaya giriş). Gece ve beklemeler dahildir; çalışılan süre değildir. Saatler Europe/Istanbul.',
    '',
    '## Aşamalar',
    '',
    '| # | Aşama | Giriş | Duvar saati | Ajan çalıştırması (kabul / ret) | Ajan süresi |',
    '|---|---|---|---|---|---|',
  ];
  for (const sp of spans) {
    if (!sp.enteredAt) {
      L.push(`| ${sp.n} | ${sp.key} | — | ölçülmedi | — | — |`);
      continue;
    }
    const wall = sp.leftAt ? duration(t(sp.leftAt) - t(sp.enteredAt)) : 'sürüyor';
    const acc = sp.runs.filter((r) => r.result === 'accepted').length;
    const rej = sp.runs.length - acc;
    const ag = sp.runs.length ? duration(sp.runs.reduce((a, r) => a + r.ms, 0)) : '—';
    L.push(`| ${sp.n} | ${sp.key} | ${local(sp.enteredAt)} | ${wall} | ${sp.runs.length ? `${sp.runs.length} (${acc} / ${rej})` : '—'} | ${ag} |`);
  }

  const by = new Map<string, { n: number; rej: number; ms: number }>();
  for (const r of s.runs) {
    const x = by.get(r.agent) ?? { n: 0, rej: 0, ms: 0 };
    x.n++;
    if (r.result !== 'accepted') x.rej++;
    x.ms += t(r.ended_at) - t(r.started_at);
    by.set(r.agent, x);
  }
  const sum = (f: (a: string) => boolean) => [...by.entries()].filter(([a]) => f(a)).reduce((n, [, x]) => n + x.n, 0);
  L.push(
    '',
    '## Turlar',
    '',
    `- Ajan çalıştırması (snapshot → audit): ${s.runs.length}; reddedilen: ${s.runs.filter((r) => r.result !== 'accepted').length}.`,
    `- Araştırma turu (research-agent): ${by.get('research-agent')?.n ?? 0}.`,
    `- Eleştirmen incelemesi (${[...critics].join(', ')}): ${sum((a) => critics.has(a))}.`,
    `- Senaryo yazımı (scriptwriter): ${by.get('scriptwriter')?.n ?? 0}.`,
    '',
    '| Ajan | Çalıştırma | Ret | Ajan süresi |',
    '|---|---|---|---|',
    ...[...by.entries()].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0])).map(([a, x]) => `| ${a} | ${x.n} | ${x.rej} | ${duration(x.ms)} |`),
  );
  if (!s.runs.length) L.push('| — | 0 | 0 | — |');

  const waits = gateWaits(s, spans);
  L.push('', '## Kapılarda bekleme', '', 'Hazır = kapının onaylandığı aşamaya giriş (G2 → 8, G3 → 13, G4 → 20, G5 → 22). Yeniden onayda bekleme önceki onaydan ölçülür.', '', '| Kapı | Hazır | Onay | Bekleme | Kayıt |', '|---|---|---|---|---|');
  const last = new Map<string, string>();
  for (const w of waits) {
    const from = w.repeat ? last.get(w.gate)! : w.readyAt;
    const wait = from ? duration(t(w.approvedAt) - t(from)) : 'ölçülmedi';
    L.push(`| ${w.gate}${w.repeat ? ' (yeniden)' : ''} | ${from ? local(from) : '—'} | ${local(w.approvedAt)} | ${wait} | ${cell(w.detail)} |`);
    last.set(w.gate, w.approvedAt);
  }
  if (!waits.length) L.push('| — | — | — | ölçülmedi | kapı olayı yok |');
  if (s.gates.G1) L.push('', `G1 vault'ta seçilir (${s.gates.G1.approved_at}); state.json öncesidir, bekleme ölçülmez.`);

  const first = s.events[0]?.at;
  const lastEv = s.events.at(-1)?.at;
  L.push(
    '',
    '## Toplam',
    '',
    first && lastEv ? `- İlk olay → son olay: ${duration(t(lastEv) - t(first))} (${local(first)} → ${local(lastEv)}).` : '- Olay yok; ölçülmedi.',
  );
  const pub = s.events.find((e) => e.type === 'publish' && /^published\b/.test(e.detail ?? ''));
  L.push(first && pub ? `- İlk olay → yayın (\`publish published\`): ${duration(t(pub.at) - t(first))} (${local(pub.at)}).` : '- Yayın olayı yok.');
  L.push(
    '',
    '## Ölçülmeyenler',
    '',
    '- Aşama 1–3 (fikir, değerlendirme, seçim): vault\'tadır, state.json\'da olay yok.',
    '- Gerçek çalışma süresi: olaylar yalnız aşama geçişi, kapı ve ajan çalıştırmasıdır. Kullanıcının kayıt, inceleme ya da elle düzenleme süresi ayrı ölçülmez.',
    '- Duraklatma: `paused` için olay kaydedilmez; duraklatılan süre aşamanın duvar saatine dahildir.',
    '- Ajan çalıştırması snapshot ile audit arasıdır; EP\'nin hazırlık ve sentez süresi dahil değildir.',
    '',
  );
  return L.join('\n');
}

export function timingRun(cfg: Config, id: string, log: (l: string) => void): number {
  const s = loadState(cfg, id);
  const out = renderTiming(s);
  writeFileAtomic(join(productionDir(cfg, s.channel, s.id), TIMING_FILE), out);
  log(`→ ${TIMING_FILE} (${s.events.length} olay, ${s.runs.length} ajan çalıştırması)`);
  return 0;
}
