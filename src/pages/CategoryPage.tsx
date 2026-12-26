import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '@/api/endpoints';
import { Catalogue } from '@/components/catalogue/Catalogue';
import { CtaBand } from '@/components/sections/CtaBand';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { ErrorState, PageLoader } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import NotFoundPage from './NotFoundPage';

export default function CategoryPage() {
  const { categorySlug = '' } = useParams();
  const { data: category, error, reload } = useApi(`category:${categorySlug}`, (sig) => api.getCategory(categorySlug, { signal: sig }));
  const phoneCta = usePhoneCta();
  const [params] = useSearchParams();
  // A filter tab (e.g. Power Amplifiers) gets its own page title
  const sub = category?.subcategories.find((sc) => sc.slug === params.get('sub'));
  usePageMeta(category ? `${sub ? `${sub.name} – ` : ''}${category.name} Hire` : undefined, category?.summary);

  if (error && (error as { status?: number }).status === 404) return <NotFoundPage />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!category) return <PageLoader />;

  return (
    <>
      <PageHeader
        title={`${category.name} hire`}
        intro={category.description}
        crumbs={[{ label: 'Hire', href: '/hire' }, { label: category.name }]}
        image={category.image.src ?? undefined}
      />
      <Section tone="paper">
        <Catalogue
          availability="hire"
          categorySlug={category.slug}
          chipParam="subcategory"
          chipLabel={`Filter ${category.name}`}
          chips={category.subcategories.map((sc) => ({
            value: sc.slug,
            label: sc.name,
            columns: sc.layout === 'table' ? sc.columns : undefined,
          }))}
        />
      </Section>
      <CtaBand
        title="Need it delivered and set up?"
        text="Email or call us about your event and we'll put the right package together."
        primaryCta={{ label: 'Get a quote', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
