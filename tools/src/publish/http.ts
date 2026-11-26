/** Ağ katmanı: tek bir enjekte edilebilir transport. Testler sahte transport kullanır; gerçek çağrı yalnız fetchTransport'tadır. */

export interface HttpRequest {
  method: 'GET' | 'POST' | 'PUT';
  url: string;
  headers?: Record<string, string>;
  body?: string | Uint8Array<ArrayBuffer>;
}

export interface HttpResponse {
  status: number;
  /** küçük harfli başlık adları */
  headers: Record<string, string>;
  text: string;
}

export type Transport = (req: HttpRequest) => Promise<HttpResponse>;

export const fetchTransport: Transport = async (req) => {
  const headers = { ...(req.headers ?? {}) };
  // Content-Length'i fetch gövdeden kendisi hesaplar.
  for (const k of Object.keys(headers)) if (k.toLowerCase() === 'content-length') delete headers[k];
  const res = await fetch(req.url, { method: req.method, headers, body: req.body, redirect: 'manual' });
  const out: Record<string, string> = {};
  res.headers.forEach((v, k) => {
    out[k.toLowerCase()] = v;
  });
  return { status: res.status, headers: out, text: await res.text() };
};

export function form(data: Record<string, string>): string {
  return new URLSearchParams(data).toString();
}

export function parseJson(text: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(text) as unknown;
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
