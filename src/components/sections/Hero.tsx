import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { HeroBlock } from '@/types/api';
import { ButtonLink } from '../ui/Button';
import s from './Hero.module.css';

export function Hero({ hero }: { hero: HeroBlock }) {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      {hero.image.src && (
        <div className={s.media}>
          {/* lower-case attribute works in React 18 and 19 without warnings */}
          <img src={hero.image.src} alt={hero.image.alt} decoding="async" {...{ fetchpriority: 'high' }} />
        </div>
      )}
      <div className={s.beams} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={`container ${s.inner}`}>
        <div className={s.copy}>
          <p className={s.eyebrow}>{hero.eyebrow}</p>
          <h1 id="hero-title" className={s.title}>
            {hero.title} <span className={s.highlight}>{hero.highlight}</span>
          </h1>
          <p className={s.subtitle}>{hero.subtitle}</p>
          <div className={s.ctas}>
            <ButtonLink href={hero.primaryCta.href} size="lg" iconRight={<ArrowRight aria-hidden="true" />}>
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={hero.secondaryCta.href} size="lg" variant="ghost">
              {hero.secondaryCta.label}
            </ButtonLink>
          </div>
          <ul className={s.badges}>
            {hero.badges.map((b) => (
              <li key={b}>
                <CheckCircle2 size={18} aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={s.meter} aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <i key={i} style={{ animationDelay: `${-(i % 7) * 0.21}s` }} />
        ))}
      </div>
    </section>
  );
}
