/**
 * cs qc visual <id> — nesnel görsel QC + hareket niyeti doğrulama (motion-playbook §13–14; motion-implementation-plan C.3-8/9).
 *
 * Girdi: `remotion/scripts/cc-layout-probe.mjs` raporu (prodüksiyonun gerçek props'uyla, BÜTÜN kareler) +
 * scene props (claimId) + isteğe bağlı `motion-intents.json` (creative-director yazar).
 *
 * Sınıflar (Playbook R13.1: CRITICAL/HIGH yalnız deterministik ölçümle tekrar üretilebilen kusur):
 *   CRITICAL  taşma/kırpılma · güvenli kutu ihlali · marka minimumunun altında metin · iki blok metin kutusunun çakışması ·
 *             claimId'siz veri bloğu · ölçülemeyen blok (yerleşim kayması dahil)
 *   HIGH      okuma tabanı (R7.1) · kontrast <4,5:1 (R7.4; ≥48 px dekoratif istisnası yok sayılmaz, kabul accepted_high ile) ·
 *             niyet uyuşmazlığı (zaman/bölge/tutma/sabitlik) · vurgu onset farkı >1 kare
 *   ADVISORY  ölü süre >3 sn · kahraman <%40 · medya üstünde ölçülemeyen kontrast · "his" niyetleri
 * ADVISORY ayrı `advisory[]` listesindedir; `findings`, `open_critical` ve HIGH sayımına hiç girmez → G4'ü durdurmaz.
 *
 * Eşikler `[öneri-denenmemiş]`; `VISUAL_THRESHOLDS` tek yerde, seçenekle değiştirilebilir (Playbook §4 yaratıcı özerklik).
 * Bu bir örneklem değildir: probe bütün kareleri render eder; ama yalnız `[data-cc-tok]` metin kutularını ölçer
 * (görsel/medya içeriği, renk geçişi ve hareket akıcılığı kapsam dışıdır → kullanıcı izlemesi).
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { formatProfile, toFrame } from './formats.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import { PREVIEW } from './render.ts';
import { buildSceneProps, type SceneProps } from './sceneprops.ts';
import type { State } from './state.ts';
import { fail, readJson, sha256FileSync, sha256Text, writeJson } from './util.ts';

export const VISUAL_SCHEMA = 'creator-studio/qc-visual@1';
export const VISUAL_FILE = 'qc/visual.json';
export const INTENTS_FILE = 'motion-intents.json';

export const VISUAL_THRESHOLDS = {
  /** R7.1: 0,5 sn + 0,3 sn × kelime */
  readBaseS: 0.5,
  readPerWordS: 0.3,
  /** R7.4 */
  minContrast: 4.5,
  /** §13 ADVISORY */
  deadTimeS: 3,
  heroArea: 0.4,
  /** Ardışık bloklar çıkış süresi kadar örtüşebilir (exit_s); daha uzun örtüşme çakışmadır. */
  collisionGraceS: 0.2,
  /** Kutu kesişimi bu kadar px'ten küçükse yok sayılır (kenar teması). */
  collisionPx: 2,
  /** Niyet zamanı varsayılan toleransı (kare). */
  intentToleranceFrames: 1,
  /** "sabit" niyeti: yerleşim imzası tek olmalı (px toleransı probe'da 0). */
} as const;
export type VisualThresholds = { -readonly [K in keyof typeof VISUAL_THRESHOLDS]: number };

export type VSeverity = 'CRITICAL' | 'HIGH';
export interface VFinding {
  severity: VSeverity;
  code: string;
  message: string;
  /** saniye (G4 accepted_high anahtarı `code@at`) */
  at?: number;
}
export interface Advisory {
  code: string;
  message: string;
  at?: number;
}

/** Probe rapor biçimi (cc-layout-probe.mjs). */
export interface ProbeToken {
  box: [number, number, number, number];
  size: number;
  color: string;
  bg?: string | null;
  text: string;
  overflow?: boolean;
  firstVisible: number | null;
}
export interface ProbeBlock {
  block: string; // "Kind@start key"
  frames: number;
  first: number;
  last: number;
  tokens: number;
  layoutVariants: number;
  meta?: { surface?: string; onMedia?: boolean };
  tokensDetail?: ProbeToken[];
}
export interface ProbeComp {
  durationInFrames: number;
  fontsOk: boolean;
  blocks: ProbeBlock[];
}

