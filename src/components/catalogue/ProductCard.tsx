import { Link } from 'react-router-dom';
import { formatPrice } from '@/lib/format';
import type { IconName, Product } from '@/types/api';
import { Media } from '../ui/Media';
import { ButtonLink } from '../ui/Button';
import s from './ProductCard.module.css';

const CATEGORY_ICON: Record<string, IconName> = {
  'sound-equipment': 'speaker',
  'musical-instruments': 'piano',
  'lighting-effects': 'lightbulb',
};

const SUB_ICON: Record<string, IconName> = {
  microphones: 'mic',
  'mixing-desks': 'sliders',
  'digital-mixers': 'sliders',
  'analogue-mixers': 'sliders',
  'drums-percussion': 'drum',
  'guitars-bass': 'guitar',
  'brass-woodwind': 'music',
  'dj-playback': 'disc',
  'stage-monitors': 'headphones',
  'lighting-control': 'sliders',
  'power-amplifiers': 'zap',
};

export function productIcon(p: Pick<Product, 'categorySlug' | 'subcategorySlug'>): IconName {
  return SUB_ICON[p.subcategorySlug] ?? CATEGORY_ICON[p.categorySlug] ?? 'package';
}

export function ProductCard({ product, mode = 'hire' }: { product: Product; mode?: 'hire' | 'sale' }) {
  const href = `/equipment/${product.slug}`;
  const forSale = product.availability.includes('sale');
  const forHire = product.availability.includes('hire');

  return (
    <article className={s.card}>
      <Link to={href} className={s.mediaLink} tabIndex={-1} aria-hidden="true">
        <Media image={product.image} icon={productIcon(product)} ratio="4 / 3" />
        <span className={s.badges}>
          {forHire && <span className={s.badge}>Hire</span>}
          {forSale && <span className={`${s.badge} ${s.sale}`}>For sale</span>}
        </span>
      </Link>
      <div className={s.body}>
        <h3 className={s.title}>
          <Link to={href} className={s.titleLink}>
            {product.name}
          </Link>
        </h3>
        <p className={s.summary}>{product.summary}</p>
        <div className={s.foot}>
          <p className={s.price}>
            {mode === 'sale' && forSale ? (
              <>
                <strong>{formatPrice(product.salePrice)}</strong>
                {product.condition && <span className={s.unit}>{product.condition === 'ex-hire' ? 'Ex-hire' : product.condition === 'new' ? 'New' : 'Used'}</span>}
              </>
            ) : forHire && product.dayRate == null ? (
              <strong>Price on request</strong>
            ) : forHire ? (
              <>
                <span className={s.unit}>From</span>
                <strong>{formatPrice(product.dayRate)}</strong>
                <span className={s.unit}>/ day</span>
              </>
            ) : (
              <strong>{formatPrice(product.salePrice)}</strong>
            )}
          </p>
          <ButtonLink href={`/quote?item=${encodeURIComponent(product.name)}`} size="sm" aria-label={`Get a quote for ${product.name}`}>
            Get a quote
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
