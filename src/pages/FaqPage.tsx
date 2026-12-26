import { api } from '@/api/endpoints';
import { CtaBand } from '@/components/sections/CtaBand';
import { FaqList } from '@/components/sections/FaqList';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { ErrorState, PageLoader } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function FaqPage() {
  const faqs = useApi('faqs:all', (sig) => api.getFaqs(undefined, { signal: sig }));
  const phoneCta = usePhoneCta();
  usePageMeta('FAQs', 'Answers to common questions about hiring, buying and installing sound equipment with Mega Prosound.');

  return (
    <>
      <PageHeader title="Frequently asked questions" intro="Quick answers about hiring, buying and event services." image="/images/stock/header-faqs.webp" crumbs={[{ label: 'FAQs' }]} />
      <Section tone="white" narrow>
        {faqs.error ? <ErrorState error={faqs.error} onRetry={faqs.reload} /> : faqs.data ? <FaqList faqs={faqs.data} /> : <PageLoader />}
      </Section>
      <CtaBand
        title="Still have a question?"
        text="Call or send us a message — we're happy to help."
        primaryCta={{ label: 'Request a quote', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
