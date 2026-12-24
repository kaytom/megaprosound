import type { Product } from '@/types/api';
import { ProductCard } from './ProductCard';
import s from './ProductGrid.module.css';

export function ProductGrid({ products, mode }: { products: Product[]; mode?: 'hire' | 'sale' }) {
  return (
    <ul className={s.grid}>
      {products.map((p) => (
        <li key={p.slug}>
          <ProductCard product={p} mode={mode} />
        </li>
      ))}
    </ul>
  );
}
