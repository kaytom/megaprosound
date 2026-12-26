import { Check } from 'lucide-react';
import { api } from '@/api/endpoints';
import { CtaBand } from '@/components/sections/CtaBand';
import { FeatureGrid } from '@/components/sections/FeatureGrid';
import { Media } from '@/components/ui/Media';
import { PageHeader } from '@/components/ui/PageHeader';
import { Section, SectionHeading } from '@/components/ui/Section';
import { ErrorState, PageLoader } from '@/components/ui/States';
import { usePhoneCta } from '@/context/SiteContext';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import p from './pages.module.css';

export default function AboutPage() {
  const page = useApi('page:about', (sig) => api.getPage('about', { signal: sig }));
  const home = useApi('home', (sig) => api.getHomePage({ signal: sig }));
  const phoneCta = usePhoneCta();
  usePageMeta('About Us', page.data?.intro);

  if (page.error) return <ErrorState error={page.error} onRetry={page.reload} />;
  if (!page.data) return <PageLoader />;
  const d = page.data;

  return (
    <>
      <PageHeader title={d.title} intro={d.intro} crumbs={[{ label: 'About' }]} image="/images/stock/header-about.webp" />
      <Section tone="paper">
        <div className={p.split}>
          <div className={p.prose}>
            {d.sections.map((sec) => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                {sec.body.map((para) => (
                  <p key={para.slice(0, 24)}>{para}</p>
                ))}
                {sec.bullets && (
                  <ul className={p.checks} style={{ paddingLeft: 0, marginTop: '1.25rem' }}>
                    {sec.bullets.map((b) => (
                      <li key={b}>
                        <Check size={18} aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
          {d.image && (
            <div className={`${p.sticky} ${p.aside}`}>
              <div className={p.rounded}>
                <Media image={d.image} icon="music" ratio="4 / 5" position="center 15%" fit="cover" />
              </div>
            </div>
          )}
        </div>
      </Section>
      {home.data && (
        <Section tone="dark" labelledBy="about-why">
          <SectionHeading eyebrow="How we work" title={home.data.whyUs.title} id="about-why" />
          <FeatureGrid items={home.data.whyUs.features} tone="dark" columns={4} />
        </Section>
      )}
      <CtaBand
        title="Let's make your event sound great"
        text="Tell us about it — we're happy to give advice, even if you're not ready to book."
        primaryCta={{ label: 'Request a quote', href: '/quote' }}
        secondaryCta={phoneCta}
      />
    </>
  );
}
