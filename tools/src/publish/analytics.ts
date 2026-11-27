/**
 * cs analytics <id> — yayınlanmış bir videonun analitiğini YALNIZ OKUR (hiçbir YouTube kaynağını değiştirmez).
 *
 * Kaynaklar [resmi, 2026-11-27 okundu]:
 * - developers.google.com/youtube/analytics/reference/reports/query → GET https://youtubeanalytics.googleapis.com/v2/reports
 * - developers.google.com/youtube/analytics/channel_reports → izleyici tutma (elapsedVideoTimeRatio; audienceWatchRatio,
 *   relativeRetentionPerformance; video filtresi zorunlu), trafik kaynağı (insightTrafficSourceType; video filtresi isteğe bağlı)
 * - developers.google.com/youtube/analytics/data_model → veri 48–72 saat gecikir; endDate son tam işlenmiş güne kırpılır.
 * - İzin: https://www.googleapis.com/auth/yt-analytics.readonly
 * - Gösterim ve küçük resim CTR'ı Analytics API'de yok; yalnız Reporting API (channel_reach_basic_a1) ya da Studio. Bu komut çekmez.
 * - [resmi, 2026-11-27 okundu] channel_reports "Traffic source detail": boyut insightTrafficSourceDetail; filtre
 *   insightTrafficSourceType zorunlu, video isteğe bağlı; metrikler engagedViews/views/estimatedMinutesWatched; sıralama
 *   zorunlu (-views | -estimatedMinutesWatched); "This report requires you to set the maxResults parameter to an integer
 *   value of 25 or less." dimensions: YT_SEARCH filtresinde insightTrafficSourceDetail arama terimini verir.
 *   Düşük hacimli terimlerin gizlenme eşiği belgede bulunamadı [belirsiz]; rapor görünmeyen izlenmeyi ayrıca yazar.
 *
 * Çıktı: productions/<kanal>/<id>/analytics/<YYYY-MM-DD>.json (anlık görüntü) + analytics/report.md (son durum).
 * Tutma eğrisi edit-plan.json sahnelerine eşlenir: hangi sahnede izleyici kaybediliyor.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadEditPlan, loadWords, round3, sceneTimings } from '../editplan.ts';
import { KEYWORDS_DIR, containsPhrase } from '../keywords.ts';
import { type Config, productionDir } from '../paths.ts';
import { addEvent, loadState, saveState } from '../state.ts';
import { fail, nowIso, writeFileAtomic, writeJson } from '../util.ts';
import { type YoutubeEnv, looksLikeRefreshToken } from './env.ts';
import { type Transport, parseJson } from './http.ts';
import { ANALYTICS_SCOPE, refreshAccessToken } from './oauth.ts';
import { apiError, apiJson } from './youtube.ts';

export const ANALYTICS_API = 'https://youtubeanalytics.googleapis.com/v2';
export const ANALYTICS_SCHEMA = 'creator-studio/analytics@1';

export interface AnalyticsDeps {
  transport: Transport;
  log: (line: string) => void;
  now?: () => Date;
}

export const TOTAL_METRICS = [
  'views',
  'estimatedMinutesWatched',
  'averageViewDuration',
  'averageViewPercentage',
  'subscribersGained',
  'subscribersLost',
  'likes',
  'comments',
  'shares',
] as const;

/** insightTrafficSourceType değerleri [resmi, dimensions] → Türkçe etiket. Bilinmeyen değer olduğu gibi yazılır. */
export const TRAFFIC_LABELS: Record<string, string> = {
  BROWSE: 'Ana Sayfa / göz atma',
  SUBSCRIBER: 'Abone akışı',
  RELATED_VIDEO: 'Önerilen videolar',
  YT_SEARCH: 'YouTube araması',
  NOTIFICATION: 'Bildirim',
  EXT_URL: 'Harici site',
  NO_LINK_OTHER: 'Doğrudan / bilinmeyen',
  PLAYLIST: 'Oynatma listesi',
  YT_CHANNEL: 'Kanal sayfası',
  YT_OTHER_PAGE: 'Diğer YouTube sayfası',
  END_SCREEN: 'Bitiş ekranı',
  SHORTS: 'Shorts akışı',
  HASHTAGS: 'Hashtag sayfası',
  ANNOTATION: 'Kart / ek açıklama',
};

