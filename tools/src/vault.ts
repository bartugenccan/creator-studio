/**
 * Vault fikir notları (docs/idea-schema.md). Vault'a yalnız EP yazar ve yalnız tablodaki geçişlerde.
 * Şema sabitleri burada tek yerde tutulur.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parseDocument, stringify } from 'yaml';
import { type Channel, type Config, ideaPath, isChannel } from './paths.ts';
import { fail, todayIstanbul, writeFileAtomic } from './util.ts';

export const STATUSES = ['inbox', 'evaluated', 'selected', 'in-production', 'published', 'deferred', 'rejected'] as const;
export type IdeaStatus = (typeof STATUSES)[number];

export const FORMATS: Record<Channel, string[]> = {
  'ai-product-building': ['how-to', 'fact-or-hype'],
  // Cost & Culture (2026-11-30): anlatımlı 9:16 Short (kullanıcının sesi) ve uzun açıklayıcı video. Carousel video hattı değildir.
  'cost-culture': ['narrated-short', 'long-explainer'],
  'anime-in-bits': ['anime-explainer'],
};

export const CHANNEL_PREFIX: Record<Channel, string> = {
  'ai-product-building': 'ai',
  'cost-culture': 'cc',
  'anime-in-bits': 'aib',
};

export const VERDICTS = ['ACCEPT', 'DEVELOP FURTHER', 'REFRAME', 'DEFER', 'REJECT'] as const;
export type Verdict = (typeof VERDICTS)[number];

/** İzinli geçişler (idea-schema.md tablosu). Anahtar: from, değer: izinli to listesi. */
export const TRANSITIONS: Record<IdeaStatus, IdeaStatus[]> = {
  inbox: ['evaluated', 'deferred', 'rejected'],
  evaluated: ['evaluated', 'selected', 'deferred', 'rejected'],
  selected: ['in-production', 'deferred', 'rejected'],
  'in-production': ['published', 'deferred'],
  published: [],
  deferred: ['inbox', 'rejected'],
  rejected: [],
};

export const ID_RE = new RegExp(`^(${Object.values(CHANNEL_PREFIX).join('|')})-[a-z0-9]+(-[a-z0-9]+)*-\\d{3}$`);

const BODY_SECTIONS = [
  'Thesis',
  'Research summary',
  'Narrative outline',
  'Technical details',
  'Sources',
  'Visual requirements',
  'Related ideas',
  'Production notes',
];

export interface IdeaFrontmatter {
  id: string;
  title: string;
  channel: Channel;
  format: string;
  status: IdeaStatus;
  priority?: number | null;
  created_at: string;
  source_report?: string | null;
  series?: string | null;
  episode?: number | null;
  related_ideas?: string[];
  evaluated_at?: string | null;
  selected_at?: string | null;
  production_path?: string | null;
  production_started_at?: string | null;
  published_at?: string | null;
  youtube_url?: string | null;
  video_id?: string | null;
  [k: string]: unknown;
}

export interface IdeaNote {
  path: string;
  fm: IdeaFrontmatter;
  body: string;
  raw: string;
}

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export function splitFrontmatter(raw: string): { yaml: string; body: string } {
  const m = FM_RE.exec(raw);
  if (!m) fail('Frontmatter bulunamadı (--- ile başlamalı).');
  return { yaml: m[1]!, body: m[2]! };
}

export function parseFrontmatter<T = Record<string, unknown>>(raw: string): { data: T; body: string } {
  const { yaml, body } = splitFrontmatter(raw);
  const doc = parseDocument(yaml);
  if (doc.errors.length) fail(`YAML hatası: ${doc.errors.map((e) => e.message).join('; ')}`);
  const data = (doc.toJS() ?? {}) as T;
  return { data, body };
}

