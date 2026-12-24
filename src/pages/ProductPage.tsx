import { Check, Minus, Phone, Plus, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/api/endpoints';
import { AddToQuote } from '@/components/catalogue/AddToQuote';
import { productIcon } from '@/components/catalogue/ProductCard';
import { ProductGrid } from '@/components/catalogue/ProductGrid';
import { ButtonLink } from '@/components/ui/Button';
import { Media } from '@/components/ui/Media';
import { Breadcrumbs } from '@/components/ui/PageHeader';
import { Section, SectionHeading } from '@/components/ui/Section';
import { ErrorState, PageLoader } from '@/components/ui/States';
import { useSite } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import { formatPrice } from '@/lib/format';
import NotFoundPage from './NotFoundPage';
import s from './ProductPage.module.css';

export default function ProductPage() {
  const { productSlug = '' } = useParams();
  const { site } = useSite();
  const [qty, setQty] = useState(1);
  useEffect(() => setQty(1), [productSlug]);
  const product = useApi(`product:${productSlug}`, (sig) => api.getProduct(productSlug, { signal: sig }));
  const p = product.data;
  const category = useApi(p ? `category:${p.categorySlug}` : null, (sig) => api.getCategory(p!.categorySlug, { signal: sig }));
  const relatedQuery = p ? { category: p.categorySlug, availability: p.availability[0] } : undefined;
  const related = useApi(relatedQuery ? `products:${JSON.stringify(relatedQuery)}` : null, (sig) => api.getProducts(relatedQuery, { signal: sig }));
  usePageMeta(p?.name, p?.summary);

  if (product.error && (product.error as { status?: number }).status === 404) return <NotFoundPage />;
  if (product.error) return <ErrorState error={product.error} onRetry={product.reload} />;
  if (!p) return <PageLoader />;

  const forHire = p.availability.includes('hire');
  const forSale = p.availability.includes('sale');
  const sub = category.data?.subcategories.find((x) => x.slug === p.subcategorySlug);
  const others = (related.data?.items ?? []).filter((x) => x.slug !== p.slug).slice(0, 3);

  return (
    <>
      <Section tone="paper" className={s.top}>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            forHire ? { label: 'Hire', href: '/hire' } : { label: 'Sales', href: '/sales' },
            ...(category.data ? [{ label: category.data.name, href: `/hire/${category.data.slug}` }] : []),
            { label: p.name },
          ]}
        />
        <div className={s.layout}>
          <div className={s.gallery}>
            <Media image={p.image} icon={productIcon(p)} ratio="1 / 1" label={sub?.name} priority />
            {p.image.src && p.image.credit && <p className={s.credit}>Photo: {p.image.credit}</p>}
          </div>

          <div className={s.info}>
            <div className={s.tags}>
              {forHire && <span className={s.tag}>Available to hire</span>}
              {forSale && <span className={`${s.tag} ${s.saleTag}`}>For sale{p.condition ? ` · ${p.condition === 'ex-hire' ? 'ex-hire' : p.condition}` : ''}</span>}
              {!p.inStock && <span className={s.out}>Check availability</span>}
            </div>
            <h1 className={s.title}>{p.name}</h1>
            <p className={s.summary}>{p.summary}</p>

            <dl className={s.prices}>
              {forHire && (
                <>
                  <div>
                    <dt>Per day</dt>
                    <dd>{formatPrice(p.dayRate)}</dd>
                  </div>
                  <div>
                    <dt>Weekend</dt>
                    <dd>{formatPrice(p.weekendRate)}</dd>
                  </div>
                </>
              )}
              {forSale && (
                <div>
                  <dt>Buy</dt>
                  <dd>{formatPrice(p.salePrice)}</dd>
                </div>
              )}
            </dl>
            <p className={s.vat}>Prices exclude VAT, delivery and crew. Your quote will confirm the total.</p>

            <div className={s.buy}>
              <div className={s.qty} role="group" aria-label="Quantity">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={qty <= 1}>
                  <Minus size={18} aria-hidden="true" />
                </button>
                <output aria-live="polite">{qty}</output>
                <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Increase quantity">
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
              <AddToQuote product={p} quantity={qty} size="lg" />
            </div>
            {site && (
              <ButtonLink href={`tel:${site.phone.e164}`} variant="link" iconLeft={<Phone aria-hidden="true" />}>
                Questions? Call {site.phone.display}
              </ButtonLink>
            )}
            <p className={s.delivery}>
              <Truck size={20} aria-hidden="true" /> Collection, delivery or full set-up with an engineer.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <div className={s.details}>
          <div>
            <h2 className={s.h2}>About this item</h2>
            <p className={s.desc}>{p.description}</p>
            {p.includes.length > 0 && (
              <>
                <h3 className={s.h3}>Included</h3>
                <ul className={s.includes}>
                  {p.includes.map((i) => (
                    <li key={i}>
                      <Check size={18} aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          {p.specs.length > 0 && (
            <div>
              <h2 className={s.h2}>Specifications</h2>
              <table className={s.specs}>
                <tbody>
                  {p.specs.map((sp) => (
                    <tr key={sp.label}>
                      <th scope="row">{sp.label}</th>
                      <td>{sp.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Section>

      {others.length > 0 && (
        <Section tone="paper" labelledBy="related-title">
          <SectionHeading eyebrow="You might also need" title={`More ${category.data?.name.toLowerCase() ?? 'equipment'}`} id="related-title" />
          <ProductGrid products={others} />
        </Section>
      )}
    </>
  );
}
