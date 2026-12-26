import { api } from '@/api/endpoints';
import { CtaBand } from '@/components/sections/CtaBand';
import { FaqList } from '@/components/sections/FaqList';
import { ServiceCard } from '@/components/sections/ServiceCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section, SectionHeading } from '@/components/ui/Section';
import { CardSkeletons, ErrorState } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import p from './pages.module.css';

export default function ServicesPage() {
  const services = useApi('services', (sig) => api.getServices({ signal: sig }));
  const faqs = useApi('faqs:events', (sig) => api.getFaqs('events', { signal: sig }));
  const phoneCta = usePhoneCta();
  usePageMeta('Services', 'Equipment hire and sales, sound system installation, live recording, event production and live band bookings.');

  return (
    <>
      <PageHeader
        title="Our services"
        intro="One team for the whole job — from a single speaker hire to a permanent church installation or a full event production with a live band."
        crumbs={[{ label: 'Services' }]}
        image="/images/stock/header-services.webp"
      />
      <Section tone="paper">
        {services.error ? (
          <ErrorState error={services.error} onRetry={services.reload} />
        ) : services.data ? (
          <>
          <h2 className="visually-hidden">Our services</h2>
          <ul className={p.cardGrid}>
            {services.data.map((sv) => (
              <li key={sv.slug}>
                <ServiceCard service={sv} />
              </li>
            ))}
          </ul>
          </>
        ) : (
          <CardSkeletons count={6} />
        )}
      </Section>
      {faqs.data && faqs.data.length > 0 && (
        <Section tone="white" narrow labelledBy="sfaq-title">
          <SectionHeading eyebrow="Good to know" title="Event questions" id="sfaq-title" />
          <FaqList faqs={faqs.data} />
        </Section>
      )}
      <CtaBand
        title="Planning something?"
        text="Share the date, venue and what's happening, and we'll recommend the right setup."
        primaryCta={{ label: 'Plan my event', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
