/**
 * publishing-metadata.md okuyucu ve doğrulayıcı (aşama 22). Biçim: frontmatter + `## Description` altındaki ilk ```text bloğu.
 * Sınırlar [resmi, developers.google.com/youtube/v3/docs/videos]: başlık ≤100 karakter, açıklama ≤5000 bayt, ikisinde de < ve > yok;
 * etiketler toplam ≤500 karakter (boşluk içeren etiket tırnaklı sayılır: +2).
 */
import { existsSync, readFileSync } from 'node:fs';
import { parseFrontmatter } from '../vault.ts';
import { fail } from '../util.ts';

export const METADATA_FILE = 'publishing-metadata.md';
export const TARGET_PRIVACIES = ['private', 'unlisted', 'public'] as const;
export type TargetPrivacy = (typeof TARGET_PRIVACIES)[number];
/** publishAt için en yakın izinli zaman (CLAUDE.md yayın kuralı 4). */
export const MIN_SCHEDULE_LEAD_MS = 15 * 60 * 1000;
export const TZ = 'Europe/Istanbul';

export interface PublishingMetadata {
  status: string;
  title: string;
  description: string;
  tags: string[];
  category_id: string;
  default_language: string;
  default_audio_language: string;
  self_declared_made_for_kids: boolean;
  contains_synthetic_media: boolean;
  license: 'youtube' | 'creativeCommon';
  embeddable: boolean;
  captions: { file: string; language: string; name: string };
  /** `thumbnail.json#selected` */
  thumbnail: string;
  target_privacy: TargetPrivacy;
  /** UTC ISO 8601 (Z) ya da null */
  publish_at: string | null;
}

/** `## Description` başlığından sonraki ilk ```text … ``` bloğu. */
export function extractDescription(body: string): string | null {
  const lines = body.split(/\r?\n/);
  const h = lines.findIndex((l) => l.trim() === '## Description');
  if (h === -1) return null;
  let i = h + 1;
  while (i < lines.length && !/^```text\s*$/.test(lines[i]!)) {
    if (/^#{1,2} /.test(lines[i]!)) return null;
    i++;
  }
  if (i >= lines.length) return null;
  const out: string[] = [];
  for (let j = i + 1; j < lines.length; j++) {
    if (/^```\s*$/.test(lines[j]!)) return out.join('\n');
    out.push(lines[j]!);
  }
  return null;
}

/** YouTube'un etiket uzunluğu hesabı: virgüller + boşluklu etiketlerin tırnakları. */
export function tagsLength(tags: string[]): number {
  return tags.reduce((n, t) => n + t.length + (/\s/.test(t) ? 2 : 0), 0) + Math.max(0, tags.length - 1);
}

/** ISO 8601 (ofsetli ya da Z) → UTC ISO; ofsetsiz yerel zaman kabul edilmez (belirsiz). */
export function normalizePublishAt(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  const s = v instanceof Date ? v.toISOString() : String(v);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(s)) fail(`publish_at ofsetli ISO 8601 olmalı (ör. 2026-11-28T18:00:00+03:00): ${s}`);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) fail(`publish_at okunamadı: ${s}`);
  return d.toISOString().replace(/\.000Z$/, 'Z');
}

export function istanbulTime(isoUtc: string): string {
  const d = new Date(isoUtc);
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return `${g('year')}-${g('month')}-${g('day')} ${g('hour')}:${g('minute')} (${TZ})`;
}

/** publish_at kontrolü: geçmiş ya da 15 dakikadan yakın zaman reddedilir. --preview, G5 ve yayına alma anında yeniden çalışır. */
export function scheduleProblems(publishAt: string | null, now = new Date()): string[] {
  if (!publishAt) return [];
  const lead = new Date(publishAt).getTime() - now.getTime();
  if (lead < MIN_SCHEDULE_LEAD_MS) return [`publish_at ${istanbulTime(publishAt)} geçmişte ya da 15 dakikadan yakın; yeni zaman ve yeni G5 gerekir`];
  return [];
}

