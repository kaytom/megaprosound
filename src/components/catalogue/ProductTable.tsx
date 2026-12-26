import { Link } from 'react-router-dom';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types/api';
import { Media } from '../ui/Media';
import { ButtonLink } from '../ui/Button';
import { productIcon } from './ProductCard';
import s from './ProductTable.module.css';

export interface TableColumn {
  /** Spec label in the product data, e.g. "Power at 4 Ω" */
  spec: string;
  /** Column heading */
  label: string;
}

/** Specs like "3,600 W at 8 Ω · 5,000 W at 4 Ω" go on separate lines. */
function SpecValue({ value }: { value?: string }) {
  if (!value) return <span className={s.none}>—</span>;
  const parts = value.split(' · ');
  return (
    <>
      {parts.map((part, i) => (
        <span key={i} className={s.line}>
          {part}
        </span>
      ))}
    </>
  );
}

/**
 * Side-by-side comparison of products (used for power amplifiers).
 * A table on wide screens; each row becomes a card on phones.
 */
export function ProductTable({ products, columns }: { products: Product[]; columns: TableColumn[] }) {
  return (
    // Focusable, named region: on tablets the table scrolls sideways, and keyboard users must be able to scroll it
    <div className={s.wrap} role="region" aria-label="Comparison table (scrolls sideways on smaller screens)" tabIndex={0}>
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Model</th>
            {columns.map((c) => (
              <th key={c.spec} scope="col">
                {c.label}
              </th>
            ))}
            <th scope="col">Hire</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const href = `/equipment/${p.slug}`;
            const spec = (label: string) => p.specs.find((x) => x.label === label)?.value;
            return (
              <tr key={p.slug}>
                <th scope="row" className={s.model}>
                  <Link to={href} className={s.photo} tabIndex={-1} aria-hidden="true">
                    <Media image={p.image} icon={productIcon(p)} ratio="2 / 1" fit="contain" />
                  </Link>
                  <span className={s.modelText}>
                    <Link to={href} className={s.name}>
                      {p.name.replace(/ Power Amplifier$/, '')}
                    </Link>
                    <span className={s.summary}>{p.summary}</span>
                  </span>
                </th>
                {columns.map((c) => (
                  <td key={c.spec} data-label={c.label}>
                    <SpecValue value={spec(c.spec)} />
                  </td>
                ))}
                <td className={s.action} data-label="Hire">
                  <span className={s.price}>{p.dayRate == null ? 'Price on request' : `${formatPrice(p.dayRate)} / day`}</span>
                  <ButtonLink href={`/quote?item=${encodeURIComponent(p.name)}`} size="sm" aria-label={`Get a quote for ${p.name}`}>
                    Get a quote
                  </ButtonLink>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={s.note}>
        Manufacturer ratings, per channel unless stated. Not sure which amp suits your speakers? Ask for a quote and we'll match the
        system for you.
      </p>
    </div>
  );
}