/** Şema doğrulaması; hata listesi döner. */
export function validateIdea(fm: Partial<IdeaFrontmatter>, fileId?: string): string[] {
  const e: string[] = [];
  if (!fm.id || typeof fm.id !== 'string') e.push('id eksik');
  else {
    if (!ID_RE.test(fm.id)) e.push(`id biçimi geçersiz: ${fm.id}`);
    if (fileId && fileId !== fm.id) e.push(`id dosya adıyla aynı değil: ${fm.id} ≠ ${fileId}`);
  }
  if (!fm.title || typeof fm.title !== 'string') e.push('title eksik');
  if (!fm.channel || !isChannel(String(fm.channel))) e.push(`channel geçersiz: ${String(fm.channel)}`);
  else {
    if (fm.id && !String(fm.id).startsWith(CHANNEL_PREFIX[fm.channel] + '-')) e.push('id öneki kanalla uyuşmuyor');
    if (!fm.format || !FORMATS[fm.channel].includes(String(fm.format))) e.push(`format geçersiz: ${String(fm.format)}`);
  }
  if (!fm.status || !(STATUSES as readonly string[]).includes(String(fm.status))) e.push(`status geçersiz: ${String(fm.status)}`);
  if (!fm.created_at) e.push('created_at eksik');
  for (const [k, v] of Object.entries(fm)) {
    if (v === '') e.push(`${k}: boş string yazılmaz (null kullanın)`);
  }
  if (fm.related_ideas !== undefined && !Array.isArray(fm.related_ideas)) e.push('related_ideas liste olmalı');
  return e;
}

export function readIdea(cfg: Config, id: string): IdeaNote {
  const path = ideaPath(cfg, id);
  if (!existsSync(path)) fail(`Fikir notu yok: ${path}`);
  const raw = readFileSync(path, 'utf8');
  const { data, body } = parseFrontmatter<IdeaFrontmatter>(raw);
  const errs = validateIdea(data, id);
  if (errs.length) fail(`Fikir notu geçersiz (${id}): ${errs.join('; ')}`);
  return { path, fm: data, body, raw };
}

export function listIdeas(cfg: Config): { id: string; status?: string; title?: string; channel?: string; error?: string }[] {
  if (!existsSync(cfg.ideasDir)) return [];
  const out = [];
  for (const f of readdirSync(cfg.ideasDir).sort()) {
    if (!f.endsWith('.md') || f.toLowerCase() === 'readme.md') continue;
    const id = f.slice(0, -3);
    try {
      const n = readIdea(cfg, id);
      out.push({ id, status: n.fm.status, title: n.fm.title, channel: n.fm.channel });
    } catch (err) {
      out.push({ id, error: (err as Error).message });
    }
  }
  return out;
}

/**
 * Frontmatter alanlarını yorum ve sırayı koruyarak günceller; gövdeye ek yapar.
 * Yazdıktan sonra yeniden okur ve beklenen durumu doğrular.
 */
function writeIdea(note: IdeaNote, patch: Partial<IdeaFrontmatter>, newBody: string, expectStatus: IdeaStatus): IdeaNote {
  const { yaml } = splitFrontmatter(note.raw);
  const doc = parseDocument(yaml);
  for (const [k, v] of Object.entries(patch)) doc.set(k, v);
  const out = `---\n${String(doc).trimEnd()}\n---\n${newBody}`;
  const merged = doc.toJS() as IdeaFrontmatter;
  const errs = validateIdea(merged, note.fm.id);
  if (errs.length) fail(`Yazılacak not geçersiz: ${errs.join('; ')}`);
  writeFileAtomic(note.path, out);
  // Yeniden oku ve kontrol et.
  const reread = readFileSync(note.path, 'utf8');
  const { data } = parseFrontmatter<IdeaFrontmatter>(reread);
  if (data.status !== expectStatus) fail(`Yazma doğrulanamadı: status ${String(data.status)} ≠ ${expectStatus}`);
  for (const [k, v] of Object.entries(patch)) {
    if (JSON.stringify(data[k]) !== JSON.stringify(v)) fail(`Yazma doğrulanamadı: ${k}`);
  }
  return { path: note.path, fm: data, body: newBody, raw: reread };
}

