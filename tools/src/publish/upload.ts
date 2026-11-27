/**
 * cs publish (aşama 22): --preview → yayın paketi; G5 geçerliyse private yükleme → doğrulama → küçük resim/altyazı/metadata →
 * G5 yeniden doğrulama → (hedef private değilse) yayına alma → doğrulama. CLAUDE.md "Yayın gizlilik kuralı" 1–8.
 *
 * Kaynaklar [resmi]: developers.google.com/youtube/v3/guides/using_resumable_upload_protocol, docs/videos/insert, docs/videos/update,
 * docs/videos/list, docs/thumbnails/set, docs/captions/insert, docs/captions/update.
 *
 * Gizlilik:
 * - videos.insert tek bir kapıdan geçer (guardedInsert): istek gövdesinde status.privacyStatus === 'private' değilse ağ çağrısı yapılmaz.
 * - Insert sonrası okunan durum private değilse video private'a çekilir (görünürlüğü yalnız azaltan tek otomatik düzeltme) ve durur.
 * - Yükleme oturum adresi (session URI) kimlik bilgisi gibidir: yalnız .cs-local journal'ında durur, hiçbir log ya da hata metnine yazılmaz.
 */
import { closeSync, existsSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gateValid } from '../checks.ts';
import { loadEditPlan, outputProfileName } from '../editplan.ts';
import { type Config, localDir, mediaProductionDir, productionDir, requireMediaDir } from '../paths.ts';
import { type PublishStatus, type State, addEvent, loadState, saveState } from '../state.ts';
import { CsError, fail, fileExists, nowIso, readJson, writeFileAtomic, writeJson } from '../util.ts';
import { markPublished } from '../vault.ts';
import { expectedHandle } from './commands.ts';
import { type YoutubeEnv, looksLikeRefreshToken } from './env.ts';
import { type HttpRequest, type HttpResponse, type Transport, parseJson } from './http.ts';
import { scheduleProblems, targetLabel } from './metadata.ts';
import { PACKAGE_FILE, type PublishPackage, type YtChannel, assemblePackage, codeOf, packageHash, renderPackageMd, verifyPackage } from './package.ts';
import { grantedAll, refreshAccessToken } from './oauth.ts';
import { API, UPLOAD_API, apiError, channelsMine, sameHandle } from './youtube.ts';
import type { PublishingMetadata } from './metadata.ts';

export const JOURNAL_SCHEMA = 'upload-journal/1';
/** Parça boyutu 256 KiB'nin katı olmalı (son parça hariç) [resmi, resumable upload]. */
export const CHUNK_UNIT = 256 * 1024;
export const DEFAULT_CHUNK = 128 * CHUNK_UNIT; // 32 MiB

export interface PublishDeps {
  transport: Transport;
  log: (line: string) => void;
  sleep?: (ms: number) => Promise<void>;
  now?: () => Date;
  chunkSize?: number;
  /** işleme bitişi için en çok kaç kez bakılır, aralık (ms) */
  pollTries?: number;
  pollMs?: number;
}

export interface Journal {
  schema: typeof JOURNAL_SCHEMA;
  production: string;
  video_sha256: string;
  bytes_total: number;
  /** kimlik bilgisi gibi: log/hata metnine yazılmaz */
  session_uri: string | null;
  bytes_confirmed: number;
  video_id: string | null;
  package_code: string | null;
  verified_private_at: string | null;
  metadata_applied_sha256: string | null;
  thumbnail_sha256: string | null;
  captions_sha256: string | null;
  caption_id: string | null;
  /** son yayına alma: uygulanan görünürlük + zaman */
  released: { privacy: string; publish_at: string | null; at: string; package_code: string } | null;
  events: { at: string; type: string; detail?: string }[];
}

export function journalPath(cfg: Config, production: string, videoSha: string): string {
  return localDir(cfg, 'uploads', production, `${videoSha}.json`);
}

function loadJournal(cfg: Config, pkg: PublishPackage): Journal {
  const p = journalPath(cfg, pkg.production, pkg.video.sha256);
  if (fileExists(p)) {
    const j = readJson<Journal>(p);
    if (j.schema !== JOURNAL_SCHEMA || j.video_sha256 !== pkg.video.sha256 || j.production !== pkg.production) fail('Yükleme journal\'ı beklenen biçimde değil; elle incelenmeli.');
    return j;
  }
  return {
    schema: JOURNAL_SCHEMA,
    production: pkg.production,
    video_sha256: pkg.video.sha256,
    bytes_total: pkg.video.bytes,
    session_uri: null,
    bytes_confirmed: 0,
    video_id: null,
    package_code: null,
    verified_private_at: null,
    metadata_applied_sha256: null,
    thumbnail_sha256: null,
    captions_sha256: null,
    caption_id: null,
    released: null,
    events: [],
  };
}

function saveJournal(cfg: Config, j: Journal): void {
  writeJson(journalPath(cfg, j.production, j.video_sha256), j);
}

