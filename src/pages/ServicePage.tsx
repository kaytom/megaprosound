import { ArrowRight, Check } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { api } from '@/api/endpoints';
import { CtaBand } from '@/components/sections/CtaBand';
import { ServiceCard } from '@/components/sections/ServiceCard';
import { ButtonLink } from '@/components/ui/Button';
import { Media } from '@/components/ui/Media';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section, SectionHeading } from '@/components/ui/Section';
import { ErrorState, PageLoader } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import NotFoundPage from './NotFoundPage';
import p from './pages.module.css';

export default function ServicePage() {
  const { serviceSlug = '' } = useParams();
  const service = useApi(`service:${serviceSlug}`, (sig) => api.getService(serviceSlug, { signal: sig }));
  const all = useApi('services', (sig) => api.getServices({ signal: sig }));
  const phoneCta = usePhoneCta();
  const sv = service.data;
  usePageMeta(sv?.title, sv?.summary);

  if (service.error && (service.error as { status?: number }).status === 404) return <NotFoundPage />;
  if (service.error) return <ErrorState error={service.error} onRetry={service.reload} />;
  if (!sv) return <PageLoader />;

  const others = (all.data ?? []).filter((x) => x.slug !== sv.slug).slice(0, 3);

  return (
    <>
      <PageHeader title={sv.title} intro={sv.summary} image={sv.headerImage?.src ?? undefined} crumbs={[{ label: 'Services', href: '/services' }, { label: sv.title }]} />
      <Section tone="paper">
        <div className={p.split}>
          <div className={p.prose}>
            {sv.description.map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
            <div className={p.ctaRow}>
              <ButtonLink href={sv.cta.href} size="lg" iconRight={<ArrowRight aria-hidden="true" />}>
                {sv.cta.label}
              </ButtonLink>
              {phoneCta && (
                <ButtonLink href={phoneCta.href} size="lg" variant="secondary">
                  {phoneCta.label}
                </ButtonLink>
              )}
            </div>
          </div>
          <div className={`${p.sticky} ${p.aside}`}>
            <div className={p.rounded}>
              <Media image={sv.image} icon={sv.icon} ratio="4 / 5" label={sv.title} position="center 20%" />
            </div>
            <div className={p.panelDark}>
              <h2 className={p.panelTitle}>What you get</h2>
              <ul className={p.checks}>
                {sv.highlights.map((h) => (
                  <li key={h}>
                    <Check size={18} aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>
      {others.length > 0 && (
        <Section tone="white" labelledBy="more-services">
          <SectionHeading eyebrow="Also from us" title="Other services" id="more-services" />
          <ul className={p.cardGrid}>
            {others.map((o) => (
              <li key={o.slug}>
                <ServiceCard service={o} />
              </li>
            ))}
          </ul>
        </Section>
      )}
      <CtaBand
        title="Let's talk about your event"
        text="Tell us what you're planning and we'll come back with a recommendation and a clear quote."
        primaryCta={{ label: 'Request a quote', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