export interface RetentionPoint {
  ratio: number;
  watch: number;
  relative: number | null;
}

export interface SceneRetention {
  id: string;
  start: number;
  end: number;
  text: string;
  ret_start: number;
  ret_end: number;
  drop: number;
}

export interface AnalyticsSnapshot {
  schema: typeof ANALYTICS_SCHEMA;
  production: string;
  video_id: string;
  fetched_at: string;
  published_at: string;
  range: { start: string; end: string };
  video_duration_s: number | null;
  totals: Record<string, number> | null;
  daily: { day: string; views: number; minutes: number }[];
  traffic: { source: string; views: number; minutes: number }[];
  retention: RetentionPoint[];
  scenes: SceneRetention[];
  notes: string[];
  /** YouTube aramasından gelen terimler (en çok 25). Eski analytics@1 dosyalarında yok. */
  search_terms?: SearchTerm[];
  /** keywords/summary.json targeted_terms; null = cs keywords çalıştırılmamış. Eski dosyalarda yok. */
  keywords_targeted?: string[] | null;
}

export interface SearchTerm {
  term: string;
  views: number;
  minutes: number;
}

export const SEARCH_TERMS_MAX = 25;

/** Hedeflenen ↔ gelen: biri diğerini tam kelime dizisi olarak içeriyorsa eşleşir. */
export function compareSearchTerms(targeted: string[], terms: SearchTerm[]) {
  const hit = (t: string, s: SearchTerm): boolean => containsPhrase(s.term, t) || containsPhrase(t, s.term);
  const matched = targeted
    .map((t) => ({ target: t, terms: terms.filter((s) => hit(t, s)) }))
    .filter((m) => m.terms.length)
    .map((m) => ({ target: m.target, terms: m.terms.map((s) => s.term), views: m.terms.reduce((n, s) => n + s.views, 0) }));
  const missed = targeted.filter((t) => !terms.some((s) => hit(t, s)));
  const unexpected = terms.filter((s) => !targeted.some((t) => hit(t, s)));
  return { matched, missed, unexpected };
}

/** ISO 8601 süre (PT1H2M3S) → saniye. */
export function isoDuration(d: string): number | null {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(d);
  if (!m) return null;
  const [, D, H, M, S] = m;
  return (Number(D ?? 0) * 24 + Number(H ?? 0)) * 3600 + Number(M ?? 0) * 60 + Number(S ?? 0);
}

const ymd = (d: Date): string => d.toISOString().slice(0, 10);

/** Yerel (İstanbul) takvim günü: dosya adı için. */
export function istanbulDate(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** Eğride ratio noktasındaki izleme oranı (doğrusal ara değer; uçlarda en yakın nokta). */
export function retentionAt(points: RetentionPoint[], ratio: number): number {
  if (!points.length) return NaN;
  if (ratio <= points[0].ratio) return points[0].watch;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (ratio <= b.ratio) return a.watch + ((b.watch - a.watch) * (ratio - a.ratio)) / (b.ratio - a.ratio || 1);
  }
  return points[points.length - 1].watch;
}

interface Report {
  columnHeaders?: { name: string }[];
  rows?: unknown[][];
}

/** Analytics yanıtı → sütun adına göre nesneler. */
export function rowsOf(r: Report): Record<string, unknown>[] {
  const names = (r.columnHeaders ?? []).map((c) => c.name);
  return (r.rows ?? []).map((row) => Object.fromEntries(names.map((n, i) => [n, row[i]])));
}