function jEvent(j: Journal, type: string, detail?: string): void {
  j.events.push({ at: nowIso(), type, ...(detail ? { detail } : {}) });
}

// ---------------------------------------------------------------- yetkili çağrı katmanı

class Api {
  private token = '';
  private readonly env: YoutubeEnv;
  private readonly transport: Transport;
  constructor(env: YoutubeEnv, transport: Transport) {
    this.env = env;
    this.transport = transport;
  }

  async init(): Promise<void> {
    const tok = await refreshAccessToken(this.env, this.transport);
    const missing = grantedAll(tok.scope);
    if (missing.length) fail(`OAuth izni eksik: ${missing.join(', ')} → npm run cs -- youtube auth`);
    this.token = tok.access_token;
  }

  /** Ham çağrı; 401'de token bir kez yenilenir. Ağ hatası URL'siz yeniden atılır (oturum adresi sızmasın). */
  async raw(req: HttpRequest): Promise<HttpResponse> {
    for (let attempt = 0; ; attempt++) {
      let res: HttpResponse;
      try {
        res = await this.transport({ ...req, headers: { ...(req.headers ?? {}), Authorization: `Bearer ${this.token}` } });
      } catch (e) {
        if (e instanceof CsError && !(e instanceof NetworkError)) throw e;
        throw new NetworkError();
      }
      if (res.status === 401 && attempt === 0) {
        await this.init();
        continue;
      }
      return res;
    }
  }

