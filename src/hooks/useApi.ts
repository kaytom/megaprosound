import { useCallback, useEffect, useRef, useState } from 'react';

// ─── useApi ──────────────────────────────────────────────────────────────────
// Small data-fetching hook with an in-memory cache, de-duplication of
// identical in-flight requests and a `reload` function. Enough for a
// content site; swap for TanStack Query if the app later needs mutations, background refresh or pagination.

type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

interface State<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
}

const cache = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

export function clearApiCache() {
  cache.clear();
}

export function useApi<T>(key: string | null, fetcher: Fetcher<T>) {
  const cached = key ? (cache.get(key) as T | undefined) : undefined;
  const [state, setState] = useState<State<T>>({
    data: cached,
    error: undefined,
    loading: key !== null && cached === undefined,
  });
  const [nonce, setNonce] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (key === null) {
      setState({ data: undefined, error: undefined, loading: false });
      return;
    }
    const hit = cache.get(key) as T | undefined;
    if (hit !== undefined && nonce === 0) {
      setState({ data: hit, error: undefined, loading: false });
      return;
    }
    let active = true;
    setState({ data: undefined, error: undefined, loading: true });

    // Shared requests are not aborted when one subscriber unmounts; results
    // are simply ignored by components that have gone away.
    let p = inflight.get(key) as Promise<T> | undefined;
    if (!p) {
      p = fetcherRef.current(new AbortController().signal);
      inflight.set(key, p);
      p.finally(() => inflight.delete(key)).catch(() => undefined);
    }
    p.then(
      (data) => {
        cache.set(key, data);
        if (active) setState({ data, error: undefined, loading: false });
      },
      (error: Error) => {
        if (active) setState({ data: undefined, error, loading: false });
      },
    );
    return () => {
      active = false;
    };
  }, [key, nonce]);

  const reload = useCallback(() => {
    if (key) cache.delete(key);
    setNonce((n) => n + 1);
  }, [key]);

  return { ...state, reload };
}