export function readMetadata(abs: string): { meta: PublishingMetadata; problems: string[] } {
  if (!existsSync(abs)) fail(`${METADATA_FILE} yok.`);
  const { data, body } = parseFrontmatter<Record<string, unknown>>(readFileSync(abs, 'utf8'));
  const problems: string[] = [];
  const str = (k: string): string => {
    const v = data[k];
    if (typeof v !== 'string' || !v.trim()) {
      problems.push(`${k} eksik`);
      return '';
    }
    return v;
  };
  const bool = (k: string): boolean => {
    if (typeof data[k] !== 'boolean') {
      problems.push(`${k} true/false olmalı`);
      return false;
    }
    return data[k] as boolean;
  };
  const description = extractDescription(body);
  if (description === null) problems.push('## Description altında ```text bloğu yok');
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  if (!Array.isArray(data.tags)) problems.push('tags liste olmalı');
  const cap = (data.captions ?? {}) as Record<string, unknown>;
  const target = String(data.target_privacy ?? '');
  let publishAt: string | null = null;
  try {
    publishAt = normalizePublishAt(data.publish_at);
  } catch (e) {
    problems.push((e as Error).message);
  }
  const meta: PublishingMetadata = {
    status: String(data.status ?? ''),
    title: str('title'),
    description: description ?? '',
    tags,
    category_id: String(data.category_id ?? ''),
    default_language: str('default_language'),
    default_audio_language: str('default_audio_language'),
    self_declared_made_for_kids: bool('self_declared_made_for_kids'),
    contains_synthetic_media: bool('contains_synthetic_media'),
    license: String(data.license ?? '') as PublishingMetadata['license'],
    embeddable: bool('embeddable'),
    captions: { file: String(cap.file ?? ''), language: String(cap.language ?? ''), name: String(cap.name ?? '') },
    thumbnail: str('thumbnail'),
    target_privacy: target as TargetPrivacy,
    publish_at: publishAt,
  };
  problems.push(...validateMetadata(meta));
  return { meta, problems };
}

/**
 * Açıklama bölümleri [resmi, support.google.com/youtube/answer/9884579, okundu 2026-11-27]:
 * "Make sure that the first timestamp you list starts with 00:00." · "Your video should have at least three timestamps
 * listed in ascending order." · "The minimum length for video chapters is 10 seconds."
 * Kurallar yalnız açıklamada satır başında zaman damgası varsa uygulanır.
 */
export const CHAPTER_MIN_SECONDS = 10;
const STAMP_LINE = /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})(?=\s|$)/;

export function chapterStamps(description: string): { line: number; text: string; seconds: number | null }[] {
  return description.split(/\r?\n/).flatMap((l, i) => {
    const m = STAMP_LINE.exec(l);
    if (!m) return [];
    const [h, mm, ss] = [Number(m[1] ?? 0), Number(m[2]), Number(m[3])];
    const ok = ss < 60 && (m[1] === undefined || mm < 60);
    return [{ line: i + 1, text: l.trim(), seconds: ok ? h * 3600 + mm * 60 + ss : null }];
  });
}

export function chapterProblems(description: string, durationS?: number | null): string[] {
  const st = chapterStamps(description);
  if (!st.length) return [];
  const p: string[] = [];
  for (const s of st) if (s.seconds === null) p.push(`bölüm damgası okunamadı (satır ${s.line}): ${s.text}`);
  if (p.length) return p;
  if (st[0]!.seconds !== 0) p.push(`ilk bölüm damgası 0:00 olmalı (satır ${st[0]!.line}: ${st[0]!.text})`);
  if (st.length < 3) p.push(`en az 3 bölüm damgası gerekli (${st.length} var)`);
  for (let i = 1; i < st.length; i++) {
    const d = st[i]!.seconds! - st[i - 1]!.seconds!;
    if (d <= 0) p.push(`bölüm damgaları artan sırada olmalı (satır ${st[i]!.line}: ${st[i]!.text})`);
    else if (d < CHAPTER_MIN_SECONDS) p.push(`bölüm ${d} sn (≥${CHAPTER_MIN_SECONDS}): ${st[i - 1]!.text}`);
  }
  p.push(...lastChapterProblems(description, durationS));
  return p;
}