  async json(method: 'GET' | 'POST' | 'PUT', path: string, params: Record<string, string>, body?: unknown, base = API): Promise<Record<string, any>> {
    const res = await this.raw({
      method,
      url: `${base}/${path}?${new URLSearchParams(params).toString()}`,
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json; charset=UTF-8' } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const j = parseJson(res.text);
    if (res.status !== 200 || !j) apiError(`${method} ${path}`, res.status, res.text);
    return j as Record<string, any>;
  }

  get transportFn(): Transport {
    return (req) => this.raw(req);
  }
}

export class NetworkError extends CsError {
  constructor() {
    super('ağ hatası (ayrıntı gizlendi: yükleme oturum adresi içerebilir)');
  }
}

// ---------------------------------------------------------------- insert kapısı

/** videos.insert isteği private değilse ağ çağrısı yapılmadan hata (kural 1). */
export function assertPrivateInsert(req: HttpRequest): void {
  const u = new URL(req.url);
  if (`${u.origin}${u.pathname}` !== `${UPLOAD_API}/videos`) fail('İzinsiz videos.insert adresi.');
  if (u.searchParams.get('uploadType') !== 'resumable') fail('videos.insert yalnız resumable yükleme ile yapılır.');
  const parts = (u.searchParams.get('part') ?? '').split(',');
  if (!parts.includes('status')) fail('videos.insert isteğinde part=status yok; privacyStatus açıkça gönderilmeli.');
  if (req.method !== 'POST' || typeof req.body !== 'string') fail('videos.insert gövdesi JSON metni olmalı.');
  const j = parseJson(req.body);
  const st = j?.status as Record<string, unknown> | undefined;
  if (!st || st.privacyStatus !== 'private') fail('videos.insert gövdesinde status.privacyStatus "private" değil; istek gönderilmedi.');
  if ('publishAt' in st) fail('videos.insert gövdesinde publishAt var; zamanlama yalnız yayına alma adımında.');
}

export async function guardedInsert(transport: Transport, req: HttpRequest): Promise<HttpResponse> {
  assertPrivateInsert(req);
  return transport(req);
}

// ---------------------------------------------------------------- yükleme

export function insertBody(meta: PublishingMetadata): Record<string, unknown> {
  return {
    snippet: snippetOf(meta),
    status: {
      privacyStatus: 'private',
      embeddable: meta.embeddable,
      license: meta.license,
      selfDeclaredMadeForKids: meta.self_declared_made_for_kids,
      containsSyntheticMedia: meta.contains_synthetic_media,
    },
  };
}

function snippetOf(meta: PublishingMetadata): Record<string, unknown> {
  return {
    title: meta.title,
    description: meta.description,
    tags: meta.tags,
    categoryId: meta.category_id,
    defaultLanguage: meta.default_language,
    defaultAudioLanguage: meta.default_audio_language,
  };
}

function readChunk(abs: string, offset: number, len: number): Uint8Array<ArrayBuffer> {
  const fd = openSync(abs, 'r');
  try {
    const b = new Uint8Array(len);
    let got = 0;
    while (got < len) {
      const n = readSync(fd, b, got, len - got, offset + got);
      if (n === 0) break;
      got += n;
    }
    if (got !== len) fail('Video dosyası okunurken boyut değişti.');
    return b;
  } finally {
    closeSync(fd);
  }
}

/** 308 yanıtındaki "Range: bytes=0-N" → sonraki bayt (N+1); başlık yoksa 0. */
export function nextByte(res: HttpResponse): number {
  const m = /bytes=0-(\d+)/.exec(res.headers.range ?? '');
  return m ? Number(m[1]) + 1 : 0;
}

function videoFrom(res: HttpResponse): string {
  const j = parseJson(res.text);
  const id = typeof j?.id === 'string' ? j.id : '';
  if (!id) fail('Yükleme tamamlandı ama yanıtta video kimliği yok; YouTube Studio\'da kontrol edilmeli.');
  return id;
}

async function startSession(api: Api, meta: PublishingMetadata, bytes: number): Promise<string> {
  const req: HttpRequest = {
    method: 'POST',
    url: `${UPLOAD_API}/videos?${new URLSearchParams({ uploadType: 'resumable', part: 'snippet,status' }).toString()}`,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(bytes),
      'X-Upload-Content-Type': 'video/mp4',
    },
    body: JSON.stringify(insertBody(meta)),
  };
  const res = await guardedInsert(api.transportFn, req);
  const loc = res.headers.location;
  if (res.status !== 200 || !loc) apiError('videos.insert (oturum)', res.status, res.text);
  return loc;
}

async function withRetry(deps: PublishDeps, what: () => Promise<HttpResponse>): Promise<HttpResponse | null> {
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  for (let i = 0; i < 5; i++) {
    try {
      const res = await what();
      if (![500, 502, 503, 504].includes(res.status)) return res;
    } catch (e) {
      if (!(e instanceof NetworkError)) throw e;
    }
    await sleep(1000 * 2 ** i);
  }
  return null;
}

/** Oturum durumunu sorar: tamamlandıysa video kimliği, sürüyorsa sonraki bayt, süresi dolduysa 'expired'. */
async function querySession(api: Api, deps: PublishDeps, uri: string, total: number): Promise<{ done: string } | { next: number } | 'expired'> {
  const res = await withRetry(deps, () => api.raw({ method: 'PUT', url: uri, headers: { 'Content-Range': `bytes */${total}` }, body: new Uint8Array(0) }));
  if (!res) fail('Yükleme oturumu sorgulanamadı (sunucu hatası); video private kalır. cs publish yeniden çalıştırılabilir.');
  if (res.status === 200 || res.status === 201) return { done: videoFrom(res) };
  if (res.status === 308) return { next: nextByte(res) };
  if (res.status === 404 || res.status === 410) return 'expired';
  return apiError('yükleme oturumu sorgusu', res.status, res.text);
}

async function uploadVideo(cfg: Config, api: Api, deps: PublishDeps, j: Journal, abs: string, meta: PublishingMetadata): Promise<string> {
  const total = j.bytes_total;
  const chunk = deps.chunkSize ?? DEFAULT_CHUNK;
  if (chunk <= 0 || chunk % CHUNK_UNIT !== 0) fail(`Parça boyutu 256 KiB'nin katı olmalı: ${chunk}`);
  let offset = 0;
  if (j.session_uri) {
    const st = await querySession(api, deps, j.session_uri, total);
    if (st === 'expired') {
      deps.log('Önceki yükleme oturumunun süresi dolmuş; yeni oturum açılıyor.');
      j.session_uri = null;
    } else if ('done' in st) return st.done;
    else offset = st.next;
  }
  let restarts = 0;
  for (;;) {
    if (!j.session_uri) {
      j.session_uri = await startSession(api, meta, total);
      j.bytes_confirmed = 0;
      offset = 0;
      jEvent(j, 'session', 'yeni yükleme oturumu (private)');
      saveJournal(cfg, j);
    }
    while (offset < total) {
      const len = Math.min(chunk, total - offset);
      const body = readChunk(abs, offset, len);
      const uri = j.session_uri;
      const range = `bytes ${offset}-${offset + len - 1}/${total}`;
      let res = await withRetry(deps, () => api.raw({ method: 'PUT', url: uri, headers: { 'Content-Type': 'video/mp4', 'Content-Range': range }, body }));
      if (!res) {
        const st = await querySession(api, deps, uri, total);
        if (st === 'expired') res = { status: 404, headers: {}, text: '' };
        else if ('done' in st) return st.done;
        else {
          offset = st.next;
          continue;
        }
      }
      if (res.status === 200 || res.status === 201) return videoFrom(res);
      if (res.status === 308) {
        offset = nextByte(res);
        j.bytes_confirmed = offset;
        saveJournal(cfg, j);
        deps.log(`yükleniyor: ${Math.floor((offset / total) * 100)}% (${offset}/${total} bayt)`);
        continue;
      }
      if (res.status === 404 || res.status === 410) {
        if (++restarts > 2) fail('Yükleme oturumu tekrar tekrar düştü; video private kalır. Daha sonra yeniden dene.');
        deps.log('Yükleme oturumu düştü; baştan yeni oturum açılıyor.');
        j.session_uri = null;
        break;
      }
      apiError('video parçası', res.status, res.text);
    }
    if (j.session_uri && offset >= total) {
      // Son parça 308 döndüyse sunucu tamamlanmayı henüz bildirmedi: sor.
      const st = await querySession(api, deps, j.session_uri, total);
      if (st !== 'expired' && 'done' in st) return st.done;
      fail('Tüm baytlar gönderildi ama YouTube yüklemeyi tamamlanmış göstermiyor; video private kalır. Yeniden çalıştırınca oturum sorgulanır.');
    }
  }
}

// ---------------------------------------------------------------- okuma, doğrulama, düzeltme

interface VideoRead {
  id: string;
  snippet: Record<string, any>;
  status: Record<string, any>;
  processingDetails: Record<string, any>;
}

async function readVideo(api: Api, id: string): Promise<VideoRead> {
  const j = await api.json('GET', 'videos', { part: 'snippet,status,processingDetails', id });
  const v = (j.items as Record<string, any>[] | undefined)?.[0];
  if (!v) fail(`Video ${id} okunamadı (videos.list boş). Silinmiş olabilir; journal elle incelenmeli.`);
  return { id, snippet: v.snippet ?? {}, status: v.status ?? {}, processingDetails: v.processingDetails ?? {} };
}

const WRITABLE_STATUS = ['privacyStatus', 'embeddable', 'license', 'publicStatsViewable', 'selfDeclaredMadeForKids', 'containsSyntheticMedia'] as const;

/** videos.update part=status gönderilmeyen alanları siler (kural 3): mevcut yazılabilir alanların tamamı + yeni gizlilik. */
export function fullStatus(current: Record<string, any>, privacy: string, publishAt: string | null): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of WRITABLE_STATUS) if (current[k] !== undefined) out[k] = current[k];
  out.privacyStatus = privacy;
  if (publishAt) out.publishAt = publishAt;
  return out;
}

