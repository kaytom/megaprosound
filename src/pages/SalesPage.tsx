import { Check } from 'lucide-react';
import { api } from '@/api/endpoints';
import { Catalogue } from '@/components/catalogue/Catalogue';
import { CtaBand } from '@/components/sections/CtaBand';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import s from './SalesPage.module.css';

const PROMISES = ['New and carefully maintained ex-hire stock', 'Tested and set up before collection', 'Optional delivery, installation and training'];

export default function SalesPage() {
  const { data: categories } = useApi('categories', (sig) => api.getCategories({ signal: sig }));
  const phoneCta = usePhoneCta();
  usePageMeta('Equipment Sales', 'Buy new and ex-hire PA speakers, mixers, microphones, instruments and accessories, with advice and optional installation.');

  return (
    <>
      <PageHeader
        title="Kit for sale"
        intro="New and ex-hire audio equipment, instruments and accessories — chosen and checked by working engineers, with installation available."
        crumbs={[{ label: 'Sales' }]}
        image="/images/stock/header-sales.webp"
      >
        <ul className={s.promises}>
          {PROMISES.map((t) => (
            <li key={t}>
              <Check size={18} aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
      </PageHeader>
      <Section tone="paper">
        <Catalogue
          availability="sale"
          chipParam="category"
          chipLabel="Filter by category"
          chips={(categories ?? []).map((c) => ({ value: c.slug, label: c.name }))}
        />
      </Section>
      <CtaBand
        title="Looking for something specific?"
        text="We can source most professional audio brands. Tell us what you need and your budget."
        primaryCta={{ label: 'Request a quote', href: '/quote?topic=sales' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
