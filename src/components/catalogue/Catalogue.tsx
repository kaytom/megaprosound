import { PackageOpen, Search, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/api/endpoints';
import { useApi } from '@/hooks/useApi';
import { cx } from '@/lib/format';
import type { Availability } from '@/types/api';
import { Button, ButtonLink } from '../ui/Button';
import { CardSkeletons, EmptyState, ErrorState } from '../ui/States';
import { ProductGrid } from './ProductGrid';
import { ProductTable, type TableColumn } from './ProductTable';
import s from './Catalogue.module.css';

interface Chip {
  value: string;
  label: string;
  /** When set, this chip's products are shown as a comparison table */
  columns?: TableColumn[];
}

/**
 * Searchable, filterable product list. Filters live in the URL
 * (?q=…&f=…) so results can be shared, bookmarked and survive "back".
 */
export function Catalogue({
  availability,
  categorySlug,
  chips,
  chipParam,
  chipLabel,
}: {
  availability: Availability;
  /** Fixed category, e.g. on /hire/sound-equipment */
  categorySlug?: string;
  /** Filter chips (subcategories on a category page, categories on /hire) */
  chips: Chip[];
  /** Which query field the chips set: 'subcategory' or 'category' */
  chipParam: 'subcategory' | 'category';
  chipLabel: string;
}) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const chip = params.get(chipParam === 'subcategory' ? 'sub' : 'cat') ?? '';
  const [term, setTerm] = useState(q);
  const searchId = useId();

  useEffect(() => setTerm(q), [q]);

  // Debounce typing into the URL
  useEffect(() => {
    if (term === q) return;
    const t = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (term.trim()) next.set('q', term.trim());
      else next.delete('q');
      setParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(t);
  }, [term, q, params, setParams]);

  const setChip = (value: string) => {
    const next = new URLSearchParams(params);
    const key = chipParam === 'subcategory' ? 'sub' : 'cat';
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const query = {
    availability,
    category: chipParam === 'category' ? chip || undefined : categorySlug,
    subcategory: chipParam === 'subcategory' ? chip || undefined : undefined,
    q: q || undefined,
  };
  const key = `products:${JSON.stringify(query)}`;
  const { data, loading, error, reload } = useApi(key, (signal) => api.getProducts(query, { signal }));

  const activeColumns = chips.find((c) => c.value === chip)?.columns;

  const clearAll = () => {
    setTerm('');
    setParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className={s.wrap}>
      <div className={s.toolbar}>
        <div className={s.search}>
          <label htmlFor={searchId} className="visually-hidden">
            Search equipment
          </label>
          <Search size={20} aria-hidden="true" className={s.searchIcon} />
          <input
            id={searchId}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            placeholder="Search e.g. wireless mic, keyboard, subwoofer"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            autoComplete="off"
          />
          {term && (
            <button type="button" className={s.clear} onClick={() => setTerm('')} aria-label="Clear search">
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        {chips.length > 0 && (
          <div className={s.chips} role="group" aria-label={chipLabel}>
            <button type="button" className={cx(s.chip, !chip && s.chipOn)} aria-pressed={!chip} onClick={() => setChip('')}>
              All
            </button>
            {chips.map((c) => (
              <button
                key={c.value}
                type="button"
                className={cx(s.chip, chip === c.value && s.chipOn)}
                aria-pressed={chip === c.value}
                onClick={() => setChip(chip === c.value ? '' : c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <h2 className="visually-hidden">{availability === 'sale' ? 'Equipment for sale' : 'Equipment to hire'}</h2>
      <p className={s.count} aria-live="polite">
        {loading ? 'Loading equipment…' : data ? `${data.total} item${data.total === 1 ? '' : 's'}` : ''}
      </p>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading || !data ? (
        <CardSkeletons count={6} />
      ) : data.items.length === 0 && !q && !chip ? (
        // Nothing in stock at all (not a filter problem)
        availability === 'sale' ? (
          <EmptyState title="No equipment for sale at the moment" icon={PackageOpen}>
            <p>
              Our sales stock changes regularly as new and ex-hire equipment becomes available. We can also source most
              professional audio brands — tell us what you're looking for and we'll come back to you with options and prices.
            </p>
            <div className={s.emptyActions}>
              <ButtonLink href="/quote?topic=sales" variant="dark">
                Tell us what you need
              </ButtonLink>
              <ButtonLink href="/hire" variant="secondary">
                Browse hire equipment
              </ButtonLink>
            </div>
          </EmptyState>
        ) : (
          <EmptyState title="No equipment listed here yet" icon={PackageOpen}>
            <p>We're updating this range. Tell us about your event and we'll recommend and quote the right kit.</p>
            <ButtonLink href="/quote" variant="dark">
              Request a quote
            </ButtonLink>
          </EmptyState>
        )
      ) : data.items.length === 0 ? (
        <EmptyState title="Nothing matches that search">
          <p>Try a different word or clear the filters — or ask us, we may have it in stock.</p>
          <Button variant="dark" onClick={clearAll}>
            Clear filters
          </Button>
        </EmptyState>
      ) : activeColumns ? (
        <ProductTable products={data.items} columns={activeColumns} />
      ) : (
        <ProductGrid products={data.items} mode={availability} />
      )}
    </div>
  );
}