/** Son bölümün uzunluğu: yalnız video süresi biliniyorsa (ör. --preview'da ölçülen süre). */
export function lastChapterProblems(description: string, durationS?: number | null): string[] {
  if (typeof durationS !== 'number' || !Number.isFinite(durationS)) return [];
  const last = chapterStamps(description).at(-1);
  if (!last || last.seconds === null) return [];
  const d = Math.floor(durationS) - last.seconds;
  return d < CHAPTER_MIN_SECONDS ? [`son bölüm ${Math.max(0, d)} sn (≥${CHAPTER_MIN_SECONDS}; video ${durationS} sn): ${last.text}`] : [];
}

export function validateMetadata(m: PublishingMetadata): string[] {
  const p: string[] = [];
  if (m.status !== 'approved') p.push(`status: ${m.status || '?'} (approved olmalı; metadata kullanıcı onayı olmadan pakete girmez)`);
  if ([...m.title].length > 100) p.push(`başlık ${[...m.title].length} karakter (≤100)`);
  if (/[<>]/.test(m.title)) p.push('başlıkta < ya da > var');
  if (Buffer.byteLength(m.description, 'utf8') > 5000) p.push(`açıklama ${Buffer.byteLength(m.description, 'utf8')} bayt (≤5000)`);
  if (/[<>]/.test(m.description)) p.push('açıklamada < ya da > var');
  if (!m.description.trim()) p.push('açıklama boş');
  p.push(...chapterProblems(m.description));
  if (m.tags.some((t) => !t.trim() || /[<>,]/.test(t))) p.push('boş ya da < > , içeren etiket var');
  if (tagsLength(m.tags) > 500) p.push(`etiketler toplam ${tagsLength(m.tags)} karakter (≤500)`);
  if (!/^\d+$/.test(m.category_id)) p.push(`category_id sayı olmalı: ${m.category_id}`);
  if (!['youtube', 'creativeCommon'].includes(m.license)) p.push(`license: youtube | creativeCommon (${m.license})`);
  if (!m.captions.file || !m.captions.language || !m.captions.name) p.push('captions: file, language, name zorunlu');
  if (m.thumbnail && m.thumbnail !== 'thumbnail.json#selected') p.push(`thumbnail yalnız thumbnail.json#selected olabilir: ${m.thumbnail}`);
  if (!(TARGET_PRIVACIES as readonly string[]).includes(m.target_privacy)) p.push(`target_privacy: ${TARGET_PRIVACIES.join(' | ')} (${m.target_privacy || '?'})`);
  if (m.publish_at && m.target_privacy !== 'public') p.push('publish_at yalnız target_privacy: public ile kullanılır (zamanlı yayın private iken ayarlanır, zamanında public olur)');
  return p;
}

/** Hedef görünürlüğün okunur adı ve yayına alma sonrası publish_status. */
export function targetLabel(m: Pick<PublishingMetadata, 'target_privacy' | 'publish_at'>): { label: string; status: 'uploaded_private' | 'uploaded_unlisted' | 'scheduled' | 'published' } {
  if (m.publish_at) return { label: `zamanlı public · ${istanbulTime(m.publish_at)}`, status: 'scheduled' };
  if (m.target_privacy === 'public') return { label: 'public', status: 'published' };
  if (m.target_privacy === 'unlisted') return { label: 'unlisted', status: 'uploaded_unlisted' };
  return { label: 'private (yayına alma adımı yok)', status: 'uploaded_private' };
}
