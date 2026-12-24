// ─── HTTP client ─────────────────────────────────────────────────────────────
// Every request in the app goes through `request()`. In mock mode it is
// answered by the in-browser stub router (src/api/mock); in live mode it is a
// normal fetch to API_BASE_URL. Swapping to a real backend is a config change.

import { API_BASE_URL, API_MODE, MOCK_LATENCY_MS } from './config';
import { ApiError } from '@/types/api';

export type HttpMethod = 'GET' | 'POST';

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
}

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (ms <= 0) return resolve();
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

async function mockRequest<T>(path: string, opts: RequestOptions): Promise<T> {
  // Loaded lazily so the stub data can be split out of the main bundle and
  // dropped entirely once VITE_API_MODE=live.
  const { handleMockRequest } = await import('./mock/router');
  await wait(MOCK_LATENCY_MS, opts.signal);
  const res = handleMockRequest(opts.method ?? 'GET', path, opts.body);
  if (res.status >= 400) {
    throw new ApiError((res.body as { message?: string })?.message ?? 'Request failed', res.status);
  }
  // Return a deep copy so callers can never mutate the stub data
  return JSON.parse(JSON.stringify(res.body)) as T;
}

async function liveRequest<T>(path: string, opts: RequestOptions): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: opts.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
    credentials: 'same-origin',
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError(data?.message ?? `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  return API_MODE === 'live' ? liveRequest<T>(path, opts) : mockRequest<T>(path, opts);
}

/** Build a query string, skipping empty values. */
export function qs(params: Record<string, string | number | boolean | string[] | undefined>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === '' || v === false) return;
    if (Array.isArray(v)) {
      if (v.length) sp.set(k, v.join(','));
    } else {
      sp.set(k, String(v));
    }
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}