async function updateStatus(api: Api, id: string, status: Record<string, unknown>): Promise<void> {
  await api.json('PUT', 'videos', { part: 'status' }, { id, status });
}

/** Görünürlüğü yalnız azaltan tek otomatik düzeltme (kural 7). publishAt de silinir. */
async function pullBackPrivate(api: Api, deps: PublishDeps, v: VideoRead): Promise<boolean> {
  try {
    await updateStatus(api, v.id, fullStatus(v.status, 'private', null));
    const again = await readVideo(api, v.id);
    const ok = again.status.privacyStatus === 'private' && !again.status.publishAt;
    deps.log(ok ? `Video ${v.id} private'a çekildi ve doğrulandı.` : `UYARI: video ${v.id} private'a çekilemedi; YouTube Studio'da hemen elle private yap.`);
    return ok;
  } catch (e) {
    deps.log(`UYARI: video ${v.id} private'a çekilemedi (${(e as Error).message}); YouTube Studio'da hemen elle private yap.`);
    return false;
  }
}

const norm = (s: unknown) => String(s ?? '').replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();

export function snippetDiff(read: Record<string, any>, meta: PublishingMetadata): string[] {
  const d: string[] = [];
  if (norm(read.title) !== norm(meta.title)) d.push('başlık');
  if (norm(read.description) !== norm(meta.description)) d.push('açıklama');
  // YouTube etiketleri alfabetik sırayla saklar ve döndürür: sıra değil küme karşılaştırılır.
  const sorted = (t: unknown) => JSON.stringify([...((t as string[] | undefined) ?? [])].sort());
  if (sorted(read.tags) !== sorted(meta.tags)) d.push('etiketler');
  if (String(read.categoryId ?? '') !== meta.category_id) d.push('kategori');
  if (String(read.defaultLanguage ?? '') !== meta.default_language) d.push('dil');
  if (String(read.defaultAudioLanguage ?? '') !== meta.default_audio_language) d.push('ses dili');
  return d;
}

function statusDiff(st: Record<string, any>, meta: PublishingMetadata): string[] {
  const d: string[] = [];
  if (st.embeddable !== meta.embeddable) d.push('embeddable');
  if (st.license !== meta.license) d.push('license');
  if (st.selfDeclaredMadeForKids !== undefined && st.selfDeclaredMadeForKids !== meta.self_declared_made_for_kids) d.push('selfDeclaredMadeForKids');
  if (st.containsSyntheticMedia !== undefined && st.containsSyntheticMedia !== meta.contains_synthetic_media) d.push('containsSyntheticMedia');
  return d;
}

