import { api } from '@/api/endpoints';
import { Catalogue } from '@/components/catalogue/Catalogue';
import { CategoryCard } from '@/components/catalogue/CategoryCard';
import { CtaBand } from '@/components/sections/CtaBand';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section, SectionHeading } from '@/components/ui/Section';
import { CardSkeletons } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import p from './pages.module.css';

export default function HirePage() {
  const { data: categories } = useApi('categories', (sig) => api.getCategories({ signal: sig }));
  const phoneCta = usePhoneCta();
  usePageMeta('Equipment Hire', 'Hire PA systems, mixing desks, microphones, musical instruments and lighting, with delivery and set-up across the UK.');

  return (
    <>
      <PageHeader
        title="Equipment hire"
        intro="Professional sound, instruments and lighting — for a night, a weekend or a whole season. Collect it yourself or let us deliver, set up and run it."
        crumbs={[{ label: 'Hire' }]}
        image="/images/stock/header-hire.webp"
      />
      <Section tone="darker" labelledBy="cat-title">
        <SectionHeading eyebrow="Browse by category" title="Our hire range" id="cat-title" />
        {categories ? (
          <ul className={p.cardGrid}>
            {categories.map((c, i) => (
              <li key={c.slug}>
                <CategoryCard category={c} index={i} />
              </li>
            ))}
          </ul>
        ) : (
          <CardSkeletons count={5} />
        )}
      </Section>
      <Section tone="paper" labelledBy="all-title">
        <SectionHeading eyebrow="Search" title="All hire equipment" id="all-title" />
        <Catalogue
          availability="hire"
          chipParam="category"
          chipLabel="Filter by category"
          chips={(categories ?? []).map((c) => ({ value: c.slug, label: c.name }))}
        />
      </Section>
      <CtaBand
        title="Not sure what you need?"
        text="Tell us about the venue and the event and we'll put the right system together for you."
        primaryCta={{ label: 'Ask for a recommendation', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