/** `## heading` bölümünün sonuna satır ekler; bölüm yoksa gövdenin sonuna oluşturur. */
export function appendToSection(body: string, heading: string, line: string): string {
  const lines = body.replace(/\s*$/, '').split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start === -1) return `${lines.join('\n')}\n\n## ${heading}\n${line}\n`;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,2} /.test(lines[i]!)) {
      end = i;
      break;
    }
  }
  let insertAt = end;
  while (insertAt > start + 1 && lines[insertAt - 1]!.trim() === '') insertAt--;
  lines.splice(insertAt, 0, line);
  return lines.join('\n') + '\n';
}

function logLine(date: string, from: string, to: string, reason: string): string {
  return `- ${date} · ${from} → ${to} · ${reason}`;
}

function withLog(note: IdeaNote, date: string, from: string, to: string, reason: string): string {
  return appendToSection(note.body, 'Karar günlüğü', logLine(date, from, to, reason));
}

export function assertTransition(from: IdeaStatus, to: IdeaStatus): void {
  if (!TRANSITIONS[from]?.includes(to)) fail(`İzinsiz geçiş: ${from} → ${to}`);
}

export interface NewIdea {
  id: string;
  title: string;
  channel: Channel;
  format: string;
  status?: IdeaStatus;
  priority?: number | null;
  source_report?: string | null;
  series?: string | null;
  episode?: number | null;
  related_ideas?: string[];
  date?: string;
}

/** (yok) → inbox. Yeni not inbox dışında bir durumla oluşturulamaz. */
export function createIdea(cfg: Config, input: NewIdea): IdeaNote {
  if (input.status !== undefined && input.status !== 'inbox') fail(`Yeni not yalnız 'inbox' ile oluşturulur (istenen: ${input.status}).`);
  const path = ideaPath(cfg, input.id);
  if (existsSync(path)) fail(`Not zaten var: ${path}`);
  if (!existsSync(cfg.ideasDir)) fail(`Fikir klasörü yok: ${cfg.ideasDir}`);
  const fm: IdeaFrontmatter = {
    id: input.id,
    title: input.title,
    channel: input.channel,
    format: input.format,
    status: 'inbox',
    priority: input.priority ?? null,
    created_at: input.date ?? todayIstanbul(),
    source_report: input.source_report ?? null,
    series: input.series ?? null,
    episode: input.episode ?? null,
    related_ideas: input.related_ideas ?? [],
    evaluated_at: null,
    selected_at: null,
    production_path: null,
    production_started_at: null,
    published_at: null,
    youtube_url: null,
    video_id: null,
  };
  const errs = validateIdea(fm, input.id);
  if (errs.length) fail(`Geçersiz fikir: ${errs.join('; ')}`);
  const body = BODY_SECTIONS.map((s) => `## ${s}\n`).join('\n');
  const raw = `---\n${stringify(fm).trimEnd()}\n---\n\n${body}`;
  writeFileAtomic(path, raw);
  const note = readIdea(cfg, input.id);
  if (note.fm.status !== 'inbox') fail('Yazma doğrulanamadı.');
  return note;
}

export function recordEvaluation(cfg: Config, id: string, verdict: Verdict, reportRel: string, date = todayIstanbul()): IdeaNote {
  if (!(VERDICTS as readonly string[]).includes(verdict)) fail(`Geçersiz hüküm: ${verdict}`);
  const note = readIdea(cfg, id);
  assertTransition(note.fm.status, 'evaluated');
  const withEval = appendToSection(note.body, 'Değerlendirme', `- ${date} · hüküm: **${verdict}** · rapor: \`${reportRel}\` (yalnız öneri)`);
  const body = appendToSection(withEval, 'Karar günlüğü', logLine(date, note.fm.status, 'evaluated', `değerlendirme: ${verdict}`));
  return writeIdea(note, { status: 'evaluated', evaluated_at: date }, body, 'evaluated');
}