export interface MotionIntent {
  id: string;
  beat_id?: string;
  /** blok türü (ör. PriceTag) */
  block: string;
  /** aynı türden birden fazla blok varsa sıra (0 tabanlı, başlangıç karesine göre) */
  nth?: number;
  at_word?: number;
  at_s?: number;
  tolerance_frames?: number;
  region?: 'upper' | 'middle' | 'lower';
  hold_s?: number;
  stable?: boolean;
  hero?: boolean;
  /** vurgu token'ı (metin) — onset at_word/at_s ile karşılaştırılır */
  emphasis?: string;
  /** ölçülemeyen his → yalnız ADVISORY */
  feel?: string;
  statement?: string;
}

const INTENT_FIELDS: Record<keyof MotionIntent, 'string' | 'number' | 'boolean'> = {
  id: 'string', beat_id: 'string', block: 'string', nth: 'number', at_word: 'number', at_s: 'number',
  tolerance_frames: 'number', region: 'string', hold_s: 'number', stable: 'boolean', hero: 'boolean',
  emphasis: 'string', feel: 'string', statement: 'string',
};

/** `motion-intents.json` doğrulaması (creative-director yazar; EP kabul eder). Bilinmeyen alan, tür hatası,
 *  yinelenen id ya da hiçbir şey ölçmeyen niyet → hata (sessizce yok sayılmaz). */
export function parseIntents(raw: unknown, where = 'motion-intents.json'): MotionIntent[] {
  const list = (raw as { intents?: unknown })?.intents;
  if (!Array.isArray(list)) fail(`${where}: { "intents": [...] } bekleniyor`);
  const seen = new Set<string>();
  return (list as unknown[]).map((v, i) => {
    const at = `${where} intents[${i}]`;
    if (!v || typeof v !== 'object' || Array.isArray(v)) fail(`${at}: nesne değil`);
    const o = v as Record<string, unknown>;
    for (const [k, val] of Object.entries(o)) {
      const t = INTENT_FIELDS[k as keyof MotionIntent];
      if (!t) fail(`${at}: bilinmeyen alan "${k}"`);
      if (typeof val !== t) fail(`${at}.${k}: ${t} olmalı`);
      if (t === 'number' && !(Number.isFinite(val as number) && (val as number) >= 0)) fail(`${at}.${k}: ≥0 sayı olmalı`);
    }
    if (!o.id || !o.block) fail(`${at}: id ve block zorunlu`);
    if (seen.has(o.id as string)) fail(`${at}: yinelenen id "${o.id}"`);
    seen.add(o.id as string);
    if (o.region !== undefined && !['upper', 'middle', 'lower'].includes(o.region as string)) fail(`${at}.region: upper|middle|lower`);
    if (o.at_word !== undefined && o.at_s !== undefined) fail(`${at}: at_word ve at_s birlikte verilmez`);
    if (o.at_word !== undefined && !Number.isInteger(o.at_word)) fail(`${at}.at_word: kelime indeksi (tamsayı)`);
    if (o.nth !== undefined && !Number.isInteger(o.nth)) fail(`${at}.nth: tamsayı`);
    if (o.emphasis !== undefined && o.at_word === undefined && o.at_s === undefined) fail(`${at}: emphasis için at_word ya da at_s gerekir`);
    const measurable = ['at_word', 'at_s', 'region', 'hold_s', 'stable', 'hero', 'emphasis'].some((k) => o[k] !== undefined && o[k] !== false);
    if (!measurable && !o.feel) fail(`${at}: ölçülebilir alan (at_word/at_s/region/hold_s/stable/hero/emphasis) ya da feel gerekir`);
    return o as unknown as MotionIntent;
  });
}

export interface VisualContext {
  layout: 'vertical' | 'landscape';
  width: number;
  height: number;
  fps: number;
  safe: { top: number; bottom: number; left: number; right: number };
  minPx: number;
  surfaceBg: Record<string, string>;
  words: { w: string; start: number; end: number }[];
  dataBlocks: { kind: string; claimId?: unknown; index: number }[];
}

export interface VisualResult {
  findings: VFinding[];
  advisory: Advisory[];
  intents: { total: number; verified: number; failed: number; feel: number };
}

