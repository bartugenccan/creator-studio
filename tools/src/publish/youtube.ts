/**
 * YouTube Data API v3 — ortak çağrı katmanı ve okuma çağrıları. Yükleme ve yayına alma: upload.ts.
 * Kaynak [resmi, developers.google.com/youtube/v3/docs/channels/list, videoCategories/list].
 */
import { fail } from '../util.ts';
import { type Transport, parseJson } from './http.ts';

export const API = 'https://www.googleapis.com/youtube/v3';

export const UPLOAD_API = 'https://www.googleapis.com/upload/youtube/v3';

/** Hata yanıtından yalnız neden + ileti (URL, başlık ve gövde yazılmaz: oturum adresi ve token içerebilir). */
export function apiError(what: string, status: number, text: string): never {
  const j = parseJson(text);
  const err = j?.error as { message?: string; errors?: { reason?: string }[] } | undefined;
  const reason = err?.errors?.[0]?.reason ?? `HTTP ${status}`;
  if (reason === 'accessNotConfigured' || reason === 'SERVICE_DISABLED')
    fail('YouTube Data API v3 bu Google Cloud projesinde etkin değil. Console → APIs & Services → Library → "YouTube Data API v3" → Enable.');
  if (reason === 'quotaExceeded') fail('YouTube API günlük kotası doldu.');
  const msg = typeof err?.message === 'string' ? err.message.replace(/https?:\/\/\S+/g, '<url>').slice(0, 300) : '';
  fail(`YouTube API ${what} başarısız: ${reason}${msg ? ` — ${msg}` : ''}`);
}

/** JSON API çağrısı (GET/PUT/POST). Başarı = 200; gövde JSON nesnesi değilse hata. */
export async function apiJson(
  transport: Transport,
  accessToken: string,
  req: { method: 'GET' | 'POST' | 'PUT'; path: string; params: Record<string, string>; body?: unknown; base?: string },
): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' };
  if (req.body !== undefined) headers['Content-Type'] = 'application/json; charset=UTF-8';
  const res = await transport({
    method: req.method,
    url: `${req.base ?? API}/${req.path}?${new URLSearchParams(req.params).toString()}`,
    headers,
    ...(req.body !== undefined ? { body: JSON.stringify(req.body) } : {}),
  });
  const j = parseJson(res.text);
  if (res.status !== 200 || !j) apiError(`${req.method} ${req.path}`, res.status, res.text);
  return j;
}

function get(transport: Transport, accessToken: string, path: string, params: Record<string, string>): Promise<Record<string, unknown>> {
  return apiJson(transport, accessToken, { method: 'GET', path, params });
}

export interface ChannelInfo {
  id: string;
  title: string;
  customUrl: string;
  privacyStatus: string;
  isLinked: boolean | null;
  longUploadsStatus: string;
}

/** Yetkili hesabın kanalı (mine=true). */
export async function channelsMine(transport: Transport, accessToken: string): Promise<ChannelInfo[]> {
  const j = await get(transport, accessToken, 'channels', { part: 'id,snippet,status', mine: 'true', maxResults: '5' });
  const items = (j.items as Record<string, any>[] | undefined) ?? [];
  return items.map((c) => ({
    id: String(c.id),
    title: String(c.snippet?.title ?? ''),
    customUrl: String(c.snippet?.customUrl ?? ''),
    privacyStatus: String(c.status?.privacyStatus ?? ''),
    isLinked: typeof c.status?.isLinked === 'boolean' ? c.status.isLinked : null,
    longUploadsStatus: String(c.status?.longUploadsStatus ?? ''),
  }));
}

/** Kategori kimliğinin bölgede atanabilir olup olmadığı (Gaming = 20). */
export async function videoCategory(transport: Transport, accessToken: string, id: string): Promise<{ id: string; title: string; assignable: boolean } | null> {
  const j = await get(transport, accessToken, 'videoCategories', { part: 'snippet', id });
  const c = ((j.items as Record<string, any>[] | undefined) ?? [])[0];
  if (!c) return null;
  return { id: String(c.id), title: String(c.snippet?.title ?? ''), assignable: c.snippet?.assignable === true };
}

export function sameHandle(customUrl: string, handle: string): boolean {
  const norm = (s: string) => s.trim().toLowerCase().replace(/^@/, '');
  return norm(customUrl) === norm(handle);
}
