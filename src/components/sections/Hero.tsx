import { ArrowRight, CheckCircle2, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cx } from '@/lib/format';
import type { HeroBlock } from '@/types/api';
import { ButtonLink } from '../ui/Button';
import s from './Hero.module.css';

const SLIDE_MS = 7000;

export function Hero({ hero }: { hero: HeroBlock }) {
  const slides = [hero.image, ...(hero.slides ?? [])].filter((im) => !!im.src);
  const [current, setCurrent] = useState(0);
  // Only photos that have been shown (plus the next one) are put on the page, so visitors
  // don't download the whole slideshow up front.
  const [loaded, setLoaded] = useState(Math.min(2, slides.length));
  // WCAG 2.2.2: a pause button, plus pausing while the pointer or keyboard focus is in the banner
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const canPlay = slides.length > 1 && !reduced;

  useEffect(() => {
    if (!canPlay || paused || holding) return;
    const t = window.setInterval(() => {
      setCurrent((i) => {
        const next = (i + 1) % slides.length;
        setLoaded((n) => Math.max(n, Math.min(slides.length, next + 2)));
        return next;
      });
    }, SLIDE_MS);
    return () => window.clearInterval(t);
  }, [canPlay, paused, holding, slides.length]);

  return (
    <section
      className={s.hero}
      aria-labelledby="hero-title"
      onMouseEnter={() => setHolding(true)}
      onMouseLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHolding(false)}
    >
      {slides.length > 0 && (
        <div className={s.media}>
          {slides.slice(0, loaded).map((im, i) => (
            <img
              key={im.src}
              className={cx(i === current && s.on)}
              src={im.src!}
              alt={i === 0 ? im.alt : ''}
              aria-hidden={i === 0 ? undefined : true}
              decoding="async"
              /* lower-case attribute works in React 18 and 19 without warnings */
              {...(i === 0 ? { fetchpriority: 'high' } : {})}
            />
          ))}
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
          {canPlay && (
            <button type="button" className={s.pause} onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              <span>{paused ? 'Play slideshow' : 'Pause slideshow'}</span>
            </button>
          )}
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