// ---------- yardımcılar ----------
const parseColor = (c: string): [number, number, number, number] | null => {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1]!.split(/[ ,/]+/).filter(Boolean).map(Number);
    return [p[0]!, p[1]!, p[2]!, p[3] ?? 1];
  }
  const h = c.match(/^#([0-9a-f]{6})$/i);
  if (h) return [0, 2, 4].map((i) => parseInt(h[1]!.slice(i, i + 2), 16)).concat(1) as [number, number, number, number];
  return null;
};
const lum = ([r, g, b]: number[]): number => {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r!) + 0.7152 * ch(g!) + 0.0722 * ch(b!);
};
export const contrastRatio = (a: string, b: string): number | null => {
  const x = parseColor(a);
  const y = parseColor(b);
  if (!x || !y) return null;
  const [l1, l2] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (l1! + 0.05) / (l2! + 0.05);
};
const kindOf = (b: ProbeBlock) => b.block.split('@')[0]!;
const startOf = (b: ProbeBlock) => Number(b.block.split('@')[1]!.split(' ')[0]);
const sec = (frame: number, fps: number) => Math.round((frame / fps) * 1000) / 1000;
type Rect = { x0: number; y0: number; x1: number; y1: number };
const rectOf = ([x, y, w, h]: number[]): Rect => ({ x0: x!, y0: y!, x1: x! + w!, y1: y! + h! });
const union = (rs: Rect[]): Rect | null =>
  rs.length ? rs.reduce((a, r) => ({ x0: Math.min(a.x0, r.x0), y0: Math.min(a.y0, r.y0), x1: Math.max(a.x1, r.x1), y1: Math.max(a.y1, r.y1) })) : null;
const blockRect = (b: ProbeBlock) => union((b.tokensDetail ?? []).filter((t) => t.box[2] > 0 && t.box[3] > 0).map((t) => rectOf(t.box)));
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

/** Veri taşıyan blok türleri: claimId zorunlu (Playbook R8.3; SceneStack de render öncesi denetler). */
export const DATA_KINDS = new Set(['PriceTag', 'DataCard', 'SideBySide', 'MoneyFlow', 'PartOfWhole']);

