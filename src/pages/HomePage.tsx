import { ArrowRight, Check } from 'lucide-react';
import { api } from '@/api/endpoints';
import { CategoryCard } from '@/components/catalogue/CategoryCard';
import { ProductGrid } from '@/components/catalogue/ProductGrid';
import { CtaBand } from '@/components/sections/CtaBand';
import { EventTypeGrid } from '@/components/sections/EventTypeGrid';
import { FeatureGrid } from '@/components/sections/FeatureGrid';
import { Hero } from '@/components/sections/Hero';
import { Marquee } from '@/components/sections/Marquee';
import { ProcessSteps } from '@/components/sections/ProcessSteps';
import { ServiceCard } from '@/components/sections/ServiceCard';
import { Testimonials } from '@/components/sections/Testimonials';
import { ButtonLink } from '@/components/ui/Button';
import { Media } from '@/components/ui/Media';
import { Section, SectionHeading } from '@/components/ui/Section';
import { CardSkeletons, ErrorState, PageLoader } from '@/components/ui/States';
import { useApi } from '@/hooks/useApi';
import { usePageMeta } from '@/hooks/usePageMeta';
import s from './HomePage.module.css';

export default function HomePage() {
  const home = useApi('home', (sig) => api.getHomePage({ signal: sig }));
  const categories = useApi('categories', (sig) => api.getCategories({ signal: sig }));
  const services = useApi('services', (sig) => api.getServices({ signal: sig }));
  const featuredSlugs = home.data?.featuredProductSlugs;
  const featured = useApi(featuredSlugs ? `products:featured:${featuredSlugs.join(',')}` : null, (sig) =>
    api.getProducts({ slugs: featuredSlugs }, { signal: sig }),
  );

  usePageMeta(
    'Mega Prosound',
    'Sound and musical equipment hire, sales, installation and live recording across the UK. Delivered, set up and run by working musicians and engineers.',
    '/',
  );

  if (home.error) return <ErrorState error={home.error} onRetry={home.reload} />;
  if (!home.data) return <PageLoader />;
  const h = home.data;
  const featuredCats = (categories.data ?? []).filter((c) => h.featuredCategorySlugs.includes(c.slug));

  return (
    <>
      <Hero hero={h.hero} />
      <Marquee items={h.marquee} />

      {/* Intro */}
      <Section tone="paper" labelledBy="intro-title">
        <div className={s.intro}>
          <div className={s.introCopy}>
            <SectionHeading eyebrow={h.intro.eyebrow} title={h.intro.title} id="intro-title" />
            <p className={s.lead}>{h.intro.text}</p>
            <ul className={s.points}>
              {h.intro.points.map((p) => (
                <li key={p}>
                  <Check size={20} aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
            <ButtonLink href="/about" variant="link" iconRight={<ArrowRight aria-hidden="true" />}>
              More about us
            </ButtonLink>
          </div>
          <div className={s.introMedia}>
            <Media image={{ src: '/images/olakunle-sax-studio.jpg', alt: 'Olakunle Mega in a blue suit playing the saxophone' }} ratio="4 / 5" position="center 100%" />
            <div className={s.introBadge}>
              <strong>Musicians first.</strong>
              <span>We play through the kit we hire out.</span>
            </div>
          </div>
        </div>
      </Section>

      {/* Hire categories */}
      <Section tone="dark" labelledBy="hire-title">
        <SectionHeading
          eyebrow="Equipment hire"
          title="What do you need?"
          subtitle="Pick a category to see the range, then get in touch for a quote."
          id="hire-title"
          action={
            <ButtonLink href="/hire" variant="ghost" iconRight={<ArrowRight aria-hidden="true" />}>
              All hire equipment
            </ButtonLink>
          }
        />
        <ul className={s.catGrid}>
          {featuredCats.map((c, i) => (
            <li key={c.slug}>
              <CategoryCard category={c} index={i} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Featured kit */}
      <Section tone="paper" labelledBy="featured-title">
        <SectionHeading
          eyebrow="Popular right now"
          title="Most-booked kit"
          id="featured-title"
          action={
            <ButtonLink href="/hire" variant="dark" iconRight={<ArrowRight aria-hidden="true" />}>
              Browse everything
            </ButtonLink>
          }
        />
        {featured.data ? <ProductGrid products={featured.data.items} /> : <CardSkeletons count={6} />}
      </Section>

      {/* Event types */}
      <Section tone="white" labelledBy="events-title">
        <SectionHeading eyebrow="Events" title={h.eventTypes.title} subtitle={h.eventTypes.subtitle} id="events-title" align="center" />
        <EventTypeGrid items={h.eventTypes.items} />
      </Section>

      {/* Services */}
      <Section tone="paper" labelledBy="services-title">
        <SectionHeading
          eyebrow="Services"
          title="More than equipment hire"
          subtitle="Sales, permanent installations, live recording and a live band — all from one team."
          id="services-title"
        />
        <ul className={s.serviceGrid}>
          {(services.data ?? []).map((sv) => (
            <li key={sv.slug}>
              <ServiceCard service={sv} />
            </li>
          ))}
        </ul>
      </Section>

      {/* Process */}
      <Section tone="darker" labelledBy="process-title">
        <SectionHeading eyebrow="Simple" title={h.process.title} subtitle={h.process.subtitle} id="process-title" />
        <ProcessSteps steps={h.process.steps} />
      </Section>

      {/* Why us */}
      <Section tone="paper" labelledBy="why-title">
        <SectionHeading eyebrow="Peace of mind" title={h.whyUs.title} subtitle={h.whyUs.subtitle} id="why-title" />
        <FeatureGrid items={h.whyUs.features} columns={4} />
      </Section>

      <Testimonials />

      <CtaBand {...h.cta} />
    </>
  );
}