async function applyMetadata(api: Api, deps: PublishDeps, j: Journal, v: VideoRead, meta: PublishingMetadata, metaSha: string): Promise<VideoRead> {
  let cur = v;
  const sd = snippetDiff(cur.snippet, meta);
  if (sd.length) {
    deps.log(`metadata farkı (${sd.join(', ')}); snippet güncelleniyor`);
    await api.json('PUT', 'videos', { part: 'snippet' }, { id: v.id, snippet: snippetOf(meta) });
    cur = await readVideo(api, v.id);
    const again = snippetDiff(cur.snippet, meta);
    if (again.length) fail(`Metadata geri okununca hâlâ farklı: ${again.join(', ')}. Video private kalır.`);
  }
  const td = statusDiff(cur.status, meta);
  if (td.length) {
    if (cur.status.privacyStatus !== 'private') fail('Durum alanları düzeltilecekti ama video private değil; durdu.');
    deps.log(`durum alanı farkı (${td.join(', ')}); private korunarak güncelleniyor`);
    await updateStatus(api, v.id, {
      ...fullStatus(cur.status, 'private', null),
      embeddable: meta.embeddable,
      license: meta.license,
      selfDeclaredMadeForKids: meta.self_declared_made_for_kids,
      containsSyntheticMedia: meta.contains_synthetic_media,
    });
    cur = await readVideo(api, v.id);
    const again = statusDiff(cur.status, meta);
    if (again.length || cur.status.privacyStatus !== 'private') fail(`Durum alanları geri okununca farklı: ${again.join(', ') || 'gizlilik'}. Video private kalır.`);
  }
  j.metadata_applied_sha256 = metaSha;
  deps.log('OK   metadata uygulandı ve geri okundu (başlık, açıklama, etiketler, kategori, diller, lisans, yerleştirme, çocuk/sentetik beyanı)');
  return cur;
}

async function applyThumbnail(api: Api, deps: PublishDeps, j: Journal, videoId: string, abs: string, pkg: PublishPackage): Promise<void> {
  if (j.thumbnail_sha256 === pkg.thumbnail.sha256) return deps.log('OK   küçük resim daha önce uygulanmış (aynı sha256)');
  const res = await api.raw({
    method: 'POST',
    url: `${UPLOAD_API}/thumbnails/set?${new URLSearchParams({ videoId, uploadType: 'media' }).toString()}`,
    headers: { 'Content-Type': 'image/jpeg' },
    body: readChunk(abs, 0, pkg.thumbnail.bytes),
  });
  const r = parseJson(res.text);
  if (res.status !== 200 || !r) apiError('thumbnails.set', res.status, res.text);
  j.thumbnail_sha256 = pkg.thumbnail.sha256;
  deps.log('OK   küçük resim yüklendi (thumbnails.set 200). Görselin içeriği API\'den geri okunamaz [belirsiz]; Studio\'da bakılmalı.');
}