export function analyzeVisual(
  probe: ProbeComp,
  ctx: VisualContext,
  intents: MotionIntent[] = [],
  th: VisualThresholds = { ...VISUAL_THRESHOLDS },
): VisualResult {
  const findings: VFinding[] = [];
  const advisory: Advisory[] = [];
  const { fps } = ctx;
  const crit = (code: string, message: string, frame?: number) => findings.push({ severity: 'CRITICAL', code, message, ...(frame !== undefined ? { at: sec(frame, fps) } : {}) });
  const high = (code: string, message: string, frame?: number) => findings.push({ severity: 'HIGH', code, message, ...(frame !== undefined ? { at: sec(frame, fps) } : {}) });
  const adv = (code: string, message: string, frame?: number) => advisory.push({ code, message, ...(frame !== undefined ? { at: sec(frame, fps) } : {}) });

  if (!probe.fontsOk) crit('fonts', 'yazı tipleri render başında yüklenmedi');
  const safe: Rect = { x0: ctx.safe.left, y0: ctx.safe.top, x1: ctx.width - ctx.safe.right, y1: ctx.height - ctx.safe.bottom };

  for (const d of ctx.dataBlocks)
    if (DATA_KINDS.has(d.kind) && (typeof d.claimId !== 'string' || !d.claimId.trim())) crit('claim-missing', `blok ${d.index} (${d.kind}) claimId taşımıyor`);

  for (const b of probe.blocks) {
    const name = b.block;
    if (b.tokens === 0 || !b.tokensDetail?.length) {
      crit('unmeasured', `${name}: metin kutusu ölçülemedi (probe verisi yok)`, b.first);
      continue;
    }
    if (b.layoutVariants > 1) crit('layout-shift', `${name}: ${b.layoutVariants} farklı yerleşim (metin yerinden oynuyor)`, b.first);
    let words_ = 0;
    for (const t of b.tokensDetail) {
      words_ += words(t.text);
      const r = rectOf(t.box);
      const label = `${name} "${t.text.slice(0, 24)}"`;
      if (t.overflow) crit('clipped', `${label}: metin kutusuna sığmıyor (kırpılma)`, b.first);
      if (r.x0 < 0 || r.y0 < 0 || r.x1 > ctx.width || r.y1 > ctx.height) crit('overflow', `${label}: kare dışına taşıyor (${t.box.join(',')})`, b.first);
      else if (r.x0 < safe.x0 || r.y0 < safe.y0 || r.x1 > safe.x1 || r.y1 > safe.y1) crit('safe-area', `${label}: güvenli kutu dışında (${t.box.join(',')})`, b.first);
      if (t.size > 0 && t.size < ctx.minPx) crit('min-font', `${label}: ${t.size} px < marka minimumu ${ctx.minPx} px`, b.first);
      const bg = t.bg ?? (b.meta?.onMedia ? null : ctx.surfaceBg[b.meta?.surface ?? ''] ?? null);
      if (bg === null) adv('contrast-unmeasured', `${label}: medya üstünde; kontrast ölçülemedi (kullanıcı izlemesi)`, b.first);
      else {
        const cr = contrastRatio(t.color, bg);
        if (cr !== null && cr < th.minContrast) high('contrast', `${label}: kontrast ${cr.toFixed(2)}:1 < ${th.minContrast}:1 (${t.color} / ${bg})`, b.first);
      }
    }
    const shown = (b.last - b.first + 1) / fps;
    const need = th.readBaseS + th.readPerWordS * words_;
    if (words_ > 0 && shown + 1e-9 < need) high('reading-floor', `${name}: ${shown.toFixed(2)} sn görünür, ${words_} kelime için en az ${need.toFixed(2)} sn`, b.first);
  }

  // Çakışma: aynı anda ekranda iki bloğun metin kutuları kesişiyor (çıkış payından uzun süre).
  const grace = toFrame(th.collisionGraceS, fps);
  const bs = probe.blocks.filter((b) => b.tokensDetail?.length);
  for (let i = 0; i < bs.length; i++)
    for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i]!;
      const c = bs[j]!;
      const ov = Math.min(a.last, c.last) - Math.max(a.first, c.first) + 1;
      if (ov <= grace) continue;
      const hit = a.tokensDetail!.some((ta) =>
        c.tokensDetail!.some((tc) => {
          const p = rectOf(ta.box);
          const q = rectOf(tc.box);
          return Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > th.collisionPx && Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > th.collisionPx;
        }),
      );
      if (hit) crit('collision', `${a.block} ile ${c.block} metin kutuları ${ov} kare boyunca çakışıyor`, Math.max(a.first, c.first));
    }

  // Ölü süre: ardışık blok girişleri (ve son) arasında yeni metin olayı yok.
  const events = [...new Set(probe.blocks.map((b) => b.first))].sort((x, y) => x - y);
  events.push(probe.durationInFrames);
  let prev = 0;
  for (const e of events) {
    if ((e - prev) / fps > th.deadTimeS) adv('dead-time', `${sec(prev, fps)}–${sec(e, fps)} sn arası yeni ekran olayı yok (${((e - prev) / fps).toFixed(1)} sn)`, prev);
    prev = e;
  }

  // Hareket niyetleri (§14)
  const res = { total: intents.length, verified: 0, failed: 0, feel: 0 };
  const byKind = new Map<string, ProbeBlock[]>();
  for (const b of [...probe.blocks].sort((x, y) => startOf(x) - startOf(y))) byKind.set(kindOf(b), [...(byKind.get(kindOf(b)) ?? []), b]);
  const expectFrame = (it: MotionIntent): number | null => {
    if (it.at_word !== undefined) {
      const w = ctx.words[it.at_word];
      return w ? toFrame(w.start, fps) : null;
    }
    return it.at_s !== undefined ? toFrame(it.at_s, fps) : null;
  };
  for (const it of intents) {
    if (it.feel) {
      res.feel++;
      adv('intent-feel', `${it.id}: "${it.feel}" ölçülemez; kullanıcı izlemesiyle değerlendirilir`);
    }
    const cands = byKind.get(it.block) ?? [];
    const exp = expectFrame(it);
    const tol = it.tolerance_frames ?? th.intentToleranceFrames;
    let b: ProbeBlock | undefined;
    if (it.nth !== undefined) b = cands[it.nth];
    else if (exp !== null && !it.emphasis) b = [...cands].sort((x, y) => Math.abs(x.first - exp) - Math.abs(y.first - exp))[0];
    else if (exp !== null) b = cands.find((c) => c.first <= exp && exp <= c.last) ?? cands[0];
    else b = cands[0];
    const checks = [exp !== null, !!it.region, it.hold_s !== undefined, !!it.stable, !!it.hero].some(Boolean);
    if (!b) {
      if (checks || it.emphasis) {
        res.failed++;
        high('intent-missing', `${it.id}: ${it.block}${it.nth !== undefined ? `#${it.nth}` : ''} render'da yok`);
      }
      continue;
    }
    let ok = true;
    const fault = (code: string, msg: string, frame?: number) => {
      ok = false;
      high(code, `${it.id}${it.beat_id ? ` (${it.beat_id})` : ''}: ${msg}`, frame);
    };
    if (it.emphasis) {
      const tk = b.tokensDetail?.find((t) => t.text.trim() === it.emphasis);
      if (!tk) fault('emphasis-missing', `vurgu "${it.emphasis}" ${b.block} içinde yok`, b.first);
      else if (exp !== null) {
        if (tk.firstVisible === null) fault('emphasis-onset', `vurgu "${it.emphasis}" hiç görünmüyor`, b.first);
        else if (Math.abs(tk.firstVisible - exp) > tol) fault('emphasis-onset', `vurgu "${it.emphasis}" onset ${tk.firstVisible}. kare, beklenen ${exp} (±${tol})`, tk.firstVisible);
      }
    } else if (exp !== null && Math.abs(b.first - exp) > tol) fault('intent-timing', `${b.block} ${b.first}. karede başlıyor, beklenen ${exp} (±${tol})`, b.first);
    const r = blockRect(b);
    if (it.region && r) {
      const cy = (r.y0 + r.y1) / 2 / ctx.height;
      const got = cy < 1 / 3 ? 'upper' : cy < 2 / 3 ? 'middle' : 'lower';
      if (got !== it.region) fault('intent-region', `${b.block} bölgesi ${got}, beklenen ${it.region}`, b.first);
    }
    if (it.hold_s !== undefined && (b.last - b.first + 1) / fps + 1e-9 < it.hold_s)
      fault('intent-hold', `${b.block} ${((b.last - b.first + 1) / fps).toFixed(2)} sn görünür, beklenen ≥${it.hold_s} sn`, b.first);
    if (it.stable && b.layoutVariants > 1) fault('intent-stable', `${b.block} sabit değil (${b.layoutVariants} yerleşim)`, b.first);
    if (it.hero && r && ((r.x1 - r.x0) * (r.y1 - r.y0)) / (ctx.width * ctx.height) < th.heroArea)
      adv('hero-area', `${it.id}: ${b.block} metin alanı %${Math.round((((r.x1 - r.x0) * (r.y1 - r.y0)) / (ctx.width * ctx.height)) * 100)} < %${th.heroArea * 100}`, b.first);
    if (ok) res.verified++;
    else res.failed++;
  }
  return { findings, advisory, intents: res };
}