/** G1: evaluated → selected. Hüküm REJECT/DEFER ise gerekçeli feragat zorunlu. */
export function selectIdea(cfg: Config, id: string, verdict: Verdict, waiver: string | undefined, date = todayIstanbul()): IdeaNote {
  const note = readIdea(cfg, id);
  if (note.fm.status !== 'evaluated') fail(`G1 yalnız 'evaluated' durumundan verilir (şu an: ${note.fm.status}).`);
  if ((verdict === 'REJECT' || verdict === 'DEFER') && !waiver?.trim()) {
    fail(`Değerlendirme hükmü ${verdict}; G1 için kullanıcının gerekçeli feragati gerekir (--waiver "...").`);
  }
  const reason = waiver ? `G1 (hüküm ${verdict}; feragat: ${waiver})` : `G1 (hüküm ${verdict})`;
  const body = withLog(note, date, 'evaluated', 'selected', reason);
  return writeIdea(note, { status: 'selected', selected_at: date }, body, 'selected');
}

export function markInProduction(cfg: Config, id: string, productionRel: string, date = todayIstanbul()): IdeaNote {
  const note = readIdea(cfg, id);
  if (note.fm.status !== 'selected') fail(`cs start yalnız 'selected' fikirde çalışır (şu an: ${note.fm.status}).`);
  const body = withLog(note, date, 'selected', 'in-production', 'cs start');
  return writeIdea(note, { status: 'in-production', production_path: productionRel, production_started_at: date }, body, 'in-production');
}

/** Yayın: in-production → published (yalnız public yayında; unlisted/zamanlı/private published sayılmaz). */
export function markPublished(cfg: Config, id: string, videoId: string, date = todayIstanbul()): IdeaNote {
  const note = readIdea(cfg, id);
  if (note.fm.status === 'published' && note.fm.video_id === videoId) return note;
  if (note.fm.status !== 'in-production') fail(`Yayın kaydı yalnız 'in-production' fikirde yazılır (şu an: ${note.fm.status}).`);
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  const body = withLog(note, date, 'in-production', 'published', `cs publish (${url})`);
  return writeIdea(note, { status: 'published', published_at: date, youtube_url: url, video_id: videoId }, body, 'published');
}

export function deferIdea(cfg: Config, id: string, reason: string, date = todayIstanbul()): IdeaNote {
  if (!reason.trim()) fail('Erteleme için gerekçe gerekir.');
  const note = readIdea(cfg, id);
  assertTransition(note.fm.status, 'deferred');
  const body = withLog(note, date, note.fm.status, 'deferred', reason);
  return writeIdea(note, { status: 'deferred' }, body, 'deferred');
}

export function rejectIdea(cfg: Config, id: string, reason: string, date = todayIstanbul()): IdeaNote {
  if (!reason.trim()) fail('Ret için gerekçe gerekir.');
  const note = readIdea(cfg, id);
  assertTransition(note.fm.status, 'rejected');
  const body = withLog(note, date, note.fm.status, 'rejected', reason);
  return writeIdea(note, { status: 'rejected' }, body, 'rejected');
}

export function reopenIdea(cfg: Config, id: string, reason: string, date = todayIstanbul()): IdeaNote {
  const note = readIdea(cfg, id);
  if (note.fm.status !== 'deferred') fail(`Yalnız 'deferred' not yeniden açılır (şu an: ${note.fm.status}).`);
  const body = withLog(note, date, 'deferred', 'inbox', reason || 'yeniden açıldı; yeniden değerlendirme gerekir');
  return writeIdea(note, { status: 'inbox' }, body, 'inbox');
}

/** Değerlendirme raporunun frontmatter'ındaki `verdict` alanını okur. */
export function readVerdict(reportRaw: string): Verdict {
  const { data } = parseFrontmatter<{ verdict?: string }>(reportRaw);
  const v = String(data.verdict ?? '').toUpperCase();
  if (!(VERDICTS as readonly string[]).includes(v)) fail(`Raporda geçerli 'verdict' yok: ${String(data.verdict)}`);
  return v as Verdict;
}
