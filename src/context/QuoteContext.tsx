import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { QuoteLine } from '@/types/api';

// ─── Quote list ──────────────────────────────────────────────────────────────
// Visitors add equipment to a quote list while browsing, then send it from
// /quote. Stored in localStorage so it survives page reloads; storage errors
// (private browsing, blocked storage) fall back to memory only.

const STORAGE_KEY = 'mps.quote.v1';

function load(): QuoteLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(lines: QuoteLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* storage unavailable – keep in memory */
  }
}

interface QuoteContextValue {
  lines: QuoteLine[];
  count: number;
  has: (slug: string) => boolean;
  add: (line: Omit<QuoteLine, 'quantity'>, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  lastAdded: string | null;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<QuoteLine[]>(load);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  useEffect(() => save(lines), [lines]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(() => setLastAdded(null), 3200);
    return () => clearTimeout(t);
  }, [lastAdded]);

  const add = useCallback((line: Omit<QuoteLine, 'quantity'>, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.productSlug === line.productSlug);
      if (existing) {
        return prev.map((l) =>
          l.productSlug === line.productSlug ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l,
        );
      }
      return [...prev, { ...line, quantity }];
    });
    setLastAdded(line.name);
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.productSlug !== slug)
        : prev.map((l) => (l.productSlug === slug ? { ...l, quantity: Math.min(99, quantity) } : l)),
    );
  }, []);

  const remove = useCallback((slug: string) => {
    setLines((prev) => prev.filter((l) => l.productSlug !== slug));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<QuoteContextValue>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      has: (slug) => lines.some((l) => l.productSlug === slug),
      add,
      setQuantity,
      remove,
      clear,
      lastAdded,
    }),
    [lines, add, setQuantity, remove, clear, lastAdded],
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote must be used inside <QuoteProvider>');
  return ctx;
}