// ---------- cs qc visual ----------
interface BrandTokens {
  safe_area: Record<string, VisualContext['safe']>;
  type_min_px?: Record<string, Record<string, number>>;
  type_scale: Record<string, Record<string, number>>;
  palette: Record<string, string>;
}

export function visualContext(cfg: Config, props: SceneProps, fps: number): VisualContext {
  const tok = readJson<BrandTokens>(join(cfg.repoRoot, 'channels', 'cost-culture', 'brand-tokens.json'));
  const layout = props.layout;
  const mins = tok.type_min_px?.[layout] ?? tok.type_scale[layout]!;
  const vertical = layout === 'vertical';
  return {
    layout,
    width: vertical ? 1080 : 1920,
    height: vertical ? 1920 : 1080,
    fps,
    safe: tok.safe_area[layout]!,
    // Mutlak taban: en küçük rol (label). Rol başına minimum sığdırmada (render öncesi) uygulanır.
    minPx: Math.min(...Object.entries(mins).filter(([k]) => k !== 'line_height').map(([, v]) => v)),
    surfaceBg: { ink: tok.palette.ink!, paper: tok.palette.paper! },
    words: props.words,
    dataBlocks: props.blocks.map((b, index) => ({ kind: b.kind, claimId: (b.props as { claimId?: unknown }).claimId, index })),
  };
}