function multipart(meta: unknown, file: Uint8Array, boundary: string): Uint8Array<ArrayBuffer> {
  const enc = new TextEncoder();
  const head = enc.encode(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`);
  const tail = enc.encode(`\r\n--${boundary}--\r\n`);
  const out = new Uint8Array(head.length + file.length + tail.length);
  out.set(head, 0);
  out.set(file, head.length);
  out.set(tail, head.length + file.length);
  return out;
}

async function applyCaptions(api: Api, deps: PublishDeps, j: Journal, videoId: string, abs: string, pkg: PublishPackage): Promise<void> {
  if (j.captions_sha256 === pkg.captions.sha256 && j.caption_id) return deps.log('OK   altyazı daha önce yüklenmiş (aynı sha256)');
  const list = await api.json('GET', 'captions', { part: 'snippet', videoId });
  const items = (list.items as Record<string, any>[] | undefined) ?? [];
  const existing = items.find((c) => c.snippet?.language === pkg.captions.language && c.snippet?.name === pkg.captions.name && c.snippet?.trackKind !== 'asr');
  const boundary = `cs-${pkg.captions.sha256.slice(0, 16)}`;
  const file = readChunk(abs, 0, statSync(abs).size);
  const resource = existing
    ? { id: existing.id, snippet: { isDraft: false } }
    : { snippet: { videoId, language: pkg.captions.language, name: pkg.captions.name, isDraft: false } };
  const res = await api.raw({
    method: existing ? 'PUT' : 'POST',
    url: `${UPLOAD_API}/captions?${new URLSearchParams({ uploadType: 'multipart', part: 'snippet' }).toString()}`,
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body: multipart(resource, file, boundary),
  });
  const r = parseJson(res.text);
  if (res.status !== 200 || !r || typeof r.id !== 'string') apiError(existing ? 'captions.update' : 'captions.insert', res.status, res.text);
  j.caption_id = r.id as string;
  j.captions_sha256 = pkg.captions.sha256;
  const again = await api.json('GET', 'captions', { part: 'snippet', videoId });
  const found = ((again.items as Record<string, any>[] | undefined) ?? []).some((c) => c.id === r.id && c.snippet?.language === pkg.captions.language);
  if (!found) fail('Altyazı yüklendi ama captions.list içinde görünmüyor; video private kalır.');
  deps.log(`OK   altyazı ${existing ? 'güncellendi' : 'eklendi'} ve listede doğrulandı (${pkg.captions.language} · ${pkg.captions.name})`);
}

// ---------------------------------------------------------------- yardımcılar

function setPublishStatus(cfg: Config, id: string, status: PublishStatus, detail: string, uploadId?: string | null): void {
  const s = loadState(cfg, id);
  s.publish_status = status;
  if (uploadId !== undefined) s.upload_id = uploadId;
  addEvent(s, 'publish', `${status} · ${detail}`);
  saveState(cfg, s);
}

async function verifyChannel(api: Api, deps: PublishDeps, cfg: Config, s: State, want?: YtChannel): Promise<YtChannel> {
  const chans = await channelsMine(api.transportFn, '-');
  if (chans.length !== 1) fail(`OAuth hesabında ${chans.length} kanal görünüyor; tam olarak 1 olmalı. Durdu.`);
  const c = chans[0]!;
  const handle = expectedHandle(cfg, s.channel);
  if (!handle) fail(`channels/${s.channel}/brand-tokens.json içinde channel.handle yok; hedef kanal doğrulanamaz.`);
  if (!sameHandle(c.customUrl, handle)) fail(`OAuth kanalı (${c.title} · ${c.customUrl || 'handle yok'}) ${handle} değil. Durdu; yanlış hesapla yetkilendirilmiş.`);
  if (want && c.id !== want.id) fail(`OAuth kanalı (${c.id}) paketteki kanal (${want.id}) değil. Durdu.`);
  deps.log(`OK   kanal: ${c.title} · ${c.id} · ${c.customUrl}`);
  return { id: c.id, title: c.title, handle: c.customUrl };
}

function requireRefreshToken(env: YoutubeEnv): void {
  if (!looksLikeRefreshToken(env.YOUTUBE_REFRESH_TOKEN)) fail('YOUTUBE_REFRESH_TOKEN yok ya da yer tutucu. Önce: npm run cs -- youtube auth');
}

// ---------------------------------------------------------------- --preview

export async function publishPreview(cfg: Config, id: string, env: YoutubeEnv, deps: PublishDeps): Promise<number> {
  const s = loadState(cfg, id);
  if (s.stage !== 22) fail(`cs publish yalnız aşama 22'de (PUBLISHING) çalışır; şu an aşama ${s.stage}.`);
  const now = deps.now?.() ?? new Date();
  // Önce yerel denetimler (ağsız).
  const local = assemblePackage(cfg, s, { id: '-', title: '-', handle: '-' }, now);
  if (local.problems.length) {
    deps.log(`Yayın paketi hazırlanamadı:\n  - ${local.problems.join('\n  - ')}`);
    return 1;
  }
  requireRefreshToken(env);
  const api = new Api(env, deps.transport);
  await api.init();
  const yt = await verifyChannel(api, deps, cfg, s);
  const { pkg, meta, problems } = assemblePackage(cfg, s, yt, now);
  if (!pkg || !meta) {
    deps.log(`Yayın paketi hazırlanamadı:\n  - ${problems.join('\n  - ')}`);
    return 1;
  }
  const abs = join(productionDir(cfg, s.channel, s.id), PACKAGE_FILE);
  writeFileAtomic(abs, renderPackageMd(pkg, meta));
  const code = codeOf(packageHash(pkg));
  const g5 = gateValid(cfg, s, 'G5');
  deps.log(`OK   ${PACKAGE_FILE} yazıldı · hedef: ${targetLabel(meta).label}`);
  deps.log(`PAKET KODU: ${code}`);
  if (g5.ok) deps.log('G5 bu paket için zaten geçerli.');
  else deps.log(`G5'i yalnız kullanıcı verir, kendi terminalinde: npm run cs -- gate approve G5 ${code}`);
  return 0;
}

// ---------------------------------------------------------------- yükleme + yayına alma

/** G5'i ağdan önce denetler. Geçersizse hiçbir ağ çağrısı yapılmaz. */
export function requireG5(cfg: Config, s: State, now: Date): ReturnType<typeof verifyPackage> {
  if (s.stage !== 22) fail(`cs publish yalnız aşama 22'de (PUBLISHING) çalışır; şu an aşama ${s.stage}.`);
  const g = gateValid(cfg, s, 'G5');
  if (!g.ok) fail(`G5 geçerli değil; yükleme yapılmaz. Yalnız cs publish ${s.id} --preview çalışır.\n  - ${g.problems.join('\n  - ')}`);
  const v = verifyPackage(cfg, s, now);
  const rec = s.gates.G5!;
  if (rec.files[v.pkg.video.file] !== v.pkg.video.sha256) fail('G5 kaydındaki video hash\'i paketle eşleşmiyor.');
  if (!String(rec.note ?? '').includes(v.code)) fail(`G5 kaydı paket ${v.code} için verilmemiş.`);
  return v;
}

/**
 * İşleme tamamlanana kadar videos.list ile bekler (kural 2c). Hata durumunda durur; deneme sınırı dolarsa null
 * (video private kalır; cs publish yeniden çalışınca journal'dan devam eder).
 */
async function waitProcessed(api: Api, deps: PublishDeps, videoId: string, id: string): Promise<VideoRead | null> {
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const tries = deps.pollTries ?? 20;
  for (let i = 0; ; i++) {
    const p = await readVideo(api, videoId);
    const ps = String(p.processingDetails.processingStatus ?? '');
    const us = String(p.status.uploadStatus ?? '');
    if (ps === 'failed' || us === 'failed' || us === 'rejected' || us === 'deleted') fail(`YouTube işleme hatası (uploadStatus ${us}, processingStatus ${ps}); video private kalır.`);
    if (ps === 'succeeded' && us === 'processed') return p;
    if (i + 1 >= tries) {
      deps.log(`İşleme henüz bitmedi (uploadStatus ${us || '?'}, processingStatus ${ps || '?'}). Video private kalır; biraz sonra cs publish ${id} yeniden çalışınca kalan adımlar sürer.`);
      return null;
    }
    await sleep(deps.pollMs ?? 30_000);
  }
}

/** Dikey çıktı profili (Short) mi: edit-plan.json output.profile. */
function isVerticalShort(dir: string): boolean {
  const ep = loadEditPlan(dir);
  return outputProfileName(ep.plan) === 'vertical-1080x1920';
}

export async function publishRun(cfg: Config, id: string, env: YoutubeEnv, deps: PublishDeps): Promise<number> {
  const now = () => deps.now?.() ?? new Date();
  const s0 = loadState(cfg, id);
  const v0 = requireG5(cfg, s0, now());
  requireRefreshToken(env);
  const { pkg, meta } = v0;
  const media = mediaProductionDir(requireMediaDir(cfg), s0.channel, s0.id);
  const dir = productionDir(cfg, s0.channel, s0.id);
  const videoAbs = join(media, pkg.video.file.slice(6));
  const thumbAbs = join(media, pkg.thumbnail.file.slice(6));
  const capAbs = join(dir, pkg.captions.file);
  if (!existsSync(videoAbs) || statSync(videoAbs).size !== pkg.video.bytes) fail('Video dosyası paketle eşleşmiyor.');

  const j = loadJournal(cfg, pkg);
  j.package_code = v0.code;
  const api = new Api(env, deps.transport);
  await api.init();
  await verifyChannel(api, deps, cfg, s0, pkg.youtube_channel);

  // 1) private yükleme (journal'da video varsa atlanır)
  if (!j.video_id) {
    setPublishStatus(cfg, id, 'uploading', `paket ${v0.code}`);
    try {
      j.video_id = await uploadVideo(cfg, api, deps, j, videoAbs, meta);
    } catch (e) {
      saveJournal(cfg, j);
      setPublishStatus(cfg, id, 'upload_failed', (e as Error).message.slice(0, 200));
      throw e;
    }
    j.session_uri = null;
    j.bytes_confirmed = j.bytes_total;
    jEvent(j, 'uploaded', j.video_id);
    saveJournal(cfg, j);
    deps.log(`OK   yükleme tamamlandı: video ${j.video_id}`);
  } else deps.log(`journal: video ${j.video_id} daha önce yüklenmiş (aynı sha256); yükleme atlanıyor`);

  const videoId = j.video_id;
  try {
    // 2) gerçek durumu doğrula (kural 5, 7)
    let v = await readVideo(api, videoId);
    const released = j.released;
    const expectPrivacy = released ? released.privacy : 'private';
    if (v.status.privacyStatus !== expectPrivacy || (!released && v.status.publishAt)) {
      jEvent(j, 'privacy-mismatch', `${String(v.status.privacyStatus)} (beklenen ${expectPrivacy})`);
      saveJournal(cfg, j);
      await pullBackPrivate(api, deps, v);
      j.released = null;
      saveJournal(cfg, j);
      setPublishStatus(cfg, id, 'uploaded_private', `gizlilik beklenmedikti (${String(v.status.privacyStatus)}); private'a çekildi`, videoId);
      fail(`Video ${videoId} gizliliği ${String(v.status.privacyStatus)} okundu (beklenen ${expectPrivacy}). Private'a çekildi; durdu.`);
    }
    if (!released) {
      j.verified_private_at = nowIso();
      setPublishStatus(cfg, id, 'uploaded_private', `video ${videoId} private doğrulandı`, videoId);
      deps.log(`OK   gizlilik: private (videos.list ile doğrulandı) · uploadStatus ${String(v.status.uploadStatus ?? '?')}`);
    }

    // 3) metadata, küçük resim, altyazı
    v = await applyMetadata(api, deps, j, v, meta, pkg.metadata.sha256);
    saveJournal(cfg, j);
    // Shorts: küçük resim yalnız işleme bittikten sonra uygulanır; önce çağrılırsa uygulanmayabilir
    // [resmi, thumbnails.set, son güncelleme 2026-11-12: "call this method only after the video has finished processing"].
    if (isVerticalShort(dir) && j.thumbnail_sha256 !== pkg.thumbnail.sha256) {
      deps.log('Short: küçük resim için işlemenin bitmesi bekleniyor (thumbnails.set yalnız processingStatus succeeded sonrası).');
      const p = await waitProcessed(api, deps, videoId, id);
      if (!p) return 3;
    }
    await applyThumbnail(api, deps, j, videoId, thumbAbs, pkg);
    saveJournal(cfg, j);
    await applyCaptions(api, deps, j, videoId, capAbs, pkg);
    saveJournal(cfg, j);

    // 4) hedef
    const target = { privacy: pkg.target.publish_at ? 'private' : pkg.target.privacy, publish_at: pkg.target.publish_at };
    const cur = { privacy: String(v.status.privacyStatus), publish_at: v.status.publishAt ? new Date(v.status.publishAt).toISOString().replace(/\.000Z$/, 'Z') : null };
    if (cur.privacy === target.privacy && cur.publish_at === target.publish_at) {
      const st = targetLabel(meta).status;
      setPublishStatus(cfg, id, st, `hedef zaten uygulanmış (${targetLabel(meta).label})`, videoId);
      deps.log(`Bitti. Video ${videoId} · ${targetLabel(meta).label} · https://studio.youtube.com/video/${videoId}/edit`);
      if (st === 'published') markPublishedUnlessDerived(cfg, id, videoId, deps.log);
      return 0;
    }

    // 5) yayına alma (kural 2): G5 ve paket hemen önce yeniden doğrulanır
    const s1 = loadState(cfg, id);
    if (s1.fixture) fail('FIXTURE prodüksiyon: yayına alma adımı kapalı. Video private kalır.');
    const v1 = requireG5(cfg, s1, now());
    if (v1.sha !== v0.sha) fail('Yayın paketi çalışma sırasında değişti; video private kalır.');
    if (j.video_sha256 !== s1.gates.G5!.files[pkg.video.file]) fail('Yüklenen dosyanın sha256\'sı G5 ile eşleşmiyor; video private kalır.');
    if (j.metadata_applied_sha256 !== pkg.metadata.sha256 || j.thumbnail_sha256 !== pkg.thumbnail.sha256 || j.captions_sha256 !== pkg.captions.sha256)
      fail('Metadata / küçük resim / altyazı bu paketle uygulanmamış; video private kalır.');

    // işleme tamamlandı mı (kural 2c)
    const processed = await waitProcessed(api, deps, videoId, id);
    if (!processed) return 3;
    v = processed;
    if (v.status.privacyStatus !== 'private' && !j.released) fail('Yayına alma öncesi video private değil; durdu.');
    const sp = scheduleProblems(target.publish_at, now());
    if (sp.length) fail(`${sp.join('; ')}. Video private kalır.`);

    const want = fullStatus(v.status, target.privacy, target.publish_at);
    await updateStatus(api, videoId, want);
    const after = await readVideo(api, videoId);
    const gotAt = after.status.publishAt ? new Date(after.status.publishAt).toISOString().replace(/\.000Z$/, 'Z') : null;
    const mism: string[] = [];
    if (after.status.privacyStatus !== target.privacy) mism.push(`gizlilik ${String(after.status.privacyStatus)}`);
    if (gotAt !== target.publish_at) mism.push(`publishAt ${gotAt ?? 'yok'}`);
    for (const k of WRITABLE_STATUS) if (k !== 'privacyStatus' && want[k] !== undefined && after.status[k] !== want[k]) mism.push(k);
    if (mism.length) {
      jEvent(j, 'release-mismatch', mism.join(', '));
      saveJournal(cfg, j);
      await pullBackPrivate(api, deps, after);
      setPublishStatus(cfg, id, 'uploaded_private', `yayına alma doğrulanamadı (${mism.join(', ')}); private'a çekildi`, videoId);
      fail(`Yayına alma geri okununca farklı: ${mism.join(', ')}. Video private'a çekildi.`);
    }
    j.released = { privacy: target.privacy, publish_at: target.publish_at, at: nowIso(), package_code: v1.code };
    jEvent(j, 'released', `${target.privacy}${target.publish_at ? ` @ ${target.publish_at}` : ''}`);
    saveJournal(cfg, j);
    const st = targetLabel(meta).status;
    setPublishStatus(cfg, id, st, `${targetLabel(meta).label} · paket ${v1.code}`, videoId);
    if (st === 'published') markPublishedUnlessDerived(cfg, id, videoId, deps.log);
    deps.log(`OK   yayına alındı ve doğrulandı: ${targetLabel(meta).label}`);
    deps.log(`Bitti. https://www.youtube.com/watch?v=${videoId}`);
    return 0;
  } catch (e) {
    saveJournal(cfg, j);
    throw e;
  }
}

/** Türetilmiş prodüksiyonun (açık karar 25) vault fikri yoktur; fikir notu ebeveyndedir, Short'u EP not eder. */
function markPublishedUnlessDerived(cfg: Config, id: string, videoId: string, log: (m: string) => void): void {
  const s = loadState(cfg, id);
  if (s.parent) {
    log(`Türetilmiş prodüksiyon (${s.parent.id}): vault fikir durumu değişmez; Short ${videoId} ebeveynin notuna EP tarafından eklenir.`);
    return;
  }
  markPublished(cfg, id, videoId);
}
