import { api } from '@/api/endpoints';
import { Gallery } from '@/components/gallery/Gallery';
import { CtaBand } from '@/components/sections/CtaBand';
import { InstagramBand } from '@/components/sections/InstagramBand';
import { Testimonials } from '@/components/sections/Testimonials';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section } from '@/components/ui/Section';
import { CardSkeletons, EmptyState, ErrorState } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function WorkPage() {
  const gallery = useApi('gallery', (sig) => api.getGallery({ signal: sig }));
  const phoneCta = usePhoneCta();
  usePageMeta('Events Gallery', 'Photos from weddings, church events, concerts, corporate events and installations by Mega Prosound.');

  return (
    <>
      <PageHeader
        title="Events gallery"
        intro="Photos from recent weddings, church events, concerts and installations — and the sound and lighting behind them."
        crumbs={[{ label: 'Events Gallery' }]}
        image="/images/gallery/img-3697-2.webp"
      />
      <Section tone="darker">
        {gallery.error ? (
          <ErrorState error={gallery.error} onRetry={gallery.reload} />
        ) : !gallery.data ? (
          <CardSkeletons count={6} />
        ) : gallery.data.length === 0 ? (
          <EmptyState title="Photos coming soon">
            <p>We're putting together photos from our recent events. Check back shortly.</p>
          </EmptyState>
        ) : (
          <Gallery photos={gallery.data} />
        )}
        <InstagramBand text="We post photos and videos from our latest events, set-ups and live performances." />
      </Section>
      <Testimonials />
      <CtaBand
        title="Your event could be next"
        text="Tell us about it and we'll show you how we'd approach it."
        primaryCta={{ label: 'Request a quote', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