export interface VisualRecord {
  schema: typeof VISUAL_SCHEMA;
  composition: string;
  props_sha256: string;
  preview_sha256: string | null;
  intents_sha256: string | null;
  measured_at: string;
  frames: number;
  blocks: number;
  findings: VFinding[];
  advisory: Advisory[];
  intents: VisualResult['intents'];
  open_critical: number;
  note: string;
}

/** Props içindeki yerel medya yolları (`src`): uzak URL hariç. */
export function localMediaSrcs(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => localMediaSrcs(x, out));
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) {
      if (k === 'src' && typeof x === 'string' && !/^(https?:|data:)/.test(x)) out.add(x.replace(/^[\\/]+/, ''));
      else localMediaSrcs(x, out);
    }
  return out;
}

/**
 * Geçici public klasörü (render_kit.py stage_public kalıbı): remotion/public/fonts + props'un andığı medya
 * (`MEDIA_DIR/productions/cost-culture/<id>/` altına göreli). `--public-dir=<MEDIA_DIR>` doğrudan verilmez:
 * yazı tipleri staticFile ile public/fonts'tan yüklenir, medya kökünde yoktur. Repoya medya kopyalanmaz.
 */
export function stageCcPublic(cfg: Config, media: string, props: unknown): { dir: string; done: () => void } {
  const dir = mkdtempSync(join(tmpdir(), 'cc-public-'));
  cpSync(join(cfg.repoRoot, 'remotion', 'public', 'fonts'), join(dir, 'fonts'), { recursive: true });
  for (const src of localMediaSrcs(props)) {
    if (src.split(/[\\/]/).includes('..')) fail(`medya yolu üst dizine çıkamaz: ${src}`);
    const from = join(media, src);
    if (!existsSync(from)) fail(`medya yok: ${from}`);
    mkdirSync(dirname(join(dir, src)), { recursive: true });
    cpSync(from, join(dir, src));
  }
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
}

export function runVisualQc(cfg: Config, s: Pick<State, 'channel' | 'id'> & Partial<Pick<State, 'format'>>, composition = 'CCNarratedShort'): VisualRecord {
  if (s.channel !== 'cost-culture') fail('cs qc visual şimdilik yalnız cost-culture (C&C SceneStack probe); AI kanalı ayrı karar.');
  const media = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const dir = productionDir(cfg, s.channel, s.id);
  const { props } = buildSceneProps(cfg, s);
  const fps = formatProfile(s.channel, s.format).fps;
  const propsText = JSON.stringify(props);
  const propsFile = join(media, 'qc', 'visual-props.json');
  const reportFile = join(media, 'qc', 'visual-probe.json');
  mkdirSync(dirname(propsFile), { recursive: true });
  writeJson(propsFile, props);
  const remotionDir = join(cfg.repoRoot, 'remotion');
  const pub = stageCcPublic(cfg, media, props);
  let r: ReturnType<typeof spawnSync>;
  try {
    r = spawnSync(process.execPath, ['scripts/cc-layout-probe.mjs', pub.dir, reportFile, '--props', propsFile, composition], { cwd: remotionDir, encoding: 'utf8' });
  } finally {
    pub.done();
  }
  if (!existsSync(reportFile)) fail(`layout probe rapor yazmadı (çıkış ${r.status}):\n${String(r.stderr || r.stdout || '').slice(-2000)}`);
  const probe = readJson<Record<string, ProbeComp>>(reportFile)[composition];
  if (!probe) fail(`probe raporunda ${composition} yok`);
  const intentsPath = join(dir, INTENTS_FILE);
  const intents = existsSync(intentsPath) ? parseIntents(readJson<unknown>(intentsPath), intentsPath) : [];
  if (s.format === 'narrated-short' && intents.length === 0)
    process.stderr.write(`uyarı: ${INTENTS_FILE} yok ya da boş — hareket niyeti doğrulanmadı (pilot kabulü ≥5 niyet satırı ister).\n`);
  const out = analyzeVisual(probe!, visualContext(cfg, props, fps), intents);
  const preview = join(media, PREVIEW);
  const rec: VisualRecord = {
    schema: VISUAL_SCHEMA,
    composition,
    props_sha256: sha256Text(propsText),
    preview_sha256: existsSync(preview) ? sha256FileSync(preview) : null,
    intents_sha256: existsSync(intentsPath) ? sha256Text(readFileSync(intentsPath, 'utf8')) : null,
    measured_at: new Date().toISOString(),
    frames: probe!.durationInFrames,
    blocks: probe!.blocks.length,
    ...out,
    open_critical: out.findings.filter((f) => f.severity === 'CRITICAL').length,
    note: 'Bütün kareler ölçüldü; ama yalnız [data-cc-tok] metin kutuları. Görsel içerik, renk ve hareket akıcılığı kullanıcı izlemesiyle değerlendirilir.',
  };
  writeJson(join(media, VISUAL_FILE), rec);
  return rec;
}