async function report(transport: Transport, token: string, params: Record<string, string>): Promise<Report> {
  const res = await transport({
    method: 'GET',
    url: `${ANALYTICS_API}/reports?${new URLSearchParams({ ids: 'channel==MINE', ...params }).toString()}`,
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  const j = parseJson(res.text);
  if (res.status === 200 && j) return j as Report;
  const err = j?.error as { errors?: { reason?: string }[]; details?: { reason?: string }[]; status?: string } | undefined;
  const reasons = [...(err?.errors ?? []), ...(err?.details ?? [])].map((e) => e.reason);
  if (reasons.includes('accessNotConfigured') || reasons.includes('SERVICE_DISABLED'))
    fail('YouTube Analytics API bu Google Cloud projesinde etkin değil. Console → APIs & Services → Library → "YouTube Analytics API" → Enable.');
  if (reasons.includes('insufficientPermissions') || reasons.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT'))
    fail(`Analitik okuma izni yok (${ANALYTICS_SCOPE.replace('https://www.googleapis.com/auth/', '')}). Önce: npm run cs -- youtube auth`);
  return apiError('YouTube Analytics reports.query', res.status, res.text);
}

/** Sahne başı/sonu izleme oranı ve düşüş; düşüş = ret_start − ret_end. */
export function sceneRetention(
  timings: { id: string; start: number; end: number }[],
  texts: Record<string, string>,
  points: RetentionPoint[],
  duration: number,
): SceneRetention[] {
  return timings.map((t) => {
    const a = retentionAt(points, t.start / duration);
    const b = retentionAt(points, Math.min(t.end, duration) / duration);
    return { id: t.id, start: round3(t.start), end: round3(t.end), text: texts[t.id] ?? '', ret_start: round3(a), ret_end: round3(b), drop: round3(a - b) };
  });
}

const pct = (n: number): string => (Number.isFinite(n) ? `%${(n * 100).toFixed(1)}` : '—');
const mmss = (s: number): string => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export function renderReport(a: AnalyticsSnapshot): string {
  const L: string[] = [];
  L.push(`# Analitik — ${a.production}`, '');
  L.push(`Video \`${a.video_id}\` · yayın ${a.published_at} · çekildi ${a.fetched_at} · veri aralığı ${a.range.start} → ${a.range.end}`);
  L.push('', 'Kaynak: YouTube Analytics API v2 [çalıştırıldı]. Veri 48–72 saat gecikir [resmi]; son günler eksik olabilir.', '');
  if (!a.totals) {
    L.push('**Henüz veri yok.** YouTube bu video için işlenmiş gün döndürmedi. 1–2 gün sonra yeniden çalıştır.', '');
  } else {
    const t = a.totals;
    L.push('## Özet', '', '| Metrik | Değer |', '|---|---|');
    L.push(`| İzlenme | ${t.views} |`);
    L.push(`| İzlenme süresi | ${t.estimatedMinutesWatched} dk |`);
    L.push(`| Ortalama izleme | ${mmss(t.averageViewDuration)}${a.video_duration_s ? ` / ${mmss(a.video_duration_s)}` : ''} |`);
    L.push(`| Ortalama izlenen kısım | %${t.averageViewPercentage} |`);
    L.push(`| Abone | +${t.subscribersGained} / −${t.subscribersLost} |`);
    L.push(`| Beğeni · yorum · paylaşım | ${t.likes} · ${t.comments} · ${t.shares} |`);
    L.push('');
  }
  if (a.traffic.length) {
    const total = a.traffic.reduce((s, r) => s + r.views, 0) || 1;
    L.push('## Trafik kaynakları', '', '| Kaynak | İzlenme | Pay | İzlenme süresi (dk) |', '|---|---|---|---|');
    for (const r of a.traffic) L.push(`| ${TRAFFIC_LABELS[r.source] ?? r.source} | ${r.views} | ${pct(r.views / total)} | ${r.minutes} |`);
    L.push('');
  }
  if (a.retention.length && a.video_duration_s) {
    const d = a.video_duration_s;
    const rel = a.retention.filter((p) => p.relative !== null).map((p) => p.relative as number);
    L.push('## İzleyici tutma', '');
    L.push(`- 0:30'da izlemeye devam eden: ${pct(retentionAt(a.retention, 30 / d))}`);
    L.push(`- Ortada (${mmss(d / 2)}): ${pct(retentionAt(a.retention, 0.5))}`);
    L.push(`- Sonda: ${pct(retentionAt(a.retention, 1))}`);
    if (rel.length)
      L.push(`- Benzer uzunluktaki videolara göre (relativeRetentionPerformance, 0–1; 0.5 = orta): ortalama ${(rel.reduce((s, x) => s + x, 0) / rel.length).toFixed(2)}`);
    L.push('', 'audienceWatchRatio: o anı izleyenlerin toplam izlenmeye oranı; tekrar izlemede 1\'i geçebilir.', '');
  }
  if (a.scenes.length) {
    const worst = [...a.scenes].sort((x, y) => y.drop - x.drop).slice(0, 5);
    L.push('## En çok izleyici kaybedilen sahneler', '', '| Sahne | Zaman | Başta → sonda | Kayıp | Anlatım |', '|---|---|---|---|---|');
    for (const s of worst) L.push(`| ${s.id} | ${mmss(s.start)}–${mmss(s.end)} | ${pct(s.ret_start)} → ${pct(s.ret_end)} | ${pct(s.drop)} | ${s.text.replace(/\|/g, '/')} |`);
    L.push('', 'Tüm sahneler anlık görüntü JSON dosyasında (`scenes`).', '');
  }
  if (a.search_terms) {
    L.push('## Arama terimleri: hedeflenen ↔ gelen', '');
    const st = a.search_terms;
    if (!st.length) L.push('YouTube aramasından gelen terim satırı yok (az izlenme ya da veri işlenmedi).', '');
    else {
      L.push('| Gelen terim | İzlenme | İzlenme süresi (dk) |', '|---|---|---|');
      for (const s of st) L.push(`| \`${s.term.replace(/\|/g, '/')}\` | ${s.views} | ${s.minutes} |`);
      L.push('');
    }
    const ytSearch = a.traffic.find((r) => r.source === 'YT_SEARCH')?.views ?? 0;
    const shown = st.reduce((n, s) => n + s.views, 0);
    if (ytSearch > shown)
      L.push(`YouTube araması ${ytSearch} izlenme, terim satırları ${shown}: ${ytSearch - shown} izlenmenin terimi görünmüyor (en çok ${SEARCH_TERMS_MAX} satır; düşük hacimli terimler gizlenebilir [belirsiz]).`, '');
    if (a.keywords_targeted === undefined) {
      // eski anlık görüntü: karşılaştırma bilgisi yok
    } else if (a.keywords_targeted === null) L.push('`cs keywords` çalıştırılmamış; hedeflenen terimlerle karşılaştırma yok.', '');
    else {
      const c = compareSearchTerms(a.keywords_targeted, st);
      L.push(`Hedeflenen terimler: \`keywords/summary.json\` (${a.keywords_targeted.length} terim).`, '');
      L.push(`- **Hedeflenip gelen:** ${c.matched.map((m) => `\`${m.target}\` (${m.views}; ${m.terms.map((t) => `\`${t}\``).join(', ')})`).join(' · ') || '—'}`);
      L.push(`- **Hedeflenip gelmeyen:** ${c.missed.map((t) => `\`${t}\``).join(', ') || '—'}`);
      L.push(`- **Hedeflenmeden gelen:** ${c.unexpected.map((s) => `\`${s.term}\` (${s.views})`).join(', ') || '—'}`, '');
    }
  }
  L.push('## Burada olmayanlar', '', '- Gösterim sayısı ve küçük resim tıklama oranı (CTR): Analytics API vermiyor. Studio → Analitik → Erişim.');
  for (const n of a.notes) L.push(`- ${n}`);
  L.push('');
  return L.join('\n');
}

export async function analyticsRun(cfg: Config, id: string, env: YoutubeEnv, deps: AnalyticsDeps): Promise<number> {
  const s = loadState(cfg, id);
  if (!s.upload_id) fail(`${id}: yüklenmiş video yok (upload_id boş).`);
  if (!['published', 'uploaded_unlisted', 'scheduled', 'uploaded_private'].includes(s.publish_status))
    fail(`${id}: publish_status '${s.publish_status}' — analitik için video yüklenmiş olmalı.`);
  if (!looksLikeRefreshToken(env.YOUTUBE_REFRESH_TOKEN)) fail('YOUTUBE_REFRESH_TOKEN yok. Önce: npm run cs -- youtube auth');
  const now = deps.now?.() ?? new Date();
  const videoId = s.upload_id;

  const tok = await refreshAccessToken(env, deps.transport);
  if (!tok.scope.split(/\s+/).includes(ANALYTICS_SCOPE))
    fail('Analitik okuma izni yok (yt-analytics.readonly). Google Cloud → Data Access\'e ekle, sonra: npm run cs -- youtube auth');

  // Video süresi ve yayın zamanı (Data API, yalnız okuma).
  const v = await apiJson(deps.transport, tok.access_token, { method: 'GET', path: 'videos', params: { part: 'snippet,contentDetails', id: videoId } });
  const item = ((v.items as Record<string, any>[] | undefined) ?? [])[0];
  if (!item) fail(`Video ${videoId} YouTube'da bulunamadı (silinmiş ya da başka kanal).`);
  const publishedAt = String(item.snippet?.publishedAt ?? '');
  const duration = isoDuration(String(item.contentDetails?.duration ?? ''));
  // Analytics günleri kanal saat diliminde değil, tek bir takvime göre sayılır; bir gün geriden başlamak yayın gününü kaçırmaz.
  const start = ymd(new Date((publishedAt ? Date.parse(publishedAt) : now.getTime()) - 86400_000));
  const end = ymd(now);
  const base = { startDate: start, endDate: end, filters: `video==${videoId}` };
  const notes: string[] = [];

  const totalsR = rowsOf(await report(deps.transport, tok.access_token, { ...base, metrics: TOTAL_METRICS.join(',') }));
  const totalsRow = totalsR[0];
  const totals =
    totalsRow && Object.values(totalsRow).some((x) => typeof x === 'number' && x > 0)
      ? (Object.fromEntries(TOTAL_METRICS.map((m) => [m, Number(totalsRow[m] ?? 0)])) as Record<string, number>)
      : null;

  const daily = rowsOf(await report(deps.transport, tok.access_token, { ...base, metrics: 'views,estimatedMinutesWatched', dimensions: 'day', sort: 'day' })).map((r) => ({
    day: String(r.day),
    views: Number(r.views ?? 0),
    minutes: Number(r.estimatedMinutesWatched ?? 0),
  }));
  const traffic = rowsOf(
    await report(deps.transport, tok.access_token, { ...base, metrics: 'views,estimatedMinutesWatched', dimensions: 'insightTrafficSourceType', sort: '-views' }),
  ).map((r) => ({ source: String(r.insightTrafficSourceType), views: Number(r.views ?? 0), minutes: Number(r.estimatedMinutesWatched ?? 0) }));
  const retention = rowsOf(
    await report(deps.transport, tok.access_token, {
      ...base,
      metrics: 'audienceWatchRatio,relativeRetentionPerformance',
      dimensions: 'elapsedVideoTimeRatio',
      sort: 'elapsedVideoTimeRatio',
    }),
  )
    .map((r) => ({
      ratio: Number(r.elapsedVideoTimeRatio),
      watch: Number(r.audienceWatchRatio),
      relative: typeof r.relativeRetentionPerformance === 'number' ? r.relativeRetentionPerformance : null,
    }))
    .filter((p) => Number.isFinite(p.ratio) && Number.isFinite(p.watch));
  // Arama terimleri: bu rapor hata verirse diğerleri yine yazılır, hata nota düşer.
  let searchTerms: SearchTerm[] | undefined;
  try {
    searchTerms = rowsOf(
      await report(deps.transport, tok.access_token, {
        ...base,
        filters: `${base.filters};insightTrafficSourceType==YT_SEARCH`,
        metrics: 'views,estimatedMinutesWatched',
        dimensions: 'insightTrafficSourceDetail',
        sort: '-views',
        maxResults: String(SEARCH_TERMS_MAX),
      }),
    ).map((r) => ({ term: String(r.insightTrafficSourceDetail), views: Number(r.views ?? 0), minutes: Number(r.estimatedMinutesWatched ?? 0) }));
  } catch (e) {
    notes.push(`Arama terimleri çekilemedi: ${(e as Error).message.split('\n')[0]}`);
  }

  // Sahnelere eşleme: edit-plan.json + words.json (yerel; ağ yok).
  let scenes: SceneRetention[] = [];
  const dir = productionDir(cfg, s.channel, id);
  if (retention.length && duration) {
    const { plan, problems: pp } = loadEditPlan(dir);
    const { words, problems: wp } = loadWords(dir);
    if (plan && words && !pp.length && !wp.length) {
      const st = sceneTimings(plan, words.words);
      if (st.problems.length) notes.push(`Sahne eşlemesi yapılamadı: ${st.problems[0]}`);
      else {
        if (Math.abs(st.total - duration) > 2)
          notes.push(`Kurgu planı süresi (${mmss(st.total)}) YouTube süresinden (${mmss(duration)}) farklı; sahne zamanları yaklaşık.`);
        const texts = Object.fromEntries(
          plan.scenes.map((sc) => {
            const t = words.words.slice(sc.words[0], sc.words[1] + 1).map((w) => w.w).join(' ');
            return [sc.id, t.length > 90 ? `${t.slice(0, 87)}…` : t];
          }),
        );
        scenes = sceneRetention(st.timings, texts, retention, duration);
      }
    } else notes.push(`Sahne eşlemesi yapılamadı: ${[...pp, ...wp][0] ?? 'edit-plan.json / words.json yok'}`);
  } else if (!retention.length) notes.push('Tutma eğrisi henüz yok (az izlenme ya da veri işlenmedi).');

  let targeted: string[] | null = null;
  const kpath = join(dir, KEYWORDS_DIR, 'summary.json');
  if (existsSync(kpath)) {
    try {
      const k = JSON.parse(readFileSync(kpath, 'utf8')) as { targeted_terms?: unknown };
      if (Array.isArray(k.targeted_terms) && k.targeted_terms.every((t) => typeof t === 'string')) targeted = k.targeted_terms;
      else notes.push('keywords/summary.json geçersiz (targeted_terms yok); karşılaştırma yapılmadı.');
    } catch {
      notes.push('keywords/summary.json okunamadı; karşılaştırma yapılmadı.');
    }
  }

  const snap: AnalyticsSnapshot = {
    schema: ANALYTICS_SCHEMA,
    production: id,
    video_id: videoId,
    fetched_at: nowIso(now),
    published_at: publishedAt,
    range: { start, end },
    video_duration_s: duration,
    totals,
    daily,
    traffic,
    retention,
    scenes,
    notes,
    ...(searchTerms ? { search_terms: searchTerms, keywords_targeted: targeted } : {}),
  };
  const outDir = join(dir, 'analytics');
  const snapPath = join(outDir, `${istanbulDate(now)}.json`);
  writeJson(snapPath, snap);
  writeFileAtomic(join(outDir, 'report.md'), renderReport(snap));

  const s2 = loadState(cfg, id);
  addEvent(s2, 'analytics', totals ? `${totals.views} izlenme · ort. %${totals.averageViewPercentage}` : 'veri henüz yok');
  saveState(cfg, s2);

  deps.log(totals ? `OK   ${totals.views} izlenme · ${totals.estimatedMinutesWatched} dk · ort. izlenen %${totals.averageViewPercentage}` : 'Veri henüz yok (48–72 saat gecikme).');
  if (traffic.length) deps.log(`OK   trafik: ${traffic.slice(0, 3).map((r) => `${TRAFFIC_LABELS[r.source] ?? r.source} ${r.views}`).join(' · ')}`);
  if (scenes.length) deps.log(`OK   tutma eğrisi ${scenes.length} sahneye eşlendi`);
  if (searchTerms?.length) deps.log(`OK   arama terimleri: ${searchTerms.slice(0, 3).map((s) => `${s.term} ${s.views}`).join(' · ')}`);
  for (const n of notes) deps.log(`NOT  ${n}`);
  deps.log(`Yazıldı: analytics/${istanbulDate(now)}.json, analytics/report.md (YouTube'da hiçbir şey değiştirilmedi)`);
  return 0;
}
