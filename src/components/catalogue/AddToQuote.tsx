import { Check, Plus } from 'lucide-react';
import { useQuote } from '@/context/QuoteContext';
import type { Product } from '@/types/api';
import { Button } from '../ui/Button';

export function AddToQuote({
  product,
  size = 'md',
  block,
  quantity = 1,
}: {
  product: Pick<Product, 'slug' | 'name'>;
  size?: 'sm' | 'md' | 'lg';
  block?: boolean;
  quantity?: number;
}) {
  const { has, add } = useQuote();
  const inList = has(product.slug);
  return (
    <Button
      size={size}
      block={block}
      variant={inList ? 'dark' : 'primary'}
      iconLeft={inList ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
      onClick={() => add({ productSlug: product.slug, name: product.name }, quantity)}
      aria-label={inList ? `Add another ${product.name} to quote` : `Add ${product.name} to quote`}
    >
      {inList ? 'Added — add another' : 'Add to quote'}
    </Button>
  );
}