export function visualSummary(r: VisualRecord): string {
  const hi = r.findings.filter((f) => f.severity === 'HIGH').length;
  return [
    `görsel QC ${r.composition}: ${r.frames} kare · ${r.blocks} blok örneği · CRITICAL ${r.open_critical} · HIGH ${hi} · ADVISORY ${r.advisory.length}`,
    `niyet: ${r.intents.verified}/${r.intents.total} doğrulandı · ${r.intents.failed} uyuşmaz · ${r.intents.feel} his (ADVISORY)`,
    ...r.findings.map((f) => `  [${f.severity}] ${f.code}${f.at !== undefined ? `@${f.at}` : ''}: ${f.message}`),
    ...r.advisory.map((a) => `  [ADVISORY] ${a.code}${a.at !== undefined ? `@${a.at}` : ''}: ${a.message}`),
  ].join('\n');
}

/** Görsel QC'nin zorunlu olduğu prodüksiyon: C&C anlatımlı dikey Short (CCNarratedShort). */
export const needsVisualQc = (s: Pick<State, 'channel' | 'format'>): boolean => s.channel === 'cost-culture' && s.format === 'narrated-short';

/**
 * G4 hazırlık kuralı (g4ready): kayıt güncel önizlemeye bağlı olmalı; CRITICAL → sorun; kabul edilmemiş HIGH → sorun
 * (`code@at`, qc-report.md accepted_high); ADVISORY yalnız not — hiçbir koşulda G4'ü durdurmaz (Playbook R13.1).
 */
export function visualGate(rec: VisualRecord | null, previewSha: string, accepted: unknown): { problems: string[]; notes: string[] } {
  const problems: string[] = [];
  const notes: string[] = [];
  if (!rec) return { problems: [`${VISUAL_FILE} yok; önce 'cs qc visual <id>'`], notes };
  if (rec.schema !== VISUAL_SCHEMA) problems.push(`${VISUAL_FILE} şeması ${String(rec.schema)} ≠ ${VISUAL_SCHEMA}`);
  if (rec.preview_sha256 !== previewSha) problems.push(`${VISUAL_FILE} güncel önizlemeye ait değil; 'cs qc visual' render'dan sonra yeniden çalışmalı`);
  const acc = new Set(Array.isArray(accepted) ? accepted.map((x) => String(x).trim()) : []);
  const key = (f: VFinding) => (f.at === undefined ? f.code : `${f.code}@${f.at}`);
  for (const f of rec.findings) {
    if (f.severity === 'CRITICAL') problems.push(`görsel CRITICAL ${key(f)}: ${f.message}`);
    else if (!acc.has(`visual:${key(f)}`)) problems.push(`görsel HIGH ${key(f)}: ${f.message} — düzelt ya da kullanıcı kabul ederse qc-report.md accepted_high'a 'visual:${key(f)}'`);
  }
  const accN = rec.findings.filter((f) => f.severity === 'HIGH' && acc.has(`visual:${key(f)}`)).length;
  if (accN) notes.push(`görsel QC: kullanıcının kabul ettiği HIGH: ${accN}`);
  if (rec.advisory.length) notes.push(`görsel QC ADVISORY: ${rec.advisory.length} (G4'ü durdurmaz; pakette listelenir)`);
  notes.push(`hareket niyeti: ${rec.intents.verified}/${rec.intents.total} doğrulandı, ${rec.intents.feel} his (kullanıcı izler)`);
  return { problems, notes };
}
